import { useForm } from '@inertiajs/react';
import AdminLayout from '../Layouts/AdminLayout';

export default function LockScreen({ lockscreenTitle, lockscreenMessage, lockscreenTheme, showTimer, showPrice }) {
    const { data, setData, put, processing } = useForm({
        lockscreen_title: lockscreenTitle,
        lockscreen_message: lockscreenMessage,
        lockscreen_theme: lockscreenTheme,
        lockscreen_show_timer: showTimer,
        lockscreen_show_price: showPrice,
    });

    function submit(e) {
        e.preventDefault();
        put(route('lock.update'));
    }

    return (
        <AdminLayout title="Lock Screen Settings">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Lock Screen Settings</h1>
                    <p className="page-subtitle">Customize the client terminal lock screen appearance and options.</p>
                </div>
            </div>

            <div className="card card-pad" style={{ maxWidth: 540 }}>
                <div className="card-header">
                    <h3>Lock Screen Configuration</h3>
                </div>
                <form onSubmit={submit}>
                    <label>Title</label>
                    <input type="text" value={data.lockscreen_title} onChange={e => setData('lockscreen_title', e.target.value)} />

                    <label>Message</label>
                    <input type="text" value={data.lockscreen_message} onChange={e => setData('lockscreen_message', e.target.value)} />

                    <label>Theme</label>
                    <select value={data.lockscreen_theme} onChange={e => setData('lockscreen_theme', e.target.value)}>
                        <option value="dark">Dark</option>
                        <option value="light">Light</option>
                        <option value="blue">Blue</option>
                        <option value="green">Green</option>
                    </select>

                    <div className="form-row">
                        <div>
                            <label>Show Timer</label>
                            <select value={data.lockscreen_show_timer} onChange={e => setData('lockscreen_show_timer', e.target.value)}>
                                <option value="true">Yes</option>
                                <option value="false">No</option>
                            </select>
                        </div>
                        <div>
                            <label>Show Price</label>
                            <select value={data.lockscreen_show_price} onChange={e => setData('lockscreen_show_price', e.target.value)}>
                                <option value="true">Yes</option>
                                <option value="false">No</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-divider" />
                    <button type="submit" className="btn btn-primary" disabled={processing}>Save Configuration</button>
                </form>
            </div>
        </AdminLayout>
    );
}
