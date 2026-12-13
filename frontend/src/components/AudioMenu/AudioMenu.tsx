import { type KeyboardEvent, useEffect, useId, useRef, useState } from 'react';
import toggleStyles from '../../styles/controlButton.module.css';
import styles from './AudioMenu.module.css';

export interface AudioMenuProps {
  trackTitle: string;
  musicEnabled: boolean;
  keySoundEnabled: boolean;
  onToggleMusic: () => void;
  onToggleKeySound: () => void;
}

/** The scene's two audio preferences, with the current track and key effect. */
export function AudioMenu({
  trackTitle,
  musicEnabled,
  keySoundEnabled,
  onToggleMusic,
  onToggleKeySound,
}: AudioMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) {
      return;
    }
    function closeOnOutsidePress(event: PointerEvent) {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('pointerdown', closeOnOutsidePress);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePress);
    };
  }, [open]);

  function closeOnEscape(event: KeyboardEvent<HTMLDivElement>) {
    if (open && event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      triggerRef.current?.focus();
    }
  }

  return (
    <div
      className={styles.menu}
      ref={menuRef}
      onKeyDown={closeOnEscape}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className={toggleStyles.toggle}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          setOpen((value) => !value);
        }}
      >
        <svg className={toggleStyles.icon} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M1 6h3l4-4v12l-4-4H1Z" />
          <path d="M10 5a4 4 0 0 1 0 6l1 1a5.5 5.5 0 0 0 0-8Z" />
        </svg>
        <span className={toggleStyles.text}>Audio</span>
      </button>
      <div
        id={id}
        className={styles.panel}
        role="group"
        aria-label="Audio settings"
        aria-hidden={!open}
        data-open={open}
        inert={!open}
      >
        <button
          type="button"
          className={styles.option}
          aria-labelledby={`${id}-music`}
          aria-describedby={`${id}-track`}
          aria-pressed={musicEnabled}
          onClick={onToggleMusic}
        >
          <span>
            <span id={`${id}-music`} className={styles.label}>
              Music
            </span>
            <span id={`${id}-track`} className={styles.description}>
              {trackTitle}
            </span>
          </span>
          <span className={styles.switch} aria-hidden="true" />
        </button>
        <button
          type="button"
          className={styles.option}
          aria-labelledby={`${id}-key-sound`}
          aria-describedby={`${id}-effect`}
          aria-pressed={keySoundEnabled}
          onClick={onToggleKeySound}
        >
          <span>
            <span id={`${id}-key-sound`} className={styles.label}>
              Key sounds
            </span>
            <span id={`${id}-effect`} className={styles.description}>
              Block tap
            </span>
          </span>
          <span className={styles.switch} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
