import React, { useEffect, useState } from 'react';
import axios from 'axios';
import styles from './AdminNotificationList.module.css';
import AdminNotificationSendOverlay from './overlay/AdminNotificationSendOverlay';
import NotificationMemberSelect from './overlay/NotificationMemberSelect';

const AdminNotificationList = () => {

    const [notifications, setNotifications] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);

    const [isSendOverlayOpen, setIsSendOverlayOpen] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    // 관리자 발송 알림 목록 조회
    useEffect(() => {

        axios.get('/api/community/admin/notifications', {
            params: {
                page
            }
        })
            .then(({ data }) => {
                setNotifications(data.content);
                setTotalPages(data.totalPages);
            })
            .catch(e => alert(
                e.response?.data?.message
                ?? '알림 발송 목록을 불러오지 못했습니다.'
            ));

    }, [page, refreshKey]);

    // 페이지 그룹당 표시할 번호 개수
    const pageGroupSize = 5;

    // 현재 페이지 그룹의 시작 번호
    const startPage =
        Math.floor((page - 1) / pageGroupSize)
        * pageGroupSize + 1;

    // 현재 페이지 그룹의 마지막 번호
    const endPage = Math.min(
        startPage + pageGroupSize - 1,
        totalPages
    );

    // 표시할 페이지 번호 목록
    const pageNumbers = Array.from(
        { length: Math.max(0, endPage - startPage + 1) },
        (_, i) => startPage + i
    );

    return (
        <div className={styles.container}>

            {/* 상단 제목 및 발송 버튼 */}
            <div className={styles.header}>
                <h2>알림 발송 관리</h2>

                <button
                    type="button"
                    className={styles.sendButton}
                    onClick={() => setIsSendOverlayOpen(true)}
                >
                    알림 발송
                </button>
            </div>

            {/* 알림 발송 목록 */}
            <div className={styles.listwrap}>
                <table className={styles.n_table}>
                    <thead>
                        <tr>
                            <th>번호</th>
                            <th>발송 날짜 시간</th>
                            <th>제목</th>
                            <th>수신인</th>
                            <th>읽음</th>
                            <th>발송인</th>
                        </tr>
                    </thead>

                    <tbody>
                        {notifications.length === 0 ? (
                            <tr>
                                <td colSpan={6}>
                                    발송된 알림이 없습니다.
                                </td>
                            </tr>
                        ) : (
                            notifications.map(notification => (
                                <tr key={notification.num}>

                                    <td>{notification.num}</td>

                                    <td>
                                        {notification.sentAt
                                            ?.replace('T', ' ')
                                            .slice(0, 19)}
                                    </td>

                                    <td>{notification.title}</td>

                                    <td>{notification.recipient}</td>

                                    <td>
                                        <div className={styles.readStatus}>

                                            {/* 읽음 수 */}
                                            <span
                                                className={
                                                    notification.recipientCount > 0 &&
                                                    notification.readCount === notification.recipientCount
                                                        ? styles.readComplete
                                                        : styles.readCount
                                                }
                                            >
                                                {notification.readCount}
                                                {' / '}
                                                {notification.recipientCount}
                                            </span>

                                            {/* 읽음 진행률 */}
                                            <div className={styles.progressBar}>
                                                <div
                                                    className={styles.progressFill}
                                                    style={{
                                                        width: `${
                                                            notification.recipientCount > 0
                                                                ? Math.min(
                                                                    100,
                                                                    (notification.readCount /
                                                                        notification.recipientCount) * 100
                                                                )
                                                                : 0
                                                        }%`
                                                    }}
                                                />
                                            </div>

                                        </div>
                                    </td>

                                    <td>{notification.sendBy}</td>

                                </tr>
                            ))
                        )}
                    </tbody>
                </table>

                {/* 페이지네이션 */}
                <div className={styles.pagination}>

                    {/* 이전 페이지 그룹 */}
                    <button
                        type="button"
                        className={styles.pageArrow}
                        disabled={startPage === 1}
                        onClick={() => setPage(startPage - pageGroupSize)}
                        aria-label="이전 페이지 그룹"
                    >
                        ‹
                    </button>

                    {/* 페이지 번호 */}
                    {pageNumbers.map(number => (
                        <button
                            type="button"
                            key={number}
                            className={number === page ? styles.active : ''}
                            onClick={() => setPage(number)}
                        >
                            {number}
                        </button>
                    ))}

                    {/* 다음 페이지 그룹 */}
                    <button
                        type="button"
                        className={styles.pageArrow}
                        disabled={endPage >= totalPages}
                        onClick={() => setPage(startPage + pageGroupSize)}
                        aria-label="다음 페이지 그룹"
                    >
                        ›
                    </button>

                </div>
            </div>
            {/* 알림 발송 오버레이 */}
            {isSendOverlayOpen && (
                <AdminNotificationSendOverlay
                    onClose={() => setIsSendOverlayOpen(false)}
                    onSuccess={() => {
                        setIsSendOverlayOpen(false);
                        setPage(1);
                        setRefreshKey(prev => prev + 1);
                    }}
                />
            )}
        </div>
    );
};

export default AdminNotificationList;