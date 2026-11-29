import React from 'react';

import styles from './NotificationCustomAlert.module.css';

const NotificationCustomAlert = ({
    alertInfo,
    onConfirm,
    onCancel
}) => {

    if (!alertInfo) return null;

    const isConfirm = alertInfo.type === 'CONFIRM';
    const isSuccess = alertInfo.type === 'SUCCESS';
    const isError = alertInfo.type === 'ERROR';

    return (
        <div
            className={styles.backdrop}
            onClick={e => e.stopPropagation()}
        >

            <div
                className={styles.alertBox}
                role="alertdialog"
                aria-modal="true"
                aria-label={alertInfo.title}
            >

                {/* 상태 아이콘 */}
                <div
                    className={`
                        ${styles.alertIcon}
                        ${isError ? styles.errorIcon : ''}
                        ${isSuccess ? styles.successIcon : ''}
                    `}
                >
                    {isSuccess ? '✓' : isError ? '!' : '?'}
                </div>

                {/* 제목 */}
                <h3 className={styles.title}>
                    {alertInfo.title}
                </h3>

                {/* 내용 */}
                <p className={styles.message}>
                    {alertInfo.message}
                </p>

                {/* 하단 버튼 */}
                <div className={styles.actions}>

                    {isConfirm && (
                        <button
                            type="button"
                            className={styles.cancelButton}
                            onClick={onCancel}
                        >
                            취소
                        </button>
                    )}

                    <button
                        type="button"
                        className={styles.confirmButton}
                        onClick={onConfirm}
                    >
                        {isConfirm ? '발송' : '확인'}
                    </button>

                </div>

            </div>

        </div>
    );
};

export default NotificationCustomAlert;