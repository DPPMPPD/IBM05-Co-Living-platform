import { useEffect, useState } from 'react';
import axios from 'axios';
import styles from './JoinedChatRoomList.module.css';
import {
    connectChatStomp,
    subscribeChatRoom,
    addChatMessageListener,
    addStompConnectionListener,
    subscribeChatMembers,
    addChatMemberListener
} from '../websocket/chatStomp';
import { createPortal } from 'react-dom';


const JoinedChatRoomList = ({ 
    onOpenChatRoom,
    activeChatRoomId,
    onRenameChatRoom
}) => {
    const [chatRooms, setChatRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // 우클릭 메뉴
    const [contextMenu, setContextMenu] = useState(null);

    // 채팅방 이름 변경
    const [renameRoom, setRenameRoom] = useState(null);
    const [newRoomName, setNewRoomName] = useState('');
    const [isRenaming, setIsRenaming] = useState(false);
    const [renameError, setRenameError] = useState('');
    
    useEffect(() => {
        let cancelled = false;
        let refreshTimer = null;
        let latestRooms = [];

        const fetchJoinedChatRooms = async (showLoading = false) => {
            try {
                if (showLoading) {
                    setLoading(true);
                }

                const token = sessionStorage.getItem('accessToken');

                const response = await axios.get(
                    '/api/community/chat-rooms',
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (cancelled) return;

                latestRooms = response.data;
                setChatRooms(response.data);
                setError('');

                // 연결된 상태라면 참여 중인 모든 채팅방 구독
                response.data.forEach((room) => {
                    subscribeChatRoom(room.id);
                    subscribeChatMembers(room.id);
                });

            } catch (err) {
                console.error('참여 채팅방 목록 조회 실패:', err);

                if (!cancelled && showLoading) {
                    setError('채팅방 목록을 불러오지 못했습니다.');
                }
            } finally {
                if (!cancelled && showLoading) {
                    setLoading(false);
                }
            }
        };

        // 목록 갱신 요청이 연속 발생하면 한 번만 조회
        const handleRefresh = () => {
            clearTimeout(refreshTimer);

            refreshTimer = setTimeout(() => {
                fetchJoinedChatRooms();
            }, 100);
        };

        // STOMP 연결 또는 재연결 시 모든 참여 채팅방 구독
        const removeConnectionListener = addStompConnectionListener(() => {
            latestRooms.forEach((room) => {
                subscribeChatRoom(room.id);
                subscribeChatMembers(room.id);
            });

            handleRefresh();

        });

        // 어느 채팅방에서 메시지가 와도 목록 갱신
        const removeMessageListener = addChatMessageListener(() => {
            handleRefresh();
        });

        // 채팅방 이름 변경 이벤트 수신
        const removeMemberListener = addChatMemberListener((event, roomId) => {
            
            if (event.type === 'ROOM_NAME_CHANGED') {

                // 채팅방 목록 이름 변경
                setChatRooms(prev =>
                    prev.map(room =>
                        String(room.id) === String(roomId)
                            ? { ...room, name: event.name }
                            : room
                    )
                );

                // 서버 데이터와 동기화
                handleRefresh();
            }

            // 강제 퇴장 이벤트
            if(event.type === 'BAN') {
                handleRefresh();
            }
        });

        // 기존 읽음 처리 이벤트 유지
        window.addEventListener('chat-room-list-refresh', handleRefresh);

        // 최초 목록 조회
        fetchJoinedChatRooms(true);

        // 기존 연결 재사용, 없으면 새로 연결
        connectChatStomp();

        return () => {
            cancelled = true;
            clearTimeout(refreshTimer);

            removeConnectionListener();
            removeMessageListener();
            removeMemberListener();

            window.removeEventListener(
                'chat-room-list-refresh',
                handleRefresh
            );
        };
    }, []);

    // 채팅방 우클릭
    const handleContextMenu = (e, room) => {
        e.preventDefault();
        e.stopPropagation();

        // 기존 메뉴 초기화
        setContextMenu(null);

        // OWNER만 이름 변경 가능
        if (room.role !== 'OWNER') return;

        // PRIVATE 채팅방 이름 변경 불가
        if (room.type === 'PRIVATE') return;

        setContextMenu({
            room: room,
            x: Math.max(0, Math.min(e.clientX, window.innerWidth - 190)),
            y: Math.max(0, Math.min(e.clientY, window.innerHeight - 55))
        });
    };

    // 이름 변경 입력창 열기
    const handleOpenRename = (room) => {
        setRenameRoom(room);
        setNewRoomName(room.name);
        setRenameError('');
        setContextMenu(null);
    };

    // 이름 변경 입력창 닫기
    const handleCloseRename = () => {
        if (isRenaming) return;

        setRenameRoom(null);
        setNewRoomName('');
        setRenameError('');
    };

    // 채팅방 이름 변경 API
    const handleRenameRoom = async () => {
        if (!renameRoom || isRenaming) return;

        const name = newRoomName.trim();

        if (!name || name.length > 20) {
            setRenameError('채팅방 이름은 1~20자로 입력해주세요.');
            return;
        }

        if (name === renameRoom.name) {
            handleCloseRename();
            return;
        }

        try {
            setIsRenaming(true);
            setRenameError('');

            const token = sessionStorage.getItem('accessToken');

            if(!token) throw new Error("로그인 후 이용가능합니다.");

            await axios.put(
                '/api/community/chat-rooms/update/name',
                { name },
                {
                    params: {
                        chatRoomId: renameRoom.id
                    },
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            // 현재 채팅방 목록 즉시 갱신
            setChatRooms(prev =>
                prev.map(room =>
                    room.id === renameRoom.id
                        ? { ...room, name: name }
                        : room
                )
            );

            // 현재 열려 있는 채팅방 제목 갱신
            onRenameChatRoom?.(renameRoom.id, name);

            // 기존 목록 갱신 이벤트 재사용
            window.dispatchEvent(
                new Event('chat-room-list-refresh')
            );

            setRenameRoom(null);
            setNewRoomName('');

        } catch (error) {
            console.error('채팅방 이름 변경 실패:', error);

            setRenameError(
                error.response?.data?.message ||
                '채팅방 이름 변경에 실패했습니다.'
            );

        } finally {
            setIsRenaming(false);
        }
    };

    // 외부 클릭 시 메뉴 닫기
    useEffect(() => {
        if (!contextMenu) return;

        const closeContextMenu = () => {
            setContextMenu(null);
        };

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                closeContextMenu();
            }
        };

        window.addEventListener('click', closeContextMenu);
        window.addEventListener('resize', closeContextMenu);
        window.addEventListener('scroll', closeContextMenu, true);
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('click', closeContextMenu);
            window.removeEventListener('resize', closeContextMenu);
            window.removeEventListener('scroll', closeContextMenu, true);
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [contextMenu]);

    if (loading) {
        return(
            <div className={styles.container}>
                <p>채팅방 목록을 불러오는 중...</p>
            </div>
        );
    }

    if(error) {
        return (
            <div className={styles.container}>
                <p>{error}</p>
            </div>
        )
    }

    return (
        <div className={styles.container}>
            {chatRooms.length === 0 ? (
                <p className={styles.empty}>
                    참여 중인 채팅방이 없습니다.
                </p>
            ) : (
                <div className={styles.list}>
                    {chatRooms.map((room) => (
                        <button
                            key={room.id}
                            type='button'
                            className={`${styles.roomItem} ${
                                room.role === 'OWNER' ? styles.ownerRoom : ''
                            } ${
                                String(activeChatRoomId) === String(room.id)
                                ? styles.activeRoom
                                : ''
                            }`}
                            onClick={() => onOpenChatRoom(room.id, room.type, room.name)}
                            onContextMenu={(e) => handleContextMenu(e, room)}
                        >

                            {/* 채팅방 상단 */}
                            <div className={styles.roomHeader}>
                                <div className={styles.roomInfo}>
                                    <span className={styles.roomIcon}>
                                        <img
                                            src={
                                                room.type === 'PRIVATE'
                                                    ? '/assets/images/icons/chat_account_circle.svg'
                                                    : room.type === 'PUBLIC'
                                                        ? '/assets/images/icons/chat-public-icon.svg'
                                                        : '/assets/images/icons/chat-group-icon.svg'
                                            }
                                            alt=''
                                        />
                                    </span>
                                    <span className={styles.roomName}>
                                    {room.name}
                                    </span>
                                    {room.type !== 'PRIVATE' && (
                                        <span className={styles.memberCount}>
                                            {room.countMembers}
                                        </span>
                                    )}
                                </div>

                                <span className={styles.roomTime}>
                                    {room.lastMessageAt
                                        ? new Date(room.lastMessageAt).toLocaleTimeString(
                                            'ko-KR',
                                            {
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            }
                                        )
                                        : ''
                                    }
                                </span>

                            </div>
                            {/* 채팅방 하단 */}
                            <div className={styles.roomBottom}>
                                <span className=
                                    {`${styles.lastMessage} 
                                    ${!room.lastMessage ? styles.noMessage : ''}`}
                                >
                                    {room.lastMessage || '아직 메시지가 없습니다.'}
                                </span>

                                {room.unreadCount > 0 && (
                                    <span className={styles.unreadDot} />
                                )}
                            </div>
                        </button>
                    ))}
                </div>

            )}

            {/* 채팅방 우클릭 메뉴 */}
            {contextMenu && createPortal(
                <div
                    className={styles.contextMenu}
                    style={{
                        left: contextMenu.x,
                        top: contextMenu.y
                    }}
                    onClick={(e) => e.stopPropagation()}
                    onContextMenu={(e) => e.preventDefault()}
                >
                    <button
                        type="button"
                        className={styles.contextMenuItem}
                        onClick={() => handleOpenRename(contextMenu.room)}
                    >
                        채팅방 이름 변경
                    </button>
                </div>,
                document.body
            )}

            {/* 채팅방 이름 변경 입력창 */}
            {renameRoom &&(
                <div
                    className={styles.dialogBackdrop}
                >
                    <div
                        className={styles.dialog}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h4 className={styles.dialogTitle}>
                            채팅방 이름 변경
                        </h4>

                        <p className={styles.dialogMessage}>
                            변경할 채팅방 이름을 입력해주세요.
                        </p>

                        <input
                            type="text"
                            className={styles.renameInput}
                            value={newRoomName}
                            onChange={(e) => {
                                setNewRoomName(e.target.value);
                                setRenameError('');
                            }}
                            maxLength={20}
                            disabled={isRenaming}
                            autoFocus
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                                    handleRenameRoom();
                                }
                            }}
                        />

                        <span className={styles.renameCount}>
                            {newRoomName.length}/20
                        </span>

                        {renameError && (
                            <p className={styles.renameError}>
                                {renameError}
                            </p>
                        )}

                        <div className={styles.dialogActions}>
                            <button
                                type="button"
                                className={styles.dialogCancelBtn}
                                onClick={handleCloseRename}
                                disabled={isRenaming}
                            >
                                취소
                            </button>

                            <button
                                type="button"
                                className={styles.dialogConfirmBtn}
                                onClick={handleRenameRoom}
                                disabled={
                                    isRenaming ||
                                    !newRoomName.trim()
                                }
                            >
                                {isRenaming ? '변경 중...' : '변경'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default JoinedChatRoomList;