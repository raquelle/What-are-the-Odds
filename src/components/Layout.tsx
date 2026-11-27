import { Link, Outlet, useLocation } from 'react-router-dom';

export default function Layout() {
  const { pathname } = useLocation();
  // No home link on the landing page, or mid-game (the game has its own "Quit game" confirm).
  const plainLogo = pathname === '/' || pathname.startsWith('/play');
  return (
    <div className="app">
      <header className="app-header">
        {plainLogo ? (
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
