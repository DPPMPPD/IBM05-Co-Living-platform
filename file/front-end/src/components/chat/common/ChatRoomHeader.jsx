import styles from './ChatHeader.module.css'

const ChatRoomHeader = ({ onClose, onMenuClick, roomName, roomType }) => {
    
    const handelMenuClick = () => {
        if(!isLoggedIn) {
            alert('로그인 후 이용할 수 있습니다.');
            return;
        }

        onMenuClick?.();

    }
    
    return (
        <header className={`${styles['chat-header']} ${styles['chat-room-header']}`}>

            {/* 햄버거 메뉴(비회원 표시X) */}
            
            <button 
                type='button'
                className={styles['chat-header-menu']}
                onClick={onMenuClick}
                aria-label='채팅 메뉴'
            >
                <img
                    src='/assets/images/icons/menu.svg'
                    alt=''
                />
            </button>

            {/* 중앙 텍스트 */}
            <span
                className={styles['chat-room-header-title']}
                title={roomName || 'TRUSTY CHAT'}
            >
                {roomName ? (
                    roomType === 'PUBLIC' ? (
                        <span className={styles['public-room-title']}>
                            <span>
                                {roomName.replace(/공용\s*채팅방$/, '').trim()}
                            </span>
                            <span>공용 채팅방</span>
                        </span>
                    ) : (
                        roomName.length > 10
                            ? `${roomName.slice(0, 10)}\n${roomName.slice(10)}`
                            : roomName
                    )
                ) : (
                    'TRUSTY CHAT'
                )}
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

export default ChatRoomHeader;