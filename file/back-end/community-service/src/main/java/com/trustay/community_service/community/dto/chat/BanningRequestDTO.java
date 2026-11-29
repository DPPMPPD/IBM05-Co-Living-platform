package com.trustay.community_service.community.dto.chat;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BanningRequestDTO {

    @NotNull(message = "추방할 회원 ID를 선택해주세요.")
    Long memberId;

}
