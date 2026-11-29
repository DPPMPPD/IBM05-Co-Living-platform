package com.trustay.community_service.common.config;

import org.bson.types.ObjectId;
import tools.jackson.core.JsonGenerator;
import tools.jackson.databind.SerializationContext;
import tools.jackson.databind.ValueSerializer;

// ObjectId 반환 시 String 형태로 표기 => DB 저장시 ObjectId 유지
public class ObjectIdSerializer extends ValueSerializer<ObjectId> {

    @Override
    public void serialize(
            ObjectId value,
            JsonGenerator gen,
            SerializationContext context
    )  {
        gen.writeString(value.toHexString());
    }
}
