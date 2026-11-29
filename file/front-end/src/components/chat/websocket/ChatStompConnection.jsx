import React, { useEffect } from 'react';
import { 
    connectChatStomp,
    disConnectChatStomp,
    subscribeChatRoom,
    subscribeChatTyping,
    subscribeChatMembers,
    subscribeAllChatChannels,
    addChatMessageListener,
    subscribeNotifications
} from './chatStomp';
import axios from 'axios';

const ChatStompConnection = () => {
    
    useEffect(() => {
        let cancelled = false;
        let refreshTimer = null;
        let requestVersion = 0;

        const subscribeJoinedChatRooms = async () => {
            try{
                const token = sessionStorage.getItem('accessToken');

                if(!token || cancelled) return;

                const version = ++requestVersion;

                const response = await axios.get(
                    '/api/community/chat-rooms',
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                if (cancelled || version !== requestVersion) return;

                const chatRooms = response.data;

                // 읽지 않은 메시지 확인
                const hasUnread = chatRooms.some(
                    room => Number(room.unreadCount) > 0
                )

                window.dispatchEvent(
                    new CustomEvent('chat-unread-change', {
                        detail: { hasUnread }
                    })
                );

                for (const room of chatRooms) {
                    const chatRoomId = room.chatRoomId ?? room.id;

                    if(!chatRoomId) continue;

                    subscribeChatRoom(chatRoomId);
                    // 입력 중 이벤트 구독
                    subscribeChatTyping(chatRoomId);
                    subscribeChatMembers(chatRoomId);
                }


            } catch(error) {
                console.error(
                    '참여 채팅방 조회 실패:',
                    error.response?.data ?? error.message
                );
            }
        };

        // 메시지 수신 시 목록 재조회
        const refreshUnread = () => {
            clearTimeout(refreshTimer);

            refreshTimer = setTimeout(() => {
                subscribeJoinedChatRooms();
            }, 100);
        };

        const removeMessageListener = addChatMessageListener(refreshUnread);

        // 기존 읽음 처리 및 목록 갱신 이벤트 재사용
        window.addEventListener('chat-room-list-refresh', refreshUnread);

            const updateConnection = () => {
                const token = sessionStorage.getItem('accessToken');

                if(token) {
                    connectChatStomp(() => {
                        subscribeJoinedChatRooms();
                        subscribeNotifications();
                    });

                    // STOMP 연결 여부와 관계없이 최초 unread 조회
                    subscribeJoinedChatRooms();

                } else {
                    ++requestVersion;
                    clearTimeout(refreshTimer);
                    disConnectChatStomp();

                    window.dispatchEvent(
                        new CustomEvent('chat-unread-change', {
                            detail: { hasUnread: false }
                        })
                    );
                }
            };

            // 새로 생성하거나 재사용한 채팅방 추가 구독
            const handleOpenChatRoom = (event) => {
                const chatRoomId = event.detail?.chatRoomId;

                if (!chatRoomId || cancelled) return;

                subscribeAllChatChannels(chatRoomId);
            };

            updateConnection();

            window.addEventListener('auth-change', updateConnection);
            window.addEventListener('open-chat-room', handleOpenChatRoom);

            return () => {
                cancelled = true;
                ++requestVersion;

                clearTimeout(refreshTimer);

                removeMessageListener();

                window.removeEventListener('chat-room-list-refresh', refreshUnread);
                window.removeEventListener('auth-change', updateConnection);
                window.removeEventListener('open-chat-room', handleOpenChatRoom);

                disConnectChatStomp();
            };
        }, []);
    
    return null;
};

export default ChatStompConnection;