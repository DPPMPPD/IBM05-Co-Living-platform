import React from 'react';
import styles from './NotificationOverlay.module.css';

const formatNotificationDate = (createdAt) => {
    if (!createdAt) return '';

    const date = new Date(createdAt);

    if (Number.isNaN(date.getTime())) return '';

    const now = new Date();
    
    // 알림 전송 날짜 확인
    const isToday =
        date.getFullYear() === now.getFullYear() &&
        date.getMonth() === now.getMonth() &&
        date.getDate() === now.getDate();

    if (isToday) {
        const period = date.getHours() < 12 ? '오전' : '오후';
        const hour = date.getHours() % 12 || 12;
        const minute = String(date.getMinutes()).padStart(2, '0');

        return `오늘 ${period} ${hour}:${minute}`;
    }

    return `${date.getMonth() + 1}월 ${date.getDate()}일`;
};

const NotificationItem = ({ notification, onClick, onRemove }) => {
    return (
        <div className={styles.item}>
            <button
                type="button"
                className={styles.itemMain}
                onClick={() => onClick(notification)}
            >
                <div className={styles.itemTitleRow}>
                    <strong className={styles.itemTitle}>
                        {notification.title}
                    </strong>

                    <span className={styles.date}>
                        {formatNotificationDate(notification.createdAt)}
                    </span>

                    {notification.status === 'UNREAD' && (
                        <span className={styles.unreadDot} />
                    )}
                </div>

                <p className={styles.itemContent}>
                    {notification.content?.lenght > 30
                        ? `${notification.content.slice(0,30)}...`
                        : notification.content
                    }
                </p>
            </button>

            <button
                type="button"
                className={styles.itemRemove}
                onClick={() => onRemove?.(notification)}
                aria-label={`${notification.title} 알림 삭제`}
            >
                x
            </button>
        </div>
    );
};

export default NotificationItem;