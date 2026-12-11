import { useEffect } from 'react';
import { Link, usePage, router } from '@inertiajs/react';

const NAV = [
    { section: 'Overview', items: [
        { icon: '▣', label: 'Dashboard',    href: '/' },
        { icon: '◈', label: 'Reports',      href: '/reports' },
    ]},
    { section: 'Management', items: [
        { icon: '▨', label: 'PC Units',     href: '/pc-units' },
        { icon: '◷', label: 'Sessions',     href: '/sessions' },
        { icon: '◈', label: 'Transactions', href: '/transactions' },
        { icon: '⬡', label: 'Coin Inserts', href: '/coin-inserts' },
    ]},
    { section: 'Configuration', items: [
        { icon: '◲', label: 'Rates',        href: '/rates' },
        { icon: '⚙', label: 'Settings',     href: '/settings' },
        { icon: '◉', label: 'Lock Screen',  href: '/lock' },
    ]},
    { section: 'Diagnostics', items: [
        { icon: '▷', label: 'Coin Test',    href: '/coin-test' },
    ]},
    { section: 'Account', items: [
        { icon: '◎', label: 'Profile',      href: '/profile' },
    ]},
];

export default function AdminLayout({ title, children, autoRefresh = true, refreshInterval = 5000 }) {
    const { url } = usePage();

    // Real-time auto-refresh — reloads Inertia props every N seconds
    useEffect(() => {
        if (!autoRefresh) return;
        const id = setInterval(() => {
            router.reload({ preserveScroll: true, preserveState: true });
        }, refreshInterval);
        return () => clearInterval(id);
    }, [autoRefresh, refreshInterval]);

    function isActive(href) {
        if (href === '/') return url === '/';
        return url.startsWith(href);
    }

    function logout(e) {
        e.preventDefault();
        router.post('/logout');
    }

    return (
        <>
            <aside className="sidebar">
                <div className="sidebar-brand">
                    <div className="sidebar-brand-icon">⚡</div>
                    <div>
                        <div className="sidebar-brand-name">PisoNet</div>
                        <div className="sidebar-brand-sub">Admin Panel</div>
                    </div>
                </div>
                <nav className="sidebar-nav">
                    {NAV.map(group => (
                        <div key={group.section}>
                            <div className="nav-section-label">{group.section}</div>
                            {group.items.map(item => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={isActive(item.href) ? 'active' : ''}
                                >
                                    <span className="nav-icon">{item.icon}</span>
                                    {item.label}
                                </Link>
                            ))}
                        </div>
                    ))}
                </nav>
            </aside>

            <div className="main">
                <header className="topbar">
                    <h1>{title}</h1>
                    <div className="topbar-right">
                        <div className="topbar-badge">
                            <span className="dot"></span>
                            <span>Live</span>
                        </div>
                        <button className="logout-btn" onClick={logout}>Logout</button>
                    </div>
                </header>
                <div className="content">
                    {children}
                </div>
            </div>
        </>
    );
}
