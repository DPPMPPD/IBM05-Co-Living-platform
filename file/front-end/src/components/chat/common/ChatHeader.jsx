import React from 'react';
import styles from './ChatHeader.module.css'

const ChatHeader = ( {onClose, isLoggedIn }) => {
    
    const handelMenuClick = () => {
        if(!isLoggedIn) {
            alert('로그인 후 이용할 수 있습니다.');
            return;
        }

        onMenuClick?.();

    }
    
    return (
        <header className={styles['chat-header']}>

            {/* 중앙 텍스트 */}
            <span className={styles['chat-header-title']}>
                TRUSTY CHAT
            </span>

            {/* 닫기 버튼 */}
            <button
                type='button'
                className={styles['chat-header-close']}
                onClick={onClose}
                aria-label='채팅 닫기'>
                <img 
                    src='/assets/images/icons/close.svg'
                    alt=''
                />
            </button>

        </header>
    );
};

export default ChatHeader;