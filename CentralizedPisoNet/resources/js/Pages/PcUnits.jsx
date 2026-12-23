import { useEffect, useRef, useState } from 'react';
import AdminLayout from '../Layouts/AdminLayout';

function fmt(secs) {
    if (!secs || secs <= 0) return '--:--:--';
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function PcUnits({ machines: initialMachines, stats: initialStats }) {
    const [machines, setMachines] = useState(initialMachines);
    const [stats, setStats] = useState(initialStats);
    const [timers, setTimers] = useState(() => {
        const map = {};
        initialMachines.forEach(m => { map[m.machine_code] = (m.remaining_time ?? 0) * 60; });
        return map;
    });
    const intervalRef = useRef(null);

    // Local countdown every second
    useEffect(() => {
        const id = setInterval(() => {
            setTimers(prev => {
                const next = { ...prev };
                Object.keys(next).forEach(k => { if (next[k] > 0) next[k]--; });
                return next;
            });
        }, 1000);
        return () => clearInterval(id);
    }, []);

    function fetchStatus() {
        fetch('/pc-units/realtime-status')
            .then(r => r.json())
            .then(json => {
                if (!json.success) return;
                let online = 0, busy = 0, offline = 0;
                json.data.forEach(pc => {
                    if (pc.status === 'busy') busy++;
                    else if (pc.status === 'online') online++;
                    else offline++;
                });
                setStats({ total: json.data.length, online, busy, offline });
                setMachines(json.data);
                // Sync timers — only update if time increased (coins added)
                setTimers(prev => {
                    const next = { ...prev };
                    json.data.forEach(pc => {
                        const incoming = (pc.remaining_time ?? 0) * 60;
                        if (incoming > (next[pc.machine_code] ?? 0) + 60 || pc.status !== 'busy') {
                            next[pc.machine_code] = incoming;
                        }
                    });
                    return next;
                });
            })
            .catch(() => {});
    }

    useEffect(() => {
        fetchStatus();
        intervalRef.current = setInterval(fetchStatus, 5000);
        return () => clearInterval(intervalRef.current);
    }, []);

    return (
        <AdminLayout title="PC Units Monitor">
            <div className="page-header">
                <div>
                    <h1 className="page-title">PC Units Monitor</h1>
                    <p className="page-subtitle">Live station cards with per-second countdowns and daily totals.</p>
                </div>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-label">Total Stations</div>
                    <div className="stat-value">{stats.total}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Online</div>
                    <div className="stat-value">{stats.online}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Busy</div>
                    <div className="stat-value">{stats.busy}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Offline</div>
                    <div className="stat-value">{stats.offline}</div>
                </div>
            </div>

            {machines.length === 0
                ? (
                    <div className="card card-pad" style={{ textAlign: 'center', padding: 48 }}>
                        <p className="td-empty" style={{ padding: 0 }}>No PC units found.</p>
                    </div>
                )
                : (
                    <div className="units-grid">
                        {machines.map(m => {
                            const isBusy = m.status === 'busy';
                            const label = isBusy ? 'Busy' : m.status === 'online' ? 'Online' : 'Offline';
                            const badgeClass = isBusy ? 'badge-danger' : m.status === 'online' ? 'badge-success' : 'badge-info';
                            const secs = timers[m.machine_code] ?? 0;

                            return (
                                <div key={m.machine_code} className={`unit-card${isBusy ? ' unit-busy' : ''}`}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <h2 className="mono" style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>{m.machine_code}</h2>
                                        <span className={`badge ${badgeClass}`}>{label}</span>
                                    </div>

                                    <div className={`unit-timer-box${isBusy ? ' is-busy' : ''}`}>
                                        <div className="unit-timer-label">
                                            {isBusy ? 'Time Remaining' : 'No Active Session'}
                                        </div>
                                        <div className="unit-timer-value">
                                            {isBusy ? fmt(secs) : '--:--:--'}
                                        </div>
                                    </div>

                                    <div className="unit-metrics">
                                        <div className="unit-metric">
                                            <div className="unit-metric-label">Coins</div>
                                            <div className="unit-metric-value">{m.coins_today ?? 0}</div>
                                        </div>
                                        <div className="unit-metric">
                                            <div className="unit-metric-label">Minutes</div>
                                            <div className="unit-metric-value">{m.minutes_today ?? 0}</div>
                                        </div>
                                        <div className="unit-metric">
                                            <div className="unit-metric-label">Earned</div>
                                            <div className="unit-metric-value">₱{Number(m.earned_today ?? 0).toFixed(2)}</div>
                                        </div>
                                    </div>

                                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                                        <span className="text-muted">Last Heartbeat</span>
                                        <span className="mono">{m.last_heartbeat ?? 'Never'}</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )
            }
        </AdminLayout>
    );
}
