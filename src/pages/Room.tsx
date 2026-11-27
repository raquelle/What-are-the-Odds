import { Link, useParams } from 'react-router-dom';
import { normalizeRoomCode } from '../lib/roomCode';

export default function Room() {
  const { code = '' } = useParams();
  return (
    <section className="screen">
      <div className="hero" aria-hidden="true">🏠</div>
      <h1 className="title">Room {normalizeRoomCode(code)}</h1>
      <p className="subtitle">Two-phone rooms are coming in Phase 4.</p>
      <Link to="/" className="btn btn-ghost">← Back to start</Link>
    </section>
  );
}
