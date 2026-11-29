package com.trustay.community_service.community.dto.chat;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateNameDTO {

    @NotBlank(message = "변경할 채팅방 이름을 입력해 주세요.")
    String name;

}
