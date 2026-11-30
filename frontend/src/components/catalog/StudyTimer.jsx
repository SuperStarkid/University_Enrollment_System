import { useEffect, useRef, useState } from 'react';
import { Timer } from 'lucide-react';
import { CreditBar } from '../ui/motion';
import { localStudyDay, readStudyHistory, studyHistoryKey } from './studyTime';

export default function StudyTimer({ studentId }) {
  const key = `campus-study-timer:${studentId}`;
  const [timer, setTimer] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? { minutes: 25, remaining: 1500, endsAt: null }; }
    catch { return { minutes: 25, remaining: 1500, endsAt: null }; }
  });
  const [now, setNow] = useState(Date.now);
  const recorded = useRef(null);
  const remaining = timer.endsAt ? Math.max(0, Math.ceil((timer.endsAt - now) / 1000)) : timer.remaining;

  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(timer)); } catch { /* The timer can still run in memory. */ }
  }, [key, timer]);

  useEffect(() => {
    if (!timer.endsAt) return;
    const update = () => setNow(Date.now());
    update();
    const interval = window.setInterval(update, 250);
    return () => window.clearInterval(interval);
  }, [timer.endsAt]);

  useEffect(() => {
    if (!timer.endsAt || remaining || recorded.current === timer.endsAt) return;
    recorded.current = timer.endsAt;
    try {
      const history = readStudyHistory(studentId);
      const day = localStudyDay(new Date(timer.endsAt));
      const current = history[day] ?? { minutes: 0, latestEnd: 0 };
      if (current.latestEnd !== timer.endsAt) {
        history[day] = { minutes: current.minutes + timer.minutes, latestEnd: timer.endsAt };
        localStorage.setItem(studyHistoryKey(studentId), JSON.stringify(history));
      }
    } catch { /* A completed timer remains usable if storage is blocked. */ }
    setTimer((value) => ({ ...value, endsAt: null, remaining: 0 }));
  }, [remaining, studentId, timer.endsAt, timer.minutes]);

  const reset = (minutes = timer.minutes) => setTimer({ minutes, remaining: minutes * 60, endsAt: null });
  const toggle = () => {
    const current = Date.now();
    setNow(current);
    if (timer.endsAt) {
      const paused = Math.ceil((timer.endsAt - current) / 1000);
      if (paused > 0) setTimer({ ...timer, remaining: paused, endsAt: null });
      return;
    }
    setTimer({ ...timer, endsAt: current + (remaining || timer.minutes * 60) * 1000 });
  };
  const display = `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`;

  return (
    <section className="campus-panel study-session-timer" aria-labelledby="study-timer-title">
      <h3 id="study-timer-title"><Timer size={17} aria-hidden="true" /> Study Session</h3>
      <strong role="timer" className="campus-number">{display}</strong>
      <CreditBar value={timer.minutes * 60 - remaining} max={timer.minutes * 60} label="Study session progress" />
      <label>Session length
        <select className="portal-filter-control" value={timer.minutes} disabled={Boolean(timer.endsAt)}
          onChange={(event) => reset(Number(event.target.value))}>
          {[5, 15, 25, 45, 60].map((minutes) => <option key={minutes} value={minutes}>{minutes} min</option>)}
        </select>
      </label>
      <div>
        <button type="button" className="campus-primary-button" onClick={toggle}>{timer.endsAt ? 'Pause' : 'Start'}</button>
        <button type="button" className="campus-secondary-button" onClick={() => reset()}>Reset</button>
      </div>
      {remaining === 0 && <p role="status">Session complete.</p>}
    </section>
  );
}
