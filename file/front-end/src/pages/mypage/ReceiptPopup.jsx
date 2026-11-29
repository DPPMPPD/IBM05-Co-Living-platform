import React from 'react';
import styles from './ReceiptPopup.module.css';

// 오늘을 '2026년 11월 6일' 모양으로 (영수증 발급일)
const todayKr = () => {
    const d = new Date();
    return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
};

// 결제 영수증 팝업
// 쓰는 곳에서 넘겨줄 것: payNo, billNo, content, amount, method, approvalNo, paidAt, onClose
const ReceiptPopup = ({ payNo, billNo, content, amount, method, approvalNo, paidAt, onClose }) => {
    const rows = [
        { label: '결제 ID',   value: payNo },
        { label: '청구서 ID', value: billNo },
        { label: '결제 내용', value: content },
        { label: '결제 금액', value: `${Number(amount).toLocaleString()}원`, big: true },
        { label: '결제 수단', value: method },
        { label: '승인번호',  value: approvalNo || '-' },
        { label: '결제 일시', value: paidAt },
    ];

    return (
        <div className={styles.backdrop} onClick={onClose}>
            <div className={`${styles.popup} ${styles.receiptPop}`} onClick={e => e.stopPropagation()}>
                <div className={styles.logo}>
                    <img src="/assets/images/logo/trustay_logo.png" alt="Trustay" />
                </div>
                <p className={styles.title}>결제 영수증</p>

                <div className={styles.list}>
                    {rows.map(r => (
                        <div key={r.label} className={styles.row}>
                            <span className={styles.label}>{r.label}</span>
                            <span className={r.big ? styles.bigValue : styles.value}>{r.value}</span>
                        </div>
                    ))}
                </div>

                <p className={styles.date}>{todayKr()}</p>
            </div>
        </div>
    );
};

export default ReceiptPopup;