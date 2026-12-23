import { useEffect, useState } from 'react';
import { Link, usePage, router } from '@inertiajs/react';

const ICONS = {
    dashboard: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
        </svg>
    ),
    reports: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="20" x2="18" y2="10" />
            <line x1="12" y1="20" x2="12" y2="4" />
            <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
    ),
    pc: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="3" width="20" height="14" rx="2" />
            <line x1="8" y1="21" x2="16" y2="21" />
            <line x1="12" y1="17" x2="12" y2="21" />
        </svg>
    ),
    sessions: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <polyline points="12 7 12 12 15.5 14" />
        </svg>
    ),
    transactions: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <line x1="7" y1="17" x2="17" y2="7" />
            <polyline points="7 7 17 7 17 17" />
        </svg>
    ),
    coins: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M9 12h6M12 9v6" />
        </svg>
    ),
    rates: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <line x1="4" y1="9" x2="20" y2="9" />
            <line x1="4" y1="15" x2="20" y2="15" />
            <line x1="10" y1="3" x2="8" y2="21" />
            <line x1="16" y1="3" x2="14" y2="21" />
        </svg>
    ),
    settings: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
    ),
    lock: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
    ),
    test: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="4 17 10 11 4 5" />
            <line x1="12" y1="19" x2="20" y2="19" />
        </svg>
    ),
    profile: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
        </svg>
    ),
};

const NAV = [
    {
        section: 'Overview',
        items: [
            { icon: ICONS.dashboard, label: 'Dashboard', href: '/' },
            { icon: ICONS.reports, label: 'Reports', href: '/reports' },
        ],
    },
    {
        section: 'Management',
        items: [
            { icon: ICONS.pc, label: 'PC Units', href: '/pc-units' },
            { icon: ICONS.sessions, label: 'Sessions', href: '/sessions' },
            { icon: ICONS.transactions, label: 'Transactions', href: '/transactions' },
            { icon: ICONS.coins, label: 'Coin Inserts', href: '/coin-inserts' },
        ],
    },
    {
        section: 'Configuration',
        items: [
            { icon: ICONS.rates, label: 'Rates', href: '/rates' },
            { icon: ICONS.settings, label: 'Settings', href: '/settings' },
            { icon: ICONS.lock, label: 'Lock Screen', href: '/lock' },
        ],
    },
    {
        section: 'Diagnostics',
        items: [
            { icon: ICONS.test, label: 'Coin Test', href: '/coin-test' },
        ],
    },
    {
        section: 'Account',
        items: [
            { icon: ICONS.profile, label: 'Profile', href: '/profile' },
        ],
    },
];

export default function AdminLayout({ title, children, autoRefresh = true, refreshInterval = 5000 }) {
    const { url, props } = usePage();
    const [menuOpen, setMenuOpen] = useState(false);

    // Real-time auto-refresh — reloads Inertia props every N seconds
    useEffect(() => {
        if (!autoRefresh) return;
        const id = setInterval(() => {
            router.reload({ preserveScroll: true, preserveState: true });
        }, refreshInterval);
        return () => clearInterval(id);
    }, [autoRefresh, refreshInterval]);

    function isActive(href) {
        if (href === '/') return url === '/' || url === '/dashboard';
        return url.startsWith(href);
    }

    function logout(e) {
        e.preventDefault();
        router.post('/logout');
    }

    let currentSection = 'Overview';
    for (const group of NAV) {
        if (group.items.some(item => isActive(item.href))) {
            currentSection = group.section;
            break;
        }
    }

    const userName = props?.auth?.user?.name || 'Admin';
    const userInitial = userName.charAt(0).toUpperCase();

    return (
        <>
            <div
                className={`sidebar-backdrop${menuOpen ? ' open' : ''}`}
                onClick={() => setMenuOpen(false)}
            />

            <aside className={`sidebar${menuOpen ? ' open' : ''}`}>
                <div className="sidebar-brand">
                    <div className="sidebar-brand-left">
                        <div className="sidebar-brand-icon">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="3" y="4" width="18" height="12" rx="2" />
                                <line x1="8" y1="20" x2="16" y2="20" />
                                <line x1="12" y1="16" x2="12" y2="20" />
                            </svg>
                        </div>
                        <div>
                            <div className="sidebar-brand-name">PisoNet</div>
                            <div className="sidebar-brand-sub">Centralized Admin</div>
                        </div>
                    </div>
                    <button
                        type="button"
                        className="sidebar-close"
                        onClick={() => setMenuOpen(false)}
                        aria-label="Close menu"
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>
                </div>

                <nav className="sidebar-nav sidebar-scroll">
                    {NAV.map(group => (
                        <div key={group.section} className="nav-group">
                            <div className="nav-section-label">{group.section}</div>
                            {group.items.map(item => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={isActive(item.href) ? 'active' : ''}
                                    onClick={() => setMenuOpen(false)}
                                >
                                    <span className="nav-icon">{item.icon}</span>
                                    <span>{item.label}</span>
                                </Link>
                            ))}
                        </div>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <div className="sidebar-footer-row">
                        <Link
                            href="/profile"
                            className="sidebar-account"
                            onClick={() => setMenuOpen(false)}
                        >
                            <div className="sidebar-avatar">{userInitial}</div>
                            <div style={{ minWidth: 0 }}>
                                <div className="sidebar-account-name">{userName}</div>
                                <div className="sidebar-account-role">Administrator</div>
                            </div>
                        </Link>
                        <button
                            type="button"
                            className="sidebar-logout-icon"
                            onClick={logout}
                            title="Logout"
                            aria-label="Logout"
                        >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                <polyline points="16 17 21 12 16 7" />
                                <line x1="21" y1="12" x2="9" y2="12" />
                            </svg>
                        </button>
                    </div>
                </div>
            </aside>

            <div className="main">
                <header className="topbar">
                    <div className="topbar-left">
                        <button
                            type="button"
                            className="mobile-menu-btn"
                            onClick={() => setMenuOpen(true)}
                            aria-label="Open menu"
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                <line x1="3" y1="6" x2="21" y2="6" />
                                <line x1="3" y1="12" x2="21" y2="12" />
                                <line x1="3" y1="18" x2="21" y2="18" />
                            </svg>
                        </button>
                        <div className="breadcrumb">
                            <span className="breadcrumb-muted">PisoNet</span>
                            <span className="breadcrumb-sep">/</span>
                            <span className="breadcrumb-muted">{currentSection}</span>
                            <span className="breadcrumb-sep">/</span>
                            <span className="breadcrumb-current">{title}</span>
                        </div>
                    </div>

                    <div className="topbar-right">
                        <button type="button" className="logout-btn" onClick={logout}>Logout</button>
                    </div>
                </header>

                <main className="content">
                    {children}
                </main>
            </div>
        </>
    );
}
