package com.trustay.community_service.common.exception;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

import java.time.LocalDateTime;

// 예외 발생시 프론트엔드에 전달할 형식을 정하는 클래스 json
@RequiredArgsConstructor
@Getter
public class ErrorResponse {

    private final int status;
    private final String code;
    private final String message;

    private final LocalDateTime timestamp = LocalDateTime.now();
}
