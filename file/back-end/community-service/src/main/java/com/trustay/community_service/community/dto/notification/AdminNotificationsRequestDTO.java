package com.trustay.community_service.community.dto.notification;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record AdminNotificationsRequestDTO(

        @NotEmpty(message = "알림을 전송할 사용자를 선택해야합니다.")
        List<@NotNull(message = "회원 ID는 필수 입니다.") Long> memberIds,

        @NotBlank(message = "제목은 필수입니다.")
        String title,

        @NotBlank(message = "내용은 필수입니다.")
        String content
) {
}
