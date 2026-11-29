package com.trustay.community_service.community_ai.pending;

import com.trustay.community_service.common.exception.BusinessException;
import com.trustay.community_service.common.exception.ErrorCode;
import com.trustay.community_service.community_ai.dto.PendingActionDTO;
import com.trustay.community_service.facility.entity.FacilityReservation;
import com.trustay.community_service.facility.repository.FacilityRepository;
import com.trustay.community_service.facility.repository.FacilityReservationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
@Slf4j
@Component
public class PendingActionStore {
    private final Map<String,PendingAction> store = new ConcurrentHashMap<>();

    public void save(PendingAction pendingAction){
        store.put(pendingAction.id(),pendingAction);
        log.info("event=AI_ACTION_PENDING type={} memberId={}",pendingAction.type(),pendingAction.memberId());
    }
    public PendingAction consume(String id,Long memberId){
        PendingAction pending = store.get(id);
        if(pending==null){
            throw new BusinessException(ErrorCode.PENDING_NOT_FOUND);
        }
        if(!pending.memberId().equals(memberId)){
            throw new BusinessException(ErrorCode.FORBIDDEN_NOT_OWNER);
        }
        if(!store.remove(id,pending)){
            throw new BusinessException(ErrorCode.PENDING_NOT_FOUND);
        }
        if(pending.isExpired()){
            throw new BusinessException(ErrorCode.PENDING_NOT_FOUND);
        }
        return pending;
    }


}
