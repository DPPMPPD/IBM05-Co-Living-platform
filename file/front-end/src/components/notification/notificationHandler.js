import axios from "axios";

// 알림 세부내용 확인
export const handleNotification = async (
    notificationId,
    setSavedAlarms,
    setSelectedNotification,
    onNotificationRead) => {

    try {
        const { data: detail } = await axios.get(
            '/api/community/notification',
            {
                params: {
                    notificationId: notificationId
                }
            }
        );

        setSavedAlarms(prev => {
            const exists = prev.some(alarm => alarm.id === detail.id);

            return exists
                ? prev.map(alarm => alarm.id === detail.id ? detail : alarm)
                : [detail, ...prev];
        });

        // Header 읽음 상태 갱신
        onNotificationRead?.(detail.id);

        // 상세 화면 표시
        setSelectedNotification(detail);

    } catch(err) {
        console.error('알림 상세 조회 실패: ', err)
        throw err;
    }
}

export const handelDeleteNotification = async (
    notificationId,
    setSavedAlarms,
    onNotificationDelete
) => {
    try{
        await axios.delete('/api/community/notification/delete', {
            params: { notificationId }
        });

        // 알림 목록에서 제거
        setSavedAlarms(prev => 
            prev.filter(alarm => alarm.id !== notificationId)
        );

        // 헤더에 실시간 알림 목록에서도 제거
        onNotificationDelete?.(notificationId);

    } catch(err) {
        console.error('알림 삭제 실패: ', err);
    }
};

// 전체 알림 읽음 처리
export const handleAllNotificationRead = async (
    setSavedAlarms,
    onAllNotificationRead
) => {
    try{

        await axios.patch("/api/community/notification/allRead");

        setSavedAlarms(prev => 
            prev.map(alarm => ({
                ...alarm,
                status: 'READ'
            }))
        );

        onAllNotificationRead?.();

    } catch (err) {
        console.error('전체 알림 읽음 처리 실패:', err);
        throw err;
    }
}

// 전체 알림 삭제 처리
export const handleAllNotificationDelete = async (
    setSavedAlarms,
    onAllNotificationDelete
) => {
    try{

        await axios.delete("/api/community/notification/delete/all");

        // 알림 목록 초기화
        setSavedAlarms([]);

        // Header 알림 목록 초기화
        onAllNotificationDelete?.();

    } catch (err) {
        console.error('전체 알림 삭제 실패:', err);
        throw err;
    }
}