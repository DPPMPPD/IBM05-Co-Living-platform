import { useEffect, useState } from 'react';
import axios from 'axios';
import styles from './GroupChatRoomList.module.css';

const GroupChatRoomList = ({onOpenChatRoom}) => {
    const [chatRooms, setChatRooms] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [joiningRoomId, setJoiningRoomId] = useState(null);

    useEffect(() => {
        const getGroupChatRooms = async () => {
            try {
                const token = sessionStorage.getItem('accessToken');

                const response = await axios.get(
                    '/api/community/chat-rooms/group',
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setChatRooms(response.data);

            } catch (error) {
                console.error('그룹 채팅방 목록 조회 실패:', error);
                setError('채팅방 목록을 불러오지 못했습니다.');

            } finally {
                setIsLoading(false);
            }
        };

        getGroupChatRooms();
    }, []);

    const handleJoinChatRoom = async (chatRoomId) => {
        if (joiningRoomId !== null) return;

        const token = sessionStorage.getItem('accessToken');

        if(!token) {
            alert('로그인이 필요합니다.');
            return;
        }

        setJoiningRoomId(chatRoomId);

        try{

            const response = await axios.post(
                'api/community/join/groupChat',
                null,
                {
                    params: {
                        chatRoomId
                    },
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (response.status >= 200 && response.status < 300) {
                // 참여 완료된 채팅방은 목록에서 제거
                setChatRooms((prev) => {
                    return prev.filter((room) => room.id !== chatRoomId);
                });

                // 참여한 채팅방 목록 갱신
                window.dispatchEvent(new Event('chat-room-list-refresh'));

                // 참여한 채팅방 바로 열기
                onOpenChatRoom?.(chatRoomId, 'GROUP');
            }

        } catch (error) {
            console.error('채팅방 참여 실패:', error);

            alert(
                error.response?.data?.message ||
                '채팅방 참여에 실패했습니다.'
            );

        } finally {
            setJoiningRoomId(null);
        }
    };

    if (isLoading) {
        return (
            <div className={styles.container}>
                <p className={styles.empty}>채팅방 목록을 불러오는 중...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className={styles.container}>
                <p className={styles.empty}>{error}</p>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            {chatRooms.length === 0 ? (
                <p className={styles.empty}>
                    참여 가능한 채팅방이 없습니다.
                </p>
            ) : (
                <div className={styles.list}>
                    {chatRooms.map((room) => (
                        <div key={room.id} className={styles.roomItem}>
                            <div className={styles.roomHeader}>
                                <div className={styles.roomInfo}>
                                    <img
                                        src="/assets/images/icons/chat-group-icon.svg"
                                        alt=""
                                        className={styles.roomIcon}
                                    />

                                    <span className={styles.roomName}>
                                        {room.name.length > 14
                                        ? `${room.name.slice(0,14)}\n${room.name.slice(14)}`
                                        : room.name
                                        } 
                                    </span>

                                    <span className={styles.memberCount}>
                                        {room.memberCount}명
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    className={styles.joinButton}
                                    onClick={() => handleJoinChatRoom(room.id)}
                                    disabled={joiningRoomId !== null}
                                >
                                    {joiningRoomId === room.id ? '참여 중...' : '참여'}
                                </button>
                            </div>

                            <p className={styles.description}>
                                {room.description
                                    ? room.description.length > 18
                                        ? `${room.description.slice(0, 18)}...`
                                        : room.description
                                    : '채팅방 설명이 없습니다.'
                                }
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default GroupChatRoomList;