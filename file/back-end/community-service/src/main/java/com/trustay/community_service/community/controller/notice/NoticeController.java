package com.trustay.community_service.community.controller.notice;

import com.trustay.community_service.community.dto.notice.CreateNoticesRequest;
import com.trustay.community_service.community.dto.notice.UpdateNoticesRequest;
import com.trustay.community_service.community.entity.notice.NoticeReads;
import com.trustay.community_service.community.entity.notice.Notices;
import com.trustay.community_service.community.enums.notice.NoticesStatus;
import com.trustay.community_service.community.enums.notice.NoticesType;
import com.trustay.community_service.community.service.notice.NoticeService;
import lombok.RequiredArgsConstructor;
import org.bson.types.ObjectId;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/community/notice")
@RequiredArgsConstructor
public class NoticeController {

    private final NoticeService noticeService;

    // 전체 공지사항 조회
    @GetMapping("/list")
    public ResponseEntity<?> findAll() {
        List<Notices> noticesList = noticeService.findAll();
        return ResponseEntity.ok(noticesList);
    }

    // 활성화 상태 공지사항 조회
    @GetMapping("/active")
    public ResponseEntity<?> findActiveNotices() {
        List<Notices> noticesList = noticeService.findActiveNotices();
        return ResponseEntity.ok(noticesList);
    }

    // 공지사항 상세 조회
    @GetMapping("/{id}")
    public ResponseEntity<?> findById(@PathVariable String id) {
        Notices notices = noticeService.findById(id);
        return ResponseEntity.ok(notices);
    }

    // 건물별 공지사항 조회
    @GetMapping("/building/{buildingId}")
    public ResponseEntity<?> findNoticesByBuilding(@PathVariable Long buildingId) {
        List<Notices> noticesList = noticeService.findNoticesByBuilding(buildingId);
        return ResponseEntity.ok(noticesList);
    }
    // [관리자] 공지사항 전체 조회
    @GetMapping("/admin/list")
    public ResponseEntity<List<Notices>> findAllForAdmin(
            @RequestHeader("X-MEMBER-ROLE") String role,
            @RequestParam(required = false) Long buildingId) {

        return ResponseEntity.ok(
                noticeService.findAllForAdmin(role, buildingId)
        );
    }

    // 관리자 공지사항 상세 조회
    @GetMapping("/admin/{id}")
    public ResponseEntity<Notices> findByIdForAdmin(
            @RequestHeader("X-MEMBER-ROLE") String role,
            @PathVariable String id) {

        return ResponseEntity.ok(
                noticeService.findByIdForAdmin(id, role)
        );
    }

    // [관리자] 공지사항 등록
    @PostMapping("/create")
    public ResponseEntity<?> createNotices(
            @RequestHeader("X-MEMBER-ROLE") String role,
            @RequestBody CreateNoticesRequest request) {

        System.out.println("전달받은 ROLE = [" + role + "]");

        Notices notices = noticeService.createNotices(
                request.title(),
                request.content(),
                request.type(),
                request.targetBuildingId(),
                request.createBy(),
                role
        );
        return ResponseEntity.ok(notices);
    }

    // [관리자] 공지사항 수정
    @PutMapping("/{id}")
    public ResponseEntity<?> updateNotices(
            @RequestHeader("X-MEMBER-ROLE") String role,
            @PathVariable String id,
            @RequestBody UpdateNoticesRequest request) {

        Notices notices = noticeService.updateNotices(
                id,
                request.title(),
                request.content(),
                role
        );
        return ResponseEntity.ok(notices);
    }

    // [관리자] 공지사항 삭제
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteNotices(
            @RequestHeader("X-MEMBER-ROLE") String role,
            @PathVariable String id) {
        noticeService.deleteNotices(id, role);
        return ResponseEntity.noContent().build();
    }

    // 공지사항 최신순 4개
    @GetMapping("/latest")
    public ResponseEntity<List<Notices>> getNoticesTopBy4(
            @RequestParam NoticesType type,
            @RequestParam NoticesStatus status) {
        return ResponseEntity.ok(noticeService.getNoticesTopBy4(type, status));
    }


    @GetMapping("/read/member/{memberId}")
    public ResponseEntity<List<NoticeReads>> findMemberId(
            @RequestHeader("X-MEMBER-ROLE") String role,
            @PathVariable Long memberId) {

        return ResponseEntity.ok(
                noticeService.findByMemberId(memberId, role)
        );
    }
    // 공지별 읽은 인원수
    @GetMapping("/read/notice/{noticeId}")
    public ResponseEntity<List<NoticeReads>> findAllNoticeId(
            @RequestHeader("X-MEMBER-ROLE") String role,
            @PathVariable String noticeId) {

        return ResponseEntity.ok(
                noticeService.findAllByNoticeId(new ObjectId(noticeId), role)
        );
    }
}