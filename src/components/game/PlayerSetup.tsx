import { useState, type FormEvent } from 'react';
import { DEFAULT_NAMES } from '../../game/machine';
import type { PlayerId } from '../../game/types';
import { cleanName, MAX_NAME_LENGTH } from '../../game/validation';

interface Props {
  onStart: (p1: string, p2: string, firstChallenged: PlayerId) => void;
}

export default function PlayerSetup({ onStart }: Props) {
  const [p1, setP1] = useState('');
  const [p2, setP2] = useState('');
  const [firstChallenged, setFirstChallenged] = useState<PlayerId>('p2');

  const names = { p1: cleanName(p1, DEFAULT_NAMES.p1), p2: cleanName(p2, DEFAULT_NAMES.p2) };

  function submit(e: FormEvent) {
    e.preventDefault();
    onStart(p1, p2, firstChallenged);
  }

  return (
    <form className="screen" onSubmit={submit}>
      <div className="hero" aria-hidden="true">👯</div>
      <h1 className="title">Who's playing?</h1>
      <p className="subtitle">One phone, two brave souls.</p>

      <div className="card stack">
        <label className="field">
          <span className="label">Player 1</span>
          <input
            className="input"
            value={p1}
            onChange={(e) => setP1(e.target.value)}
            placeholder={DEFAULT_NAMES.p1}
            maxLength={MAX_NAME_LENGTH}
            autoComplete="off"
            enterKeyHint="next"
          />
        </label>
        <label className="field">
          <span className="label">Player 2</span>
          <input
            className="input"
            value={p2}
            onChange={(e) => setP2(e.target.value)}
            placeholder={DEFAULT_NAMES.p2}
            maxLength={MAX_NAME_LENGTH}
            autoComplete="off"
            enterKeyHint="done"
          />
        </label>

        <fieldset className="field toggle-field">
          <legend className="label">Who's being challenged first?</legend>
          <div className="segmented">
            {(['p1', 'p2'] as const).map((id) => (
              <label key={id} className={`segment ${firstChallenged === id ? 'is-active' : ''}`}>
                <input
                  type="radio"
                  name="first-challenged"
                  value={id}
                  checked={firstChallenged === id}
                  onChange={() => setFirstChallenged(id)}
                />
                {names[id]}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <button type="submit" className="btn btn-primary btn-big">
        Let's play! 🎲
      </button>
    </form>
  );
}
