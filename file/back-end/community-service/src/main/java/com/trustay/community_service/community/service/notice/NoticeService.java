package com.trustay.community_service.community.service.notice;

import com.trustay.community_service.community.entity.notice.NoticeReads;
import com.trustay.community_service.community.entity.notice.Notices;
import com.trustay.community_service.community.enums.notice.NoticesStatus;
import com.trustay.community_service.community.enums.notice.NoticesType;
import com.trustay.community_service.community.repository.notice.NoticeReadsRepository;
import com.trustay.community_service.community.repository.notice.NoticesRepository;
import com.trustay.community_service.community.service.notification.NotificationService;
import lombok.RequiredArgsConstructor;
import org.bson.types.ObjectId;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NoticeService {

    private final NoticesRepository noticesRepository;
    private final NoticeReadsRepository noticeReadsRepository;
    private final NotificationService notificationService;

    public List<Notices> findAll() {
        return noticesRepository.findByStatus(
                NoticesStatus.ACTIVE
        );
    }

    public List<Notices> findActiveNotices() {
        return noticesRepository.findByTypeAndStatus(
                NoticesType.ALL,
                NoticesStatus.ACTIVE
        );
    }

    public Notices findById(String id) {
        if (!ObjectId.isValid(id)) {
            throw new IllegalArgumentException("잘못된 공지사항 ID입니다.");
        }
        ObjectId objectId = new ObjectId(id);
        Notices notices = noticesRepository.findById(objectId)
                .orElseThrow(() ->
                        new IllegalArgumentException("공지사항을 찾을 수 없습니다. ID: " + id)
                );
        notices.increaseViewCount();
        return noticesRepository.save(notices);
    }

    public List<Notices> findNoticesByBuilding(Long buildingId) {
        return noticesRepository.findByTargetBuildingIdAndStatus(buildingId, NoticesStatus.ACTIVE);
    }

    // 관리자 공지사항 목록 조회 (전체 / 건물별)
    public List<Notices> findAllForAdmin(
            String role,
            Long buildingId
    ) {

        if (!"ADMIN".equals(role)) {
            throw new AccessDeniedException(
                    "관리자만 접근할 수 있습니다."
            );
        }

        // 전체 조회
        if (buildingId == null) {
            return noticesRepository.findByStatus(
                    NoticesStatus.ACTIVE
            );
        }

        // 건물별 조회
        return noticesRepository.findByTargetBuildingIdAndStatus(
                buildingId,
                NoticesStatus.ACTIVE
        );
    }


    // 관리자 공지사항 상세 조회
    public Notices findByIdForAdmin(String id, String role) {

        if (!"ADMIN".equals(role)) {
            throw new AccessDeniedException("관리자만 접근할 수 있습니다.");
        }

        if (!ObjectId.isValid(id)) {
            throw new IllegalArgumentException("잘못된 공지사항 ID입니다.");
        }

        ObjectId objectId = new ObjectId(id);

        Notices notices = noticesRepository.findById(objectId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "공지사항을 찾을 수 없습니다. ID: " + id
                        )
                );
        notices.increaseViewCount();
        return noticesRepository.save(notices);
    }

    public Notices createNotices(
            String title,
            String content,
            NoticesType type,
            Long targetBuildingId,
            Long createBy,
            String role
    ) {
        // 관리자 권한 확인
        if (!"ADMIN".equals(role)) {
            throw new AccessDeniedException("관리자만 등록 가능");
        }

        // 공지 유형 검증
        if (type == null || targetBuildingId == null) {
            throw new IllegalArgumentException("공지 유형을 선택해야 합니다.");
        }

        Notices notices = Notices.builder()
                .title(title)
                .content(content)
                .type(type)
                .targetBuildingId(targetBuildingId)
                .status(NoticesStatus.ACTIVE)
                .viewCount(0L)
                .createdBy(createBy)
                .build();

        Notices savedNotice = noticesRepository.save(notices);

        // 공지 등록 알림 생성 -> 건물별 타게팅
        notificationService.createNoticeNotification(savedNotice, role);

        return savedNotice;
    }
    public Notices updateNotices(
            String id,
            String title,
            String content,
            String role
    ) {
        if (!"ADMIN".equals(role)) {
            throw new AccessDeniedException("관리자만 수정 가능");
        }
        Notices notices = findById(id);
        notices.update(title, content);
        return noticesRepository.save(notices);
    }

    public void deleteNotices(String id, String role) {
        if (!"ADMIN".equals(role)) {
            throw new AccessDeniedException("관리자만 삭제 가능합니다.");
        }
        if (!ObjectId.isValid(id)) {
            throw new IllegalArgumentException("잘못된 공지사항 ID입니다.");
        }
        ObjectId objectId = new ObjectId(id);
        Notices notices = noticesRepository.findById(objectId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "공지사항을 찾을 수 없습니다. ID: " + id)
                );
        // 논리 삭제 처리
        notices.delete();
        // 변경된 상태 저장
        noticesRepository.save(notices);
    }

    public List<Notices> getNoticesTopBy4(NoticesType type, NoticesStatus status) {
        return noticesRepository.findTop4ByTypeAndStatusOrderByCreatedAtDesc(type, status);
    }

    public List<NoticeReads> findByMemberId(Long memberId, String role) {

        if (!"ADMIN".equals(role)) {
            throw new RuntimeException("관리자만 접근할 수 있습니다.");
        }

        return noticeReadsRepository.findByMemberId(memberId);
    }


    public List<NoticeReads> findAllByNoticeId(ObjectId noticeId, String role) {

        if (!"ADMIN".equals(role)) {
            throw new RuntimeException("관리자만 접근할 수 있습니다.");
        }

        return noticeReadsRepository.findAllByNoticeId(noticeId);
    }
}