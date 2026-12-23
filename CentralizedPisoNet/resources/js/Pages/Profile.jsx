import { useForm } from '@inertiajs/react';
import AdminLayout from '../Layouts/AdminLayout';

export default function Profile({ user }) {
    const { data, setData, put, processing, errors } = useForm({
        name: user.name ?? '',
        username: user.username ?? '',
        email: user.email ?? '',
        password: '',
        password_confirmation: '',
    });

    function submit(e) {
        e.preventDefault();
        put(route('profile.update'));
    }

    return (
        <AdminLayout title="Profile">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Profile</h1>
                    <p className="page-subtitle">Update administrator identity and account credentials.</p>
                </div>
            </div>

            <div className="card card-pad" style={{ maxWidth: 540 }}>
                <div className="card-header">
                    <h3>Admin Profile</h3>
                </div>
                <form onSubmit={submit}>
                    <label>Full Name</label>
                    <input type="text" value={data.name} onChange={e => setData('name', e.target.value)} required />
                    {errors.name && <span className="field-error">{errors.name}</span>}

                    <label>Username</label>
                    <input className="mono" type="text" value={data.username} onChange={e => setData('username', e.target.value)} />

                    <label>Email Address</label>
                    <input type="email" value={data.email} onChange={e => setData('email', e.target.value)} required />
                    {errors.email && <span className="field-error">{errors.email}</span>}

                    <div className="form-divider" />

                    <label>New Password <span className="text-muted" style={{ fontWeight: 400 }}>(leave blank to keep current)</span></label>
                    <input type="password" value={data.password} onChange={e => setData('password', e.target.value)} placeholder="••••••••" />
                    {errors.password && <span className="field-error">{errors.password}</span>}

                    <label>Confirm Password</label>
                    <input type="password" value={data.password_confirmation} onChange={e => setData('password_confirmation', e.target.value)} placeholder="••••••••" />

                    <div className="form-divider" />
                    <button type="submit" className="btn btn-primary" disabled={processing}>Update Profile</button>
                </form>
            </div>
        </AdminLayout>
    );
}
