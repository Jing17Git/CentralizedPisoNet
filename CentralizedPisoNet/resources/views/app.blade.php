<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>PisoNet Admin</title>
    <link rel="icon" type="image/svg+xml" href="{{ asset('favicon.svg') }}">
    <style>
        /* Pure Black & White Minimalist Design System */
        :root {
            --white: #FFFFFF;
            --black: #000000;
            --offwhite: #FAFAFA;
            --border: #E5E5E5;
            --dark: #171717;
            --muted: #737373;
            --sidebar-w: 240px;
            --topbar-h: 56px;
            --radius: 6px;
            --radius-sm: 4px;
            --mono: 'Geist Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        }

        *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }

        html { font-size: 14px; }

        body {
            font-family: 'Geist', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
            background: var(--white);
            color: var(--black);
            min-height: 100vh;
            line-height: 1.5;
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
        }

        #app { display: flex; min-height: 100vh; background: var(--white); }

        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 3px; }

        .sidebar-scroll::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.16); }

        /* Sidebar */
        .sidebar {
            width: var(--sidebar-w);
            background: var(--dark);
            border-right: 1px solid rgba(255, 255, 255, 0.08);
            display: flex;
            flex-direction: column;
            flex-shrink: 0;
            height: 100vh;
            position: sticky;
            top: 0;
            z-index: 40;
            transition: transform 0.2s ease;
        }

        .sidebar-brand {
            height: var(--topbar-h);
            padding: 0 16px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.08);
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            flex-shrink: 0;
        }

        .sidebar-brand-left { display: flex; align-items: center; gap: 10px; }

        .sidebar-brand-icon {
            width: 28px;
            height: 28px;
            background: var(--white);
            color: var(--black);
            border-radius: var(--radius);
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
        }

        .sidebar-brand-name {
            font-size: 13px;
            font-weight: 600;
            color: var(--white);
            letter-spacing: -0.01em;
            line-height: 1.2;
        }

        .sidebar-brand-sub {
            font-size: 10.5px;
            color: var(--muted);
            letter-spacing: 0.02em;
            line-height: 1.2;
            margin-top: 1px;
        }

        .sidebar-close {
            display: none;
            background: transparent;
            border: none;
            color: rgba(255, 255, 255, 0.65);
            cursor: pointer;
            padding: 4px;
            border-radius: var(--radius-sm);
        }
        .sidebar-close:hover { color: var(--white); }

        .sidebar-nav {
            padding: 16px 12px;
            flex: 1;
            overflow-y: auto;
        }

        .nav-group { margin-bottom: 20px; }
        .nav-group:last-child { margin-bottom: 0; }

        .nav-section-label {
            padding: 0 10px 6px;
            font-size: 10.5px;
            font-weight: 500;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            color: var(--muted);
        }

        .sidebar a {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 7px 10px;
            border-radius: var(--radius);
            color: rgba(255, 255, 255, 0.62);
            text-decoration: none;
            font-size: 13px;
            font-weight: 450;
            margin-bottom: 2px;
            transition: background 0.12s ease, color 0.12s ease;
        }

        .sidebar a .nav-icon {
            width: 16px;
            height: 16px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            opacity: 0.72;
        }
        .sidebar a .nav-icon svg { width: 15px; height: 15px; }

        .sidebar a:hover {
            background: rgba(255, 255, 255, 0.06);
            color: var(--white);
        }
        .sidebar a:hover .nav-icon { opacity: 0.95; }

        .sidebar a.active {
            background: rgba(255, 255, 255, 0.12);
            color: var(--white);
            font-weight: 500;
        }
        .sidebar a.active .nav-icon { opacity: 1; }

        .sidebar-footer {
            padding: 12px;
            border-top: 1px solid rgba(255, 255, 255, 0.08);
            flex-shrink: 0;
        }

        .sidebar-footer-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            padding: 6px 8px;
            border-radius: var(--radius);
        }
        .sidebar-footer-row:hover { background: rgba(255, 255, 255, 0.05); }

        .sidebar-account {
            display: flex;
            align-items: center;
            gap: 10px;
            min-width: 0;
            padding: 0 !important;
            margin: 0 !important;
            background: transparent !important;
            color: var(--white) !important;
        }

        .sidebar-avatar {
            width: 28px;
            height: 28px;
            border-radius: 50%;
            background: var(--white);
            color: var(--black);
            font-size: 11px;
            font-weight: 600;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
        }

        .sidebar-account-name {
            font-size: 12.5px;
            font-weight: 500;
            color: var(--white);
            line-height: 1.25;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        .sidebar-account-role {
            font-size: 11px;
            color: var(--muted);
            line-height: 1.25;
        }

        .sidebar-logout-icon {
            background: transparent;
            border: none;
            color: var(--muted);
            cursor: pointer;
            padding: 5px;
            border-radius: var(--radius-sm);
            display: inline-flex;
            align-items: center;
            justify-content: center;
            transition: color 0.12s ease;
        }
        .sidebar-logout-icon:hover { color: var(--white); }

        .sidebar-backdrop {
            display: none;
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.4);
            z-index: 30;
        }

        /* Main Shell */
        .main {
            flex: 1;
            display: flex;
            flex-direction: column;
            min-height: 100vh;
            min-width: 0;
            background: var(--white);
        }

        .topbar {
            height: var(--topbar-h);
            border-bottom: 1px solid var(--border);
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 32px;
            background: var(--white);
            position: sticky;
            top: 0;
            z-index: 20;
            gap: 16px;
        }

        .topbar-left {
            display: flex;
            align-items: center;
            gap: 10px;
            min-width: 0;
        }

        .mobile-menu-btn {
            display: none;
            background: var(--white);
            border: 1px solid var(--border);
            border-radius: var(--radius);
            color: var(--black);
            padding: 6px;
            cursor: pointer;
            align-items: center;
            justify-content: center;
        }

        .breadcrumb {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 13px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .breadcrumb-muted { color: var(--muted); }
        .breadcrumb-sep { color: var(--border); }
        .breadcrumb-current { font-weight: 500; color: var(--black); }

        .topbar-right { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }

        .topbar-badge {
            display: inline-flex;
            align-items: center;
            gap: 7px;
            padding: 4px 10px;
            border-radius: var(--radius);
            background: var(--offwhite);
            border: 1px solid var(--border);
            font-size: 12px;
            color: var(--muted);
        }
        .topbar-badge .live-text { color: var(--black); font-weight: 500; }
        .topbar-badge .dot {
            width: 6px;
            height: 6px;
            border-radius: 50%;
            background: var(--black);
            animation: subtlePulse 2s ease-in-out infinite;
        }

        @keyframes subtlePulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.3; }
        }

        .logout-btn {
            background: var(--white);
            color: var(--black);
            border: 1px solid var(--black);
            padding: 5px 12px;
            border-radius: var(--radius);
            cursor: pointer;
            font-size: 12px;
            font-family: inherit;
            font-weight: 500;
            transition: background 0.12s ease;
        }
        .logout-btn:hover { background: var(--offwhite); }

        .content {
            flex: 1;
            width: 100%;
            max-width: 1280px;
            margin: 0 auto;
            padding: 28px 32px 48px;
        }

        /* Page Heading Block */
        .page-header {
            display: flex;
            align-items: flex-end;
            justify-content: space-between;
            gap: 16px;
            flex-wrap: wrap;
            padding-bottom: 22px;
            margin-bottom: 24px;
            border-bottom: 1px solid var(--border);
        }
        .page-title {
            font-size: 24px;
            font-weight: 600;
            letter-spacing: -0.025em;
            color: var(--black);
            line-height: 1.2;
        }
        .page-subtitle {
            font-size: 13px;
            color: var(--muted);
            margin-top: 4px;
        }
        .page-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

        /* Stat Cards */
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
            gap: 16px;
            margin-bottom: 24px;
        }

        .stat-card {
            background: var(--white);
            border: 1px solid var(--border);
            border-radius: var(--radius);
            padding: 20px;
        }

        .stat-card .stat-label {
            font-size: 12px;
            font-weight: 500;
            color: var(--muted);
            letter-spacing: 0;
        }

        .stat-card .stat-value {
            font-size: 26px;
            font-weight: 600;
            color: var(--black);
            line-height: 1.15;
            letter-spacing: -0.03em;
            margin-top: 8px;
            font-variant-numeric: tabular-nums;
        }

        .stat-card .stat-meta {
            font-size: 11.5px;
            color: var(--muted);
            margin-top: 8px;
        }

        /* Cards */
        .card {
            background: var(--white);
            border: 1px solid var(--border);
            border-radius: var(--radius);
            margin-bottom: 24px;
            overflow: hidden;
        }
        .card-pad { padding: 24px; }

        .card-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            flex-wrap: wrap;
            padding: 16px 20px;
        }

        .card-pad .card-header {
            padding: 0 0 16px;
            margin-bottom: 20px;
            border-bottom: 1px solid var(--border);
        }

        .card h2, .card h3 {
            font-size: 14px;
            font-weight: 600;
            color: var(--black);
            letter-spacing: -0.01em;
        }
        .card-desc {
            font-size: 12px;
            color: var(--muted);
            margin-top: 2px;
        }

        .table-wrap { width: 100%; overflow-x: auto; }

        /* Tables */
        table { width: 100%; border-collapse: collapse; }
        thead tr { background: var(--offwhite); }
        th {
            padding: 10px 20px;
            text-align: left;
            font-size: 11px;
            font-weight: 500;
            color: var(--muted);
            text-transform: uppercase;
            letter-spacing: 0.06em;
            border-top: 1px solid var(--border);
            border-bottom: 1px solid var(--border);
            white-space: nowrap;
        }
        td {
            padding: 12px 20px;
            font-size: 13px;
            color: var(--black);
            border-bottom: 1px solid var(--border);
            white-space: nowrap;
            vertical-align: middle;
        }
        tbody tr:last-child td { border-bottom: none; }
        tbody tr:hover td { background: var(--offwhite); }
        .td-empty {
            text-align: center;
            color: var(--muted) !important;
            padding: 36px 20px !important;
            font-size: 13px;
        }
        .text-right { text-align: right; }
        .mono { font-family: var(--mono); font-variant-numeric: tabular-nums; }
        .tabular { font-variant-numeric: tabular-nums; }
        .text-muted { color: var(--muted); }
        .font-medium { font-weight: 500; }
        .font-semibold { font-weight: 600; }

        /* Monochrome Status Badges */
        .badge {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 2px 8px;
            border-radius: var(--radius-sm);
            font-size: 11.5px;
            font-weight: 500;
            line-height: 1.4;
            border: 1px solid var(--border);
            background: var(--offwhite);
            color: var(--muted);
        }
        .badge::before {
            content: '';
            width: 5px;
            height: 5px;
            border-radius: 50%;
            background: var(--muted);
            flex-shrink: 0;
        }

        /* Online / Active / Completed — crisp white with black outline */
        .badge-success {
            background: var(--white);
            color: var(--black);
            border-color: var(--black);
        }
        .badge-success::before { background: var(--black); }

        /* Busy — solid black fill, white text */
        .badge-danger {
            background: var(--black);
            color: var(--white);
            border-color: var(--black);
        }
        .badge-danger::before {
            background: var(--white);
            animation: subtlePulse 2s ease-in-out infinite;
        }

        /* Pending — off-white with neutral border */
        .badge-warning {
            background: var(--offwhite);
            color: var(--black);
            border-color: var(--muted);
        }
        .badge-warning::before {
            background: transparent;
            border: 1px solid var(--black);
        }

        /* Offline / Ended — muted light gray */
        .badge-info {
            background: var(--offwhite);
            color: var(--muted);
            border-color: var(--border);
        }
        .badge-info::before { background: var(--muted); }

        /* Buttons */
        .btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            padding: 7px 14px;
            border-radius: var(--radius);
            font-size: 12.5px;
            font-weight: 500;
            font-family: inherit;
            text-decoration: none;
            cursor: pointer;
            border: 1px solid transparent;
            transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease;
            white-space: nowrap;
        }
        .btn:disabled { opacity: 0.5; cursor: not-allowed; }

        .btn-primary {
            background: var(--black);
            color: var(--white);
            border-color: var(--black);
        }
        .btn-primary:hover:not(:disabled) { background: var(--dark); }

        .btn-secondary {
            background: var(--white);
            color: var(--black);
            border-color: var(--black);
        }
        .btn-secondary:hover:not(:disabled) { background: var(--offwhite); }

        .btn-danger {
            background: var(--white);
            color: var(--black);
            border-color: var(--black);
        }
        .btn-danger:hover:not(:disabled) {
            background: var(--black);
            color: var(--white);
        }

        .btn-success {
            background: var(--black);
            color: var(--white);
            border-color: var(--black);
        }
        .btn-success:hover:not(:disabled) { background: var(--dark); }

        .btn-outline {
            background: var(--white);
            color: var(--muted);
            border-color: var(--border);
        }
        .btn-outline:hover:not(:disabled) {
            color: var(--black);
            border-color: var(--black);
        }
        .btn-outline.active-filter {
            background: var(--black);
            color: var(--white);
            border-color: var(--black);
        }

        .btn-sm { padding: 5px 10px; font-size: 12px; }

        /* Controls & Search */
        .toolbar-controls {
            display: flex;
            align-items: center;
            gap: 8px;
            flex-wrap: wrap;
        }

        .search-wrap {
            position: relative;
            width: 210px;
        }
        .search-wrap svg {
            position: absolute;
            left: 10px;
            top: 50%;
            transform: translateY(-50%);
            color: var(--muted);
            pointer-events: none;
        }
        .search-input {
            width: 100%;
            background: var(--white);
            color: var(--black);
            border: 1px solid var(--border);
            padding: 6px 10px 6px 32px;
            border-radius: var(--radius);
            font-size: 12.5px;
            font-family: inherit;
            outline: none;
            margin: 0 !important;
            transition: border-color 0.12s ease, box-shadow 0.12s ease;
        }
        .search-input::placeholder { color: var(--muted); }
        .search-input:focus {
            border-color: var(--black);
            box-shadow: 0 0 0 1px var(--black);
        }

        .filter-bar {
            display: flex;
            align-items: center;
            gap: 6px;
            flex-wrap: wrap;
        }

        /* Forms */
        label {
            display: block;
            font-size: 12px;
            font-weight: 500;
            color: var(--black);
            margin-bottom: 6px;
        }

        input, select, textarea {
            background: var(--white);
            color: var(--black);
            border: 1px solid var(--border);
            padding: 8px 12px;
            border-radius: var(--radius);
            width: 100%;
            margin-bottom: 16px;
            font-size: 13px;
            font-family: inherit;
            outline: none;
            transition: border-color 0.12s ease, box-shadow 0.12s ease;
        }
        input::placeholder, textarea::placeholder { color: var(--muted); }
        input:focus, select:focus, textarea:focus {
            border-color: var(--black);
            box-shadow: 0 0 0 1px var(--black);
        }
        select option { background: var(--white); color: var(--black); }

        .form-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px 20px;
        }
        .form-divider {
            border-top: 1px solid var(--border);
            margin: 8px 0 20px;
        }
        .field-error {
            color: var(--black);
            font-size: 11.5px;
            font-weight: 500;
            margin-top: -12px;
            margin-bottom: 12px;
            display: block;
        }

        .alert {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 12px 16px;
            border-radius: var(--radius);
            margin-bottom: 20px;
            font-size: 13px;
            font-weight: 500;
            border: 1px solid;
        }
        .alert-success {
            background: var(--offwhite);
            color: var(--black);
            border-color: var(--black);
        }
        .alert-error {
            background: var(--dark);
            color: var(--white);
            border-color: var(--black);
        }

        /* Two-column utility grids */
        .split-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 24px;
            align-items: start;
        }

        /* PC Units Grid */
        .units-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
            gap: 16px;
        }
        .unit-card {
            background: var(--white);
            border: 1px solid var(--border);
            border-radius: var(--radius);
            padding: 20px;
            display: flex;
            flex-direction: column;
            gap: 16px;
        }
        .unit-card.unit-busy { border-color: var(--black); }
        .unit-timer-box {
            border-radius: var(--radius);
            padding: 16px;
            text-align: center;
            background: var(--offwhite);
            border: 1px solid var(--border);
        }
        .unit-timer-box.is-busy {
            background: var(--dark);
            border-color: var(--dark);
        }
        .unit-timer-label {
            font-size: 10.5px;
            font-weight: 500;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            color: var(--muted);
            margin-bottom: 4px;
        }
        .unit-timer-box.is-busy .unit-timer-label { color: rgba(255, 255, 255, 0.6); }
        .unit-timer-value {
            font-size: 28px;
            font-weight: 600;
            font-family: var(--mono);
            font-variant-numeric: tabular-nums;
            letter-spacing: -0.02em;
            color: var(--muted);
        }
        .unit-timer-box.is-busy .unit-timer-value { color: var(--white); }

        .unit-metrics {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 8px;
            text-align: center;
        }
        .unit-metric {
            background: var(--offwhite);
            border: 1px solid var(--border);
            border-radius: var(--radius-sm);
            padding: 8px 6px;
        }
        .unit-metric-label { font-size: 10.5px; color: var(--muted); }
        .unit-metric-value {
            font-size: 13.5px;
            font-weight: 600;
            color: var(--black);
            margin-top: 2px;
            font-family: var(--mono);
            font-variant-numeric: tabular-nums;
        }

        /* Proportional bar inside reports table */
        .bar-track {
            width: 100%;
            min-width: 100px;
            height: 6px;
            background: var(--offwhite);
            border: 1px solid var(--border);
            border-radius: 2px;
            overflow: hidden;
        }
        .bar-fill {
            height: 100%;
            background: var(--black);
        }

        /* Responsive */
        @media (max-width: 1024px) {
            .sidebar {
                position: fixed;
                left: 0;
                top: 0;
                transform: translateX(-100%);
            }
            .sidebar.open { transform: translateX(0); }
            .sidebar-close { display: inline-flex; }
            .sidebar-backdrop.open { display: block; }
            .mobile-menu-btn { display: inline-flex; }
            .topbar { padding: 0 20px; }
            .content { padding: 24px 20px 40px; }
            .split-grid { grid-template-columns: 1fr; }
        }

        @media (max-width: 640px) {
            .form-row { grid-template-columns: 1fr; gap: 0; }
            .search-wrap { width: 100%; }
            .breadcrumb-muted, .breadcrumb-sep { display: none; }
            .topbar-badge .live-sync { display: none; }
        }
    </style>
    @viteReactRefresh
    @vite(['resources/js/app.jsx'])
    @inertiaHead
</head>
<body>
    @inertia
</body>
</html>
