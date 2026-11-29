import React from 'react';

import styles from './NotificationMessageForm.module.css';

const NotificationMessageForm = ({
    selectedMembers,
    setSelectedMembers,
    title,
    setTitle,
    content,
    setContent,
    isSending,
    onBack,
    onClose,
    onSend
}) => {

    // 선택한 수신인 제거
    const handleRemoveMember = memberId => {

        setSelectedMembers(prev =>
            prev.filter(
                member => member.memberId !== memberId
            )
        );
    };

    // 발송 가능 여부
    const canSend =
        selectedMembers.length > 0 &&
        title.trim().length > 0 &&
        content.trim().length > 0 &&
        !isSending;

    return (
        <div className={styles.container}>

            {/* 상단 헤더 */}
            <div className={styles.header}>

                <button
                    type="button"
                    className={styles.backButton}
                    onClick={onBack}
                    disabled={isSending}
                    aria-label="뒤로가기"
                >
                    ‹
                </button>

                <h3>알림 발송</h3>

                <button
                    type="button"
                    className={styles.closeButton}
                    onClick={onClose}
                    disabled={isSending}
                    aria-label="닫기"
                >
                    ×
                </button>

            </div>

            {/* 선택한 수신인 */}
            <div className={styles.recipientArea}>

                <div className={styles.recipientHeader}>
                    <span>선택한 수신인</span>

                    <span className={styles.recipientCount}>
                        {selectedMembers.length}명
                    </span>
                </div>

                <div className={styles.recipientList}>

                    {selectedMembers.length === 0 ? (

                        <p className={styles.empty}>
                            선택한 수신인이 없습니다.
                        </p>

                    ) : (

                        selectedMembers.map(member => (

                            <div
                                key={member.memberId}
                                className={styles.recipientItem}
                            >

                                <div className={styles.iconWrapper}>

                                    <img
                                        src="/assets/images/icons/chat_account_circle.svg"
                                        alt=""
                                        className={styles.memberIcon}
                                    />

                                    <button
                                        type="button"
                                        className={styles.removeButton}
                                        disabled={isSending}
                                        onClick={() =>
                                            handleRemoveMember(
                                                member.memberId
                                            )
                                        }
                                        aria-label={`${member.name} 제거`}
                                    >
                                        <img src='/assets/images/icons/close.svg' alt='' />
                                    </button>

                                </div>

                                <span
                                    className={styles.memberName}
                                    title={member.name}
                                >
                                    {member.name}
                                </span>

                            </div>
                        ))
                    )}

                </div>

            </div>

            {/* 제목 및 내용 입력 */}
            <div className={styles.messageArea}>

                <input
                    type="text"
                    className={styles.titleInput}
                    placeholder="알림 제목을 입력해 주세요."
                    value={title}
                    disabled={isSending}
                    onChange={e => setTitle(e.target.value)}
                    aria-label="알림 제목"
                />

                <textarea
                    className={styles.contentInput}
                    placeholder="알림 내용을 입력해 주세요."
                    value={content}
                    disabled={isSending}
                    onChange={e => setContent(e.target.value)}
                    aria-label="알림 내용"
                />

            </div>

            {/* 하단 발송 버튼 */}
            <div className={styles.footer}>

                <button
                    type="button"
                    className={styles.sendButton}
                    disabled={!canSend}
                    onClick={onSend}
                >
                    {isSending ? '발송 중...' : '알림 발송'}
                </button>

            </div>

        </div>
    );
};

export default NotificationMessageForm;