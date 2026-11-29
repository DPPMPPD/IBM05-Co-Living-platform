package com.trustay.community_service.community.entity.notice;

import com.trustay.community_service.common.config.ObjectIdSerializer;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.bson.types.ObjectId;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import tools.jackson.databind.annotation.JsonSerialize;

import java.time.LocalDateTime;

@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Getter
@Document(collection = "notice_reads")
public class NoticeReads {

    @Id
    @JsonSerialize(using = ObjectIdSerializer.class)
    private ObjectId id;

    @Field("notice_id")
    @JsonSerialize(using = ObjectIdSerializer.class)
    private ObjectId noticeId;

    @Field("member_id")
    private Long memberId;

    @CreatedDate
    @Field("read_at")
    private LocalDateTime read_at;

    @Builder
    private NoticeReads(
            ObjectId id,
            ObjectId noticeId,
            Long memberId
    ) {
        this.id = id;
        this.noticeId = noticeId;
        this.memberId = memberId;
    }
}
