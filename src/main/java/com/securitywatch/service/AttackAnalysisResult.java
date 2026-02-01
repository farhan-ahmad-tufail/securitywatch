package com.securitywatch.service;

public class AttackAnalysisResult {
    private boolean suspicious;
    private String attackType;
    private Double mlScore;
    private String mlConfidence;
    private int mlFrequency;
    private double riskScore;
    private String reason;
    private int threatScore;
    private java.util.Map<String, Integer> threatBreakdown;

    public AttackAnalysisResult(boolean suspicious, String attackType, double riskScore, String reason) {
        this(suspicious, attackType, riskScore, reason, null, null, 0, 0, null);
    }

    public AttackAnalysisResult(boolean suspicious, String attackType, double riskScore, String reason, Double mlScore,
            String mlConfidence, int mlFrequency) {
        this(suspicious, attackType, riskScore, reason, mlScore, mlConfidence, mlFrequency, 0, null);
    }

    public AttackAnalysisResult(boolean suspicious, String attackType, double riskScore, String reason, Double mlScore,
            String mlConfidence, int mlFrequency, int threatScore, java.util.Map<String, Integer> threatBreakdown) {
        this.suspicious = suspicious;
        this.attackType = attackType;
        this.riskScore = riskScore;
        this.reason = reason;
        this.mlScore = mlScore;
        this.mlConfidence = mlConfidence;
        this.mlFrequency = mlFrequency;
        this.threatScore = threatScore;
        this.threatBreakdown = threatBreakdown;
    }

    public int getThreatScore() {
        return threatScore;
    }

    public java.util.Map<String, Integer> getThreatBreakdown() {
        return threatBreakdown;
    }

    public static AttackAnalysisResult safe() {
        return new AttackAnalysisResult(false, "NONE", 0.0, null);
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

    public String getReason() {
        return reason;
    }

    public Double getMlScore() {
        return mlScore;
    }

    public String getMlConfidence() {
        return mlConfidence;
    }

    public int getMlFrequency() {
        return mlFrequency;
    }
}
