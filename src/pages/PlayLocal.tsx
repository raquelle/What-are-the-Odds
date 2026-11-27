import { Link } from 'react-router-dom';

export default function PlayLocal() {
  return (
    <section className="screen">
      <div className="hero" aria-hidden="true">🚧</div>
      <h1 className="title">Pass-and-play</h1>
      <p className="subtitle">The one-phone game is being built. Check back in Phase 2!</p>
      <Link to="/" className="btn btn-ghost">← Back to start</Link>
    </section>
  );
}
