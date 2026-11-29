package com.trustay.community_service.common.exception;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@Slf4j // 에러 서버 로그 저장 log.error() => 민감 정보 사용자 응답에 노출X
@RestControllerAdvice // RestController 예외 공통 처리
public class GlobalExceptionHandler {

    // 직접 정의한 비즈니스 예외 처리
    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ErrorResponse> handleBusinessException(BusinessException e){

        ErrorCode errorCode = e.getErrorCode();

        ErrorResponse response = new ErrorResponse(
                errorCode.getStatus().value(),
                errorCode.name(),
                errorCode.getMessages()
        );

        return ResponseEntity
                .status(errorCode.getStatus())
                .body(response);
    }

    // 예상치 못한 서버 예외 처리
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleException(Exception e) {

        log.error("예상하지 못한 서버 오류가 발생했습니다.", e);

        ErrorCode errorCode = ErrorCode.INTERNAL_SERVER_ERROR;

        ErrorResponse response = new ErrorResponse(
                errorCode.getStatus().value(),
                errorCode.name(),
                errorCode.getMessages()
        );

        return ResponseEntity
                .status(errorCode.getStatus())
                .body(response);
    }
}
