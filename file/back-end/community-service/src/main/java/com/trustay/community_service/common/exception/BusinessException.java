package com.trustay.community_service.common.exception;

import lombok.Getter;

// community-service 비즈니스 규칙 위반시 -> 의도적 발생 공통 예외 클래스
@Getter
public class BusinessException extends RuntimeException{

    private final ErrorCode errorCode;

    public BusinessException(ErrorCode errorCode){
        super(errorCode.getMessages());
        this.errorCode = errorCode;
    }

}
