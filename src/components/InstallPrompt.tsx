import React, { useEffect, useRef, useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { InstallIcon, ShareIcon, XIcon } from './Icons';

const DISMISS_KEY = 'building-calculator:installPromptDismissedAt';
const DISMISS_TTL_MS = 14 * 24 * 60 * 60 * 1000;

function isDismissed(): boolean {
  try {
    const raw = localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    const timestamp = Number(raw);
    if (!Number.isFinite(timestamp)) return false;
    return Date.now() - timestamp < DISMISS_TTL_MS;
  } catch {
    return false;
  }
}

export const InstallPrompt: React.FC = () => {
  const { isInstallable, isIOS, isIOSSafari, canShowInstall, install } = usePWAInstall();
  const [dismissed, setDismissed] = useState<boolean>(isDismissed);
  const [guideOpen, setGuideOpen] = useState(false);
  const [installing, setInstalling] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (guideOpen && !el.open) el.showModal();
    if (!guideOpen && el.open) el.close();
  }, [guideOpen]);

  if (dismissed || !canShowInstall) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // Storage blocked; hide for this session only.
    }
    setDismissed(true);
  };

  const handleInstall = async () => {
    if (!isInstallable) {
      setGuideOpen(true);
      return;
    }
    setInstalling(true);
    try {
      await install();
    } finally {
      setInstalling(false);
    }
  };

  return (
    <>
      <section className="install-bar" aria-label="Install app">
        <img
          className="install-icon"
          src="/pwa-192x192.png"
          width={42}
          height={42}
          alt=""
        />
        <div className="install-copy">
          <strong>Add to homescreen</strong>
          <span>Full screen. Works offline too.</span>
        </div>
        <div className="install-actions">
          <button
            type="button"
            className="btn primary small"
            onClick={handleInstall}
            disabled={installing}
          >
            {isInstallable ? <InstallIcon /> : <ShareIcon />}
            <span>{isInstallable ? (installing ? 'Opening…' : 'Install') : 'How to install'}</span>
          </button>
          <button
            type="button"
            className="btn icon subtle"
            onClick={dismiss}
            aria-label="Dismiss install prompt"
          >
            <XIcon />
          </button>
        </div>
      </section>

      <dialog
        ref={dialogRef}
        className="sheet"
        aria-label="Install on your homescreen"
        onClose={() => setGuideOpen(false)}
        onCancel={() => setGuideOpen(false)}
      >
        <div className="sheet-head">
          <div className="guide-title">
            <img src="/pwa-192x192.png" width={46} height={46} alt="" />
            <div>
              <h2>Install on your homescreen</h2>
              <p>RFE Quick Quote Calculator</p>
            </div>
          </div>
          <button
            type="button"
            className="btn icon"
            onClick={() => setGuideOpen(false)}
            aria-label="Close install guide"
          >
            <XIcon />
          </button>
        </div>

        <div className="sheet-scroll">
          {isIOS && !isIOSSafari && (
            <p className="ios-note">
              On iPhone and iPad, open this page in <strong>Safari</strong> to add it to your
              Home Screen.
            </p>
          )}

          {isIOS ? (
            <ol className="steps">
              <li>
                <span className="num" aria-hidden="true">
                  1
                </span>
                <span>
                  Tap the <strong>Share</strong> icon{' '}
                  <ShareIcon /> in Safari&rsquo;s toolbar.
                </span>
              </li>
              <li>
                <span className="num" aria-hidden="true">
                  2
                </span>
                <span>
                  Scroll down and tap <strong>Add to Home Screen</strong>.
                </span>
              </li>
              <li>
                <span className="num" aria-hidden="true">
                  3
                </span>
                <span>
                  Tap <strong>Add</strong>. The calculator opens full screen and works offline.
                </span>
              </li>
            </ol>
          ) : (
            <ol className="steps">
              <li>
                <span className="num" aria-hidden="true">
                  1
                </span>
                <span>
                  Open your browser menu (<strong>⋮</strong> or <strong>…</strong>).
                </span>
              </li>
              <li>
                <span className="num" aria-hidden="true">
                  2
                </span>
                <span>
                  Choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                </span>
              </li>
              <li>
                <span className="num" aria-hidden="true">
                  3
                </span>
                <span>
                  Confirm. The calculator opens full screen and works offline.
                </span>
              </li>
            </ol>
          )}
        </div>

        <div className="sheet-foot">
          <button type="button" className="btn primary wide" onClick={() => setGuideOpen(false)}>
            Done
          </button>
        </div>
      </dialog>
    </>
  );
};
