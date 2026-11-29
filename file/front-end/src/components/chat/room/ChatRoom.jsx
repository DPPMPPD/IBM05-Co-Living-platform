import { useEffect, useState, useRef, useLayoutEffect } from 'react';
import styles from './ChatRoom.module.css';
import axios from 'axios';
import {
    sendChatMessage,
    addChatMessageListener,
    sendTypingStatus,
    addTypingListener,
    addChatMemberListener,
} from '../websocket/chatStomp';

const ChatRoom = ({chatRoomId}) => {
    const [messages, setMessages] = useState([]);
    const [messageInput, setMessageInput] = useState('');
    const [isOtherTyping, setIsOtherTyping] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [systemMessages, setSystemMessages] = useState([]);

    const typingTimerRef = useRef(null);
    const isTypingRef = useRef(false);
    const messagesEndRef = useRef(null);

    const textareRef = useRef(null);

    // 토큰을 통한 memberId 수집
    const getMemberId = () => {
        try{
            const token = sessionStorage.getItem('accessToken');

            if(!token) return null;

            const payload = JSON.parse(
                atob(
                    token.split('.')[1]
                        .replace(/-/g, '+')
                        .replace(/_/g, '/')
                )
            );

            return payload.sub ?? null;
        } catch(error) {
            console.error('JWT 디코딩 실패:', error);
            return null;
        }
    };

    // 채팅 메시지 읽음 처리
    const markMessageAsRead = async (messageId) => {
        if (!chatRoomId || !messageId) return;

        try {
            const token = sessionStorage.getItem('accessToken');

            await axios.patch(
                '/api/community/chat-rooms/messages/read',
                null,
                {
                    params: {
                        chatRoomId,
                        messageId
                    },
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

        } catch (error) {
            console.error('채팅 메시지 읽음 처리 실패:', error);
        }
    };

    const memberId = getMemberId();

    // 연동
    useEffect(() => {
        let cancelled = false;

        setSystemMessages([]);

        const fetchMessages = async () => {
            setIsLoading(true);
            setError('');

            try{
                
                const token = sessionStorage.getItem('accessToken');

                if(!token) {
                    throw new Error('인증되지 않은 회원입니다.');
                }

                const response = await axios.get(
                    '/api/community/chat-rooms/messages',
                    {
                        params: {
                            chatRoomId
                        },
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (!cancelled) {
                    const fetchedMessages = Array.isArray(response.data)
                        ? [...response.data].reverse()
                        : [];

                    setMessages(fetchedMessages);

                    // 마지막 메시지가 존재할 때만 읽음 처리
                    const lastMessage = fetchedMessages.at(-1);

                    if (lastMessage?.id) {
                        await markMessageAsRead(lastMessage.id);
                    }
                    window.dispatchEvent(new Event('chat-room-list-refresh'));
                }

            } catch(err) {
                console.error('채팅 메시지 조회 실패:', err);

                if(!cancelled) {
                    setError('메시지를 불러오지 못했습니다.');
                }
            } finally {
                if(!cancelled) {
                    setIsLoading(false);
                }
            }
        };

        if(chatRoomId) {
            fetchMessages();
        } else {
            setMessages([]);
            setIsLoading(false);
            setError('채팅방 정보가 없습니다.');
        }

        return () => {
            cancelled = true;
        };
    }, [chatRoomId]);

    // STOMP 실시간 메시지 수신
    useEffect(() => {

        if (!chatRoomId) return;

        const removeListener = addChatMessageListener(
            (message, receivedRoomId) => {

                // 현재 열려 있는 채팅방의 메시지만 처리
                if (String(receivedRoomId) !== String(chatRoomId)) {
                    return;
                }

                setMessages((prev) => {

                    // 동일 메시지 중복 방지
                    if (
                        message.id &&
                        prev.some((item) => item.id === message.id)
                    ) {
                        return prev;
                    }

                    return [...prev, message];
                });
                
                window.dispatchEvent(new Event('chat-room-list-refresh'));

                // 현재 채팅방에 들어와 있다면 새 메시지도 읽음 처리
                if (message.id && String(message.memberId) !== String(memberId)) {
                    markMessageAsRead(message.id);
                }
            }
        );

        return () => {
            removeListener();
        };

    }, [chatRoomId]);

    // 채팅방 입장·퇴장 이벤트 수신
    useEffect(() => {
        if (!chatRoomId) return;

        const removeListener = addChatMemberListener(
            (event, receivedRoomId) => {

                // 현재 채팅방의 이벤트만 처리
                if (String(receivedRoomId) !== String(chatRoomId)) return;

                if (!['JOIN', 'LEAVE', 'BAN'].includes(event.type)) return;

                const systemMessage = {
                    id: `system-${crypto.randomUUID()}`,
                    type: 'SYSTEM',
                    content: `${event.memberName}님이 ${
                        event.type === 'JOIN'
                            ? '입장했습니다.'
                            : event.type === 'BAN'
                                ? '강제 퇴장되었습니다.'
                                : '퇴장했습니다.'
                    }`,
                    sortTime: Date.now()
                };

                setSystemMessages((prev) => [...prev, systemMessage]);
            }
        );

        return () => {
            removeListener();
        };

    }, [chatRoomId]);

    // 상대방 Typing 이벤트 수신
    useEffect(() => {
        if (!chatRoomId) return;

        const removeListener = addTypingListener((data, receivedRoomId) => {
            if (String(receivedRoomId) !== String(chatRoomId)) return;

            // 본인 Typing 이벤트 제외
            if (String(data.memberId) === String(memberId)) return;

            // true면 표시, false면 제거
            setIsOtherTyping(data.typing === true);
        });

        return () => {
            removeListener();

            clearTimeout(typingTimerRef.current);

            if (isTypingRef.current) {
                sendTypingStatus(chatRoomId, false);
                isTypingRef.current = false;
            }
        };
    }, [chatRoomId, memberId]);

    // 채팅방 최초 입장 및 메시지 조회 완료 시 최하단으로 즉시 이동
    useLayoutEffect(() => {
        if (isLoading || !chatRoomId) return;

        messagesEndRef.current?.scrollIntoView({
            behavior: 'instant',
            block: 'end'
        });
    }, [chatRoomId, isLoading]);

    // 새 메시지 또는 Typing 이벤트 발생 시 부드럽게 이동
    useEffect(() => {
        if (isLoading) return;

        messagesEndRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'end'
        });
    }, [messages, systemMessages, isOtherTyping, isLoading]);

    // STOMP 메시지 전송
    const handleSendMessage = (e) => {
        e.preventDefault();

        const content = messageInput.trim();

        if (!content || !chatRoomId) return;

        try {

            const isSent = sendChatMessage(chatRoomId, content);

            if (isSent) {
                clearTimeout(typingTimerRef.current);

                sendTypingStatus(chatRoomId, false);
                isTypingRef.current = false;

                setMessageInput('');
                
            } else {
                alert('채팅 서버에 연결되지 않았습니다.');
            }

        } catch (error) {
            console.error('STOMP 메시지 전송 실패:', error);
            alert('메시지 전송에 실패했습니다.');
        }
    };

    const handleInputChange = (e) => {
        const value = e.target.value;

        setMessageInput(value);

        const textarea = e.target;
        const previousHeight = textarea.offsetHeight;

        textarea.style.height = '40px';

        if (value) {
            textarea.style.height =
                `${Math.min(textarea.scrollHeight, 120)}px`;
        }

        const currentHeight = textarea.offsetHeight;

        // 높이가 변경된 경우에만 스크롤 최하단 이동
        if (previousHeight !== currentHeight) {
            requestAnimationFrame(() => {
                messagesEndRef.current?.scrollIntoView({
                    behavior: 'instant',
                    block: 'end'
                });
            });
        }

        // 입력창을 완전히 비우면 Typing 종료
        if (!value.trim()) {
            if (isTypingRef.current) {
                sendTypingStatus(chatRoomId, false);
                isTypingRef.current = false;
            }
            return;
        }

        // 처음 입력할 때만 Typing 시작 전송
        if (!isTypingRef.current) {
            if (sendTypingStatus(chatRoomId, true)) {
                isTypingRef.current = true;
            }
        }
    };

    // 일반 메시지와 시스템 메시지를 발생 시간순으로 정렬
    const displayMessages = [...messages, ...systemMessages]
        .sort((a, b) => {
            const timeA = a.type === 'SYSTEM'
                ? a.sortTime
                : new Date(a.sentAt).getTime();

            const timeB = b.type === 'SYSTEM'
                ? b.sortTime
                : new Date(b.sentAt).getTime();

            return timeA - timeB;
        });

    return (
        <div className={styles.container}>
            <div className={styles.messageList}>

                {isLoading && (
                    <div className={styles.loading}>
                        <img 
                            src='/assets/images/gif/chat-loading.gif'
                            alt='로딩창'
                        />
                    </div>
                )}

                {error && (
                    <p>{error}</p>
                )}


                {!isLoading && !error && displayMessages.map((message) => {
                    // 시스템 메시지인 경우 중앙 정렬
                    if (message.type === 'SYSTEM') {
                        return (
                            <div
                                key={message.id}
                                className={styles.systemMessageRow}
                            >
                                <span className={styles.systemMessage}>
                                    {message.content}
                                </span>
                            </div>
                        );
                    }
                    
                    const isMine = 
                        memberId !== null &&
                        String(message.memberId) === String(memberId);

                    return(
                        // 메시지 창 => 헤더의 id 와 같다면 style을 mine 헤더의 id와 다르다면 other
                        <div 
                            key={message.id}
                            className={`${styles.messageRow} ${
                                isMine ? styles.mine : styles.other
                            }`}
                        >
                            {!isMine && (
                                <img 
                                    src='/assets/images/icons/chat_account_circle.svg'
                                    alt=''
                                    className={styles.avatar}
                                />
                            )}
                            
                            <div className={styles.messageContent}>
                                {!isMine && (
                                    <span className={styles.senderName}>
                                        {message.memberName || '알 수 없음'}
                                    </span>
                                )}

                                <div className={styles.bubble}>
                                    {message.content}
                                </div>

                                <span className={styles.messageTime}>
                                    {message.sentAt
                                        ? new Date(message.sentAt)
                                            .toLocaleTimeString('ko-KR', {
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })
                                        : ''}
                                </span>
                            </div>
                        </div>
                    )
                })}

                {/* [추가] 메시지가 없는 채팅방 */}
                {!isLoading && !error && displayMessages.length === 0 && (
                    <p>아직 메시지가 없습니다.</p>
                )}

                {/* 다른 사람이 메시지를 타이핑하고 있는 경우 애니메이션 */}
                {isOtherTyping && (
                    <div className={`${styles.messageRow} ${styles.other}`}>
                        <img 
                            src='/assets/images/icons/chat_account_circle.svg'
                            alt=''
                            className={styles.avatar}
                        />
                        <div className={styles.messageContent}>
                            <span className={styles.senderName}>
                                상대방
                            </span>

                            <div className={styles.typingBubble}>
                                <span className={styles.typingDot}></span>
                                <span className={styles.typingDot}></span>
                                <span className={styles.typingDot}></span>
                            </div>
                        </div>
                    </div>
                )}
                {/* 스크롤 이동 */}
                <div 
                    ref={messagesEndRef}
                    style={{
                        height: 0,
                        margin: 0,
                        padding: 0,
                        flexShrink: 0
                    }}
                />
            </div>

            <form
                className={styles.inputForm}
                onSubmit={handleSendMessage}
            >
                <textarea
                    placeholder='메시지 입력'
                    value={messageInput}
                    onChange={handleInputChange}
                    className={styles.messageInput}
                    rows={1}
                    onKeyDown={(e) => {
                        // Enter: 메시지 전송
                        // Shift + Enter: 줄바꿈
                        if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                            e.preventDefault();
                            e.currentTarget.form?.requestSubmit();
                        }
                    }}
                />
                <button
                    type='submit'
                    className={styles.sendButton}
                    disabled={!messageInput.trim()}
                    aria-label='메시지 전송'
                >
                    <img 
                        src='/assets/images/icons/chat-send-button.svg'
                        alt='전송'
                    />
                </button>
            </form>
            
        </div>
    );
};

export default ChatRoom;