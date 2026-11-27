import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="screen">
      <div className="hero" aria-hidden="true">🙃</div>
      <h1 className="title">What are the odds…</h1>
      <p className="subtitle">…that this page exists? Turns out: zero.</p>
      <Link to="/" className="btn btn-primary">Take me home</Link>
    </section>
  );
}
