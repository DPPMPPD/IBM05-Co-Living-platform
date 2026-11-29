import { useEffect, useState } from 'react';
import styles from './ChatOverlay.module.css';
import ChatHeader from './common/ChatHeader';
import ChatMain from './main/ChatMain';
import ChatFooter from './common/ChatFooter';
import CreateChatButton from './common/CreateChatButton';
import JoinedChatRoomList from './room/JoinedChatRoomList';
import CreateChatRoom from './room/CreateChatRoom';
import GroupChatRoomList from './room/GroupChatRoomList';
import ChatRoom from './room/ChatRoom';
import ChatRoomHeader from './common/ChatRoomHeader';
import ChatRoomMemberList from './room/ChatRoomMemberList';
import AiChatRoom from './ai/AiChatRoom';
import { useNavigate } from 'react-router-dom';
import { 
    addChatMemberListener,
    unsubscribeChatRoom,
    unsubscribeChatTyping,
    unsubscribeChatMembers
} from './websocket/chatStomp';


const ChatOverlay = ({ onClose }) => {

    const navigate = useNavigate();

    const [isLoggedIn, setIsLoggedIn] = useState(
        () => !!sessionStorage.getItem('accessToken')
    );

    const [currentPage, setCurrentPage] = useState(() => {
        const savedPage = sessionStorage.getItem('chatCurrentPage');
        const savedRoomId = sessionStorage.getItem('activeChatRoomId');

        if (savedPage === 'CHAT-ROOM' && !savedRoomId) {
            return 'JOINED-CHAT';
        }

        return savedPage || 'MAIN';
    });

    const [previousPage, setPreviousPage] = useState('GROUP-CHAT');

    const [activeChatRoomId, setActiveChatRoomId] = useState(
        () => sessionStorage.getItem('activeChatRoomId') || null
    );

    const [activeChatRoomType, setActiveChatRoomType] = useState(
        () => sessionStorage.getItem('activeChatRoomType') || null
    );

    const [activeChatRoomName, setActiveChatRoomName] = useState(
        () => sessionStorage.getItem('activeChatRoomName') || null
    );

    const [isMemberMenuOpen, setIsMemberMenuOpen] = useState(false);
    const [isBannedAlertOpen, setIsBannedAlertOpen] = useState(false);

    const handleCreateChat = () => {
        setPreviousPage(currentPage);
        setCurrentPage('CREATE-CHAT');
    }

    const handleOpenChatRoom = (roomId, roomType, roomName) => {
        setActiveChatRoomId(roomId);
        setActiveChatRoomType(roomType);
        setActiveChatRoomName(roomName)
        setIsMemberMenuOpen(false);
        setCurrentPage('JOINED-CHAT');
    };

    // 로그인 상태 관리(기존 코드 유지)
    useEffect(() => {
        const updateAuth = () => {
            setIsLoggedIn(!!sessionStorage.getItem('accessToken'));
        };

        window.addEventListener('auth-change', updateAuth);

        return () => {
            window.removeEventListener('auth-change', updateAuth);
        };

    }, []);

    // 현재 채팅 화면 저장
    useEffect(() => {
        sessionStorage.setItem('chatCurrentPage', currentPage);
    }, [currentPage]);

    // 이동한 채팅룸 ID
    useEffect(() => {
        if (activeChatRoomId) {
            sessionStorage.setItem('activeChatRoomId', activeChatRoomId);
        } else {
            sessionStorage.removeItem('activeChatRoomId');
        }
    }, [activeChatRoomId]);

    // 이동한 채팅룸 타입
    useEffect(() => {
        if (activeChatRoomType) {
            sessionStorage.setItem('activeChatRoomType', activeChatRoomType);
        } else {
            sessionStorage.removeItem('activeChatRoomType');
        }
    }, [activeChatRoomType]);

    // 이동한 채팅방 제목
    useEffect(() => {
        if(activeChatRoomName) {
            sessionStorage.setItem('activeChatRoomName', activeChatRoomName);
        } else {
            sessionStorage.removeItem('activeChatRoomName');
        }
    }, [activeChatRoomName]);

    // 채팅방 이름 변경 실시간 반영
    useEffect(() => {
        const removeMemberListener = addChatMemberListener(
            (event, roomId) => {

                if (event.type !== 'ROOM_NAME_CHANGED') return;

                // 현재 열려 있는 채팅방인지 확인
                if (String(activeChatRoomId) !== String(roomId)) return;

                // 채팅방 헤더 제목 변경
                setActiveChatRoomName(event.name);
            }
        );

        return () => {
            removeMemberListener();
        };
    }, [activeChatRoomId]);

    // 관리자 문의 채팅방 열기
    useEffect(() => {

        const handleAdminChatRoom = (event) => {
            const chatRoomId = event.detail?.chatRoomId;

            if (!chatRoomId) return;

            // 기존 채팅방 대신 관리자 문의 채팅방 표시
            setActiveChatRoomId(chatRoomId);
            setActiveChatRoomType('PRIVATE');
            // 참여자 메뉴 닫기
            setIsMemberMenuOpen(false);

            // 기존 채팅방 목록 화면으로 이동
            setCurrentPage('JOINED-CHAT');
        };

        window.addEventListener(
            'open-chat-room',
            handleAdminChatRoom
        );

        return () => {
            window.removeEventListener(
                'open-chat-room',
                handleAdminChatRoom
            );
        };

    }, []);

    // 본인 강제 퇴장 이벤트 처리
    useEffect(() => {
        const removeListener = addChatMemberListener(
            (event, roomId) => {

                if (event.type !== 'BAN') return;

                const myMemberId = getMemberIdFromToken();

                if (!myMemberId) return;

                // 본인이 추방된 경우만 처리
                if (String(event.memberId) !== String(myMemberId)) return;

                // 해당 채팅방 구독 해제
                unsubscribeChatRoom(roomId);
                unsubscribeChatTyping(roomId);
                unsubscribeChatMembers(roomId);

                // 채팅방 목록 갱신
                window.dispatchEvent(
                    new Event('chat-room-list-refresh')
                );

                // 현재 열어둔 채팅방인지 확인
                if (String(activeChatRoomId) !== String(roomId)) return;

                // 참여자 메뉴 닫기
                setIsMemberMenuOpen(false);

                // 강제 퇴장 알림 표시
                setIsBannedAlertOpen(true);
            }
        );

        return () => {
            removeListener();
        };

    }, [activeChatRoomId]);

    // AI 챗봇에서 '로그인하러 가기'를 누르면 오버레이를 닫고 로그인 페이지로 이동
    const handleNeedLogin = () => {
        onClose();
        navigate('/login');
    };

    // AI가 안내한 방 카드의 '방 보러 가기' -> 오버레이를 닫고 방 상세(계약 진행) 페이지로 이동
    const handleOpenRoom = (room) => {
        onClose();
        navigate(`/housing/buildings/${room.buildingId}/rooms/${room.roomId}`);
    };

    // BAN 확인 버튼 처리 함수
    const handleBannedAlertConfirm = () => {
        setIsBannedAlertOpen(false);
        setIsMemberMenuOpen(false);

        setActiveChatRoomId(null);
        setActiveChatRoomType(null);
        setActiveChatRoomName(null);
    };

    const getMemberIdFromToken = () => {
        try {
            const token = sessionStorage.getItem('accessToken');

            if (!token) return null;

            const payload = JSON.parse(
                atob(
                    token.split('.')[1]
                        .replace(/-/g, '+')
                        .replace(/_/g, '/')
                )
            );

            return payload.sub ?? null;

        } catch (error) {
            return null;
        }
    };

    return (
        <>
            {activeChatRoomId && (
                <div className={styles.chatRoomWindow}>
                    <ChatRoomHeader 
                        onClose={() =>  {
                            setIsMemberMenuOpen(false);
                            setActiveChatRoomId(null)
                            setActiveChatRoomType(null);
                            setActiveChatRoomName(null);
                        }}
                        onMenuClick={() => setIsMemberMenuOpen(prev => !prev)}
                        roomName={activeChatRoomName}
                        roomType={activeChatRoomType}
                    />
                    {/* 강제 퇴장 이벤트 수신 -> 컴포넌트 즉시 unmount */}
                    {!isBannedAlertOpen && (
                        <ChatRoom
                            key={activeChatRoomId}
                            chatRoomId={activeChatRoomId}
                        />
                    )}

                    {isMemberMenuOpen && (
                        <>
                            {/* 외부클릭 감지 */}
                            <div
                                className={styles.memberMenuBackdrop}
                                onClick={() => setIsMemberMenuOpen(false)}
                            />

                            <div className={styles.memberMenuOverlay}>
                                <ChatRoomMemberList 
                                    chatRoomId={activeChatRoomId}
                                    chatRoomType={activeChatRoomType}
                                    onExit={() => {
                                        setIsMemberMenuOpen(false);
                                        setActiveChatRoomId(null);
                                        setActiveChatRoomType(null);
                                        setActiveChatRoomName(null);
                                    }}
                                />
                            </div>
                        </>
                    )}
                    {/* 강제 퇴장 알림 */}
                    {isBannedAlertOpen && (
                        <div className={styles.bannedAlertBackdrop}>
                            <div className={styles.bannedAlertDialog}>

                                <h4>채팅방 강제 퇴장</h4>

                                <p>
                                    채팅방 관리자에 의해
                                    강제 퇴장되었습니다.
                                </p>

                                <button
                                    type="button"
                                    onClick={handleBannedAlertConfirm}
                                >
                                    확인
                                </button>

                            </div>
                        </div>
                    )}
                </div>
            )}

            <div className={styles["chat-overlay"]}>

                {/* 공통 헤더 */}
            <ChatHeader 
                    onClose={onClose}
                    isLoggedIn={isLoggedIn}
            />

                {currentPage === 'MAIN' && (
                    <ChatMain 
                        isLoggedIn={isLoggedIn} 
                        onNavigate={setCurrentPage}
                    />
                )}
                
                {currentPage === 'JOINED-CHAT' && (
                    <JoinedChatRoomList 
                        onOpenChatRoom={handleOpenChatRoom}
                        activeChatRoomId={activeChatRoomId}
                    />
                )}

                {currentPage === 'GROUP-CHAT' && (
                    <GroupChatRoomList
                        onOpenChatRoom={handleOpenChatRoom}
                    />
                )}

                {/* AI 챗봇: 예비 입주민(공개) / 입주민(로그인) */}
                {currentPage === 'AI-VISITOR' && (
                    <AiChatRoom mode="visitor" onNeedLogin={handleNeedLogin} onOpenRoom={handleOpenRoom} />
                )}

                {currentPage === 'AI-RESIDENT' && (
                    <AiChatRoom mode="member" onNeedLogin={handleNeedLogin} />
                )}

                {currentPage === 'CREATE-CHAT' && (
                    <CreateChatRoom 
                        onBack={() => setCurrentPage(previousPage)}
                        onOpenChatRoom={handleOpenChatRoom}
                    />
                )}

                
                {currentPage !== 'CHAT-ROOM' && (
                    <ChatFooter 
                        isLoggedIn={isLoggedIn}
                        onNavigate={setCurrentPage}
                    />
                )}

                {(currentPage == 'JOINED-CHAT' || currentPage == 'GROUP-CHAT') && (
                    <CreateChatButton onClick={handleCreateChat} />
                )}
                
            </div>
        </>
    );
};

export default ChatOverlay;