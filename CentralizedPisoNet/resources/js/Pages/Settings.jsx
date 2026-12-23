import { useForm } from '@inertiajs/react';
import AdminLayout from '../Layouts/AdminLayout';

export default function Settings({ networkMode, serverIp, subnetMask, gateway, dnsServer, dhcpRangeStart, dhcpRangeEnd, coinPin, setPin }) {
    const { data, setData, put, processing } = useForm({
        network_mode: networkMode,
        server_ip: serverIp,
        subnet_mask: subnetMask,
        gateway,
        dns_server: dnsServer,
        dhcp_range_start: dhcpRangeStart,
        dhcp_range_end: dhcpRangeEnd,
        coin_pin: coinPin,
        set_pin: setPin,
    });

    function submit(e) {
        e.preventDefault();
        put(route('settings.update'));
    }

    return (
        <AdminLayout title="Settings">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Settings</h1>
                    <p className="page-subtitle">Network addressing and hardware GPIO pin configuration.</p>
                </div>
            </div>

            <div className="card card-pad" style={{ maxWidth: 820 }}>
                <div className="card-header">
                    <div>
                        <h3>Network & Hardware Settings</h3>
                        <p className="card-desc">Changes apply to the centralized server configuration.</p>
                    </div>
                </div>
                <form onSubmit={submit}>
                    <div className="form-row">
                        <div>
                            <label>Network Mode</label>
                            <select value={data.network_mode} onChange={e => setData('network_mode', e.target.value)}>
                                <option value="dhcp">DHCP</option>
                                <option value="static">Static</option>
                            </select>
                            <label>Server IP</label>
                            <input className="mono" type="text" value={data.server_ip} onChange={e => setData('server_ip', e.target.value)} />
                            <label>Subnet Mask</label>
                            <input className="mono" type="text" value={data.subnet_mask} onChange={e => setData('subnet_mask', e.target.value)} />
                            <label>Gateway</label>
                            <input className="mono" type="text" value={data.gateway} onChange={e => setData('gateway', e.target.value)} />
                        </div>
                        <div>
                            <label>DNS Server</label>
                            <input className="mono" type="text" value={data.dns_server} onChange={e => setData('dns_server', e.target.value)} />
                            <label>DHCP Range Start</label>
                            <input className="mono" type="text" value={data.dhcp_range_start} onChange={e => setData('dhcp_range_start', e.target.value)} />
                            <label>DHCP Range End</label>
                            <input className="mono" type="text" value={data.dhcp_range_end} onChange={e => setData('dhcp_range_end', e.target.value)} />
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <div>
                                    <label>Coin Pin</label>
                                    <input className="mono" type="text" value={data.coin_pin} onChange={e => setData('coin_pin', e.target.value)} />
                                </div>
                                <div>
                                    <label>Set Pin</label>
                                    <input className="mono" type="text" value={data.set_pin} onChange={e => setData('set_pin', e.target.value)} />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="form-divider" />
                    <button type="submit" className="btn btn-primary" disabled={processing}>Save Settings</button>
                </form>
            </div>
        </AdminLayout>
    );
}
