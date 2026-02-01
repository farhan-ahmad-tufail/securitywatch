package com.securitywatch.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;
import java.util.Map;
import java.util.Objects;

@Document(collection = "http_logs")
public class HttpRequestLog {
    @Id
    private String id;

    private String ip;
    private String method;
    private String path;
    private Map<String, String> headers;
    private Instant timestamp;
    private String userAgent;

    // Phase 2 fields
    private boolean suspicious;
    private String attackType;
    private double riskScore;
    private String attackReason;

    // Phase 5: ML Analysis
    private Double mlScore; // Raw anomaly score
    private boolean mlAnomaly; // True if ML flagged it
    private String mlConfidence; // LOW, MEDIUM, HIGH
    private int mlFrequency; // Count of anomalies in last 5 min

    // Phase 7: Threat Scoring
    private int threatScore;
    private Map<String, Integer> threatBreakdown;

    public HttpRequestLog() {
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getIp() {
        return ip;
    }

    public void setIp(String ip) {
        this.ip = ip;
    }

    public String getMethod() {
        return method;
    }

    public void setMethod(String method) {
        this.method = method;
    }

    public String getPath() {
        return path;
    }

    public void setPath(String path) {
        this.path = path;
    }

    public Map<String, String> getHeaders() {
        return headers;
    }

    public void setHeaders(Map<String, String> headers) {
        this.headers = headers;
    }

    public Instant getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(Instant timestamp) {
        this.timestamp = timestamp;
    }

    public String getUserAgent() {
        return userAgent;
    }

    public void setUserAgent(String userAgent) {
        this.userAgent = userAgent;
    }

    public boolean isSuspicious() {
        return suspicious;
    }

    public void setSuspicious(boolean suspicious) {
        this.suspicious = suspicious;
    }

    public String getAttackType() {
        return attackType;
    }

    public void setAttackType(String attackType) {
        this.attackType = attackType;
    }

    public double getRiskScore() {
        return riskScore;
    }

    public void setRiskScore(double riskScore) {
        this.riskScore = riskScore;
    }

    public String getAttackReason() {
        return attackReason;
    }

    public void setAttackReason(String attackReason) {
        this.attackReason = attackReason;
    }

    public Double getMlScore() {
        return mlScore;
    }

    public void setMlScore(Double mlScore) {
        this.mlScore = mlScore;
    }

    public boolean isMlAnomaly() {
        return mlAnomaly;
    }

    public void setMlAnomaly(boolean mlAnomaly) {
        this.mlAnomaly = mlAnomaly;
    }

    public String getMlConfidence() {
        return mlConfidence;
    }

    public void setMlConfidence(String mlConfidence) {
        this.mlConfidence = mlConfidence;
    }

    public int getMlFrequency() {
        return mlFrequency;
    }

    public void setMlFrequency(int mlFrequency) {
        this.mlFrequency = mlFrequency;
    }

    public int getThreatScore() {
        return threatScore;
    }

    public void setThreatScore(int threatScore) {
        this.threatScore = threatScore;
    }

    public Map<String, Integer> getThreatBreakdown() {
        return threatBreakdown;
    }

    public void setThreatBreakdown(Map<String, Integer> threatBreakdown) {
        this.threatBreakdown = threatBreakdown;
    }

    @Override
    public String toString() {
        return "HttpRequestLog{" +
                "id='" + id + '\'' +
                ", ip='" + ip + '\'' +
                ", method='" + method + '\'' +
                ", path='" + path + '\'' +
                ", timestamp=" + timestamp +
                ", suspicious=" + suspicious +
                '}';
    }

    @Override
    public boolean equals(Object o) {
        if (this == o)
            return true;
        if (o == null || getClass() != o.getClass())
            return false;
        HttpRequestLog that = (HttpRequestLog) o;
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }
}
