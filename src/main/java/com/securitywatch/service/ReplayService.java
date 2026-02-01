package com.securitywatch.service;

import com.securitywatch.dto.ReplayStep;
import com.securitywatch.model.HttpRequestLog;
import com.securitywatch.repository.LogRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ReplayService {

    private final LogRepository logRepository;
    private final RateLimitingService rateLimitingService;

    public ReplayService(LogRepository logRepository, RateLimitingService rateLimitingService) {
        this.logRepository = logRepository;
        this.rateLimitingService = rateLimitingService;
    }

    public List<ReplayStep> getAttackTimeline(String ip) {
        List<HttpRequestLog> logs = logRepository.findByIpOrderByTimestampAsc(ip);

        return logs.stream()
                .map(this::mapToReplayStep)
                .collect(Collectors.toList());
    }

    public List<ReplayStep> getGlobalTimeline() {
        List<HttpRequestLog> logs = logRepository.findTop50ByOrderByTimestampDesc();
        return logs.stream()
                .map(this::mapToReplayStep)
                .collect(Collectors.toList());
    }

    private ReplayStep mapToReplayStep(HttpRequestLog log) {
        String reason = log.getAttackReason();

        // Live Update: If Rate Limit, fetch current count from Redis
        if ("RATE_LIMIT_EXCEEDED".equals(log.getAttackType())) {
            Long liveCount = rateLimitingService.getRateLimitCount(log.getIp());
            if (liveCount > 100) { // Only override if meaningful
                reason = "Rate limit exceeded: " + liveCount + " requests within window (Limit: 100)";
            }
        }

        return new ReplayStep(
                log.getMethod(),
                log.getPath(),
                log.getIp(),
                log.getTimestamp(),
                log.isSuspicious(),
                log.getAttackType(),
                log.getRiskScore(),
                reason,
                log.getHeaders());
    }
}
