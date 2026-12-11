import { useForm, Link } from '@inertiajs/react';

export default function Register() {
    const { data, setData, post, processing, errors } = useForm({ name: '', email: '', password: '', password_confirmation: '' });

    function submit(e) {
        e.preventDefault();
        post(route('register'));
    }

    return (
        <>
            <style>{`
                :root{--bg-deep:#0D1117;--bg-card:#161B22;--border:#30363D;--accent:#58A6FF;--text:#E6EDF3;--text-muted:#8B949E;--danger:#F85149;}
                *,*::before,*::after{margin:0;padding:0;box-sizing:border-box;}
                body{font-family:'Inter',system-ui,sans-serif;background:var(--bg-deep);color:var(--text);display:flex;justify-content:center;align-items:center;min-height:100vh;}
                .auth-wrap{width:100%;max-width:380px;padding:20px;}
                .auth-brand{text-align:center;margin-bottom:28px;}
                .brand-icon{width:48px;height:48px;background:var(--accent);border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:22px;margin:0 auto 12px;}
                .auth-brand h1{font-size:20px;font-weight:700;}
                .auth-brand p{font-size:13px;color:var(--text-muted);margin-top:4px;}
                .auth-card{background:var(--bg-card);border:1px solid var(--border);border-radius:10px;padding:28px;}
                label{display:block;font-size:11px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px;}
                input{width:100%;background:var(--bg-deep);color:var(--text);border:1px solid var(--border);padding:9px 12px;border-radius:6px;margin-bottom:16px;font-size:14px;font-family:inherit;outline:none;transition:border-color .15s;}
                input:focus{border-color:var(--accent);box-shadow:0 0 0 3px rgba(88,166,255,.1);}
                .field-error{display:block;color:var(--danger);font-size:11px;margin-top:-12px;margin-bottom:12px;}
                button[type="submit"]{width:100%;background:var(--accent);color:#0D1117;border:none;padding:11px;border-radius:6px;font-size:14px;font-weight:700;font-family:inherit;cursor:pointer;transition:opacity .15s;margin-top:4px;}
                button[type="submit"]:hover{opacity:.88;}
                button[type="submit"]:disabled{opacity:.6;cursor:not-allowed;}
                .auth-footer{text-align:center;margin-top:18px;font-size:12px;color:var(--text-muted);}
                .auth-footer a{color:var(--accent);text-decoration:none;font-weight:500;}
            `}</style>
            <div className="auth-wrap">
                <div className="auth-brand">
                    <div className="brand-icon">⚡</div>
                    <h1>Create Account</h1>
                    <p>Register a new admin account</p>
                </div>
                <div className="auth-card">
                    <form onSubmit={submit}>
                        <label htmlFor="name">Full Name</label>
                        <input id="name" type="text" value={data.name} onChange={e => setData('name', e.target.value)} required />
                        {errors.name && <span className="field-error">{errors.name}</span>}

                        <label htmlFor="email">Email Address</label>
                        <input id="email" type="email" value={data.email} onChange={e => setData('email', e.target.value)} required />
                        {errors.email && <span className="field-error">{errors.email}</span>}

                        <label htmlFor="password">Password</label>
                        <input id="password" type="password" value={data.password} onChange={e => setData('password', e.target.value)} required />
                        {errors.password && <span className="field-error">{errors.password}</span>}

                        <label htmlFor="password_confirmation">Confirm Password</label>
                        <input id="password_confirmation" type="password" value={data.password_confirmation} onChange={e => setData('password_confirmation', e.target.value)} required />

                        <button type="submit" disabled={processing}>Create Account</button>
                    </form>
                </div>
                <div className="auth-footer">
                    Already have an account? <Link href={route('login')}>Sign in</Link>
                </div>
            </div>
        </>
    );
}
