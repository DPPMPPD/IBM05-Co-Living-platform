import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NotificationItem from './NotificationItem';
import NotificationDetailOverlay from './NotificationDetailOverlay';
import { 
    handleNotification,
    handelDeleteNotification,
    handleAllNotificationRead,
    handleAllNotificationDelete
} from './notificationHandler';
import styles from './NotificationOverlay.module.css';
import axios from 'axios';

const NotificationOverlay = ({ 
    alarms = [],
    onClose,
    onNotificationRead,
    onNotificationDelete,
    onAllNotificationRead,
    onAllNotificationDelete,
    isSoundEnabled,
    onToggleNotificationSound
}) => {
    const navigate = useNavigate();

    const [savedAlarms, setSavedAlarms] = useState([]);
    const [selectedNotification, setSelectedNotification] = useState(null);
    const [isSettingIsOpen, setIsSettingIsOpen] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
    const [alertMessage, setAlertMessage] = useState('');

    const handleNotificationClick = async (notification) => {
        try{
            await handleNotification(
                notification.id,
                setSavedAlarms,
                setSelectedNotification,
                onNotificationRead
            )
        } catch(err) {
            setAlertMessage('알림 상세 내용을 불러오지 못했습니다.');
        }
    };
    
    // 전체 읽음 버튼 클릭
    const handleAllReadClick = async() => {
        if(isProcessing) return;

        setIsProcessing(true);

        try{
            await handleAllNotificationRead(
                setSavedAlarms,
                onAllNotificationRead
            );

            setIsSettingIsOpen(false);

        } catch (err) {
            alert("전체 알림 읽음 처리에 실패했습니다.");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleAllDeleteClick = async () => {
        if(isProcessing || !isDeleteConfirmOpen) return;

        setIsProcessing(true);

        try {
            await handleAllNotificationDelete(
                setSavedAlarms,
                onAllNotificationDelete
            );

            setIsDeleteConfirmOpen(false);
            setIsSettingIsOpen(false);
        } catch (error) {
            alert('전체 알림 삭제에 실패했습니다.');
        } finally {
            setIsProcessing(false);
        }
    }

    const handleDetailClick = () => {

        if(!selectedNotification) return;
        
        switch (selectedNotification.type) {
            case 'CONTRACT':
                navigate('/mypage/contract')
                break;

            case 'PAYMENT':
                navigate('/mypage/total-amount')
                break;

            case 'NOTICE':
                navigate('/notice', {
                    state: {
                        noticeId: selectedNotification.refId
                    }
                });

                onClose?.();
                break;

            case 'RESERVATION':
                navigate('/facilities', {
                    state: {
                        scrollTo: 'my-reservation'
                    }
                });

                onClose?.();
                break;

            default:
                break;
        }
    };

    // 기존 알림 조회
    useEffect(() => {
        let cancelled = false;

        const fetchNotifications = async () => {
            try{
                const response = await axios.get(
                    '/api/community/notification/list'
                );

                if (!cancelled) {
                    setSavedAlarms(response.data);
                }
            } catch (err) {
                console.error('알림 조회 실패: ', err);
            }

            
        };

        fetchNotifications();

        return () => {
            cancelled = true;
        };
    }, []);

    const notificationMap = new Map();

    // STOMP 실시간 알림
    alarms.forEach(alarm => {
        notificationMap.set(alarm.id, alarm);
    });

    // REST 조회 및 읽음 처리된 알림을 우선 적용
    savedAlarms.forEach(alarm => {
        notificationMap.set(alarm.id, alarm);
    })

    const notifications = Array.from(notificationMap.values())
        .sort((a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        );

    const hasUnreadNotification = notifications.some(
        notification => notification.status === 'UNREAD'
    );

    return (
        <div className={styles.overlay}>

            {selectedNotification ? (
                // 알림 상세 화면
                <NotificationDetailOverlay
                    notification={selectedNotification}
                    onBack={() => setSelectedNotification(null)}
                    onDetailClick={handleDetailClick}
                />
            ) : (
                <>
                    {/* 알림센터 헤더 */}
                    <div className={styles.header}>
                        <h3>알림센터</h3>

                        <button
                            type="button"
                            className={styles.settingsBtn}
                            aria-label="알림 설정"
                            aria-expanded={isSettingIsOpen}
                            onClick={() => {
                                setIsSettingIsOpen(prev => !prev)
                            }}
                        >
                            <img
                                src="/assets/images/icons/notification-settings.svg"
                                alt=""
                            />
                        </button>

                        {/* 알림 설정 메뉴 */}
                        {isSettingIsOpen && (
                            <div className={styles.settingsMenu}>

                                <button
                                    type='button'
                                    className={styles.settingsMenuItem}
                                    onClick={handleAllReadClick}
                                    disabled={isProcessing || !hasUnreadNotification}
                                >
                                    전체 읽음
                                </button>

                                <button
                                    type='button'
                                    className={styles.settingsMenuItem}
                                    onClick={() => {
                                        setIsSettingIsOpen(false);
                                        setIsDeleteConfirmOpen(true);
                                    }}
                                    disabled={isProcessing || notifications.length === 0}
                                >
                                    전체 삭제
                                </button>

                                {/* 알림음 ON/OFF */}
                                <button
                                    type="button"
                                    className={`${styles.settingsMenuItem} ${styles.soundToggleBtn}`}
                                    onClick={onToggleNotificationSound}
                                    aria-pressed={isSoundEnabled}
                                    aria-label="알림음 설정"
                                >
                                    <span>알림음</span>

                                    <div className={styles.soundToggleGroup}>
                                        <span
                                            className={`${styles.soundToggleText} ${
                                                isSoundEnabled ? styles.soundTextOn : ''
                                            }`}
                                        >
                                            {isSoundEnabled ? 'ON' : 'OFF'}
                                        </span>

                                        <div
                                            className={`${styles.soundSwitch} ${
                                                isSoundEnabled ? styles.soundSwitchOn : ''
                                            }`}
                                        >
                                            <span className={styles.soundSwitchThumb} />
                                        </div>
                                    </div>
                                </button>

                            </div>
                        )}
                    </div>

                    {/* 알림 목록 */}
                    <div className={styles.list}>
                        {notifications.length === 0 ? (
                            <div className={styles.empty}>
                                알림이 없습니다.
                            </div>
                        ) : (
                            notifications.map(notification => (
                                <NotificationItem
                                    key={notification.id}
                                    notification={notification}
                                    onClick={handleNotificationClick}
                                    onRemove={(notification) => 
                                        handelDeleteNotification(
                                            notification.id,
                                            setSavedAlarms,
                                            onNotificationDelete
                                        )
                                    }
                                />
                            ))
                        )}
                    </div>
                </>
            )}

            {/* 전체 삭제 확인창 */}
            {isDeleteConfirmOpen && (
                <div className={styles.dialogBackdrop}>
                    <div className={styles.dialog}>
                        <h4 className={styles.dialogTitle}>
                            전체 알림 삭제
                        </h4>

                        <p className={styles.dialogMessage}>
                            모든 알림을 삭제하시겠습니까?
                            <br />
                            삭제된 알림은 복구할 수 없습니다.
                        </p>

                        <div className={styles.dialogActions}>
                            <button
                                type="button"
                                className={styles.dialogCancelBtn}
                                onClick={() => setIsDeleteConfirmOpen(false)}
                                disabled={isProcessing}
                            >
                                취소
                            </button>

                            <button
                                type="button"
                                className={styles.dialogConfirmBtn}
                                onClick={handleAllDeleteClick}
                                disabled={isProcessing}
                            >
                                {isProcessing ? '삭제 중...' : '삭제'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* 안내 및 오류 메시지 */}
            {alertMessage && (
                <div className={styles.dialogBackdrop}>
                    <div className={styles.dialog}>
                        <h4 className={styles.dialogTitle}>
                            알림
                        </h4>

                        <p className={styles.dialogMessage}>
                            {alertMessage}
                        </p>

                        <div className={styles.dialogActions}>
                            <button
                                type="button"
                                className={styles.dialogConfirmBtn}
                                onClick={() => setAlertMessage('')}
                            >
                                확인
                            </button>
                        </div>
                    </div>
                </div>
            )}


        </div>
    );
};

export default NotificationOverlay;