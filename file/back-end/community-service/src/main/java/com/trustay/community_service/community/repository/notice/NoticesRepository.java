package com.trustay.community_service.community.repository.notice;

import com.trustay.community_service.community.entity.notice.Notices;
import com.trustay.community_service.community.enums.notice.NoticesStatus;
import com.trustay.community_service.community.enums.notice.NoticesType;
import org.bson.types.ObjectId;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface NoticesRepository extends MongoRepository<Notices, ObjectId> {

    // 상태별 공지사항 조회
    List<Notices> findByStatus(NoticesStatus status);

    // 공지사항 타입 및 상태별 조회
    List<Notices> findByTypeAndStatus(NoticesType type, NoticesStatus status);

    // 건물별 공지사항 조회
    List<Notices> findByTargetBuildingIdAndStatus(Long targetBuildingId, NoticesStatus status);

    // 공지사항 최신 순서대로 4개 조회
    List<Notices> findTop4ByTypeAndStatusOrderByCreatedAtDesc(NoticesType type, NoticesStatus status);

}
