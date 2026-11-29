package com.trustay.community_service.community_ai.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record AIRequestDTO(
        @NotBlank(message = "메세지를 입력해주세요")
        @Size(max = 1000)
        String message,
        @Pattern(
                regexp = "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$",
                message = "올바르지 않은 세션 ID입니다."
        )
        String sessionId
) {
}
