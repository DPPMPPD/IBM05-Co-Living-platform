
// community-service/scripts/mongodb/01-create-collections.js

const database = db.getSiblingDB("community-service");

// 컬렉션별 validator 정의
const schemas = {
    notices: {
        $jsonSchema: {
            bsonType: "object",
            required: [
                "_id", "title", "content", "type", "target_building_id",
                "status", "view_count", "created_by", "created_at", "updated_at"
            ],
            properties: {
                _id: { bsonType: "objectId" },
                title: { bsonType: "string", description: "공지사항 제목" },
                content: { bsonType: "string", description: "공지사항 내용" },
                type: {
                    bsonType: "string",
                    enum: ["ALL", "BUILDING"],
                    description: "전체, 건물별 공지 구분"
                },
                target_building_id: {
                    bsonType: ["long", "null"],
                    description: "해당 지점의 id, null일 시 전체 공지"
                },
                status: {
                    bsonType: "string",
                    enum: ["ACTIVE", "DELETED"],
                    description: "삭제 여부"
                },
                view_count: { bsonType: "long", description: "조회수 카운트" },
                created_by: { bsonType: "long", description: "admin member_id" },
                created_at: { bsonType: "date" },
                updated_at: { bsonType: "date" }
            }
        }
    },

    facility_reservations: {
        $jsonSchema: {
            bsonType: "object",
            required: [
                "_id", "facility_id", "member_id", "reservation_date",
                "start_time", "end_time", "status", "canceled_by",
                "cancel_reason", "created_at", "updated_at"
            ],
            properties: {
                _id: { bsonType: "objectId", description: "공용시설 예약 pk" },
                facility_id: { bsonType: "objectId", description: "공용시설 id fk" },
                member_id: { bsonType: "long", description: "member-service 참조" },
                reservation_date: { bsonType: "date", description: "예약 날짜" },
                start_time: { bsonType: "string", description: "(HH:mm) 예약 시작시간" },
                end_time: { bsonType: "string", description: "(HH:mm) 예약 종료 시간" },
                status: {
                    bsonType: "string",
                    enum: ["CONFIRMED", "CANCELLED", "FORCE_CANCELLED"]
                },
                canceled_by: { bsonType: ["long", "null"] },
                cancel_reason: { bsonType: ["string", "null"] },
                created_at: { bsonType: "date" },
                updated_at: { bsonType: "date" }
            }
        }
    },

    chat_rooms: {
        $jsonSchema: {
            bsonType: "object",
            required: [
                "_id", "name", "type", "building_id",
                "created_by", "status", "created_at", "updated_at"
            ],
            properties: {
                _id: { bsonType: "objectId", description: "채팅방 pk" },
                name: { bsonType: "string", description: "채팅방 이름" },
                type: {
                    bsonType: "string",
                    enum: ["PUBLIC", "GROUP", "PRIVATE"],
                    description: "채팅방 유형 - 건물공용 / 그룹 / 1:1"
                },
                building_id: { bsonType: "long", description: "housing-service 참조" },
                created_by: { bsonType: "long", description: "member_id 참조 - 채팅 생성자" },
                status: {
                    bsonType: "string",
                    enum: ["ACTIVE", "CLOSED"]
                },
                created_at: { bsonType: "date" },
                updated_at: { bsonType: "date" }
            }
        }
    },

    notifications: {
        $jsonSchema: {
            bsonType: "object",
            required: [
                "_id", "member_id", "type", "title", "content",
                "status", "ref_id", "delYN", "created_at", "updated_at"
            ],
            properties: {
                _id: { bsonType: "objectId" },
                member_id: { bsonType: "long", description: "수신자 회원 ID 참조" },
                type: {
                    bsonType: "string",
                    enum: ["CONTRACT", "PAYMENT", "NOTICE", "RESERVATION", "ETC"]
                },
                title: { bsonType: "string", description: "알림 제목" },
                content: { bsonType: "string", description: "알림 내용" },
                status: { bsonType: "string", enum: ["UNREAD", "READ"] },
                ref_id: { bsonType: ["string", "null"] },
                delYN: { bsonType: "string", enum: ["Y", "N"] },
                created_at: { bsonType: "date" },
                updated_at: { bsonType: "date" }
            }
        }
    },

    chat_room_members: {
        $jsonSchema: {
            bsonType: "object",
            required: [
                "_id", "chat_room_id", "member_id", "member_name",
                "role", "joined_at", "left_at", "is_banned"
            ],
            properties: {
                _id: { bsonType: "objectId" },
                chat_room_id: { bsonType: "objectId" },
                member_id: { bsonType: "long" },
                member_name: { bsonType: "string" },
                role: { bsonType: "string", enum: ["MEMBER", "OWNER"] },
                joined_at: { bsonType: "date" },
                left_at: { bsonType: ["date", "null"] },
                is_banned: { bsonType: "bool" }
            }
        }
    },

    facilities: {
        $jsonSchema: {
            bsonType: "object",
            required: [
                "_id", "name", "description", "building_id",
                "operating_start_time", "operating_end_time",
                "status", "created_by", "created_at", "updated_at"
            ],
            properties: {
                _id: { bsonType: "objectId" },
                name: { bsonType: "string" },
                description: { bsonType: "string" },
                building_id: { bsonType: "long" },
                operating_start_time: { bsonType: "string" },
                operating_end_time: { bsonType: "string" },
                status: { bsonType: "string", enum: ["ACTIVE", "INACTIVE"] },
                created_by: { bsonType: "long" },
                created_at: { bsonType: "date" },
                updated_at: { bsonType: "date" }
            }
        }
    },

    chat_messages: {
        $jsonSchema: {
            bsonType: "object",
            required: [
                "_id", "chat_room_id", "member_id", "content",
                "status", "sent_at", "expire_at"
            ],
            properties: {
                _id: { bsonType: "objectId" },
                chat_room_id: { bsonType: "objectId" },
                member_id: { bsonType: "long" },
                content: { bsonType: "string" },
                status: { bsonType: "string", enum: ["ACTIVE", "DELETED"] },
                sent_at: { bsonType: "date" },
                expire_at: { bsonType: "date" }
            }
        }
    },

    notice_reads: {
        $jsonSchema: {
            bsonType: "object",
            required: ["_id", "notice_id", "member_id", "read_at"],
            properties: {
                _id: { bsonType: "objectId" },
                notice_id: { bsonType: "objectId" },
                member_id: { bsonType: "long" },
                read_at: { bsonType: "date" }
            }
        }
    },

    ai_chat_logs: {
        $jsonSchema: {
            bsonType: "object",
            required: [
                "_id", "member_id", "session_id",
                "user_input", "agent_response", "created_at"
            ],
            properties: {
                _id: { bsonType: "objectId" },
                member_id: { bsonType: ["long", "null"] },
                session_id: { bsonType: ["string", "null"] },
                user_input: { bsonType: "string" },
                agent_response: { bsonType: "string" },
                created_at: { bsonType: "date" }
            }
        }
    }
};

// 컬렉션이 없을 때만 생성
Object.entries(schemas).forEach(([name, validator]) => {
    if (!database.getCollectionNames().includes(name)) {
        database.createCollection(name, {
            validator,
            validationLevel: "moderate",
            validationAction: "error"
        });

        print(name + " 컬렉션 생성 완료");
    } else {
        print(name + " 컬렉션 이미 존재 - 건너뜀");
    }
});

print("컬렉션 생성 작업 완료");
