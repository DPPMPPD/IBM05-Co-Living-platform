
// community-service/scripts/mongodb/02-create-indexes.js

// 대상 데이터베이스 선택
const database = db.getSiblingDB("community-service");

// 1. notices
database.notices.createIndex(
    { type: 1, status: 1, created_at: -1 },
    { name: "type_1_status_1_created_at_-1" }
);

database.notices.createIndex(
    { target_building_id: 1 },
    { name: "target_building_id_1" }
);

// 2. facility_reservations
database.facility_reservations.createIndex(
    { facility_id: 1, reservation_date: 1, status: 1 },
    { name: "idx_facility_id_reservation_date_CONFIRMED" }
);

database.facility_reservations.createIndex(
    { member_id: 1, reservation_date: 1 },
    { name: "member_id_1_reservation_date_1" }
);

// 3. chat_rooms
database.chat_rooms.createIndex(
    { building_id: 1, type: 1 },
    { name: "building_id_1_type_1" }
);

database.chat_rooms.createIndex(
    {building_id: 1},
    {
        name: "unique_active_public_room_per_building",
        unique: true,
        partialFilterExpression: {
            type: "PUBLIC",
            status: "ACTIVE"
        }
    }
);

// 4. notifications
database.notifications.createIndex(
    { member_id: 1, delYN: 1, status: 1, created_at: -1 },
    { name: "member_id_1_delYN_1_status_1_created_at_-1" }
);

database.notifications.createIndex(
    { member_id: 1, type: 1 },
    { name: "member_id_1_type_1" }
);

// 5. chat_room_members
database.chat_room_members.createIndex(
    { member_id: 1, left_at: 1 },
    { name: "member_id_1_left_at_1" }
);

// 6. facilities
database.facilities.createIndex(
    { building_id: 1, status: 1 },
    { name: "building_id_1_status_1" }
);

// 7. chat_messages
database.chat_messages.createIndex(
    { chat_room_id: 1, sent_at: -1 },
    { name: "idx_chat_message_room_sent_at" }
);

database.chat_messages.createIndex(
    { expire_at: 1 },
    {
        name: "ttl_chat_message_expire_at",
        expireAfterSeconds: 0
    }
);

// 8. notice_reads
database.notice_reads.createIndex(
    { notice_id: 1, member_id: 1 },
    {
        name: "notice_id_1_member_id_1",
        unique: true
    }
);

// 9. ai_chat_logs
database.ai_chat_logs.createIndex(
    { member_id: 1, created_at: -1 },
    { name: "member_id_1_created_at_-1" }
);

database.ai_chat_logs.createIndex(
    { session_id: 1, created_at: -1 },
    { name: "session_id_1_created_at_-1" }
);

print("community-service 인덱스 생성 완료");
