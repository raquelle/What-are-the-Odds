import { useState } from 'react';
import { animate, motion, useMotionValue, useTransform, type PanInfo } from 'framer-motion';
import { CATEGORY_INFO } from '../../data/challenges';
import type { Challenge } from '../../game/types';
import { haptics } from '../../lib/haptics';

interface Props {
  current: Challenge;
  next: Challenge | null;
  challengerName: string;
  challengedName: string;
  onSkip: () => void;
  onChoose: () => void;
}

const SWIPE_DISTANCE = 110;
const SWIPE_VELOCITY = 600;

export function ChallengeCardFace({ challenge }: { challenge: Challenge }) {
  const info = CATEGORY_INFO[challenge.category];
  return (
    <>
      <span className="category-badge">
        <span aria-hidden="true">{info.emoji}</span> {info.label}
      </span>
      <p className="challenge-text">{challenge.text}</p>
    </>
  );
}

export default function ChallengeDeck({ current, next, challengerName, challengedName, onSkip, onChoose }: Props) {
  // Bumped on every skip so the top card remounts fresh (even after a reshuffle).
  const [cardKey, setCardKey] = useState(0);

  return (
    <section className="screen">
      <p className="eyebrow">
        <strong>{challengerName}</strong> challenges <strong>{challengedName}</strong>…
      </p>
      <h1 className="title title-sm">Pick a challenge!</h1>

      <div className="deck" aria-live="polite">
        {next && (
          <div className="card swipe-card under-card" aria-hidden="true">
            <ChallengeCardFace challenge={next} />
          </div>
        )}
        <SwipeCard
          key={cardKey}
          challenge={current}
          onSkip={() => {
            setCardKey((k) => k + 1);
            onSkip();
          }}
          onChoose={onChoose}
        />
      </div>

      <p className="hint">Swipe right to pick, left to skip</p>
    </section>
  );
}

function SwipeCard({ challenge, onSkip, onChoose }: { challenge: Challenge; onSkip: () => void; onChoose: () => void }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-250, 250], [-18, 18]);
  const chooseOpacity = useTransform(x, [15, SWIPE_DISTANCE], [0, 1]);
  const skipOpacity = useTransform(x, [-SWIPE_DISTANCE, -15], [1, 0]);
  const [leaving, setLeaving] = useState(false);

  async function fly(dir: 1 | -1) {
    if (leaving) return;
    setLeaving(true);
    haptics.tap();
    await animate(x, dir * 600, { duration: 0.28, ease: 'easeIn' });
    if (dir > 0) onChoose();
    else onSkip();
  }

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.x > SWIPE_DISTANCE || info.velocity.x > SWIPE_VELOCITY) fly(1);
    else if (info.offset.x < -SWIPE_DISTANCE || info.velocity.x < -SWIPE_VELOCITY) fly(-1);
  }

  return (
    <>
      <motion.div
        className="card swipe-card top-card"
        style={{ x, rotate }}
        drag={leaving ? false : 'x'}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.9}
        onDragEnd={handleDragEnd}
        initial={{ scale: 0.95, opacity: 0.6 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.18 }}
      >
        <motion.span className="swipe-hint swipe-hint-choose" style={{ opacity: chooseOpacity }} aria-hidden="true">
          Pick this one!
        </motion.span>
        <motion.span className="swipe-hint swipe-hint-skip" style={{ opacity: skipOpacity }} aria-hidden="true">
          Skip
        </motion.span>
        <ChallengeCardFace challenge={challenge} />
      </motion.div>

      <div className="deck-buttons">
        <button type="button" className="btn btn-ghost" onClick={() => fly(-1)} disabled={leaving}>
          ✋ Skip
        </button>
        <button type="button" className="btn btn-primary" onClick={() => fly(1)} disabled={leaving}>
          ✅ Choose
        </button>
      </div>
    </>
  );
}
