import { Link, useParams } from 'react-router-dom';
import { isValidRoomCode, normalizeRoomCode } from '../lib/roomCode';

export default function Room() {
  const { code = '' } = useParams();
  const normalized = normalizeRoomCode(code);

  if (!isValidRoomCode(normalized)) {
    return (
      <section className="screen">
        <div className="hero" aria-hidden="true">🤔</div>
        <h1 className="title">That room code doesn't look right</h1>
        <Link to="/" className="btn btn-primary">Take me home</Link>
      </section>
    );
  }

  const joinLink = `${window.location.origin}/join/${normalized}`;

  return (
    <section className="screen">
      <div className="hero" aria-hidden="true">🏠</div>
      <h1 className="title">Your room is ready!</h1>
      <p className="subtitle">Tell your friend this code:</p>
      <div className="card room-code" aria-label={`Room code ${normalized.split('').join(' ')}`}>
        {normalized}
      </div>
      <p className="subtitle">
        …or they can open <span className="join-link">{joinLink}</span>
      </p>
      <p className="subtitle">⏳ Live rooms (waiting for your friend, real-time sync) arrive in Phase 4.</p>
      <Link to="/" className="btn btn-ghost">← Back to start</Link>
    </section>
  );
}
