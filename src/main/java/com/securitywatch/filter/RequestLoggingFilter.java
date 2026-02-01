package com.securitywatch.filter;

import com.securitywatch.model.HttpRequestLog;
import com.securitywatch.repository.LogRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;
import java.util.Enumeration;
import java.util.HashMap;
import java.util.Map;

@Component
public class RequestLoggingFilter extends OncePerRequestFilter {

    private static final Logger log = LoggerFactory.getLogger(RequestLoggingFilter.class);

    private final LogRepository logRepository;
    private final com.securitywatch.service.AttackDetectionService attackDetectionService;
    private final com.securitywatch.service.RateLimitingService rateLimitingService;

    public RequestLoggingFilter(LogRepository logRepository,
            com.securitywatch.service.AttackDetectionService attackDetectionService,
            com.securitywatch.service.RateLimitingService rateLimitingService) {
        this.logRepository = logRepository;
        this.attackDetectionService = attackDetectionService;
        this.rateLimitingService = rateLimitingService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        // 0. EXCLUDE INTERNAL ENDPOINTS (Stop Self-Pollution)
        String requestPath = request.getRequestURI();
        if (requestPath.startsWith("/api/replay") || requestPath.startsWith("/favicon.ico")
                || requestPath.startsWith("/api/internal")) {
            filterChain.doFilter(request, response);
            return;
        }

        // 1. Capture details BEFORE chain execution

        // Extract headers
        Map<String, String> headers = new HashMap<>(); // Standard Map
        // We need case-insensitive lookups for detection, but for logging we keep
        // original case.
        // However, the Service expects a Map.
        Map<String, String> detectionHeaders = new HashMap<>(); // Using this for analysis

        Enumeration<String> headerNames = request.getHeaderNames();
        while (headerNames.hasMoreElements()) {
            String key = headerNames.nextElement();
            String value = request.getHeader(key);
            headers.put(key, value);
            // Normalized keys for detection references (e.g. "User-Agent")
            // Actually the service loops through specific keys or all values.
            detectionHeaders.put(key, value);
        }

        String remoteAddr = request.getRemoteAddr();
        // Handling X-Forwarded-For if behind proxy
        String forwardedFor = request.getHeader("X-Forwarded-For");
        if (forwardedFor != null && !forwardedFor.isEmpty()) {
            remoteAddr = forwardedFor.split(",")[0];
        }

        // Capture Query Params
        Map<String, String[]> parameterMap = request.getParameterMap();
        Map<String, String> simpleParams = new HashMap<>();
        parameterMap.forEach((k, v) -> simpleParams.put(k, v.length > 0 ? v[0] : ""));

        // 2. ATTACK DETECTION & RATE LIMITING
        String rateLimitReason = rateLimitingService.checkRateLimit(remoteAddr);

        com.securitywatch.service.AttackAnalysisResult analysis = attackDetectionService
                .analyzeRequestDetailed(remoteAddr, request.getRequestURI(), request.getMethod(), simpleParams,
                        detectionHeaders);

        // 3. Prepare Log Object
        HttpRequestLog logEntry = new HttpRequestLog();
        logEntry.setIp(remoteAddr);
        logEntry.setMethod(request.getMethod());
        logEntry.setPath(request.getRequestURI());
        logEntry.setHeaders(headers);
        logEntry.setTimestamp(Instant.now());
        logEntry.setUserAgent(request.getHeader("User-Agent"));

        if (rateLimitReason != null) {
            if ("VIOLATION_SILENT".equals(rateLimitReason)) {
                return;
            }
            logEntry.setSuspicious(true);
            logEntry.setAttackType("RATE_LIMIT_EXCEEDED");

            // Add Rate Limit Score
            int currentScore = analysis.getThreatScore();
            currentScore += 10;

            Map<String, Integer> breakdown = analysis.getThreatBreakdown();
            if (breakdown == null)
                breakdown = new HashMap<>();
            breakdown.put("Rate Limit Exceeded", 10);

            logEntry.setThreatScore(currentScore);
            logEntry.setThreatBreakdown(breakdown);

            logEntry.setRiskScore(1.0);
            logEntry.setAttackReason(rateLimitReason);
        } else if (analysis.isSuspicious()) {
            logEntry.setSuspicious(true);
            logEntry.setAttackType(analysis.getAttackType());
            logEntry.setRiskScore(analysis.getRiskScore());
            logEntry.setAttackReason(analysis.getReason());
            logEntry.setThreatScore(analysis.getThreatScore());
            logEntry.setThreatBreakdown(analysis.getThreatBreakdown());

            // Map ML fields
            if (analysis.getMlScore() != null) {
                logEntry.setMlScore(analysis.getMlScore());
                logEntry.setMlConfidence(analysis.getMlConfidence());
                logEntry.setMlFrequency(analysis.getMlFrequency());
            }
        } else {
            logEntry.setSuspicious(false);
            logEntry.setAttackType("NONE");
            logEntry.setRiskScore(0.0);
            logEntry.setAttackReason(null);
        }

        // 4. Persist Log
        try {
            logRepository.save(logEntry);
            if (logEntry.isSuspicious()) {
                log.warn("SUSPICIOUS REQUEST BLOCKED/LOGGED: Type={}, IP={}", logEntry.getAttackType(),
                        logEntry.getIp());
            } else {
                log.info("Logged Request: {} {} from {}", request.getMethod(), request.getRequestURI(), remoteAddr);
            }
        } catch (Exception e) {
            log.error("Failed to save request log", e);
        }

        // 5. Continue Chain
        filterChain.doFilter(request, response);
    }
}
