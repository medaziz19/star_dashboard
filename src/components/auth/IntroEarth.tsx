import { useEffect, useState } from 'react';

type Props = {
  onDone?: () => void;
};

const MESSAGES = [
  'CONNECTING TO SATELLITE NETWORK',
  'LOADING EARTH TOPOGRAPHY DATA',
  'CALIBRATING SENSOR ARRAY',
  'SYNCHRONIZING ORBIT DATA',
  'ESTABLISHING SECURE LINK',
];

export default function IntroEarth({ onDone }: Props) {
  const [isDone, setIsDone] = useState(false);
  const [loadingText, setLoadingText] = useState('CONNECTING TO SATELLITE NETWORK');
  const [utc, setUtc] = useState('--:--:-- UTC');

  useEffect(() => {
    let i = 0;
    const interval = window.setInterval(() => {
      i = (i + 1) % MESSAGES.length;
      setLoadingText(MESSAGES[i]);
    }, 900);

    const utcUpdater = () => {
      const now = new Date();
      const h = String(now.getUTCHours()).padStart(2, '0');
      const m = String(now.getUTCMinutes()).padStart(2, '0');
      const s = String(now.getUTCSeconds()).padStart(2, '0');
      setUtc(`${h}:${m}:${s} UTC`);
    };
    utcUpdater();
    const utcInterval = window.setInterval(utcUpdater, 1000);

    // auto-finish after intro (user can also click Explore)
    const finish = window.setTimeout(() => {
      setIsDone(true);
      onDone?.();
    }, 4200);

    return () => {
      window.clearInterval(interval);
      window.clearInterval(utcInterval);
      window.clearTimeout(finish);
    };
  }, [onDone]);

  const handleExplore = () => {
    setIsDone(true);
    onDone?.();
  };

  return (
    <div className={`intro-overlay ${isDone ? 'intro-fade' : ''}`} role="dialog" aria-modal>
      <div className="intro-canvas" aria-hidden>
        <img
          src="/stitch/vigilant-cargo-tactical-hud-access.png"
          alt="Animated globe background"
          className="intro-globe"
        />
        <div className="intro-glow" />
        <div className="intro-dots">
          <span className="dot d1" />
          <span className="dot d2" />
          <span className="dot d3" />
        </div>
      </div>

      <div className="intro-content">
        <h1 className="intro-logo">STAR ASSURANCE <sub>COMMAND</sub></h1>
        <p className="intro-sub">{loadingText}</p>

        <div className="intro-loader">
          <div className="loader-bar" />
        </div>

        <button className="explore-cta" onClick={handleExplore} aria-label="Enter application">
          <span className="cta-shimmer" />
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M5 12h14M12 5l7 7-7 7" stroke="#00c896" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>Enter Tactical Access</span>
        </button>

        <div className="status-bar">
          <span className="live-dot" aria-hidden />
          <span className="status-text">{utc}</span>
          <span className="sep">•</span>
          <span className="status-text">Live feed: Tunisia hub</span>
        </div>
      </div>
    </div>
  );
}
