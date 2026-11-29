package com.trustay.community_service.community_ai.controller;

import com.trustay.community_service.community_ai.dto.AIRequestDTO;
import com.trustay.community_service.community_ai.dto.AIResponseDTO;
import com.trustay.community_service.community_ai.dto.PendingActionDTO;
import com.trustay.community_service.community_ai.service.CommunityAIService;
import com.trustay.community_service.facility.dto.ReservationResponseDTO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RequestMapping("/api/community/ai")
@RestController
@RequiredArgsConstructor
public class CommunityAIController {
    private final CommunityAIService aiService;
    private final ChatClient.Builder chatClientBuilder;

    @PostMapping("/public/chat")
    public ResponseEntity<AIResponseDTO> publicAIChat(@RequestBody @Valid AIRequestDTO dto){
        AIResponseDTO res = aiService.publicAIChat(dto);
        return new ResponseEntity<>(res, HttpStatus.OK);
    }
    @PostMapping("/member/chat")
    public ResponseEntity<AIResponseDTO> memberChat(
            @RequestHeader("X-MEMBER-ID") Long memberId,
            @RequestBody @Valid AIRequestDTO dto){
        AIResponseDTO res = aiService.memberAIChat(memberId,dto);
        return new ResponseEntity<>(res,HttpStatus.OK);
    }
    @PostMapping("{actionId}/confirm")
    public ResponseEntity<ReservationResponseDTO> confirmAction(@RequestHeader("X-MEMBER-ID") Long memberId,
                                                                @PathVariable("actionId") String actionId){
        ReservationResponseDTO res = aiService.confirmAction(memberId,actionId);
        return ResponseEntity.ok(res);
    }




}
