package com.trustay.community_service.community.repository.notification;

import com.trustay.community_service.community.entity.notification.NotificationHistories;
import org.bson.types.ObjectId;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface NotificationHistoryRepository extends MongoRepository<NotificationHistories, ObjectId> {
}
