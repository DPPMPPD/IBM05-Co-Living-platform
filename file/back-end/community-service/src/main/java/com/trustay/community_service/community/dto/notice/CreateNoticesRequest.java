package com.trustay.community_service.community.dto.notice;

import com.trustay.community_service.community.enums.notice.NoticesType;

public record CreateNoticesRequest(
        String title,
        String content,
        NoticesType type,
        Long targetBuildingId,
        Long createBy
) {
}
