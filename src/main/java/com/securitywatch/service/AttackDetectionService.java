package com.securitywatch.service;

import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.regex.Pattern;

@Service
public class AttackDetectionService {

    // Simple In-Memory History: IP -> List of Anomaly Timestamps
    private static final java.util.Map<String, java.util.Deque<java.time.Instant>> anomalyHistory = new java.util.concurrent.ConcurrentHashMap<>();

    // SQL Injection Patterns
    // 1. ' OR '1'='1
    // 2. -- comment
    // 3. UNION SELECT
    // 4. ; DROP TABLE
    private static final Pattern SQL_INJECTION_PATTERN = Pattern.compile(
            "('(\\s)*OR(\\s)*'1'(\\s)*=(\\s)*'1|--|;(\\s)*DROP|UNION(\\s)+SELECT|(\\s)+OR(\\s)+1=1)",
            Pattern.CASE_INSENSITIVE);

    // XSS Patterns
    // 1. <script>
    // 2. javascript:
    // 3. onerror=
    // 4. onload=
    private static final Pattern XSS_PATTERN = Pattern.compile(
            "(?i)(" +
                    "<\\s*script|" +
                    "on\\w+\\s*=|" +
                    "javascript:|" +
                    "<\\s*img|" +
                    "<\\s*svg|" +
                    "<\\s*iframe" +
                    ")",
            Pattern.CASE_INSENSITIVE);

    public AttackAnalysisResult analyzeRequestDetailed(String ip, String path, String method,
            Map<String, String> queryParams,
            Map<String, String> headers) {

        int threatScore = 0;
        java.util.Map<String, Integer> breakdown = new java.util.HashMap<>();
        java.util.List<String> reasons = new java.util.ArrayList<>();
        String primaryType = "NONE";
        double maxRisk = 0.0;

        String reason;

        // 1. SQL Injection Checsk
        boolean sqliFound = false;
        // Path
        if ((reason = getSqlInjectionReason(path)) != null) {
            sqliFound = true;
            reasons.add("SQLi in Path: " + reason);
        }
        // Params
        for (Map.Entry<String, String> entry : queryParams.entrySet()) {
            if ((reason = getSqlInjectionReason(entry.getValue())) != null) {
                sqliFound = true;
                reasons.add("SQLi in Param '" + entry.getKey() + "': " + reason);
            }
        }
        // Headers
        String[] riskyHeaders = { "User-Agent", "Referer" };
        for (String header : riskyHeaders) {
            String val = headers.get(header);
            if (val != null && (reason = getSqlInjectionReason(val)) != null) {
                sqliFound = true;
                reasons.add("SQLi in Header '" + header + "': " + reason);
            }
        }

        if (sqliFound) {
            threatScore += 20;
            breakdown.put("SQL Injection", 20);
            primaryType = "SQL_INJECTION";
            maxRisk = 1.0;
        }

        // 2. XSS Checks
        boolean xssFound = false;
        // Path
        if ((reason = getXssReason(path)) != null) {
            xssFound = true;
            reasons.add("XSS in Path: " + reason);
        }
        // Params
        for (Map.Entry<String, String> entry : queryParams.entrySet()) {
            if ((reason = getXssReason(entry.getValue())) != null) {
                xssFound = true;
                reasons.add("XSS in Param '" + entry.getKey() + "': " + reason);
            }
        }
        // Headers
        for (String header : riskyHeaders) {
            String val = headers.get(header);
            if (val != null && (reason = getXssReason(val)) != null) {
                xssFound = true;
                reasons.add("XSS in Header '" + header + "': " + reason);
            }
        }

        if (xssFound) {
            threatScore += 15;
            breakdown.put("XSS", 15);
            if (maxRisk < 1.0) { // Keep SQLi as primary if both exist (higher score)
                primaryType = "XSS";
                maxRisk = 1.0;
            }
        }

        // --- ML ANOMALY DETECTION (Phase 5) ---
        // Always run now to get full threat score
        Double mlScoreVal = null;
        String mlConfidence = null;
        int mlFrequency = 0;

        try {
            org.springframework.web.client.RestTemplate restTemplate = new org.springframework.web.client.RestTemplate();
            Map<String, Object> payload = new java.util.HashMap<>();
            payload.put("path", path);
            payload.put("method", method);
            payload.put("headers", headers);

            // Call Python Service
            @SuppressWarnings("unchecked")
            Map<String, Object> result = restTemplate.postForObject("http://localhost:5000/predict", payload,
                    Map.class);

            if (result != null && Boolean.TRUE.equals(result.get("anomaly"))) {
                Double score = (Double) result.get("score");
                mlScoreVal = score;

                // Track Frequency
                java.util.Deque<java.time.Instant> history = anomalyHistory.computeIfAbsent(ip,
                        k -> new java.util.concurrent.LinkedBlockingDeque<>());
                java.time.Instant now = java.time.Instant.now();
                history.add(now);

                // Prune
                java.time.Instant fiveMinutesAgo = now.minusSeconds(300);
                while (!history.isEmpty() && history.peek().isBefore(fiveMinutesAgo)) {
                    history.poll();
                }

                int frequency = history.size();
                mlFrequency = frequency;
                String confidence = "LOW";
                int mlThreatPoints = 5;

                // Gating & Scoring
                if (score < -0.7 && frequency >= 3) {
                    confidence = "HIGH";
                    mlThreatPoints = 15;
                } else if (score < -0.6 || frequency >= 2) {
                    confidence = "MEDIUM";
                    mlThreatPoints = 10;
                }

                mlConfidence = confidence;
                threatScore += mlThreatPoints;
                breakdown.put("ML Anomaly (" + confidence + ")", mlThreatPoints);

                if (frequency > 1) {
                    threatScore += 5;
                    breakdown.put("Repeated Anomaly", 5);
                }

                if (primaryType.equals("NONE")) {
                    primaryType = "ML_ANOMALY";
                    maxRisk = "HIGH".equals(confidence) ? 0.9 : "MEDIUM".equals(confidence) ? 0.6 : 0.3;
                }
                reasons.add("ML Anomaly: Score=" + String.format("%.2f", score) + ", Freq=" + frequency);
            }
        } catch (Exception e) {
            // Ignore ML errors
        }

        if (threatScore > 0) {
            // Construct JSON Reason for Frontend Forensic Grid
            String jsonReason;
            if (primaryType.equals("ML_ANOMALY")) {
                jsonReason = String.format(
                        "{\"vector\": \"ML_ANOMALY\", \"parameter\": \"N/A\", \"payload\": \"Score: %.2f\", \"technique\": \"Isolation Forest\", \"impact\": \"Deviation from normal traffic patterns\"}",
                        mlScoreVal != null ? mlScoreVal : 0.0);
            } else if (sqliFound || xssFound) {
                // Pick the first significant reason for the structured view
                String vector = sqliFound ? "SQL_INJECTION" : "XSS";
                String technique = sqliFound ? "Tautology / Union-Based" : "Script Injection";

                // Extract details from the first reason string (simple parsing for now)
                String firstReason = reasons.size() > 0 ? reasons.get(0) : "";
                String param = "UNKNOWN";
                String payload = "UNKNOWN";

                if (firstReason.contains("Param '")) {
                    int pStart = firstReason.indexOf("Param '") + 7;
                    int pEnd = firstReason.indexOf("':", pStart);
                    if (pEnd > pStart)
                        param = firstReason.substring(pStart, pEnd);
                } else if (firstReason.contains("Header '")) {
                    int pStart = firstReason.indexOf("Header '") + 8;
                    int pEnd = firstReason.indexOf("':", pStart);
                    if (pEnd > pStart)
                        param = firstReason.substring(pStart, pEnd);
                }

                if (firstReason.contains(": ")) {
                    payload = firstReason.substring(firstReason.indexOf(": ") + 2);
                }

                String impact = path.contains("login") ? "Attempted authentication bypass"
                        : "Attempted database unauthorized access";
                if (xssFound && !sqliFound)
                    impact = "Attempted malicious script execution";

                // Escape quotes for JSON
                param = param.replace("\"", "\\\"");
                payload = payload.replace("\"", "\\\"");

                jsonReason = String.format(
                        "{\"vector\": \"%s\", \"parameter\": \"%s\", \"payload\": \"%s\", \"technique\": \"%s\", \"impact\": \"%s\"}",
                        vector, param, payload, technique, impact);
            } else {
                jsonReason = String
                        .format("{\"vector\": \"UNKNOWN\", \"impact\": \"Unclassified suspicious activity\"}");
            }

            return new AttackAnalysisResult(true, primaryType, maxRisk,
                    jsonReason,
                    mlScoreVal, mlConfidence, mlFrequency,
                    threatScore, breakdown);
        }

        return AttackAnalysisResult.safe();
    }

    private String getSqlInjectionReason(String input) {
        if (input == null)
            return null;
        java.util.regex.Matcher matcher = SQL_INJECTION_PATTERN.matcher(input);
        if (matcher.find()) {
            return matcher.group(); // Returns the exact matching substring e.g. " OR 1=1"
        }
        return null;
    }

    private String getXssReason(String input) {
        if (input == null)
            return null;
        java.util.regex.Matcher matcher = XSS_PATTERN.matcher(input);
        if (matcher.find()) {
            return matcher.group(); // Returns e.g. "<script"
        }
        return null;
    }

}
