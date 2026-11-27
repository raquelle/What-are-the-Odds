import { useId, useState, type FormEvent } from 'react';
import type { Challenge } from '../../game/types';
import { validateOdds } from '../../game/validation';
import { formatNumber } from '../../lib/format';
import { haptics } from '../../lib/haptics';
import { ChallengeCardFace } from './ChallengeDeck';

const QUICK_PICKS = [5, 10, 20, 50, 100];

interface Props {
  challengedName: string;
  challenge: Challenge;
  onSetOdds: (odds: number) => void;
}

export default function OddsPicker({ challengedName, challenge, onSetOdds }: Props) {
  const [value, setValue] = useState('');
  const [touched, setTouched] = useState(false);
  const errorId = useId();
  const result = validateOdds(value);
  const showError = touched && !result.ok;

  function submit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (result.ok) {
      haptics.tap();
      onSetOdds(result.value);
    }
  }

  return (
    <form className="screen" onSubmit={submit} noValidate>
      <h1 className="title title-sm">{challengedName}, what are the odds you'd do this?</h1>

      <div className="card swipe-card static-card">
        <ChallengeCardFace challenge={challenge} />
      </div>

      <div className="quick-picks" role="group" aria-label="Quick picks">
        {QUICK_PICKS.map((n) => (
          <button
            key={n}
            type="button"
            className={`chip ${result.ok && result.value === n ? 'is-active' : ''}`}
            onClick={() => {
              setValue(String(n));
              setTouched(false);
              haptics.tap();
            }}
          >
            {n}
          </button>
        ))}
      </div>

      <div className="card stack">
        <label className="field">
          <span className="label">Or type your own (2 to 1,000,000)</span>
          <div className="odds-input-row">
            <span className="odds-prefix" aria-hidden="true">1 in</span>
            <input
              className="input input-number"
              inputMode="numeric"
              autoComplete="off"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onBlur={() => value && setTouched(true)}
              placeholder="10"
              aria-invalid={showError}
              aria-describedby={errorId}
            />
          </div>
        </label>
        <p id={errorId} className={showError ? 'error' : 'odds-preview'} role={showError ? 'alert' : undefined}>
          {showError && !result.ok
            ? result.error
            : result.ok
              ? `1 in ${formatNumber(result.value)}`
              : ' '}
        </p>
      </div>

      <button type="submit" className="btn btn-primary btn-big">
        Set the odds 🎯
      </button>
    </form>
  );
}
