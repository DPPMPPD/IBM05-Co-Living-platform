package com.trustay.community_service.community.service.notification;

import com.trustay.community_service.common.exception.BusinessException;
import com.trustay.community_service.common.exception.ErrorCode;
import com.trustay.community_service.common.service.FeignToMemberService;
import com.trustay.community_service.community.controller.notification.NotificationStompPublisher;
import com.trustay.community_service.community.dto.member.MemberInfoResponseDTO;
import com.trustay.community_service.community.dto.notification.*;
import com.trustay.community_service.community.entity.notice.Notices;
import com.trustay.community_service.community.entity.notification.NotificationHistories;
import com.trustay.community_service.community.entity.notification.Notifications;
import com.trustay.community_service.community.enums.contract.ContractType;
import com.trustay.community_service.community.enums.notification.NotificationStatus;
import com.trustay.community_service.community.enums.notification.NotificationType;
import com.trustay.community_service.community.repository.notification.NotificationHistoryRepository;
import com.trustay.community_service.community.repository.notification.NotificationRepository;
import com.trustay.community_service.facility.entity.FacilityReservation;
import com.trustay.community_service.facility.entity.ReservationStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bson.types.ObjectId;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Collectors;

@Service
@Slf4j
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final NotificationStompPublisher notificationStompPublisher;
    private final FeignToMemberService memberService;
    private final NotificationHistoryRepository notificationHistoryRepository;

    // 삭제처리 되지 않은 알림 전체 조회
    public List<NotificationsResponseDTO> getAllNotifications(
            Long memberId
    ) {

        if(memberId == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND_MEMBER);
        }

        List<Notifications> notifications =
                notificationRepository.findByMemberIdAndIsDeletedOrderByCreatedAtDesc(
                        memberId,
                        Boolean.FALSE);

        return notifications.stream()
                .map(NotificationsResponseDTO::from)
                .toList();
    }

    // 특정알림 조회
    public NotificationsResponseDTO getNotification(
            Long memberId,
            String reqId
    ) {

        if(memberId == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND_MEMBER);
        }

        // ID 검증
        if (reqId == null || !ObjectId.isValid(reqId)) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST);
        }

        ObjectId id = new ObjectId(reqId);

        // 알림 존재여부 검증
        Notifications notification = notificationRepository
                .findByIdAndMemberIdAndIsDeleted(
                        id,
                        memberId,
                        Boolean.FALSE
                ).orElseThrow(() -> new BusinessException(ErrorCode.NOTIFICATION_NOT_FOUND));

        // 알림 읽음처리
        notification.read();

        notificationRepository.save(notification);

        return NotificationsResponseDTO.from(notification);
    }

    // 알림 전체 읽음 처리
    public void readAllNotifications(Long memberId) {

        if(memberId == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND_MEMBER);
        }

        // 읽지 않은 알림 전체 조회
        List<Notifications> notifications = notificationRepository
                .findByMemberIdAndIsDeletedAndStatusOrderByCreatedAtDesc(
                        memberId,
                        Boolean.FALSE,
                        NotificationStatus.UNREAD
                );

        // 읽지 않은 알림이 없을 경우 return
        if(notifications.isEmpty()) {
            return;
        }

        notifications.forEach(Notifications::read);

        notificationRepository.saveAll(notifications);
    }

    // 알림 삭제
    public void deleteNotification(
            Long memberId,
            String reqId
    ) {

        if(memberId == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND_MEMBER);
        }

        // ID 검증
        if (reqId == null || !ObjectId.isValid(reqId)) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST);
        }

        ObjectId id = new ObjectId(reqId);

        // 알림 조회 및 존재여부 검증
        Notifications notification = notificationRepository
                .findByIdAndMemberIdAndIsDeleted(
                        id,
                        memberId,
                        Boolean.FALSE
                ).orElseThrow(() -> new BusinessException(ErrorCode.NOTIFICATION_NOT_FOUND));

        // 알림 삭제상태 처리
        notification.delete();

        notificationRepository.save(notification);
    }

    // 모든 알림 삭제
    public void deleteAllNotification(
            Long memberId
    ) {

        if(memberId == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND_MEMBER);
        }

        // 삭제되지 않은 알림 전체조회
        List<Notifications> notifications = notificationRepository
                .findByMemberIdAndIsDeletedOrderByCreatedAtDesc(
                        memberId,
                        Boolean.FALSE
                );

        if(notifications.isEmpty()) {
            return;
        }

        // 알림 전체 삭제
        notifications.forEach(Notifications::delete);

        notificationRepository.saveAll(notifications);

    }

    // [관리자] 직접 알림 발송
    @Transactional
    public AdminNotificationResponseDTO sendNotification(
            Long adminId,
            String role,
            AdminNotificationsRequestDTO requestDTO
    ) {

        // 관리자 권한 확인
        if (!"ADMIN".equals(role)) {
            throw new BusinessException(ErrorCode.FORBIDDEN_ADMIN_ONLY);
        }

        // 수신 대상 검증
        if (requestDTO.memberIds() == null
                || requestDTO.memberIds().isEmpty()) {
            throw new BusinessException(ErrorCode.NOT_FOUND_MEMBER);
        }

        // 중복 회원 제거
        List<Long> memberIds = requestDTO.memberIds().stream()
                .distinct()
                .toList();

        // 활성 회원 목록 조회
        List<MemberInfoResponseDTO> members =
                memberService.getAllActiveMember(role);

        // 회원 ID를 기준으로 회원 정보 매핑
        Map<Long, MemberInfoResponseDTO> memberMap =
                members.stream()
                        .collect(Collectors.toMap(
                                MemberInfoResponseDTO::memberId,
                                member -> member,
                                (a, b) -> a
                        ));

        // 발송 대상 회원 존재 여부 검증
        for (Long memberId : memberIds) {
            if (memberId == null || !memberMap.containsKey(memberId)) {
                throw new BusinessException(ErrorCode.NOT_FOUND_MEMBER);
            }
        }

        // 대표 수신인 이름 조회
        String firstRecipientName =
                memberMap.get(memberIds.getFirst()).name();

        // 수신인 문자열 생성
        String recipient = memberIds.size() == 1
                ? firstRecipientName
                : firstRecipientName + " 외 "
                + (memberIds.size() - 1) + "명";

        // 발송인 이름 조회
        String sendBy = memberService.getMemberInfo(adminId).name();

        NotificationHistories savedHistory =
                createNotificationHistory(
                        requestDTO.title(),
                        requestDTO.content(),
                        recipient,
                        (long) memberIds.size(),
                        sendBy
                );

        // 회원별 알림 생성
        List<Notifications> notifications = memberIds.stream()
                .map(memberId -> Notifications.builder()
                        .memberId(memberId)
                        .type(NotificationType.ETC)
                        .title(requestDTO.title())
                        .content(requestDTO.content())
                        .notificationHistoryId(savedHistory.getId())
                        .build()
                ).toList();

        // 회원별 알림 저장
        List<Notifications> savedNotifications =
                notificationRepository.saveAll(notifications);

        // 트랜잭션 커밋 이후 실시간 알림 발행
        publishAfterCommit(savedNotifications);

        // 14. 발송 결과 반환
        return new AdminNotificationResponseDTO(
                savedNotifications.size(),
                requestDTO.title(),
                requestDTO.content(),
                savedHistory.getCreatedAt()
        );
    }

    // 공지사항 등록 알림 생성
    @Transactional
    public void createNoticeNotification(
            Notices notice,
            String role
    ) {

        List<MemberInfoResponseDTO> dtoList;

        // 전체 공지사항
        if (notice.getTargetBuildingId() == 0L) {

            dtoList = memberService.getAllActiveMember(role);

        } else {

            // 특정 건물 공지사항
            dtoList = memberService.getMemberListByBuilding(
                    notice.getTargetBuildingId()
            );
        }

        if (dtoList.isEmpty()) {
            return;
        }

        // 중복 회원 제거
        List<Long> memberIds = dtoList.stream()
                .map(MemberInfoResponseDTO::memberId)
                .distinct()
                .toList();

        // 대표 수신인
        String firstRecipientName = dtoList.getFirst().name();

        String recipient = memberIds.size() == 1
                ? firstRecipientName
                : firstRecipientName + " 외 "
                + (memberIds.size() - 1) + "명";

        // 알림 발송
        sendNoticeNotifications(
                memberIds,
                notice.getId().toHexString(),
                notice.getTitle(),
                recipient
        );
    }

    // 공용시설 예약 알림
    @Transactional
    public void createFacilityReservationNotification(
            FacilityReservation reservation
    ) {

        if (!ObjectId.isValid(reservation.getId())) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST);
        }

        DateTimeFormatter formatter =
                DateTimeFormatter.ofPattern("yyyy년 MM월 dd일");

        String title;

        String content =
                "예약일: "
                        + reservation.getReservationDate().format(formatter)
                        + "\n"
                        + "예약 시간: "
                        + reservation.getStartTime()
                        + " ~ "
                        + reservation.getEndTime();

        // 예약 상태에 따른 제목 및 내용 설정
        if (reservation.getStatus() == ReservationStatus.CONFIRMED) {

            title = "공용시설 예약 완료";

        } else if (
                reservation.getStatus() == ReservationStatus.CANCELLED
        ) {

            title = "예약 취소 완료";

            content += "\n해당 예약이 취소되었습니다.";

        } else {

            title = "[관리자] 공용 시설 예약 취소";

            content += "\n취소 사유: "
                    + reservation.getCancelReason();
        }

        // SYSTEM 발송 이력 생성
        NotificationHistories savedHistory =
                createSystemNotificationHistory(
                        reservation.getMemberId(),
                        title,
                        content
                );

        // 개인 알림 생성
        Notifications notification = Notifications.builder()
                .memberId(reservation.getMemberId())
                .type(NotificationType.RESERVATION)
                .title(title)
                .content(content)
                .refId(reservation.getId())
                .notificationHistoryId(savedHistory.getId())
                .build();

        // MongoDB 저장
        Notifications savedNotification =
                notificationRepository.save(notification);

        // 트랜잭션 커밋 이후 STOMP 발행
        publishAfterCommit(savedNotification);
    }

    // 계약 상태 변경 알림 생성 - Kafka
    @Transactional
    public void createContractNotification(
            ContractNotificationEventDTO dto
    ) {

        if (dto.eventId() == null || dto.eventId().isBlank()) {
            throw new IllegalArgumentException("Kafka eventId는 필수입니다.");
        }

        // idempotency
        if (notificationRepository.existsByEventId(dto.eventId())) {
            log.info("이미 처리한 Kafka 이벤트: {}", dto.eventId());
            return;
        }

        String title;
        String content;

        switch (dto.status()) {

            case APPLIED -> {
                title = "계약 신청 완료";
                content = "계약 신청이 정상적으로 접수되었습니다.";
            }

            case REVIEWING -> {
                title = "계약 검토 중";
                content = "관리자가 계약 내용을 검토하고 있습니다.";
            }

            case ACTIVE -> {
                if (dto.contractType() == ContractType.RENEWAL) {
                    title = "계약 연장 완료";
                    content = "계약 연장이 정상적으로 완료되었습니다.";
                } else {
                    title = "계약 체결 완료";
                    content = "계약이 정상적으로 체결되었습니다.";
                }
            }

            case CANCELED -> {
                title = "계약 취소 안내";
                content = "계약이 취소되었습니다. 계약 상세 내용을 확인해 주시길 바랍니다.";
            }

            case TERMINATED -> {
                title = "계약 종료 안내";
                content = "계약이 종료되었습니다.";
            }

            case EXPIRED -> {
                title = "계약 만료 안내";
                content = "계약 기간이 만료되었습니다.";
            }

            default -> {
                return;
            }
        }

        // SYSTEM 발송 이력 생성
        NotificationHistories savedHistory =
                createSystemNotificationHistory(
                        dto.memberId(),
                        title,
                        content
                );

        Notifications notification = Notifications.builder()
                .memberId(dto.memberId())
                .type(NotificationType.CONTRACT)
                .title(title)
                .content(content)
                .refId(String.valueOf(dto.contractId()))
                .eventId(dto.eventId())
                .notificationHistoryId(savedHistory.getId()) // 추가
                .build();

        // MongoDB 저장
        Notifications savedNotification =
                notificationRepository.save(notification);

        // 트랜잭션 커밋 이후 STOMP 발행
        publishAfterCommit(savedNotification);

        log.info("계약 알림 저장 처리 완료 - eventId={}", dto.eventId());
    }

    // 결제 완료 알림 생성 - Kafka
    @Transactional
    public void createPaymentNotification(PaymentCompletedEvent dto) {

        // eventId 필수 검증
        if (dto.eventId() == null || dto.eventId().isBlank()) {
            throw new IllegalArgumentException("Kafka eventId는 필수입니다.");
        }

        // 멱등성 검사
        if (notificationRepository.existsByEventId(dto.eventId())) {
            log.info("이미 처리한 결제 이벤트: {}", dto.eventId());
            return;
        }

        String title;
        String content;

        switch (dto.billType()) {

            case INITIAL -> {
                YearMonth billingMonth = YearMonth.parse(dto.billingPeriod());

                int month = billingMonth.getMonthValue();

                String formattedAmount = String.format("%,.0f", dto.amount());

                title = "최초 결제 완료";
                content = month + "월 최초결제 금액 : " + formattedAmount
                        + "원이 결제 완료되었습니다.";
            }

            case MONTHLY -> {
                YearMonth billingMonth = YearMonth.parse(dto.billingPeriod());

                int year = billingMonth.getYear();
                int month = billingMonth.getMonthValue();

                String formattedAmount = String.format("%,.0f", dto.amount());

                title = year + "년 " + month + "월 정기 결제 완료";
                content = month + "월 정기결제 금액 : " + formattedAmount
                        + "원이 결제 완료되었습니다.";
            }

            default -> throw new IllegalArgumentException(
                    "지원하지 않는 청구 유형: " + dto.billType()
            );
        }


        // SYSTEM 발송 이력 생성
        NotificationHistories savedHistory =
                createSystemNotificationHistory(
                        dto.memberId(),
                        title,
                        content
                );

        // 개인 알림 생성
        Notifications notification = Notifications.builder()
                .memberId(dto.memberId())
                .type(NotificationType.PAYMENT)
                .title(title)
                .content(content)
                .refId(String.valueOf(dto.paymentId()))
                .eventId(dto.eventId())
                .notificationHistoryId(savedHistory.getId())
                .build();

        // MongoDB 저장
        Notifications savedNotification =
                notificationRepository.save(notification);

        // 트랜잭션 커밋 이후 STOMP 발행
        publishAfterCommit(savedNotification);

        log.info(
                "결제 완료 알림 저장 - eventId={}, paymentId={}",
                dto.eventId(),
                dto.paymentId()
        );
    }

    // 공지사항 등록 시 자동 알림 발송
    private void sendNoticeNotifications(
            List<Long> memberIds,
            String noticeId,
            String noticeTitle,
            String recipient
    ) {

        String title = "새로운 공지사항이 등록되었습니다.";

        String content = noticeTitle
                + "\n자세한 사항은 공지사항 상세페이지를 확인해 주시길 바랍니다.";

        // 공지사항 발송 이력 생성
        NotificationHistories savedHistory =
                createNotificationHistory(
                        title,
                        content,
                        recipient,
                        (long) memberIds.size(),
                        "SYSTEM"
                );

        // 회원별 알림 생성
        List<Notifications> notifications = memberIds.stream()
                .map(memberId -> Notifications.builder()
                        .memberId(memberId)
                        .title(title)
                        .content(content)
                        .type(NotificationType.NOTICE)
                        .status(NotificationStatus.UNREAD)
                        .refId(noticeId)
                        .notificationHistoryId(savedHistory.getId())
                        .build()
                ).toList();

        // 회원별 알림 일괄 저장
        List<Notifications> savedNotifications =
                notificationRepository.saveAll(notifications);

        // 트랜잭션 커밋 이후 STOMP 발행
        publishAfterCommit(savedNotifications);
    }

    // [관리자] 전체 발송 알림 조회 - 페이지네이션
    public Page<AdminNotificationListResDTO> getAllNotificationList(
            String role,
            int page
    ) {

        // 관리자 권한 확인
        if (!"ADMIN".equals(role)) {
            throw new BusinessException(ErrorCode.FORBIDDEN_ADMIN_ONLY);
        }

        // 페이지 번호 검증
        if (page < 1) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST);
        }

        // 최신 발송 순으로 조회
        Pageable pageable = PageRequest.of(
                page - 1,
                15,
                Sort.by(
                        Sort.Order.desc("createdAt"),
                        Sort.Order.desc("id")
                )
        );

        // 발송 이력 조회
        Page<NotificationHistories> histories =
                notificationHistoryRepository.findAll(pageable);

        // 내림차순 번호 생성
        AtomicLong num = new AtomicLong(
                histories.getTotalElements() - pageable.getOffset()
        );

        // DTO 변환
        return histories.map(history -> {

            // 읽은 회원 수 조회
            long readCount =
                    notificationRepository
                            .countByNotificationHistoryIdAndStatus(
                                    history.getId(),
                                    NotificationStatus.READ
                            );

            return new AdminNotificationListResDTO(
                    num.getAndDecrement(),
                    history.getTitle(),
                    history.getRecipient(),
                    readCount,
                    history.getRecipientCount(),
                    history.getSendBy(),
                    history.getCreatedAt()
            );
        });
    }

    // 실시간 알림 발행
    private void publishNotifications(
            List<Notifications> savedNotifications
    ) {

        for (Notifications savedNotification : savedNotifications) {

            try {
                notificationStompPublisher.sendNotification(
                        savedNotification.getMemberId(),
                        NotificationsResponseDTO.from(savedNotification)
                );

            } catch (Exception e) {
                log.warn(
                        "실시간 알림 발행 실패 - memberId={}",
                        savedNotification.getMemberId(),
                        e
                );
            }
        }
    }

    // 트랜잭션 커밋 이후 실시간 알림 발행
    private void publishAfterCommit(
            List<Notifications> savedNotifications
    ) {

        if (!TransactionSynchronizationManager
                .isActualTransactionActive()
                || !TransactionSynchronizationManager
                .isSynchronizationActive()) {

            throw new IllegalStateException(
                    "알림 발송에는 MongoDB 트랜잭션이 필요합니다."
            );
        }

        TransactionSynchronizationManager.registerSynchronization(
                new TransactionSynchronization() {

                    @Override
                    public void afterCommit() {
                        publishNotifications(savedNotifications);
                    }
                }
        );
    }

    // 개인 알림 커밋 이후 실시간 발행
    private void publishAfterCommit(
            Notifications savedNotification
    ) {
        publishAfterCommit(List.of(savedNotification));
    }

    // 알림 발송 이력 생성
    private NotificationHistories createNotificationHistory(
            String title,
            String content,
            String recipient,
            Long recipientCount,
            String sendBy
    ) {

        NotificationHistories history =
                NotificationHistories.builder()
                        .title(title)
                        .content(content)
                        .recipient(recipient)
                        .recipientCount(recipientCount)
                        .sendBy(sendBy)
                        .build();

        return notificationHistoryRepository.save(history);
    }

    // SYSTEM 개인 알림 발송 이력 생성
    private NotificationHistories createSystemNotificationHistory(
            Long memberId,
            String title,
            String content
    ) {

        String recipient = "회원 #" + memberId;

        try {
            String name = memberService.getMemberInfo(memberId).name();

            if (name != null && !name.isBlank()) {
                recipient = name;
            }

        } catch (RuntimeException e) {
            log.warn(
                    "알림 수신인 이름 조회 실패 - memberId={}",
                    memberId,
                    e
            );
        }

        return createNotificationHistory(
                title,
                content,
                recipient,
                1L,
                "SYSTEM"
        );
    }


}
