const database = db.getSiblingDB("community-service");

database.facility_reservations.createIndex(
    { facility_id: 1, reservation_date: 1, start_time: 1 },
    {
        unique: true,
        partialFilterExpression: { status: "CONFIRMED" },
        name: "uq_facility_slot_confirmed"
    }
);