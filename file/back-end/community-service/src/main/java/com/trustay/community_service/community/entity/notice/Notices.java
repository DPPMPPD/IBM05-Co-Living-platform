package com.trustay.community_service.community.entity.notice;

import com.trustay.community_service.common.config.ObjectIdSerializer;
import com.trustay.community_service.common.entity.BaseTimeEntity;
import com.trustay.community_service.community.enums.notice.NoticesStatus;
import com.trustay.community_service.community.enums.notice.NoticesType;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.bson.types.ObjectId;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import tools.jackson.databind.annotation.JsonSerialize;

@NoArgsConstructor(access = AccessLevel.PROTECTED) // 외부패키지 객체 생성 불가
@Getter
@Document(collection = "notices")
public class Notices extends BaseTimeEntity {

    @Id
    @JsonSerialize(using = ObjectIdSerializer.class)
    private ObjectId id;

    @Field("title")
    private String title;

    @Field("content")
    private String content;

    @Field("type")
    private NoticesType type;

    @Field("target_building_id")
    private Long targetBuildingId;

    @Field("status")
    private NoticesStatus status;

    @Field("view_count")
    private Long viewCount;

    @Field("created_by")
    private Long createdBy;


    @Builder
    private Notices(
            ObjectId id,
            String title,
            String content,
            NoticesType type,
            Long targetBuildingId, // null 일시 전체공지 => service 단에서 규칙 추가 권장
            NoticesStatus status,
            Long viewCount,
            Long createdBy

    ) {
        this.id = id;
        this.title = title;
        this.content = content;
        this.type = type != null ? type : NoticesType.ALL; // Default 전체공지
        this.targetBuildingId = targetBuildingId != null ? targetBuildingId : 0L;
        this.status = status != null ? status : NoticesStatus.ACTIVE; // Default ACTIVE
        this.viewCount = viewCount != null ? viewCount : 0L; // Default 조회수는 0회 => 이후 추가 될때마다 갱신
        this.createdBy = createdBy;

    }

    // 조회수 증가
    public void increaseViewCount() {
        this.viewCount = (this.viewCount == null)
                ? 1L
                : this.viewCount + 1L;
    }

    // 공지사항 수정
    public void update(String title, String content){
        this.title = title;
        this.content = content;


    }
    // 공지사항 삭제
    public void delete() {
        this.status = NoticesStatus.DELETED;
    }

}
