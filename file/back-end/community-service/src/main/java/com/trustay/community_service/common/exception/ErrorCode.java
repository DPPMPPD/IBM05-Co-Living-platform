package com.trustay.community_service.common.exception;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

@RequiredArgsConstructor
@Getter
public enum ErrorCode {

    // 공통 오류
    INTERNAL_SERVER_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "서버 내부 오류가 발생했습니다."),
    INVALID_REQUEST(HttpStatus.BAD_REQUEST, "잘못된 요청입니다."),
    RESOURCE_NOT_FOUND(HttpStatus.NOT_FOUND, "요청한 리소스를 찾을 수 없습니다."),

    // 채팅 관련 오류
    CHAT_ROOM_NOT_FOUND(HttpStatus.NOT_FOUND, "채팅방을 찾을 수 없습니다."),
    CHAT_ROOM_ACCESS_DEFINED(HttpStatus.FORBIDDEN, "해당 채팅방에 접근할 권한이 없습니다."),
    CHAT_MESSAGE_EMPTY(HttpStatus.BAD_REQUEST, "메시지 내용은 필수입니다."),
    CHAT_MESSAGE_NOT_MATCH_ROOM(HttpStatus.NOT_FOUND, "해당 채팅방의 메시지가 아닙니다."),

    CHAT_ROOM_MEMBER_NOT_FOUND(HttpStatus.NOT_FOUND, "지정한 회원이 채팅방에 존재하지 않습니다."),
    CHAT_ROOM_OWNER_REQUIRED(HttpStatus.BAD_REQUEST, "새로운 OWNER를 지정해야합니다."),
    CHAT_ROOM_PUBLIC_OWNER_CANNOT_LEAVE(HttpStatus.FORBIDDEN, "공용 채팅방 관리자는 퇴장할 수 없습니다."),
    CHAT_ROOM_MEMBER_ALREADY_OWNER(HttpStatus.CONFLICT, "이미 OWNER인 사용자입니다."),

    // 인증 관련 오류
    JWT_ACCESS_DENIED(HttpStatus.UNAUTHORIZED, "인증된 사용자가 아닙니다."),
    NOT_FOUND_MEMBER(HttpStatus.NOT_FOUND, "인증된 회원이 아닙니다."),

    // AI 관련 오류
    AI_UNAVAILABLE(HttpStatus.SERVICE_UNAVAILABLE,"현재 AI 응답을 사용할 수 없습니다."),
    // 멤버가 관리자 기능에 접근했을 경우
    FORBIDDEN_ADMIN_ONLY(HttpStatus.FORBIDDEN, "해당 기능은 관리자만 사용할 수 있습니다."),
    // 공용 시설예약 관련 예외
    RESERVATION_NOT_FOUND (HttpStatus.NOT_FOUND, "예약 정보를 불러올 수 없습니다."),
    CANCEL_NOT_ALLOWED (HttpStatus.NOT_FOUND, "이미 지난 시간의 예약은 취소할 수 없습니다"),
    FORBIDDEN_NOT_OWNER (HttpStatus.FORBIDDEN, "자신의 예약만 취소할 수 있습니다."),
    INVALID_OPERATING_TIME (HttpStatus.BAD_REQUEST, "예약 시간이 잘못되었습니다."),
    RESERVATION_NOT_CONFIRMED (HttpStatus.BAD_REQUEST, "해당 예약이 승인되지 않았습니다."),
    DUPLICATED_RESERVATION (HttpStatus.CONFLICT, "이미 예약된 시간입니다."),
    FACILITY_NOT_FOUND (HttpStatus.NOT_FOUND, "존재하지 않는 공용 시설입니다."),
    FACILITY_NOT_AVAILABLE (HttpStatus.CONFLICT, "현재 운영하지 않는 공용 시설입니다."),
    INVALID_RESERVATION_TIME (HttpStatus.BAD_REQUEST, "예약할 수 없는 시간입니다."),

    // 알림 관련 오류
    NOTIFICATION_NOT_FOUND (HttpStatus.NOT_FOUND, "해당 알림은 존재하지 않습니다."),
    PENDING_NOT_FOUND (HttpStatus.NOT_FOUND, "확인한 요청을 찾을 수 없거나 만료되었습니다.");



    private final HttpStatus status;
    private final String messages;

}
