package com.securitywatch.repository;

import com.securitywatch.model.HttpRequestLog;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LogRepository extends MongoRepository<HttpRequestLog, String> {
    java.util.List<HttpRequestLog> findByIpOrderByTimestampAsc(String ip);

    java.util.List<HttpRequestLog> findTop50ByOrderByTimestampDesc();
}
