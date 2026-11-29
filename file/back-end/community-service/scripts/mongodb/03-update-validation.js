
// community-service/scripts/mongodb/03-update-validation.js

const database = db.getSiblingDB("community-service");

// 컬렉션별 JSON Schema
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
                title: { bsonType: "string" },
                content: { bsonType: "string" },
                type: { bsonType: "string", enum: ["ALL", "BUILDING"] },
                target_building_id: { bsonType: ["long", "null"] },
                status: { bsonType: "string", enum: ["ACTIVE", "DELETED"] },
                view_count: { bsonType: "long" },
                created_by: { bsonType: "long" },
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
                _id: { bsonType: "objectId" },
                facility_id: { bsonType: "objectId" },
                member_id: { bsonType: "long" },
                reservation_date: { bsonType: "date" },
                start_time: { bsonType: "string" },
                end_time: { bsonType: "string" },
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
                _id: { bsonType: "objectId" },
                name: { bsonType: "string" },
                type: {
                    bsonType: "string",
                    enum: ["PUBLIC", "GROUP", "PRIVATE"]
                },
                building_id: { bsonType: ["long", "null"] },
                created_by: { bsonType: "long" },
                status: { bsonType: "string", enum: ["ACTIVE", "CLOSED"] },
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
                member_id: { bsonType: "long" },
                type: {
                    bsonType: "string",
                    enum: ["CONTRACT", "PAYMENT", "NOTICE", "RESERVATION", "ETC"]
                },
                title: { bsonType: "string" },
                content: { bsonType: "string" },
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
                "_id", "chat_room_id", "member_id", "member_name", "role",
                "joined_at", "left_at", "is_banned"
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

// 기존 컬렉션의 validator 갱신
Object.entries(schemas).forEach(([name, validator]) => {
    const result = database.runCommand({
        collMod: name,
        validator: validator,
        validationLevel: "moderate",
        validationAction: "error"
    });

    if (result.ok === 1) {
        print(name + " validator 갱신 완료");
    } else {
        print(name + " validator 갱신 실패");
        printjson(result);
    }
});

print("전체 validator 갱신 작업 완료");
