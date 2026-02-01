import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { Activity, Search, Filter, AlertTriangle, Shield, ShieldAlert, Zap, ChevronRight, ChevronDown, ChevronUp, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const SEVERITY_MAP = {
    'SQL_INJECTION': { score: 90, color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20', gradient: 'from-green-500 via-orange-500 to-red-500', label: 'CRITICAL' },
    'XSS': { score: 70, color: 'text-purple-500', bg: 'bg-purple-500/10', border: 'border-purple-500/20', gradient: 'from-green-500 to-purple-500', label: 'HIGH' },
    'PATH_ATTACK': { score: 60, color: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/20', gradient: 'from-green-500 to-orange-500', label: 'MEDIUM' },
    'ML_ANOMALY': { score: 80, color: 'text-pink-500', bg: 'bg-pink-500/10', border: 'border-pink-500/20', gradient: 'from-purple-500 to-pink-500', label: 'AI DETECTED' },
    'RATE_LIMIT_EXCEEDED': { score: 40, color: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', gradient: 'from-green-500 to-yellow-500', label: 'WARN' },
    'NONE': { score: 5, color: 'text-green-500', bg: 'bg-green-500/10', border: 'border-green-500/20', gradient: 'from-green-500 to-emerald-600', label: 'SAFE' },
};

const PathDisplay = ({ path }) => {
    const [expanded, setExpanded] = useState(false);
    const limit = 45;

    if (!path || path.length <= limit) return <div>{path}</div>;

    return (
        <div
            className="group/path"
            onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }}
        >
            {expanded ? (
                <div className="mt-1 p-2 bg-black/50 rounded border border-white/10 font-mono text-[11px] break-all text-neonCyan shadow-inner relative cursor-pointer hover:bg-black/60 transition-colors block w-full">
                    {path}
                    <div className="absolute top-1 right-1 p-1 bg-black/50 rounded-full text-gray-500 hover:text-white"><ChevronUp size={12} /></div>
                </div>
            ) : (
                <div className="cursor-pointer hover:text-white transition-colors relative flex items-center gap-1 group-hover/path:text-white">
                    <span className="truncate">{path.substring(0, limit)}</span>
                    <span className="text-gray-500 font-bold select-none bg-white/5 px-1.5 py-0.5 rounded text-[10px] border border-white/10 whitespace-nowrap group-hover/path:border-neonCyan/30 group-hover/path:text-neonCyan transition-all">
                        ... +{path.length - limit}
                    </span>
                </div>
            )}
        </div>
    );
};

export default function LiveAttacksTable({ onSelectIp, selectedIp }) {
    const [logs, setLogs] = useState([]);
    // const [filter, setFilter] = useState('ALL'); // Changed default to ATTACKS to show feature better? No keep ALL.
    const [filter, setFilter] = useState('ALL');
    const [expandedGroups, setExpandedGroups] = useState(new Set());

    const formatIp = (ip) => {
        if (!ip) return '';
        if (ip.length > 20) {
            return `${ip.substring(0, 8)}...${ip.substring(ip.length - 4)}`;
        }
        return ip;
    };

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                const res = await axios.get('http://localhost:8080/api/replay/timeline');
                setLogs(res.data);
            } catch (err) {
                console.error("Failed to fetch logs", err);
            }
        };

        fetchLogs();
        const interval = setInterval(fetchLogs, 2000);
        return () => clearInterval(interval);
    }, []);

    const filteredLogs = useMemo(() => {
        return logs.filter(log => {
            if (filter === 'ALL') return true;
            if (filter === 'SUSPICIOUS') return log.suspicious;
            if (filter === 'ATTACKS') return log.suspicious && log.attackType !== 'RATE_LIMIT_EXCEEDED';
            return true;
        });
    }, [logs, filter]);

    // Grouping Logic
    const groups = useMemo(() => {
        const map = new Map();

        filteredLogs.forEach(log => {
            // Group Key: Contextual Identity
            const key = `${log.ip}-${log.method}-${log.path}-${log.attackType}`;

            if (!map.has(key)) {
                map.set(key, {
                    key,
                    displayLog: log, // Representative log for the group header
                    items: [],
                    latestTime: log.timestamp,
                    earliestTime: log.timestamp,
                    count: 0
                });
            }

            const group = map.get(key);
            group.items.push(log);
            group.count++;

            // Keep times updated
            if (new Date(log.timestamp) > new Date(group.latestTime)) group.latestTime = log.timestamp;
            if (new Date(log.timestamp) < new Date(group.earliestTime)) group.earliestTime = log.timestamp;

            // Update display log to be the latest one (so we see the most recent risk score etc)
            if (new Date(log.timestamp) >= new Date(group.displayLog.timestamp)) {
                group.displayLog = log;
            }
        });

        // Convert to array and sort by latest time DESC
        return Array.from(map.values()).sort((a, b) =>
            new Date(b.latestTime) - new Date(a.latestTime)
        );
    }, [filteredLogs]);

    const toggleGroup = (key) => {
        const next = new Set(expandedGroups);
        if (next.has(key)) next.delete(key);
        else next.add(key);
        setExpandedGroups(next);
    };

    return (
        <div className="glass-card p-6 min-h-[500px] flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold flex items-center gap-2">
                    <Activity className="text-neonCyan animate-pulse-fast" />
                    Live Traffic Monitor
                    <span className="text-xs font-normal text-gray-400 ml-2">(All Targets)</span>
                </h2>

                <div className="flex bg-surface rounded-lg p-1 border border-white/10">
                    <button onClick={() => setFilter('ALL')} className={`px-3 py-1 text-xs rounded-md transition-all ${filter === 'ALL' ? 'bg-white/10 text-white shadow' : 'text-gray-400 hover:text-white'}`}>All</button>
                    <button onClick={() => setFilter('SUSPICIOUS')} className={`px-3 py-1 text-xs rounded-md transition-all flex items-center gap-1 ${filter === 'SUSPICIOUS' ? 'bg-yellow-500/20 text-yellow-400 shadow' : 'text-gray-400 hover:text-white'}`}><AlertTriangle size={10} /> Suspicious</button>
                    <button onClick={() => setFilter('ATTACKS')} className={`px-3 py-1 text-xs rounded-md transition-all flex items-center gap-1 ${filter === 'ATTACKS' ? 'bg-red-500/20 text-red-500 shadow' : 'text-gray-400 hover:text-white'}`}><Zap size={10} /> Attacks</button>
                </div>
            </div>

            <div className="overflow-x-hidden flex-1 h-[500px] overflow-y-auto custom-scrollbar">
                <table className="w-full text-left text-sm border-separate border-spacing-y-1 table-fixed">
                    <thead className="text-gray-400 sticky top-0 bg-background/95 backdrop-blur z-30 shadow-sm">
                        <tr>
                            <th className="p-2 w-4"></th>
                            <th className="p-2 w-[140px]">Timestamp / Group</th>
                            <th className="p-2 w-[110px]">Target IP</th>
                            <th className="p-2 w-[70px]">Method</th>
                            <th className="p-2 w-auto">Path / Details</th>
                            <th className="p-2 w-[100px]">Detection</th>
                        </tr>
                    </thead>
                    <tbody>
                        {groups.map((group) => {
                            const { displayLog, count, key, items } = group;
                            const style = SEVERITY_MAP[displayLog.attackType] || SEVERITY_MAP['NONE'];
                            const isExpanded = expandedGroups.has(key);
                            const isGroup = count > 1;

                            return (
                                <>
                                    {/* Group Header Row */}
                                    <tr
                                        key={key}
                                        onClick={(e) => {
                                            if (isGroup) {
                                                toggleGroup(key);
                                                // Also select the latest IP
                                                onSelectIp(displayLog.ip);
                                            } else {
                                                onSelectIp(displayLog.ip);
                                            }
                                        }}
                                        className={`group border-b border-transparent transition-all duration-200 cursor-pointer
                                            ${displayLog.ip === selectedIp
                                                ? 'bg-neonCyan/10 border-l-2 border-l-neonCyan shadow-[inset_0_0_20px_rgba(34,211,238,0.05)]' // SELECTED: Cyan Tint
                                                : isGroup
                                                    ? 'bg-white/5 hover:bg-white/10'
                                                    : 'hover:bg-white/5'}

                                            ${displayLog.ip !== selectedIp && isGroup && expandedGroups.has(key)
                                                ? 'border-l-2 border-l-gray-600 bg-white/5' // EXPANDED (NOT SELECTED)
                                                : ''}

                                            ${/* Attack Severity Tint (Only if not selected) */ ''}
                                            ${displayLog.ip !== selectedIp && !expandedGroups.has(key) && displayLog.suspicious
                                                ? `border-l-2 ${style.border.replace('/20', '')} ${style.bg.replace('/10', '/5')}`
                                                : ''}

                                           ${/* Normal Row Fallback */ ''}
                                            ${displayLog.ip !== selectedIp && !expandedGroups.has(key) && !displayLog.suspicious
                                                ? 'border-l-2 border-l-transparent'
                                                : ''}
                                        `}
                                    >
                                        <td className="p-2 text-center text-gray-500">
                                            {isGroup && (
                                                isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />
                                            )}
                                        </td>

                                        <td className="p-2 font-mono text-xs">
                                            <div className="flex flex-col">
                                                <div className="flex items-center gap-2">
                                                    <span className={`${isGroup ? 'text-white font-bold' : 'text-gray-500'}`}>
                                                        {new Date(displayLog.timestamp).toLocaleTimeString()}
                                                    </span>
                                                    {isGroup && (
                                                        <div className="relative group/tooltip flex items-center">
                                                            <span className="px-1.5 py-0.5 rounded-full bg-neonCyan/20 text-neonCyan text-[10px] font-bold cursor-help">
                                                                x{count}
                                                            </span>
                                                            {/* Custom Modern Tooltip */}
                                                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max hidden group-hover/tooltip:block z-[60]">
                                                                <div className="bg-gray-900/95 backdrop-blur text-gray-200 text-[10px] px-3 py-1.5 rounded border border-white/10 shadow-xl whitespace-nowrap relative">
                                                                    {count} correlated events in this group
                                                                    {/* Arrow */}
                                                                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900/95"></div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                                {/* Removed Metadata from here to fix wrapping */}
                                                {!isGroup && (
                                                    <span className="text-gray-600 text-[10px] mt-0.5">• {formatDistanceToNow(new Date(displayLog.timestamp), { addSuffix: true })}</span>
                                                )}
                                            </div>
                                        </td>

                                        <td className="p-2 font-mono text-sm text-neonCyan truncate">
                                            {displayLog.ip}
                                        </td>

                                        <td className="p-2">
                                            <span className={`px-2 py-1 rounded text-[10px] font-bold border ${displayLog.method === 'GET' ? 'text-blue-400 border-blue-400/20 bg-blue-400/10' :
                                                displayLog.method === 'POST' ? 'text-orange-400 border-orange-400/20 bg-orange-400/10' :
                                                    'text-red-400 border-red-400/20 bg-red-400/10'}`}>
                                                {displayLog.method}
                                            </span>
                                        </td>

                                        <td className="p-2 font-mono text-sm text-gray-300 break-all">
                                            <PathDisplay path={displayLog.path} />

                                            {/* Moved Metadata Here for Better Width */}
                                            {isGroup && (
                                                <div className="flex flex-col gap-1 mt-1.5 items-start">
                                                    <span className="text-[10px] text-orange-400 flex items-center gap-1 font-bold uppercase tracking-wide bg-orange-400/10 px-1.5 py-0.5 rounded border border-orange-400/20 w-fit">
                                                        <Zap size={10} className="fill-orange-400" />
                                                        Burst: <span className="text-gray-300 font-normal normal-case ml-1">
                                                            {(() => {
                                                                const diff = new Date(group.latestTime) - new Date(group.earliestTime);
                                                                const sec = Math.floor(diff / 1000);
                                                                if (sec < 60) return `${sec}s`;
                                                                const min = Math.floor(sec / 60);
                                                                return `${min}m ${sec % 60}s`;
                                                            })()}
                                                        </span>
                                                    </span>

                                                    {/* Pattern Recognition - Allowed to Wrap */}
                                                    <span className="text-[10px] text-purple-400 flex flex-wrap items-center gap-1 font-bold uppercase tracking-wide bg-purple-400/10 px-1.5 py-0.5 rounded border border-purple-400/20 w-fit">
                                                        Pattern: <span className="text-gray-300 font-normal normal-case ml-1 whitespace-normal text-left">
                                                            {(() => {
                                                                const p = displayLog.path.toLowerCase();
                                                                const t = displayLog.attackType;
                                                                if (p.includes('login') && t === 'SQL_INJECTION') return 'Authentication Brute / SQLi Probe';
                                                                if (p.includes('login') && count > 5) return 'Credential Stuffing / Brute Force';
                                                                if (p.includes('login')) return 'Authentication Probe';
                                                                if (t === 'SQL_INJECTION') return 'Database Injection Campaign';
                                                                if (t === 'XSS') return 'Reflected XSS Attempt';
                                                                if (t === 'RATE_LIMIT_EXCEEDED') return 'High Volume / DoS';
                                                                if (t === 'ML_ANOMALY') return 'Anomalous Behavior Pattern';
                                                                return 'Suspicious Probing';
                                                            })()}
                                                        </span>
                                                    </span>
                                                </div>
                                            )}
                                        </td>

                                        {/* Consolidated Risk & column */}
                                        <td className="p-2">
                                            <div className="flex flex-col gap-1.5 w-full">
                                                <span className={`px-2 py-0.5 rounded text-[10px] border font-medium text-center truncate ${style.color} ${style.bg} ${style.border}`}>
                                                    {style.label === 'SAFE' ? 'NORMAL' : displayLog.attackType.replace('_', ' ')}
                                                </span>
                                                <div className="h-1 bg-gray-800 rounded-full overflow-hidden shadow-inner flex">
                                                    <div className={`h-full bg-gradient-to-r ${style.gradient} shadow-[0_0_10px_rgba(0,0,0,0.3)]`} style={{ width: `${style.score}%` }} />
                                                </div>
                                            </div>
                                        </td>
                                    </tr>

                                    {/* Expanded Rows */}
                                    {isGroup && isExpanded && items.map((subLog, idx) => {
                                        // Skip the display log if desired, or show all. Let's show all for completeness (or filtering out the main one might be confusing)
                                        // Actually simple list is better.
                                        const subIsSelected = selectedIp && subLog.ip === selectedIp; // Logic might want to refine distinct selection

                                        return (
                                            <tr
                                                key={subLog.id || idx}
                                                onClick={() => onSelectIp(subLog.ip)}
                                                className={`bg-black/20 hover:bg-black/40 transition-colors cursor-pointer border-l-2 border-l-gray-800`}
                                            >
                                                <td className="p-3"></td>{/* Indent */}
                                                <td className="p-2 font-mono text-[10px] text-gray-500 pl-4 border-l border-white/5">
                                                    {new Date(subLog.timestamp).toLocaleTimeString()}
                                                    <span className="ml-2 text-gray-600">({formatDistanceToNow(new Date(subLog.timestamp), { addSuffix: true })})</span>
                                                </td>
                                                <td colSpan="4" className="p-2 font-mono text-[10px] text-gray-600">
                                                    Event ID: {subLog.id ? subLog.id.substring(subLog.id.length - 6) : '...'}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </>
                            );
                        })}

                        {groups.length === 0 && (
                            <tr><td colSpan="6" className="p-8 text-center text-gray-500 italic">No logs found for this filter.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
