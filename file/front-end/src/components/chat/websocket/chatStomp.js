import React from 'react';
import { Client } from '@stomp/stompjs';

let stompClient = null;

const connectionListeners = new Set();
const memberSubscriptions = new Map();
const memberListeners = new Set();

export const addStompConnectionListener = (listener) => {
    connectionListeners.add(listener);

    if (stompClient?.connected) {
        listener(stompClient);
    }

    return () => {
        connectionListeners.delete(listener);
    };
};

// 채팅방별 구독 정보 저장
const subscriptions = new Map();

// 알림 구독 정보 저장
const notificationListeners = new Set();
let notificationSubscription = null;

// STOMP 연결
export const connectChatStomp = (onConnected) => {

    const token = sessionStorage.getItem('accessToken');

    if(!token) {
        console.log('STOMP 연결 안 함: 로그인 토큰 없음');
        return;
    }

    // 중복 연결 방지
    if (stompClient?.active) {

        if (stompClient.connected) {
            // 이미 연결된 상태면 즉시 콜백 실행
            onConnected?.(stompClient);
        } else if (onConnected) {
            // 연결 중이라면 완료 시 실행할 콜백 등록
            const removeListener = addStompConnectionListener((client) => {
                removeListener();
                onConnected(client);
            });
        }

        return;
    }

    // api-gateway와 연결되는 주소와 토큰 검증
    stompClient = new Client({
        brokerURL: "ws://localhost:8080/ws/community",

        // sessionStorage에 저장된 최신 토큰 사용
        beforeConnect: async (client) => {
            const latestToken = sessionStorage.getItem('accessToken');

            if (!latestToken) {
                throw new Error('Access Token이 없습니다.');
            }

            client.connectHeaders = {
                Authorization: `Bearer ${latestToken}`,
            };
        },

        reconnectDelay: 5000,


        onConnect: (frame) => {
            notificationSubscription = null;

            subscriptions.clear();
            typingSubscriptions.clear();
            memberSubscriptions.clear();

            onConnected?.(stompClient);

            connectionListeners.forEach((listener) => {
                listener(stompClient);
            });
        },

        onStompError: (frame) => {
            console.error('STOMP 오류:', frame.headers[`message`]);
        },

        onWebSocketError: (error) => {
            console.error('WebSocket 오류:', error);
        },

        onWebSocketClose: () => {
            notificationSubscription = null;
            subscriptions.clear();
            typingSubscriptions.clear();
            memberSubscriptions.clear();
        },
    });

    stompClient.activate();
};

// 채팅방 구독(SUB)
export const subscribeChatRoom = (chatRoomId, onMessage) => {
    if(!stompClient?.connected) {
        console.warn("STOMP 연결 전이므로 구독할 수 없습니다.");
        return;
    }

    const roomId = String(chatRoomId);

    if (subscriptions.has(roomId)) {
        return;
    }

    const subscription = stompClient.subscribe(
        `/topic/chat/${roomId}`,
        (message) => {
            try{

                const data = JSON.parse(message.body);

                onMessage?.(data);

                // ChatRoom 등 등록된 리스너에 메시지 전달
                messageListeners.forEach((listener) => {
                    try {
                        listener(data, roomId);
                    } catch (error) {
                        console.error('메시지 리스너 실행 실패:', error);
                    }
                });

            } catch(error) {
                console.error('채팅 메시지 파싱 실패:', error);
            }
        }
    );

    subscriptions.set(roomId, subscription);

};

// 특정 채팅방 구독 해제 -> 채팅방 퇴장 및 추방 시
export const unsubscribeChatRoom = (chatRoomId) => {
    const roomId = String(chatRoomId);

    const subscription = subscriptions.get(roomId);

    if(!subscription) {
        return;
    }

    if(stompClient?.connected) {
        subscription.unsubscribe();
    }

    subscriptions.delete(roomId);
    unsubscribeChatTyping(roomId);
    unsubscribeChatMembers(roomId);

};

// 타이핑 구독 해제
export const unsubscribeChatTyping = (chatRoomId) => {
    const roomId = String(chatRoomId);

    const subscription = typingSubscriptions.get(roomId);

    if (!subscription) return;

    if (stompClient?.connected) {
        subscription.unsubscribe();
    }

    typingSubscriptions.delete(roomId);
};

// 모든 채팅방 구독 해제 -> 로그아웃 시
export const unsubscribeAllChatRooms = () => {
    for (const roomId of subscriptions.keys()) {
        unsubscribeChatRoom(roomId);
    }

    subscriptions.clear();
};

// STOMP 연결 종료
export const disConnectChatStomp = async () => {
    if(!stompClient) {
        return;
    }

    const client = stompClient;

    // 재연결을 포함한 연결 종료 처리
    await client.deactivate();

    // 연결 종료 후 구독 정보 처리
    notificationSubscription = null;
    subscriptions.clear();
    typingSubscriptions.clear();
    memberSubscriptions.clear();

    if(stompClient == client) {
        stompClient = null;
    }

};

// 채팅 메시지 전송
export const sendChatMessage = (chatRoomId, content) => {
    if(!stompClient?.connected) {
        console.warn('STOMP 연결되지 않아 메시지를 전송할 수 없습니다.');
        return false;
    }

    if(!chatRoomId || !content?.trim()) {
        console.warn("채팅방 ID 또는 메시지 내용이 없습니다.");
        return false;
    }

    const message = {
        chatRoomId: String(chatRoomId),
        content: content.trim(),
    };

    stompClient.publish({
        destination: '/app/chat.send',
        body: JSON.stringify(message),
    });

    return true;
}

// 입력 중 상태 전송
export const sendTypingStatus = (chatRoomId, typing) => {
    if (!stompClient?.connected || !chatRoomId) {
        return false;
    }

    stompClient.publish({
        destination: '/app/chat.typing',
        body: JSON.stringify({
            chatRoomId: String(chatRoomId),
            typing
        })
    });

    return true;
};

// 채팅 메시지 수신 리스너
const messageListeners = new Set();

// 메시지 수신 등록
// 컴포넌트에서 메시지 수신 등록
export const addChatMessageListener = (listener) => {
    messageListeners.add(listener);

    return () => {
        messageListeners.delete(listener);
    };
};

// 타이핑 이벤트 구독
const typingSubscriptions = new Map();
const typingListeners = new Set();

export const addTypingListener = (listener) => {
    typingListeners.add(listener);

    return () => {
        typingListeners.delete(listener);
    };
};

export const subscribeChatTyping = (chatRoomId) => {
    if (!stompClient?.connected) return;

    const roomId = String(chatRoomId);

    if (typingSubscriptions.has(roomId)) return;

    const subscription = stompClient.subscribe(
        `/topic/chat/${roomId}/typing`,
        (frame) => {
            try {
                const data = JSON.parse(frame.body);

                typingListeners.forEach((listener) => {
                    listener(data, roomId);
                });
            } catch (error) {
                console.error('Typing 이벤트 처리 실패:', error);
            }
        }
    );

    typingSubscriptions.set(roomId, subscription);

};

// 채팅방 신규 입장시
export const addChatMemberListener = (listener) => {
    memberListeners.add(listener);

    return () => memberListeners.delete(listener);
};

export const subscribeChatMembers = (chatRoomId) => {
    if (!stompClient?.connected) return;

    const roomId = String(chatRoomId);

    if (memberSubscriptions.has(roomId)) return;

    const subscription = stompClient.subscribe(
        `/topic/chat/${roomId}/members`,
        (frame) => {
            try {
                const event = JSON.parse(frame.body);

                memberListeners.forEach((listener) => {
                    listener(event, roomId);
                });

            } catch (error) {
                console.error('참여자 이벤트 처리 실패:', error);
            }
        }
    );

    memberSubscriptions.set(roomId, subscription);
};

export const unsubscribeChatMembers = (chatRoomId) => {
    const roomId = String(chatRoomId);

    const subscription = memberSubscriptions.get(roomId);

    if (!subscription) return;

    if (stompClient?.connected) {
        subscription.unsubscribe();
    }

    memberSubscriptions.delete(roomId);
};

// 채팅방 메시지, Typing, 참여자 이벤트 통합 구독
export const subscribeAllChatChannels = (chatRoomId) => {
    if (!chatRoomId) return;

    const subscribe = () => {
        if (!stompClient?.connected) return;

        subscribeChatRoom(chatRoomId);
        subscribeChatTyping(chatRoomId);
        subscribeChatMembers(chatRoomId);
    };

    // 이미 연결된 상태
    if (stompClient?.connected) {
        subscribe();
        return;
    }

    // 연결 대기 중이라면 연결 완료 시 구독
    const removeListener = addStompConnectionListener(() => {
        subscribe();
        removeListener();
    });
};

// 실시간 알림 이벤트 리스너 등록
export const addNotificationListener = (listener) => {
    notificationListeners.add(listener);

    return () => {
        notificationListeners.delete(listener);
    };
};

// 개인 알림 STOMP 구독
export const subscribeNotifications = () => {
    if (!stompClient?.connected || notificationSubscription) return;

    console.log('[STOMP] 알림 구독 시작');

    notificationSubscription = stompClient.subscribe(
        '/user/queue/notifications',
        (message) => {
            console.log('[STOMP] 알림 메시지 도착:', message.body);
            try {
                const notification = JSON.parse(message.body);

                notificationListeners.forEach((listener) => {
                    listener(notification);
                });

            } catch (error) {
                console.error('실시간 알림 처리 실패:', error);
            }
        }
    );
};