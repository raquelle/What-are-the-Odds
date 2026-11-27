import { useEffect, useReducer, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ChallengeDeck from '../components/game/ChallengeDeck';
import HandOff from '../components/game/HandOff';
import OddsPicker from '../components/game/OddsPicker';
import PlayerSetup from '../components/game/PlayerSetup';
import Reveal from '../components/game/Reveal';
import SecretPick from '../components/game/SecretPick';
import { builtInChallenges } from '../data/challenges';
import { currentCard, gameReducer, initialGameState, nextCard, nextPicker } from '../game/machine';
import type { GameAction, GameState } from '../game/types';
import { haptics } from '../lib/haptics';

export default function PlayLocal() {
  const navigate = useNavigate();
  const [state, dispatch] = useReducer(gameReducer, initialGameState);
  const name = (id: 'p1' | 'p2') => state.players[id].name;

  function quit() {
    if (window.confirm('Quit this game? Your current round will be lost.')) navigate('/');
  }

  // Scroll to top whenever the screen changes (helps on small phones).
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [state.phase]);

  let screen: React.ReactNode = null;
  switch (state.phase) {
    case 'setup':
      screen = (
        <PlayerSetup
          onStart={(p1, p2, firstChallenged) =>
            dispatch({ type: 'setPlayers', p1, p2, firstChallenged, deck: builtInChallenges })
          }
        />
      );
      break;

    case 'choosing': {
      const card = currentCard(state);
      screen = card && (
        <ChallengeDeck
          current={card}
          next={nextCard(state)}
          challengerName={name(state.challenger)}
          challengedName={name(state.challenged)}
          onSkip={() => dispatch({ type: 'skipChallenge' })}
          onChoose={() => dispatch({ type: 'chooseChallenge' })}
        />
      );
      break;
    }

    case 'setting_odds':
      screen = state.challenge && (
        <OddsPicker
          challengedName={name(state.challenged)}
          challenge={state.challenge}
          onSetOdds={(odds) => dispatch({ type: 'setOdds', odds })}
        />
      );
      break;

    case 'picking':
      screen = <LocalPicking state={state} dispatch={dispatch} />;
      break;

    case 'reveal': {
      const { p1, p2 } = state.picks;
      if (state.challenge && state.odds && state.result && p1 !== undefined && p2 !== undefined) {
        screen = (
          <Reveal
            key={state.round}
            challenger={{ name: name(state.challenger), number: state.picks[state.challenger]! }}
            challenged={{ name: name(state.challenged), number: state.picks[state.challenged]! }}
            challenge={state.challenge}
            odds={state.odds}
            result={state.result}
            onNextRound={() => dispatch({ type: 'nextRound' })}
            onSwapRoles={() => dispatch({ type: 'swapRoles' })}
          />
        );
      }
      break;
    }
  }

  return (
    <div className="game">
      {state.phase !== 'setup' && (
        <div className="game-bar">
          <span className="round-pill">Round {state.round}</span>
          <button type="button" className="link-btn" onClick={quit}>
            Quit game
          </button>
        </div>
      )}
      {screen}
    </div>
  );
}

type PickStage = 'handoff' | 'pick' | 'locked';

/** Pass-and-play secret picks: hand-off → pick → "Locked!" → next hand-off → ready to reveal. */
function LocalPicking({ state, dispatch }: { state: GameState; dispatch: (a: GameAction) => void }) {
  const [stage, setStage] = useState<PickStage>('handoff');
  const picker = nextPicker(state);

  useEffect(() => {
    if (stage !== 'locked') return;
    const t = setTimeout(() => setStage('handoff'), 1100);
    return () => clearTimeout(t);
  }, [stage]);

  if (stage === 'locked') {
    return (
      <section className="screen" aria-live="polite">
        <div className="hero hero-pop" aria-hidden="true">🔐</div>
        <h1 className="title">Locked!</h1>
        <p className="subtitle">Your secret is safe with us.</p>
      </section>
    );
  }

  if (picker === null) {
    return (
      <section className="screen">
        <div className="hero" aria-hidden="true">🥁</div>
        <h1 className="title">Both numbers are locked in! Ready?</h1>
        <p className="subtitle">Gather round, this is the big moment.</p>
        <button
          type="button"
          className="btn btn-primary btn-big"
          onClick={() => {
            haptics.tap();
            dispatch({ type: 'reveal' });
          }}
          autoFocus
        >
          Reveal! 👀
        </button>
      </section>
    );
  }

  const pickerName = state.players[picker].name;

  if (stage === 'handoff') {
    return <HandOff key={picker} name={pickerName} onReady={() => setStage('pick')} />;
  }

  return (
    <SecretPick
      key={picker}
      name={pickerName}
      odds={state.odds!}
      onLock={(n) => {
        haptics.lock();
        dispatch({ type: 'lockPick', playerId: picker, number: n });
        setStage('locked');
      }}
    />
  );
}
