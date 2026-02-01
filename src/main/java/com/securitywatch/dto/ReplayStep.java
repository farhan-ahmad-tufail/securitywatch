package com.securitywatch.dto;

import java.time.Instant;
import java.util.Map;

public class ReplayStep {
    private String method;
    private String path;
    private String ip;
    private Instant timestamp;
    private boolean suspicious;
    private String attackType;
    private double riskScore;
    private String attackReason;
    private Map<String, String> headers; // Simplified headers

    public ReplayStep(String method, String path, String ip, Instant timestamp, boolean suspicious, String attackType,
            double riskScore, String attackReason, Map<String, String> headers) {
        this.method = method;
        this.path = path;
        this.ip = ip;
        this.timestamp = timestamp;
        this.suspicious = suspicious;
        this.attackType = attackType;
        this.riskScore = riskScore;
        this.attackReason = attackReason;
        this.headers = headers;
    }

    // Getters
    public String getMethod() {
        return method;
    }

    public String getPath() {
        return path;
    }

    public String getIp() {
        return ip;
    }

    public Instant getTimestamp() {
        return timestamp;
    }

    public boolean isSuspicious() {
        return suspicious;
    }

    public String getAttackType() {
        return attackType;
    }

    public double getRiskScore() {
        return riskScore;
    }

    public String getAttackReason() {
        return attackReason;
    }

    public Map<String, String> getHeaders() {
        return headers;
    }
}
