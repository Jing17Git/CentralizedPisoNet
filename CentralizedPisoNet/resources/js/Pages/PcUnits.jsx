import { useEffect, useRef, useState } from 'react';
import AdminLayout from '../Layouts/AdminLayout';

export default function PcUnits({ machines: initialMachines, stats: initialStats }) {
    const [machines, setMachines] = useState(initialMachines);
    const [stats, setStats] = useState(initialStats);
    const [lastUpdate, setLastUpdate] = useState('');
    const intervalRef = useRef(null);

    function fetchStatus() {
        fetch(route('pc-units.realtime-status'))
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
                setMachines(json.data.map(pc => ({
                    machine_code: pc.machine_code,
                    status: pc.status,
                    remaining_time: pc.remaining_time,
                    last_heartbeat: pc.last_heartbeat,
                    coins_today: pc.coins_today,
                    minutes_today: pc.minutes_today,
                    earned_today: pc.earned_today,
                })));
                setLastUpdate('Updated ' + new Date().toLocaleTimeString());
            })
            .catch(() => setLastUpdate('Update failed'));
    }

    useEffect(() => {
        fetchStatus();
        intervalRef.current = setInterval(fetchStatus, 5000);
        return () => clearInterval(intervalRef.current);
    }, []);

    function formatTime(mins) {
        if (!mins || mins <= 0) return '--:--:--';
        const h = Math.floor(mins / 60), m = Math.floor(mins % 60);
        return String(h).padStart(2,'0') + ':' + String(m).padStart(2,'0') + ':00';
    }

    function statusColor(s) {
        return s === 'busy' ? 'var(--danger)' : s === 'online' ? 'var(--success)' : 'var(--text-muted)';
    }

    return (
        <AdminLayout title="PC Units Monitor">
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
                <div>
                    <h2 style={{fontSize:18,fontWeight:700,color:'var(--text)'}}>PC Units Monitor</h2>
                    <p style={{fontSize:12,color:'var(--text-muted)',marginTop:4}}>Real-time status, active sessions, and revenue per station</p>
                </div>
                <div style={{display:'flex',alignItems:'center',gap:12}}>
                    <span style={{fontSize:12,color:'var(--text-muted)'}}>{lastUpdate}</span>
                    <button className="btn btn-primary" onClick={fetchStatus}>Refresh</button>
                </div>
            </div>

            <div className="stats-grid" style={{marginBottom:24}}>
                <div className="stat-card"><div className="stat-value">{stats.total}</div><div className="stat-label">Total Stations</div></div>
                <div className="stat-card"><div className="stat-value" style={{color:'var(--success)'}}>{stats.online}</div><div className="stat-label">Online</div></div>
                <div className="stat-card"><div className="stat-value" style={{color:'var(--danger)'}}>{stats.busy}</div><div className="stat-label">Busy</div></div>
                <div className="stat-card"><div className="stat-value" style={{color:'var(--text-muted)'}}>{stats.offline}</div><div className="stat-label">Offline</div></div>
            </div>

            {machines.length === 0
                ? <div className="card" style={{textAlign:'center',padding:48}}><p className="td-empty" style={{margin:0}}>No PC units found.</p></div>
                : <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(320px,1fr))',gap:16}}>
                    {machines.map(m => {
                        const color = statusColor(m.status);
                        const label = m.status === 'busy' ? 'BUSY' : m.status === 'online' ? 'ONLINE' : 'OFFLINE';
                        const badgeClass = m.status === 'busy' ? 'badge-danger' : m.status === 'online' ? 'badge-success' : 'badge-info';
                        return (
                            <div key={m.machine_code} className="card" style={{borderTop:`3px solid ${color}`,padding:20,display:'flex',flexDirection:'column',gap:16}}>
                                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                                    <div>
                                        <h2 style={{fontSize:18,fontWeight:700,color:'var(--text)',margin:0}}>{m.machine_code}</h2>
                                    </div>
                                    <span className={`badge ${badgeClass}`}>{label}</span>
                                </div>

                                <div style={{background:'var(--bg-deep)',border:'1px solid var(--border)',borderRadius:'var(--radius-sm)',padding:14,textAlign:'center'}}>
                                    <div style={{fontSize:11,textTransform:'uppercase',letterSpacing:'0.06em',color:'var(--text-muted)',marginBottom:4}}>Remaining Time</div>
                                    <div style={{fontSize:24,fontWeight:700,fontFamily:'monospace',color:m.status==='busy'?'var(--accent)':'var(--text-muted)'}}>
                                        {formatTime(m.remaining_time)}
                                    </div>
                                </div>

                                <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8,textAlign:'center'}}>
                                    {[['Coins', m.coins_today ?? 0, 'var(--text)'],
                                      ['Minutes', m.minutes_today ?? 0, 'var(--text)'],
                                      ['Earned', '₱' + Number(m.earned_today ?? 0).toFixed(2), 'var(--accent)']
                                    ].map(([lbl, val, clr]) => (
                                        <div key={lbl} style={{background:'var(--bg-deep)',border:'1px solid var(--border)',borderRadius:'var(--radius-sm)',padding:'8px 4px'}}>
                                            <div style={{fontSize:11,color:'var(--text-muted)'}}>{lbl}</div>
                                            <div style={{fontSize:14,fontWeight:700,color:clr}}>{val}</div>
                                        </div>
                                    ))}
                                </div>

                                <div style={{borderTop:'1px solid var(--border)',paddingTop:10,display:'flex',justifyContent:'space-between',fontSize:12,color:'var(--text-muted)'}}>
                                    <span>Heartbeat:</span>
                                    <span>{m.last_heartbeat ?? 'Never'}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            }
        </AdminLayout>
    );
}
