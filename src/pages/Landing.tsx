import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { generateRoomCode, normalizeRoomCode, isValidRoomCode } from '../lib/roomCode';

export default function Landing() {
  const navigate = useNavigate();
  const [twoPhone, setTwoPhone] = useState(false);
  const [code, setCode] = useState('');
  const normalized = normalizeRoomCode(code);
  const canJoin = isValidRoomCode(normalized);

  function handleJoin(e: FormEvent) {
    e.preventDefault();
    if (canJoin) navigate(`/join/${normalized}`);
  }

  if (twoPhone) {
    return (
      <section className="screen">
        <h1 className="title">Two phones 📱📱</h1>
        <p className="subtitle">Start a new game or hop into your friend's.</p>

        <button className="btn btn-primary btn-big" onClick={() => navigate(`/room/${generateRoomCode()}`)}>
          ✨ Start a game
          <span className="btn-note">We'll make you a room code</span>
        </button>

        <form className="card join-form" onSubmit={handleJoin}>
          <label htmlFor="room-code" className="label">
            Got a code? Join a game
          </label>
          <input
            id="room-code"
            className="input input-code"
            value={code}
            onChange={(e) => setCode(normalizeRoomCode(e.target.value))}
            placeholder="ABCD"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={6}
          />
          <button type="submit" className="btn btn-secondary" disabled={!canJoin}>
            Join 🚪
          </button>
        </form>

        <button className="btn btn-ghost" onClick={() => setTwoPhone(false)}>
          ← Back
        </button>
      </section>
    );
  }

  return (
    <section className="screen">
      <div className="hero" aria-hidden="true">🎲</div>
      <h1 className="title">How are you playing?</h1>
      <p className="subtitle">Pick a challenge, name your odds, and may the numbers be ever in your favor.</p>

      <button className="btn btn-primary btn-big" onClick={() => navigate('/play/local')}>
        <span className="btn-emoji" aria-hidden="true">📱</span>
        One phone
        <span className="btn-note">Pass-and-play</span>
      </button>

      <button className="btn btn-secondary btn-big" onClick={() => setTwoPhone(true)}>
        <span className="btn-emoji" aria-hidden="true">📱📱</span>
        Two phones
        <span className="btn-note">Each player on their own phone</span>
      </button>
    </section>
  );
}
