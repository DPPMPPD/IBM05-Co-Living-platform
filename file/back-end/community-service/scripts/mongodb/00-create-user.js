const database = db.getSiblingDB("community-service");

if (!database.getUser("trustaycommu")) {
    database.createUser({
        user: "trustaycommu",
        pwd: process.env.MONGO_APP_PASSWORD,
        roles: [
            { role: "readWrite", db: "community-service" }
        ]
    });

    print("trustaycommu 사용자 생성 완료");
} else {
    print("trustaycommu 사용자 이미 존재 - 건너뜀");
}