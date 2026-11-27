import { Link, useParams } from 'react-router-dom';
import { isValidRoomCode, normalizeRoomCode } from '../lib/roomCode';

export default function Join() {
  const { code = '' } = useParams();
  const normalized = normalizeRoomCode(code);
  const valid = isValidRoomCode(normalized);
  return (
    <section className="screen">
      <div className="hero" aria-hidden="true">{valid ? '🚪' : '🤔'}</div>
      <h1 className="title">{valid ? `Joining ${normalized}…` : "Hmm, that code doesn't look right"}</h1>
      <p className="subtitle">
        {valid
          ? 'Joining two-phone games is coming in Phase 4.'
          : 'Room codes are 4–6 letters and numbers. Double-check with your friend!'}
      </p>
      <Link to="/" className="btn btn-ghost">← Back to start</Link>
    </section>
  );
}
