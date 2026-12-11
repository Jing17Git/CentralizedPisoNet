export default function Register({ errors }) {
    return (
        <>
            <style>{`
                *,*::before,*::after{margin:0;padding:0;box-sizing:border-box;}
                body{font-family:'Inter',system-ui,sans-serif;background:#0D1117;color:#E6EDF3;display:flex;justify-content:center;align-items:center;min-height:100vh;}
                .wrap{width:100%;max-width:380px;padding:20px;}
                .brand{text-align:center;margin-bottom:28px;}
                .icon{width:48px;height:48px;background:#58A6FF;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:22px;margin:0 auto 12px;}
                .brand h1{font-size:20px;font-weight:700;}
                .brand p{font-size:13px;color:#8B949E;margin-top:4px;}
                .card{background:#161B22;border:1px solid #30363D;border-radius:10px;padding:28px;}
                label{display:block;font-size:11px;font-weight:600;color:#8B949E;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px;}
                input{width:100%;background:#0D1117;color:#E6EDF3;border:1px solid #30363D;padding:9px 12px;border-radius:6px;margin-bottom:16px;font-size:14px;font-family:inherit;outline:none;}
                input:focus{border-color:#58A6FF;box-shadow:0 0 0 3px rgba(88,166,255,.1);}
                .err{display:block;color:#F85149;font-size:11px;margin-top:-12px;margin-bottom:12px;}
                button{width:100%;background:#58A6FF;color:#0D1117;border:none;padding:11px;border-radius:6px;font-size:14px;font-weight:700;font-family:inherit;cursor:pointer;margin-top:4px;}
                button:hover{opacity:.88;}
                .footer{text-align:center;margin-top:18px;font-size:12px;color:#8B949E;}
                .footer a{color:#58A6FF;text-decoration:none;font-weight:500;}
            `}</style>
            <div className="wrap">
                <div className="brand">
                    <div className="icon">⚡</div>
                    <h1>Create Account</h1>
                    <p>Register a new admin account</p>
                </div>
                <div className="card">
                    <form method="POST" action="/register">
                        <input type="hidden" name="_token" value={typeof document !== 'undefined' ? document.querySelector('meta[name="csrf-token"]')?.content : ''} />
                        <label htmlFor="name">Full Name</label>
                        <input id="name" name="name" type="text" required />
                        {errors?.name && <span className="err">{errors.name}</span>}
                        <label htmlFor="email">Email Address</label>
                        <input id="email" name="email" type="email" required />
                        {errors?.email && <span className="err">{errors.email}</span>}
                        <label htmlFor="password">Password</label>
                        <input id="password" name="password" type="password" required />
                        {errors?.password && <span className="err">{errors.password}</span>}
                        <label htmlFor="password_confirmation">Confirm Password</label>
                        <input id="password_confirmation" name="password_confirmation" type="password" required />
                        <button type="submit">Create Account</button>
                    </form>
                </div>
                <div className="footer">
                    Already have an account? <a href="/login">Sign in</a>
                </div>
            </div>
        </>
    );
}
