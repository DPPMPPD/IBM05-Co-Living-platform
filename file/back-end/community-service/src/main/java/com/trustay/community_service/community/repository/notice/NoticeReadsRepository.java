package com.trustay.community_service.community.repository.notice;

import com.trustay.community_service.community.entity.notice.NoticeReads;
import org.bson.types.ObjectId;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface NoticeReadsRepository extends MongoRepository<NoticeReads, ObjectId> {

    // 전체 공지사항 읽음 목록
    List<NoticeReads> findAllByNoticeId(ObjectId NoticeId);

    // 특정 회원의 읽음기록 전체 조회
    List<NoticeReads> findByMemberId(Long memberId);

}
