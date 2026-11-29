import React, { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';

import NotificationBuildingSelect from './NotificationBuildingSelect';
import NotificationMemberSelect from './NotificationMemberSelect';
import NotificationMessageForm from './NotificationMessageForm';
import NotificationCustomAlert from '../alert/NotificationCustomAlert';

import styles from './AdminNotificationSendOverlay.module.css';

const AdminNotificationSendOverlay = ({
    onClose,
    onSuccess
}) => {

    const [step, setStep] = useState('BUILDING');
    const [buildings, setBuildings] = useState([]);
    const [selectedBuilding, setSelectedBuilding] = useState(null);
    const [selectedMembers, setSelectedMembers] = useState([]);
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [isSending, setIsSending] = useState(false);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    // 중복 발송 방지
    const sendingRef = useRef(false);

    // 커스텀 알림창 상태
    const [alertInfo, setAlertInfo] = useState(null);

    // 건물 목록 조회
    useEffect(() => {

        const controller = new AbortController();

        axios.get('/api/housing/admin/buildings/names', {
            signal: controller.signal
        })
            .then(({ data }) => {
                setBuildings(data);
            })
            .catch(e => {
                if (axios.isCancel(e)) return;

                setError(
                    e.response?.data?.message
                    ?? '건물 목록을 불러오지 못했습니다.'
                );
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            });

        return () => controller.abort();

    }, []);

    // 건물 선택
    const handleSelectBuilding = building => {

        // 다른 건물을 선택하면 기존 회원 선택 초기화
        if (selectedBuilding?.buildingId !== building.buildingId) {
            setSelectedMembers([]);
        }

        setSelectedBuilding(building);
        setStep('MEMBER');
    };

    // 알림 발송 전 확인
    const handleConfirmSend = () => {

        if (sendingRef.current || alertInfo) return;

        if (
            selectedMembers.length === 0 ||
            !title.trim() ||
            !content.trim()
        ) {
            return;
        }

        setAlertInfo({
            type: 'CONFIRM',
            title: '알림 발송',
            message: `선택한 ${selectedMembers.length}명의 회원에게 알림을 발송하시겠습니까?`
        });
    };

    // 관리자 알림 발송
    const handleSendNotification = async () => {

        if (sendingRef.current) return;

        if (
            selectedMembers.length === 0 ||
            !title.trim() ||
            !content.trim()
        ) {
            return;
        }

        sendingRef.current = true;
        setIsSending(true);

        // 발송 확인창 닫기
        setAlertInfo(null);

        try {

            const requestDTO = {
                memberIds: selectedMembers.map(
                    member => member.memberId
                ),
                title: title.trim(),
                content: content.trim()
            };

            await axios.post(
                '/api/community/notification/send',
                requestDTO
            );

            // 발송 성공 알림창
            setAlertInfo({
                type: 'SUCCESS',
                title: '알림 발송 완료',
                message: `${selectedMembers.length}명의 회원에게 알림이 정상적으로 발송되었습니다.`
            });

        } catch (e) {

            // 발송 실패 알림창
            setAlertInfo({
                type: 'ERROR',
                title: '알림 발송 실패',
                message:
                    e.response?.data?.message
                    ?? '알림 발송 결과를 확인하지 못했습니다.'
            });

        } finally {

            sendingRef.current = false;
            setIsSending(false);
        }
    };

    // 커스텀 알림창 확인 버튼
    const handleAlertConfirm = () => {

        if (!alertInfo) return;

        switch (alertInfo.type) {

            case 'CONFIRM':
                handleSendNotification();
                break;

            case 'SUCCESS':
                setAlertInfo(null);
                onSuccess();
                break;

            case 'ERROR':
                setAlertInfo(null);
                break;

            default:
                setAlertInfo(null);
        }
    };

    const handleClose = () => {

        // 발송 중이거나 알림창이 열려 있으면 닫기 방지
        if (sendingRef.current || alertInfo) return;

        onClose();
    };

    return createPortal(
        <div
            className={styles.backdrop}
            onClick={handleClose}
        >
            <div
                className={styles.overlay}
                role="dialog"
                aria-modal="true"
                aria-label="알림 발송"
                onClick={e => e.stopPropagation()}
            >

                {/* 건물 선택 */}
                {step === 'BUILDING' && (
                    <NotificationBuildingSelect
                        buildings={buildings}
                        isLoading={isLoading}
                        error={error}
                        onSelect={handleSelectBuilding}
                        onClose={onClose}
                    />
                )}

                {/* 멤버 선택 */}
                {step === 'MEMBER' && (
                    <NotificationMemberSelect
                        selectedBuilding={selectedBuilding}
                        buildings={buildings}
                        selectedMembers={selectedMembers}
                        setSelectedMembers={setSelectedMembers}
                        onBack={() => setStep('BUILDING')}
                        onNext={() => setStep('MESSAGE')}
                    />
                )}

                {/* 메시지 작성 및 발송 */}
                {step === 'MESSAGE' && (
                    <NotificationMessageForm
                        selectedMembers={selectedMembers}
                        setSelectedMembers={setSelectedMembers}
                        title={title}
                        setTitle={setTitle}
                        content={content}
                        setContent={setContent}
                        isSending={isSending}
                        onBack={() => setStep('MEMBER')}
                        onClose={handleClose}
                        onSend={handleConfirmSend}
                    />
                )}

                {/* 커스텀 알림창 */}
                {alertInfo && (
                    <NotificationCustomAlert
                        alertInfo={alertInfo}
                        onConfirm={handleAlertConfirm}
                        onCancel={() => setAlertInfo(null)}
                    />
                )}

            </div>
        </div>,
        document.body
    );
};

export default AdminNotificationSendOverlay;