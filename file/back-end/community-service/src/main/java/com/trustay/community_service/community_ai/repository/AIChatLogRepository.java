package com.trustay.community_service.community_ai.repository;

import com.trustay.community_service.community_ai.dto.AIResponseDTO;
import com.trustay.community_service.community_ai.entity.AIChatLog;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AIChatLogRepository extends MongoRepository<AIChatLog,String> {
    List<AIChatLog> findTop5BySessionIdAndMemberIdIsNullOrderByCreatedAtDesc(String sessionId);
    List<AIChatLog> findTop5BySessionIdAndMemberIdOrderByCreatedAtDesc(String sessionId,Long memberId);
}
