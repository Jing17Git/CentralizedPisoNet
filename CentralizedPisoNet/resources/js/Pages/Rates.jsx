import { useForm } from '@inertiajs/react';
import AdminLayout from '../Layouts/AdminLayout';

export default function Rates({ coin1Rate, coin5Rate, coin10Rate, coin20Rate, pricingMode, pricePerMinute }) {
    const { data, setData, post, processing, errors } = useForm({
        coin_1_rate: coin1Rate, coin_5_rate: coin5Rate,
        coin_10_rate: coin10Rate, coin_20_rate: coin20Rate,
        pricing_mode: pricingMode, price_per_minute: pricePerMinute,
    });

    function submit(e) {
        e.preventDefault();
        post(route('rates.update'));
    }

    return (
        <AdminLayout title="Rates">
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20,maxWidth:900}}>
                <div className="card">
                    <div className="card-header"><h3>⬡ Coin Denomination → Minutes</h3></div>
                    <p style={{color:'var(--text-muted)',fontSize:12,marginBottom:18,lineHeight:1.6}}>
                        Set how many minutes each coin denomination gives.
                    </p>
                    {errors && Object.keys(errors).length > 0 && (
                        <div className="alert alert-error" style={{marginBottom:12}}>
                            {Object.values(errors).map((e,i) => <div key={i}>{e}</div>)}
                        </div>
                    )}
                    <form onSubmit={submit}>
                        <div className="form-row" style={{marginBottom:0}}>
                            <div>
                                <label>₱1 Coin — Minutes</label>
                                <input type="number" value={data.coin_1_rate} onChange={e => setData('coin_1_rate', e.target.value)} min="1" step="1" required />
                                <label>₱5 Coin — Minutes</label>
                                <input type="number" value={data.coin_5_rate} onChange={e => setData('coin_5_rate', e.target.value)} min="1" step="1" required />
                            </div>
                            <div>
                                <label>₱10 Coin — Minutes</label>
                                <input type="number" value={data.coin_10_rate} onChange={e => setData('coin_10_rate', e.target.value)} min="1" step="1" required />
                                <label>₱20 Coin — Minutes</label>
                                <input type="number" value={data.coin_20_rate} onChange={e => setData('coin_20_rate', e.target.value)} min="1" step="1" required />
                            </div>
                        </div>
                        <div style={{borderTop:'1px solid var(--border)',margin:'16px 0'}}></div>
                        <label>Pricing Mode</label>
                        <select value={data.pricing_mode} onChange={e => setData('pricing_mode', e.target.value)}>
                            <option value="minutes">Per Minute (coin = minutes)</option>
                            <option value="fixed">Fixed Rate (₱ per minute)</option>
                        </select>
                        <label>Price Per Minute (₱)</label>
                        <input type="number" value={data.price_per_minute} onChange={e => setData('price_per_minute', e.target.value)} min="0.01" step="0.01" required />
                        <button type="submit" className="btn btn-primary" style={{width:'100%',justifyContent:'center',padding:10}} disabled={processing}>
                            Save Rates
                        </button>
                    </form>
                </div>

                <div>
                    <div className="card" style={{marginBottom:20}}>
                        <div className="card-header"><h3>◲ Live Preview</h3></div>
                        <table>
                            <thead><tr><th>Coin</th><th>Minutes Given</th></tr></thead>
                            <tbody>
                                {[['₱1', data.coin_1_rate],['₱5', data.coin_5_rate],['₱10', data.coin_10_rate],['₱20', data.coin_20_rate]].map(([c,v]) => (
                                    <tr key={c}><td>{c}</td><td>{v} min</td></tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="card">
                        <div className="card-header"><h3>◈ Current Active Rates</h3></div>
                        <table>
                            <thead><tr><th>Coin</th><th>Minutes</th><th>Peso Value</th></tr></thead>
                            <tbody>
                                {[['₱1', coin1Rate,'₱1.00'],['₱5', coin5Rate,'₱5.00'],['₱10', coin10Rate,'₱10.00'],['₱20', coin20Rate,'₱20.00']].map(([c,m,p]) => (
                                    <tr key={c}><td>{c}</td><td>{m} min</td><td>{p}</td></tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
