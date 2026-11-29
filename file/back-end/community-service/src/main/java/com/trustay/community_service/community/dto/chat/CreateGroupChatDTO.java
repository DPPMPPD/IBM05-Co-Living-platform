package com.trustay.community_service.community.dto.chat;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateGroupChatDTO {

    @NotBlank(message = "채팅 제목을 입력해주세요.")
    @Size(max = 30 ,message = "채팅방 제목은 최대 30자까지 입력 가능합니다. ")
    private String title;

    @NotBlank(message = "채팅방 설명을 입력해주세요.")
    @Size(max = 100 ,message = "채팅방 설명은 최대 100자까지 입력 가능합니다. ")
    private String description;
}
