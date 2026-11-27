import { useId, useState, type FormEvent } from 'react';
import { validatePick } from '../../game/validation';
import { formatNumber } from '../../lib/format';

interface Props {
  name: string;
  odds: number;
  onLock: (n: number) => void;
}

export default function SecretPick({ name, odds, onLock }: Props) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const errorId = useId();

  function submit(e: FormEvent) {
    e.preventDefault();
    const r = validatePick(value, odds);
    if (!r.ok) {
      setError(r.error);
      return;
    }
    setValue(''); // clear from the screen right away
    setError(null);
    onLock(r.value);
  }

  return (
    <form className="screen" onSubmit={submit} noValidate>
      <p className="eyebrow">{name}'s secret pick</p>
      <div className="hero" aria-hidden="true">🤫</div>
      <h1 className="title title-sm">Pick your secret number between 1 and {formatNumber(odds)}</h1>

      <div className="card stack">
        <label className="field">
          <span className="label visually-hidden">Your secret number</span>
          <input
            className="input input-number input-secret"
            type="password"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            data-1p-ignore
            data-lpignore="true"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError(null);
            }}
            placeholder="••••"
            autoFocus
            aria-invalid={!!error}
            aria-describedby={errorId}
          />
        </label>
        <p id={errorId} className="error" role="alert">
          {error ?? ' '}
        </p>
      </div>

      <button type="submit" className="btn btn-primary btn-big">
        🔒 Lock it in
      </button>
    </form>
  );
}
