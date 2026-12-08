import { useEffect, useRef, useState } from 'react';
import { Button } from '../../components/ui/Button.jsx';

const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

// A countdown shown after you complete a set. It only lives on screen (nothing is saved).
// It counts down from a fixed end time, so it stays correct even if the phone throttles timers.
export default function RestTimer({ seconds, runId, onClose }) {
  const endRef = useRef(Date.now() + seconds * 1000);
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    endRef.current = Date.now() + seconds * 1000;
    setRemaining(seconds);
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((endRef.current - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) clearInterval(id);
    }, 250);
    return () => clearInterval(id);
  }, [seconds, runId]);

  const done = remaining === 0;
  useEffect(() => {
    if (done) navigator.vibrate?.(200);
  }, [done]);

  function addTime() {
    endRef.current += 15000;
    setRemaining(Math.ceil((endRef.current - Date.now()) / 1000));
  }

  return (
    <div className="fixed inset-x-3 bottom-24 z-30 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl bg-ink px-4 py-3 text-white shadow-soft md:bottom-6">
      <div>
        <p className="text-xs text-brand-200">{done ? 'Rest finished' : 'Rest'}</p>
        <p role="timer" aria-live="off" className="text-2xl font-bold tabular-nums">{clock(remaining)}</p>
      </div>
      <span className="sr-only" aria-live="polite">{done ? 'Rest finished. Start your next set.' : ''}</span>
      <div className="flex gap-2">
        {!done && <Button variant="secondary" size="sm" onClick={addTime}>+15 s</Button>}
        <Button variant="secondary" size="sm" onClick={onClose}>{done ? 'Dismiss' : 'Skip'}</Button>
      </div>
    </div>
  );
}
