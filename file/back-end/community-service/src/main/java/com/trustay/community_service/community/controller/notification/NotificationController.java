package com.trustay.community_service.community.controller.notification;

import com.trustay.community_service.community.dto.notification.AdminNotificationListResDTO;
import com.trustay.community_service.community.dto.notification.AdminNotificationResponseDTO;
import com.trustay.community_service.community.dto.notification.AdminNotificationsRequestDTO;
import com.trustay.community_service.community.dto.notification.NotificationsResponseDTO;
import com.trustay.community_service.community.service.notification.NotificationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/community")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    // 삭제처리 되지 않은 알림 전체 조회
    @GetMapping("/notification/list")
    public ResponseEntity<List<NotificationsResponseDTO>> getAllNotifications(
            @RequestHeader("X-MEMBER-ID") Long memberId
    ) {

        List<NotificationsResponseDTO> responseDTOList =
                notificationService.getAllNotifications(memberId);

        return ResponseEntity.ok(responseDTOList);
    }

    // 특정알림 조회
    @GetMapping("/notification")
    public ResponseEntity<NotificationsResponseDTO> getNotification(
            @RequestHeader("X-MEMBER-ID") Long memberId,
            @RequestParam String notificationId
    ) {
        NotificationsResponseDTO dto =
                notificationService.getNotification(memberId, notificationId);

        return ResponseEntity.ok(dto);
    }

    // 알림 전체 읽음 처리
    @PatchMapping("/notification/allRead")
    public ResponseEntity<?> readAllNotifications(
            @RequestHeader("X-MEMBER-ID") Long memberId
    ) {

        notificationService.readAllNotifications(memberId);

        return ResponseEntity.ok(memberId + "번 회원 전체 읽음처리 완료");
    }

    // 알림 삭제
    @DeleteMapping("/notification/delete")
    public ResponseEntity<?> deleteNotification(
            @RequestHeader("X-MEMBER-ID") Long memberId,
            @RequestParam String notificationId
    ) {
        notificationService.deleteNotification(memberId, notificationId);

        return ResponseEntity.noContent().build();
    }

    // 모든 알림 삭제
    @DeleteMapping("/notification/delete/all")
    public ResponseEntity<?> deleteAllNotification(
            @RequestHeader("X-MEMBER-ID") Long memberId
    ) {
        notificationService.deleteAllNotification(memberId);

        return ResponseEntity.noContent().build();
    }

    // [관리자] 직접 알림 발송
    @PostMapping("/notification/send")
    public ResponseEntity<AdminNotificationResponseDTO> sendNotification(
            @RequestHeader("X-MEMBER-ID") Long adminId,
            @RequestHeader("X-MEMBER-ROLE") String role,
            @Valid @RequestBody AdminNotificationsRequestDTO requestDTO
    ) {

        AdminNotificationResponseDTO dto =
                notificationService.sendNotification(adminId, role, requestDTO);

        return ResponseEntity.ok(dto);
    }

    // [관리자] 전체 발송 알림 조회
    @GetMapping("/admin/notifications")
    public ResponseEntity<Page<AdminNotificationListResDTO>>
    getAllNotificationList(
            @RequestHeader("X-MEMBER-ROLE") String role,
            @RequestParam(defaultValue = "1") int page
    ) {

        return ResponseEntity.ok(
                notificationService.getAllNotificationList(role, page)
        );
    }
}
