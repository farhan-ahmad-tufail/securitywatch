import { useEffect, useRef, useMemo, useState } from 'react';
import { AlertOctagon, CheckCircle, Clock, Shield, Database, XOctagon, MousePointerClick, Brain, Terminal, Key, Cpu, Crosshair, ChevronUp } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const ATTACK_ICONS = {
    'SQL_INJECTION': <Database size={16} className="text-red-500" />,
    'XSS': <XOctagon size={16} className="text-purple-500" />,
    'ML_ANOMALY': <Brain size={16} className="text-pink-500" />,
    'RATE_LIMIT_EXCEEDED': <MousePointerClick size={16} className="text-yellow-500" />,
    'NONE': <CheckCircle size={16} className="text-green-500" />
};

const PathDisplay = ({ path }) => {
    const [expanded, setExpanded] = useState(false);
    const limit = 45;

    if (!path || path.length <= limit) return <span className="text-gray-300 py-0.5 break-all">{path}</span>;

    return (
        <span
            className="group/path cursor-pointer"
            onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }}
        >
            {expanded ? (
                <div className="mt-2 p-3 bg-black/50 rounded border border-white/10 font-mono text-[11px] break-all text-neonCyan shadow-inner relative hover:bg-black/60 transition-colors w-full block">
                    {path}
                    <div className="absolute top-1 right-1 p-1 bg-black/50 rounded-full text-gray-500 hover:text-white border border-white/5"><ChevronUp size={12} /></div>
                </div>
            ) : (
                <span className="text-gray-300 py-0.5 break-all hover:text-white transition-colors relative">
                    {path.substring(0, limit)}
                    <span className="text-gray-500 font-bold ml-2 select-none bg-white/5 px-2 py-0.5 rounded text-[10px] border border-white/10 whitespace-nowrap group-hover/path:border-neonCyan/30 group-hover/path:text-neonCyan transition-all">
                        ... +{path.length - limit}
                    </span>
                </span>
            )}
        </span>
    );
};

const getThreatSeverity = (score) => {
    if (score >= 51) return { label: 'CRITICAL', color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20' };
    if (score >= 31) return { label: 'HIGH', color: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/20' };
    if (score >= 16) return { label: 'MEDIUM', color: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20' };
    return { label: 'LOW', color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20' };
};

export default function ReplayViewer({ ip, steps }) {
    const scrollRef = useRef(null);

    // Auto-scroll to bottom on new steps
    const isIpChanged = useRef(false);

    // Track IP changes to force scroll on next data load
    useEffect(() => {
        isIpChanged.current = true;
    }, [ip]);

    // Auto-scroll logic
    useEffect(() => {
        if (scrollRef.current) {
            const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
            // Check if user is near the bottom (within 100px)
            const isAtBottom = scrollHeight - scrollTop - clientHeight < 100;

            // Scroll if:
            // 1. IP just changed (Force scroll to latest)
            // 2. User is already at bottom (Smart live update)
            // 3. Content is very short (Initial load)
            if (isIpChanged.current || isAtBottom || steps.length < 5) {
                scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
                isIpChanged.current = false; // Reset flag after force scroll
            }
        }
    }, [steps]);

    if (!ip) return (
        <div className="glass-card p-6 h-full flex flex-col items-center justify-center text-gray-500 md:col-start-2">
            <Shield size={48} className="mb-4 text-gray-700" />
            <p>Select an IP to reconstruct the attack timeline</p>
        </div>
    );

    const totalRequests = steps.length;
    const attackCount = steps.filter(s => s.suspicious).length;
    const riskLevel = attackCount > 5 ? 'CRITICAL' : attackCount > 0 ? 'HIGH' : 'LOW';
    const riskColor = riskLevel === 'CRITICAL' ? 'text-red-500' : riskLevel === 'HIGH' ? 'text-orange-500' : 'text-green-500';

    return (

        <div className="glass-card p-0 flex flex-col h-[600px] overflow-hidden bg-black/40 backdrop-blur-xl border border-white/10 shadow-2xl relative">

            {/* Background ambient glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[100px] pointer-events-none"></div>

            {/* Sticky Header Summary */}
            <div className="p-5 border-b border-white/10 flex justify-between items-center bg-black/60 backdrop-blur-md z-20 shadow-md">
                <div>
                    <h2 className="text-xl font-bold flex items-center gap-3 text-white tracking-wide">
                        <div className="relative">
                            <Clock className="text-neonCyan" size={24} />
                            <div className="absolute inset-0 bg-neonCyan/30 blur-md rounded-full animate-pulse-slow"></div>
                        </div>
                        Target: <span className="font-mono text-neonCyan drop-shadow-md">{ip}</span>
                    </h2>
                    <div className="flex gap-6 text-xs text-gray-400 mt-2 font-mono uppercase tracking-wider">
                        <span className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-gray-500"></span>
                            Requests: <strong className="text-white text-sm">{totalRequests}</strong>
                        </span>
                        <span className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                            Attacks: <strong className="text-red-400 text-sm">{attackCount}</strong>
                        </span>
                    </div>
                </div>

                {/* Visual Risk Gauge & Export */}
                <div className="text-right flex flex-col items-end gap-2">
                    <button
                        onClick={() => {
                            const data = JSON.stringify({ ip, timestamp: new Date().toISOString(), riskLevel, steps }, null, 2);
                            const blob = new Blob([data], { type: 'application/json' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `security_incident_${ip.replace(/\./g, '_')}_${Date.now()}.json`;
                            a.click();
                        }}
                        className="flex items-center gap-2 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded text-[10px] uppercase tracking-wider text-neonCyan transition-all hover:scale-105 active:scale-95 mb-1"
                    >
                        <Database size={12} /> Export Evidence
                    </button>

                    <div>
                        <span className="text-[10px] uppercase tracking-widest text-gray-500 block mb-1 font-semibold">Current Threat Level</span>
                        <div className="flex flex-col items-end gap-1">
                            <span className={`font-bold ${riskColor} text-2xl drop-shadow-lg tracking-wide`}>{riskLevel}</span>
                            <div className="w-24 h-2 bg-gray-800/50 rounded-full overflow-hidden backdrop-blur-sm border border-white/5">
                                <div
                                    className={`h-full transition-all duration-1000 ease-out bg-gradient-to-r shadow-[0_0_10px_currentColor]
                                        ${riskLevel === 'CRITICAL' ? 'from-orange-500 via-red-500 to-red-600' :
                                            riskLevel === 'HIGH' ? 'from-yellow-400 via-orange-500 to-orange-600' :
                                                'from-emerald-900 via-emerald-500 to-emerald-400'}`}
                                    style={{ width: riskLevel === 'CRITICAL' ? '100%' : riskLevel === 'HIGH' ? '70%' : '30%' }}
                                />
                            </div>
                        </div>
                    </div>
                    {/* Risk Reason Explainer */}
                    <div className="mt-2 text-[10px] text-gray-500 text-right max-w-[200px]">
                        <span className="font-bold text-gray-400 uppercase tracking-wider">Reason:</span>
                        <div className="leading-tight mt-0.5 text-gray-300">
                            {(() => {
                                const attacks = steps.filter(s => s.suspicious || s.attackType !== 'NONE' || s.threatScore > 0);
                                if (attacks.length === 0) return 'Normal traffic patterns detected';

                                if (steps.some(s => s.attackType === 'SQL_INJECTION' && s.path.includes('login'))) return 'Repeated authentication bypass attempts';
                                if (steps.some(s => s.attackType === 'SQL_INJECTION')) return 'Active Database Compromise Attempt';
                                if (steps.some(s => s.attackType === 'XSS')) return 'Malicious Script Injection Detected';
                                if (steps.some(s => s.attackType === 'RATE_LIMIT_EXCEEDED')) return 'High Volume Traffic Anomalies';
                                if (steps.some(s => s.attackType === 'ML_ANOMALY')) return 'Deviation from normal traffic patterns';
                                return 'Multiple Security Policy Violations';
                            })()}
                        </div>
                    </div>
                </div>
            </div>

            {/* Attack Window / Timeline */}
            <div className="px-6 pb-4 border-b border-white/5 flex gap-6 text-xs font-mono text-gray-500">
                <div className="flex items-center gap-2">
                    <Clock size={12} className="text-neonCyan" />
                    <span>First Seen: <span className="text-gray-300">{new Date(Math.min(...steps.map(s => new Date(s.timestamp)))).toLocaleTimeString()}</span></span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-1 h-1 rounded-full bg-gray-700" />
                    <span>Last Seen: <span className="text-gray-300">{new Date(Math.max(...steps.map(s => new Date(s.timestamp)))).toLocaleTimeString()}</span></span>
                </div>
                <div className="flex items-center gap-2 ml-auto">
                    <span className="text-gray-600">Duration: {(() => {
                        const min = Math.min(...steps.map(s => new Date(s.timestamp)));
                        const max = Math.max(...steps.map(s => new Date(s.timestamp)));
                        const diff = max - min;
                        if (diff < 1000) return '< 1s';
                        const sec = Math.floor(diff / 1000);
                        if (sec < 60) return `${sec}s`;
                        return `${Math.floor(sec / 60)}m ${sec % 60}s`;
                    })()}</span>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8 relative scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent" ref={scrollRef}>
                {/* Vertical Timeline Line */}
                <div className="absolute left-[2.25rem] top-8 bottom-8 w-0.5 bg-gradient-to-b from-transparent via-white/10 to-transparent z-0"></div>

                {steps.map((step, i) => {
                    const isAttack = step.suspicious;
                    const Icon = ATTACK_ICONS[step.attackType] || ATTACK_ICONS['NONE'];

                    // Dynamic Color Logic
                    const getStyles = (type) => {
                        switch (type) {
                            case 'XSS': return {
                                base: 'purple',
                                border: 'border-purple-500',
                                bg: 'bg-purple-500',
                                text: 'text-purple-500',
                                textLight: 'text-purple-400',
                                shadow: 'shadow-[0_4px_20px_rgba(168,85,247,0.15)]',
                                dotShadow: 'shadow-[0_0_15px_rgba(168,85,247,0.4)]',
                                gradient: 'bg-gradient-to-br from-purple-950/40 to-black/60'
                            };
                            case 'ML_ANOMALY': return {
                                base: 'pink',
                                border: 'border-pink-500',
                                bg: 'bg-pink-500',
                                text: 'text-pink-500',
                                textLight: 'text-pink-400',
                                shadow: 'shadow-[0_4px_20px_rgba(236,72,153,0.15)]',
                                dotShadow: 'shadow-[0_0_15px_rgba(236,72,153,0.4)]',
                                gradient: 'bg-gradient-to-br from-pink-950/40 to-black/60'
                            };
                            case 'RATE_LIMIT_EXCEEDED': return {
                                base: 'yellow',
                                border: 'border-yellow-500',
                                bg: 'bg-yellow-500',
                                text: 'text-yellow-500',
                                textLight: 'text-yellow-400',
                                shadow: 'shadow-[0_4px_20px_rgba(234,179,8,0.15)]',
                                dotShadow: 'shadow-[0_0_15px_rgba(234,179,8,0.4)]',
                                gradient: 'bg-gradient-to-br from-yellow-950/40 to-black/60'
                            };
                            case 'SQL_INJECTION':
                            default: return {
                                base: 'red',
                                border: 'border-red-500',
                                bg: 'bg-red-500',
                                text: 'text-red-500',
                                textLight: 'text-red-400',
                                shadow: 'shadow-[0_4px_20px_rgba(220,38,38,0.15)]',
                                dotShadow: 'shadow-[0_0_15px_rgba(220,38,38,0.4)]',
                                gradient: 'bg-gradient-to-br from-red-950/40 to-black/60'
                            };
                        }
                    };

                    const s = getStyles(step.attackType);

                    // Parse JSON Reason
                    let parsedReason = null;
                    try {
                        if (step.attackReason && step.attackReason.trim().startsWith('{')) {
                            parsedReason = JSON.parse(step.attackReason);
                        }
                    } catch (e) {
                        // ignore, plain text
                    }

                    return (
                        <div key={i} className="relative pl-14 z-10 group perspective-1000">
                            {/* Timeline Dot */}
                            <div className={`absolute left-6 -translate-x-1/2 top-4 w-9 h-9 rounded-full border-[3px] flex items-center justify-center shadow-lg transition-all duration-300 group-hover:scale-110
                                ${isAttack
                                    ? `bg-background ${s.border} ${s.dotShadow}`
                                    : 'bg-background border-gray-700 group-hover:border-gray-500 shadow-black/50'}`}
                            >
                                {Icon}
                            </div>

                            {/* Card */}
                            <div className={`p-0 rounded-xl border transition-all duration-300 transform group-hover:translate-x-1 overflow-hidden
                                ${isAttack
                                    ? `${s.gradient} ${s.border} ${s.shadow} hover:${s.border}`
                                    : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10 shadow-lg'}`}
                            >
                                {/* Impact Summary Banner (New Feature) */}
                                {parsedReason && parsedReason.impact && (
                                    <div className={`${s.bg}/10 border-b ${s.border} px-4 py-2 flex items-center gap-3`}>
                                        <div className={`${s.bg}/20 p-1 rounded-full`}><Crosshair size={12} className={s.textLight} /></div>
                                        <div>
                                            <div className={`text-[10px] items-center gap-2 ${s.text} font-bold tracking-widest uppercase flex`}>
                                                Impact Summary
                                            </div>
                                            <div className={`text-xs ${s.textLight} font-medium leading-tight opacity-90`}>
                                                {parsedReason.impact}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="p-5">
                                    <div className="flex justify-between items-center mb-3 border-b border-white/5 pb-2">
                                        <span className="text-[11px] font-mono flex items-center gap-2">
                                            <div className={`w-1.5 h-1.5 rounded-full ${isAttack ? `${s.bg} animate-pulse` : 'bg-gray-600'}`}></div>
                                            <span className="text-gray-500">{new Date(step.timestamp).toLocaleTimeString()}</span>
                                            <span className="text-gray-600">• {formatDistanceToNow(new Date(step.timestamp))} ago</span>
                                        </span>
                                        {isAttack && (
                                            <span className={`text-[10px] font-black uppercase tracking-widest border px-2 py-0.5 rounded
                                                ${s.textLight} ${s.border}/30 ${s.bg}/10`}>
                                                {step.attackType}
                                            </span>
                                        )}
                                    </div>

                                    <div className="font-mono text-sm break-all flex items-start gap-3">
                                        <span className={`font-bold px-2 py-0.5 rounded text-[10px] border ${step.method === 'GET' ? 'text-blue-400 bg-blue-400/10 border-blue-400/20' :
                                            step.method === 'POST' ? 'text-orange-400 bg-orange-400/10 border-orange-400/20' :
                                                'text-red-400 bg-red-400/10 border-red-400/20'
                                            }`}>
                                            {step.method}
                                        </span>
                                        <PathDisplay path={step.path} />
                                    </div>

                                    {/* Forensic Details (Only on hover/attack) */}
                                    {(isAttack || step.path.includes('?')) && (
                                        <div className="mt-4 pt-0 space-y-3">

                                            {/* EVIDENCE BOX */}
                                            {step.attackReason && (
                                                <div className={`bg-black/40 rounded-lg border overflow-hidden shadow-inner
                                                    ${s.border}`}>

                                                    {parsedReason ? (
                                                        // New Structured Forensic View
                                                        <div className="p-0">
                                                            <div className="grid grid-cols-[100px_1fr] border-b border-white/5 text-xs font-mono">
                                                                <div className="px-3 py-2 text-gray-500 border-r border-white/5 bg-white/5 flex items-center gap-2">
                                                                    <Terminal size={10} /> VECTOR
                                                                </div>
                                                                <div className="px-3 py-2 text-white font-bold">{parsedReason.vector}</div>
                                                            </div>
                                                            <div className="grid grid-cols-[100px_1fr] border-b border-white/5 text-xs font-mono">
                                                                <div className="px-3 py-2 text-gray-500 border-r border-white/5 bg-white/5 flex items-center gap-2">
                                                                    <Key size={10} /> PARAM
                                                                </div>
                                                                <div className="px-3 py-2 text-neonCyan">{parsedReason.parameter || 'N/A'}</div>
                                                            </div>
                                                            <div className="grid grid-cols-[100px_1fr] border-b border-white/5 text-xs font-mono">
                                                                <div className="px-3 py-2 text-gray-500 border-r border-white/5 bg-white/5 flex items-center gap-2">
                                                                    <Cpu size={10} /> PAYLOAD
                                                                </div>
                                                                <div className="px-3 py-2 text-gray-300 break-all bg-black/50">{parsedReason.payload}</div>
                                                            </div>
                                                            <div className="grid grid-cols-[100px_1fr] text-xs font-mono">
                                                                <div className="px-3 py-2 text-gray-500 border-r border-white/5 bg-white/5 flex items-center gap-2">
                                                                    <Shield size={10} /> TECHNIQUE
                                                                </div>
                                                                <div className="px-3 py-2 text-gray-400 italic">{parsedReason.technique || 'Standard Signature Match'}</div>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        // Legacy Text View
                                                        <div className={`p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap
                                                            ${step.attackType === 'RATE_LIMIT_EXCEEDED' ? 'text-yellow-200/90' : 'text-red-200/90'}`}>
                                                            <span className={`${step.attackType === 'RATE_LIMIT_EXCEEDED' ? 'text-yellow-500' : 'text-red-500'} select-none`}>{'> '}</span>
                                                            {step.attackReason}
                                                        </div>
                                                    )}

                                                    {step.attackType === 'ML_ANOMALY' && (
                                                        <div className="px-3 pb-3 pt-0">
                                                            <div className="mt-3 pt-2 border-t border-purple-500/30 grid grid-cols-2 gap-2 text-[10px] text-purple-200">
                                                                <div>
                                                                    <span className="text-purple-400 uppercase tracking-wider block mb-0.5">Confidence</span>
                                                                    <span className={`font-bold ${step.mlConfidence === 'HIGH' ? 'text-red-400' : step.mlConfidence === 'MEDIUM' ? 'text-orange-400' : 'text-gray-400'}`}>
                                                                        {step.mlConfidence || 'UNKNOWN'}
                                                                    </span>
                                                                </div>
                                                                <div>
                                                                    <span className="text-purple-400 uppercase tracking-wider block mb-0.5">Frequency</span>
                                                                    <span className="font-bold text-white">{step.mlFrequency || 1} / 5m</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Threat Score Breakdown */}
                                                    {step.threatScore > 0 && (
                                                        <div className="px-3 pb-3 mt-1 pt-2 border-t border-white/10">
                                                            <div className="flex justify-between items-center mb-2">
                                                                <span className="text-gray-400 uppercase tracking-wider text-[10px]">Threat Score</span>
                                                                <span className={`font-bold text-lg ${getThreatSeverity(step.threatScore).color}`}>{step.threatScore}</span>
                                                            </div>
                                                            {step.threatBreakdown && (
                                                                <div className="space-y-1">
                                                                    {Object.entries(step.threatBreakdown).map(([factor, points]) => (
                                                                        <div key={factor} className="flex justify-between text-[10px] text-gray-400 font-mono">
                                                                            <span>{factor}</span>
                                                                            <span className="text-gray-300">+{points}</span>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            {!parsedReason && step.headers && Object.entries(step.headers).map(([k, v]) =>
                                                (k.toLowerCase() === 'user-agent' || k.toLowerCase().includes('sql')) && (
                                                    <div key={k} className="flex gap-2 text-xs font-mono group/header px-2 py-1 rounded hover:bg-white/5 transition-colors">
                                                        <span className="text-gray-500 w-24 shrink-0 uppercase tracking-wider text-[10px] pt-0.5">{k}</span>
                                                        <span className="text-gray-400 truncate group-hover/header:text-gray-200 transition-colors">{v}</span>
                                                    </div>
                                                ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
