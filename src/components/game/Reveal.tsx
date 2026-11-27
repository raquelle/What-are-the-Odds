import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Challenge, Result } from '../../game/types';
import { formatNumber } from '../../lib/format';
import { haptics } from '../../lib/haptics';
import Confetti from './Confetti';

interface Side {
  name: string;
  number: number;
}

interface Props {
  challenger: Side;
  challenged: Side;
  challenge: Challenge;
  odds: number;
  result: Result;
  onNextRound: () => void;
  onSwapRoles: () => void;
}

const STEP_MS = 800;

export default function Reveal({ challenger, challenged, challenge, odds, result, onNextRound, onSwapRoles }: Props) {
  const [count, setCount] = useState(3); // 3, 2, 1, then 0 = flipped
  const flipped = count === 0;
  const isMatch = result === 'match';

  useEffect(() => {
    if (count === 0) {
      if (isMatch) haptics.match();
      else haptics.safe();
      return;
    }
    haptics.tick();
    const t = setTimeout(() => setCount((c) => c - 1), STEP_MS);
    return () => clearTimeout(t);
  }, [count, isMatch]);

  return (
    <section className="screen reveal">
      {flipped && isMatch && <Confetti />}
      <p className="eyebrow">1 in {formatNumber(odds)}</p>

      <div className="countdown" aria-live="assertive">
        <AnimatePresence mode="wait">
          {!flipped ? (
            <motion.span
              key={count}
              className="countdown-num"
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.8, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {count}…
            </motion.span>
          ) : (
            <motion.h1
              key="result"
              className={`title result-title ${isMatch ? 'is-match' : ''}`}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.5 }}
            >
              {isMatch ? (
                <>
                  🎉 IT'S A MATCH!
                  <br />
                  {challenged.name}, you've gotta do it!
                </>
              ) : (
                '😅 Safe… this time!'
              )}
            </motion.h1>
          )}
        </AnimatePresence>
      </div>

      <div className="flip-row">
        <FlipNumber side={challenger} flipped={flipped} />
        <FlipNumber side={challenged} flipped={flipped} />
      </div>

      {flipped && (
        <motion.div
          className="stack"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
        >
          {isMatch && (
            <>
              <div className="card challenge-reminder">
                <span className="label">The challenge:</span>
                <p className="challenge-text">{challenge.text}</p>
              </div>
              <p className="subtitle">📸 Grab your phone's camera and capture the moment!</p>
            </>
          )}
          {!isMatch && <p className="subtitle">The numbers didn't line up. Lucky you! 🍀</p>}
          <div className="deck-buttons">
            <button type="button" className="btn btn-secondary" onClick={onNextRound}>
              Next round
            </button>
            <button type="button" className="btn btn-primary" onClick={onSwapRoles}>
              Swap roles 🔄
            </button>
          </div>
        </motion.div>
      )}
    </section>
  );
}

function FlipNumber({ side, flipped }: { side: Side; flipped: boolean }) {
  const text = formatNumber(side.number);
  return (
    <div className="flip-col">
      <span className="flip-name">{side.name}</span>
      <div className="flip">
        <motion.div
          className="flip-inner"
          initial={false}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
        >
          <div className="flip-face flip-front" aria-hidden={flipped}>
            ?
          </div>
          <div
            className={`flip-face flip-back ${text.length > 5 ? 'is-long' : ''}`}
            aria-hidden={!flipped}
          >
            {flipped ? text : ''}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
