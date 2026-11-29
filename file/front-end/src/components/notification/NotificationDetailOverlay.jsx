import styles from './NotificationOverlay.module.css'

const NotificationDetailOverlay = ({ 
    notification,
    onBack,
    onDetailClick
}) => {
    
    if(!notification) return null;
    
    return (
        <div className={styles.detailContainer}>

            {/* 상세 알림 헤더 */}
            <div className={styles.detailHeader}>
                <button
                    type="button"
                    className={styles.backBtn}
                    onClick={onBack}
                    aria-label="알림 목록으로 돌아가기"
                >
                    ←
                </button>

                <h3>알림 상세</h3>
            </div>

            {/* 상세 알림 내용 */}
            <div className={styles.detailBody}>

                <h4 className={styles.detailTitle}>
                    {notification.title}
                </h4>

                <span className={styles.detailDate}>
                    {notification.createdAt
                        ? new Date(notification.createdAt)
                            .toLocaleString('ko-KR')
                        : ''}
                </span>

                <div className={styles.detailContent}>
                    {notification.content}
                </div>
                
                {/* 관리자 직접 발송 알림 시 자세히 보기 X */}
                {notification.type !== 'ETC' && (
                    <button
                        type='button'
                        className={styles.detailLink}
                        onClick={onDetailClick}
                    >
                        자세히 보기 →
                    </button>
                )}

            </div>
        </div>
    );
};

export default NotificationDetailOverlay;