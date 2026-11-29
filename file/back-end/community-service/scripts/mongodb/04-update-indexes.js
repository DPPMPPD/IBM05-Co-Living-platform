const database = db.getSiblingDB("community-service");

// 한 채팅방 당 OWNER 1명
db.chat_room_members.createIndex(
    { chat_room_id: 1 },
    {
        name: "unique_active_owner_per_room",
        unique: true,
        partialFilterExpression: {
            role: "OWNER",
            left_at: null
        }
    }
);

print("MongoDB 인덱스 업데이트 완료");