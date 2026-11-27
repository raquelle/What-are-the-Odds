import { Link, Outlet, useLocation } from 'react-router-dom';

export default function Layout() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  return (
    <div className="app">
      <header className="app-header">
        {isHome ? (
          <span className="logo">🎲 What Are the Odds?</span>
        ) : (
          <Link to="/" className="logo" aria-label="Back to start">
            🎲 What Are the Odds?
          </Link>
        )}
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
