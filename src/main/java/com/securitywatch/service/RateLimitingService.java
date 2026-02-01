package com.securitywatch.service;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;

@Service
public class RateLimitingService {

    private final StringRedisTemplate redisTemplate;

    // Configuration: 100 requests per minute (Increased for Dashboard Polling)
    private static final long LIMIT = 100;
    private static final Duration WINDOW = Duration.ofMinutes(1);

    public RateLimitingService(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    public String checkRateLimit(String ip) {
        String key = "rate_limit:" + ip;
        String violationKey = "rate_limit_violation:" + ip;

        // 1. Increment counter
        Long count = redisTemplate.opsForValue().increment(key);

        // 2. If it's the first request (count == 1), set expiration
        if (count != null && count == 1) {
            redisTemplate.expire(key, WINDOW);
        }

        // 3. Check limit
        if (count != null && count > LIMIT) {
            // Check if we already logged this violation in the current window
            Boolean alreadyLogged = redisTemplate.hasKey(violationKey);

            if (Boolean.TRUE.equals(alreadyLogged)) {
                return "VIOLATION_SILENT"; // Violation ongoing, don't spam logs
            } else {
                // First violation in this window: Mark as logged and return reason
                redisTemplate.opsForValue().set(violationKey, "true", WINDOW);
                return "Rate limit exceeded: " + count + " requests in 1 minute (Limit: " + LIMIT + ")";
            }
        }
        return null;
    }

    public Long getRateLimitCount(String ip) {
        String key = "rate_limit:" + ip;
        String val = redisTemplate.opsForValue().get(key);
        return val != null ? Long.parseLong(val) : 0;
    }
}
