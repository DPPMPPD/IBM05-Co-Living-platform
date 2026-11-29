package com.trustay.community_service.community.repository.notification;

import com.trustay.community_service.community.entity.notification.Notifications;
import com.trustay.community_service.community.enums.notification.NotificationStatus;
import org.bson.types.ObjectId;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface NotificationRepository extends MongoRepository<Notifications, ObjectId> {

    // 삭제되지 않은 알림 전체 조회 - 내림차순
    List<Notifications> findByMemberIdAndIsDeletedOrderByCreatedAtDesc(
            Long memberId,
            Boolean isDeleted
    );

    // 알림상세조회
    Optional<Notifications> findByIdAndMemberIdAndIsDeleted(
            ObjectId id,
            Long memberId,
            Boolean isDeleted

    );

    // 특정 이용자의 읽지 않은 알림 전체 조회 - 이후 전체 읽음 처리
    List<Notifications> findByMemberIdAndIsDeletedAndStatusOrderByCreatedAtDesc(
            Long memberId,
            Boolean isDeleted,
            NotificationStatus status
    );

    Boolean existsByEventId(String eventId);

    // 관리자 발송 알림의 읽은 회원 수 조회
    long countByNotificationHistoryIdAndStatus(
            ObjectId notificationHistoryId,
            NotificationStatus status
    );

}
