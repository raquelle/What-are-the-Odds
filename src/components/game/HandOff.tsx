interface Props {
  name: string;
  onReady: () => void;
}

export default function HandOff({ name, onReady }: Props) {
  return (
    <section className="screen handoff">
      <div className="hero" aria-hidden="true">🙈</div>
      <h1 className="title">Hand the phone to {name}. No peeking!</h1>
      <p className="subtitle">Everyone else, eyes on the ceiling 👀⬆️</p>
      <button type="button" className="btn btn-primary btn-big" onClick={onReady} autoFocus>
        I'm {name}, show me
      </button>
    </section>
  );
}
