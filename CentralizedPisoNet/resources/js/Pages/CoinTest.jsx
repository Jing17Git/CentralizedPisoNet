import { useState } from 'react';
import AdminLayout from '../Layouts/AdminLayout';

export default function CoinTest({ machines }) {
    const [logs, setLogs] = useState([]);

    function log(msg) {
        setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 19)]);
    }

    async function openSlot(code) {
        const r = await fetch(route('coin-test.open-slot', code), { method: 'POST', headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name=csrf-token]').content } });
        const d = await r.json();
        log(d.success ? `✅ Slot opened for ${code}` : `❌ Failed: ${d.message}`);
    }

    async function closeSlot(code) {
        const r = await fetch(route('coin-test.close-slot', code), { method: 'POST', headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name=csrf-token]').content } });
        const d = await r.json();
        log(d.success ? `🔒 Slot closed for ${code}` : `❌ Failed: ${d.message}`);
    }

    return (
        <AdminLayout title="Coin Test">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, maxWidth: 900 }}>
                <div className="card">
                    <div className="card-header"><h3>▷ Coin Slot Control</h3></div>
                    {machines.length === 0
                        ? <p className="td-empty">No machines found.</p>
                        : machines.map(m => (
                            <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                                <div>
                                    <div style={{ fontWeight: 600 }}>{m.machine_code}</div>
                                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                                        Slot: {m.slot_enabled ? '🔓 Open' : '🔒 Closed'}
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <button className="btn btn-success" onClick={() => openSlot(m.machine_code)}>Open</button>
                                    <button className="btn btn-danger" onClick={() => closeSlot(m.machine_code)}>Close</button>
                                </div>
                            </div>
                        ))
                    }
                </div>

                <div className="card">
                    <div className="card-header"><h3>◈ Activity Log</h3></div>
                    <div style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--text-muted)', maxHeight: 300, overflowY: 'auto' }}>
                        {logs.length === 0
                            ? <p style={{ color: 'var(--text-muted)' }}>No activity yet.</p>
                            : logs.map((l, i) => <div key={i} style={{ padding: '4px 0', borderBottom: '1px solid var(--border)' }}>{l}</div>)
                        }
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
