export default function Register({ errors }) {
    return (
        <>
            <style>{`
                *,*::before,*::after{margin:0;padding:0;box-sizing:border-box;}
                body{font-family:'Geist','Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;background:#FAFAFA;color:#000000;display:flex;justify-content:center;align-items:center;min-height:100vh;}
                #app{display:flex;justify-content:center;align-items:center;width:100%;background:#FAFAFA;}
                .wrap{width:100%;max-width:380px;padding:24px;}
                .brand{text-align:center;margin-bottom:24px;}
                .icon{width:40px;height:40px;background:#000000;color:#FFFFFF;border-radius:8px;display:flex;align-items:center;justify-content:center;margin:0 auto 14px;}
                .brand h1{font-size:20px;font-weight:600;letter-spacing:-0.02em;color:#000000;}
                .brand p{font-size:13px;color:#737373;margin-top:4px;}
                .auth-card{background:#FFFFFF;border:1px solid #E5E5E5;border-radius:6px;padding:24px;}
                .auth-card label{display:block;font-size:12px;font-weight:500;color:#000000;margin-bottom:6px;}
                .auth-card input{width:100%;background:#FFFFFF;color:#000000;border:1px solid #E5E5E5;padding:9px 12px;border-radius:6px;margin-bottom:16px;font-size:13px;font-family:inherit;outline:none;}
                .auth-card input:focus{border-color:#000000;box-shadow:0 0 0 1px #000000;}
                .err{display:block;color:#000000;font-size:11.5px;font-weight:500;margin-top:-12px;margin-bottom:12px;}
                .auth-btn{width:100%;background:#000000;color:#FFFFFF;border:1px solid #000000;padding:10px;border-radius:6px;font-size:13px;font-weight:500;font-family:inherit;cursor:pointer;margin-top:4px;}
                .auth-btn:hover{background:#171717;}
                .footer{text-align:center;margin-top:18px;font-size:12.5px;color:#737373;}
                .footer a{color:#000000;text-decoration:underline;font-weight:500;}
            `}</style>
            <div className="wrap">
                <div className="brand">
                    <div className="icon">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="4" width="18" height="12" rx="2" />
                            <line x1="8" y1="20" x2="16" y2="20" />
                            <line x1="12" y1="16" x2="12" y2="20" />
                        </svg>
                    </div>
                    <h1>Create Account</h1>
                    <p>Register a new admin account</p>
                </div>
                <div className="auth-card">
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
                        <button type="submit" className="auth-btn">Create Account</button>
                    </form>
                </div>
                <div className="footer">
                    Already have an account? <a href="/login">Sign in</a>
                </div>
            </div>
        </>
    );
}
