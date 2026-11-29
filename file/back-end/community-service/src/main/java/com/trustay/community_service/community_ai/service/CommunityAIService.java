package com.trustay.community_service.community_ai.service;


import com.trustay.community_service.common.exception.BusinessException;
import com.trustay.community_service.common.exception.ErrorCode;
import com.trustay.community_service.community.dto.member.MemberInfoResponseDTO;
import com.trustay.community_service.community.entity.housing.HousingClient;
import com.trustay.community_service.community.entity.member.MemberClient;
import com.trustay.community_service.community_ai.dto.AIRequestDTO;
import com.trustay.community_service.community_ai.dto.AIResponseDTO;
import com.trustay.community_service.community_ai.dto.MemberInfoForAIDTO;
import com.trustay.community_service.community_ai.dto.PendingActionDTO;
import com.trustay.community_service.community_ai.entity.AIChatLog;
import com.trustay.community_service.community_ai.pending.PendingAction;
import com.trustay.community_service.community_ai.pending.PendingActionStore;
import com.trustay.community_service.community_ai.pending.PendingActionType;
import com.trustay.community_service.community_ai.repository.AIChatLogRepository;
import com.trustay.community_service.community_ai.tool.AvailableReservationTools;
import com.trustay.community_service.community_ai.tool.FacilityTools;
import com.trustay.community_service.community_ai.tool.MemberTools;
import com.trustay.community_service.community_ai.tool.RoomSearchTools;
import com.trustay.community_service.facility.dto.ReservationCancelDTO;
import com.trustay.community_service.facility.dto.ReservationRequestDTO;
import com.trustay.community_service.facility.dto.ReservationResponseDTO;
import com.trustay.community_service.facility.entity.Facility;
import com.trustay.community_service.facility.entity.FacilityReservation;
import com.trustay.community_service.facility.entity.ReservationStatus;
import com.trustay.community_service.facility.repository.FacilityRepository;
import com.trustay.community_service.facility.repository.FacilityReservationRepository;
import com.trustay.community_service.facility.service.FacilityService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.AssistantMessage;
import org.springframework.ai.chat.messages.Message;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.stereotype.Service;
import org.springframework.web.client.ResourceAccessException;

import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class CommunityAIService {
    private final ChatClient publicAIchatClient;
    private final ChatClient memberAIchatClient;
    private final AIChatLogRepository repository;
    private final MemberClient memberClient;
    private final FacilityService facilityService;
    private final FacilityRepository facilityRepository;
    private final PendingActionStore pendingActionStore;
    private final HousingClient housingClient;

    public AIResponseDTO publicAIChat(AIRequestDTO req){

        String publicContent;

        String sessionId = req.sessionId() !=null ? req.sessionId() : UUID.randomUUID().toString();

        List<AIChatLog> aiChatLogs = repository.findTop5BySessionIdAndMemberIdIsNullOrderByCreatedAtDesc(sessionId);
        List<AIChatLog> ordered = aiChatLogs.reversed();

        List<Message> history = new ArrayList<>();

        RoomSearchTools tools = new RoomSearchTools(housingClient);

        for(AIChatLog chatLog : ordered){
            history.add(new UserMessage(chatLog.getUserInput()));
            history.add(new AssistantMessage(chatLog.getAgentResponse()));
        }

        try {
            publicContent = publicAIchatClient.prompt()
                    .messages(history)
                    .user(req.message())
                    .tools(tools)
                    .call()
                    .content();
        }catch (ResourceAccessException e){
            log.warn("AI_공개 상담 실패 : ",e);
            throw new BusinessException(ErrorCode.AI_UNAVAILABLE);
        }

        if(publicContent==null||publicContent.isBlank()){
            throw new BusinessException(ErrorCode.AI_UNAVAILABLE);
        }
        AIChatLog chatLog = AIChatLog.builder()
                .memberId(null)
                .sessionId(sessionId)
                .userInput(req.message())
                .agentResponse(publicContent)
                .build();

        repository.save(chatLog);
        log.info("[방검색] 응답 직전 {}건, tools={}", tools.getFoundRooms().size(), System.identityHashCode(tools));
        return new AIResponseDTO(publicContent,sessionId,null,tools.getFoundRooms());
    }
    public AIResponseDTO memberAIChat(Long memberId,AIRequestDTO req){
        String memberContent;
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Seoul"));
        String dayOfWeek = today.getDayOfWeek().getDisplayName(TextStyle.FULL, Locale.KOREAN);
        // 세션 아이디를 받아온다 -> history 배열을 만들고 과거 대화 5개를 불러와 저장한다.
        String sessionId = req.sessionId() !=null ? req.sessionId() : UUID.randomUUID().toString();
        List<Message> history = new ArrayList<>();
        String userText = "[오늘: " + today + " " + dayOfWeek + "]\n" + req.message();
        List<AIChatLog> chatLogs = repository.findTop5BySessionIdAndMemberIdOrderByCreatedAtDesc(sessionId,memberId);
        List<AIChatLog> ordered = chatLogs.reversed();

        for(AIChatLog memberLog : ordered){
            history.add(new UserMessage(memberLog.getUserInput()));
            history.add(new AssistantMessage(memberLog.getAgentResponse()));
        }

        FacilityTools facilityTools = new FacilityTools(facilityService,facilityRepository,memberId,memberClient,pendingActionStore);
        // 객체에 담아 AI로 전달한다
        try{
            memberContent = memberAIchatClient.prompt()
                    .messages(history)
                    .user(userText)
                    .tools(new MemberTools(memberClient,memberId),
                            facilityTools,
                            new AvailableReservationTools(facilityService,facilityRepository,memberClient,memberId))
                    .call()
                    .content();

        }catch (ResourceAccessException e){
            log.warn("AI_공개 상담 실패 : ",e);
            throw new BusinessException(ErrorCode.AI_UNAVAILABLE);
        }
        if(memberContent==null || memberContent.isBlank()){
            throw new BusinessException(ErrorCode.AI_UNAVAILABLE);
        }
        AIChatLog chatLog = AIChatLog.builder()
                .memberId(memberId)
                .sessionId(sessionId)
                .userInput(req.message())
                .agentResponse(memberContent)
                .build();
        repository.save(chatLog);
        PendingAction pending = facilityTools.getPendingAction();
        PendingActionDTO dto = pending == null? null:PendingActionDTO.from(pending);
        return new AIResponseDTO(memberContent,sessionId, dto);
    }
    public ReservationResponseDTO confirmAction(Long memberId, String actionId){
        PendingAction pending = pendingActionStore.consume(actionId,memberId);
        ReservationResponseDTO res;
        if(PendingActionType.RESERVATION.equals(pending.type())){
            ReservationRequestDTO dto = new ReservationRequestDTO(
                    pending.date(),
                    pending.startTime()
            );
            res = facilityService.createReservation(dto,memberId, pending.facilityId());
        }else if(PendingActionType.CANCEL.equals(pending.type())) {
            ReservationCancelDTO dto = new ReservationCancelDTO(
                    null
            );
            res =  facilityService.cancelReservation(dto,memberId, pending.reservationId());
        }else{
            throw new BusinessException(ErrorCode.RESERVATION_NOT_CONFIRMED);
        }
        log.info("event=AI_ACTION_CONFIRMED type={} memberId={}",pending.type(),memberId);
        return res;
    }

}
