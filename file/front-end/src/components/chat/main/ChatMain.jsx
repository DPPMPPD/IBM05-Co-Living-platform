import React from 'react';
import styles from './ChatMain.module.css' 

const ChatMain = ({isLoggedIn, onNavigate}) => {
    return (
        <div className={styles['chat-main']}>
            <div className={styles['chat-main-logo']}>
                <img 
                    src='/assets/images/logo/trustay-logo.svg'
                    alt='TRUSTAY'
                />
            </div>

            {/* 환영 문구 */}
            <div className={styles['chat-main-welcome']}>
                <p>안녕하세요!</p>
                <p>
                    <span>TRUSTAY</span> 커뮤니티 존에<br />
                    오신 걸 환영합니다!
                </p>
            </div>

            {/* 서비스 안내 */}
            <div className={styles['chat-main-service-title']}>
                <span className={styles['chat-main-triangle']}>▶</span>
                어떤 서비스가 필요하신가요?
            </div>

            {/* 서비스 버튼(오버레이창 변경) */}
            <div className={styles['chat-main-buttons']}>
                <button
                    type='button'
                    className={styles['chat-main-button']}
                    onClick={() => onNavigate('AI-VISITOR')}
                >
                    예비 입주민 도우미 AI 챗봇
                </button>
                
                <button 
                    type="button"
                    className={styles["chat-main-button"]}
                    disabled={!isLoggedIn}
                    onClick={() => onNavigate('AI-RESIDENT')}
                >
                    입주민 도우미 AI 챗봇
                </button>

                <button 
                    type="button"
                    className={styles["chat-main-button"]}
                    disabled={!isLoggedIn}
                    onClick={() => onNavigate('GROUP-CHAT')}
                >
                    입주민 그룹 채팅방
                </button>
                    
                
            </div>

        </div>
    );
};

export default ChatMain;