import { useState, useEffect } from 'react';
import styles from './ChatButton.module.css'
import ChatOverlay from './ChatOverlay';

const ChatButton = () => {
    
    const[isOpen, setIsOpen] = useState(false);

    // 읽지 않은 메시지 여부
    const [hasUnread, setHasUnread] = useState(false);

    const handelClick = () => {
        setIsOpen(prev => !prev);
    };

    // ChatStompConnection에서 전달하는 이벤트 수신
    useEffect(() => {
        const handleUnreadChange = (event) => {
            setHasUnread(event.detail?.hasUnread === true);
        };

        window.addEventListener('chat-unread-change', handleUnreadChange);

        return () => {
            window.removeEventListener('chat-unread-change', handleUnreadChange);
        };
    }, []);

    return (
        <>
            {/* 채팅 오버레이 */}
            {isOpen && (
                <ChatOverlay
                    onClose={() => setIsOpen(false)}
                />
            )}

            <button
                type='button'
                className={styles['chat-floating-button']}
                onClick={handelClick}
                aria-label={isOpen ? "채팅 닫기" : "채팅 열기"}
                aria-expanded={isOpen}>
                <img 
                    src='/assets/images/icons/chat-logo-button.svg'
                    alt=''
                />

                {hasUnread && (
                    <span className={styles.unreadDot} />
                )}
            </button>
        </>
    );
};

export default ChatButton;