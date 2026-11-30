import { useState } from 'react';
import { localStudyDay, readStudyHistory } from './studyTime';

const WEEK_COUNT = 12;

export default function StudyActivity({ activityDays, activityThrough, studentId }) {
  const [selected, setSelected] = useState(null);
  const [focusIndex, setFocusIndex] = useState(null);
  const history = readStudyHistory(studentId);
  if (!activityThrough || !activityDays) {
    return <section className="campus-panel"><h3>Study activity</h3><p>Daily activity history is unavailable.</p></section>;
  }

  const throughDay = [activityThrough, localStudyDay()].sort().at(-1);
  const through = new Date(`${throughDay}T00:00:00Z`);
  const start = new Date(through);
  start.setUTCDate(through.getUTCDate() - through.getUTCDay() - (WEEK_COUNT - 1) * 7);
  const lastIndex = (through - start) / 86400000;
  const counts = new Map(activityDays.map(({ day, count }) => [day, Number(count)]));
  const dateFormat = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

  return (
    <section className="campus-panel portal-heatmap" aria-labelledby="study-activity">
      <div className="portal-section-heading">
        <div><h3 id="study-activity">Study activity</h3><p>Daily activity across the past {WEEK_COUNT} calendar weeks. Study minutes come from timer sessions in this browser.</p></div>
        <div className="portal-heatmap-legend" aria-hidden="true">Less
          {[0, 1, 2, 3, 4].map((level) => <span key={level} data-level={level} />)} More
        </div>
      </div>
      <div className="portal-heatmap-scroll">
        <div className="portal-heatmap-grid" aria-label="Activity by day">
          {Array.from({ length: WEEK_COUNT * 7 }, (_, index) => {
            const date = new Date(start);
            date.setUTCDate(start.getUTCDate() + index);
            const day = date.toISOString().slice(0, 10);
            const count = counts.get(day) || 0;
            const minutes = history[day]?.minutes ?? 0;
            const label = `${dateFormat.format(date)}: ${count} ${count === 1 ? 'activity' : 'activities'}${minutes ? ` · ${minutes} min studied` : ''}`;
            return date <= through
              ? <button key={day} type="button" aria-label={label} title={label} data-level={Math.min(4, Math.max(count, Math.ceil(minutes / 30)))}
                  tabIndex={(focusIndex ?? lastIndex) === index ? 0 : -1} data-day-index={index}
                  onMouseEnter={() => setSelected(label)} onFocus={() => { setSelected(label); setFocusIndex(index); }}
                  onClick={() => setSelected(label)} onKeyDown={(event) => {
                    const offset = { ArrowRight: 7, ArrowLeft: -7, ArrowDown: 1, ArrowUp: -1 }[event.key];
                    if (!offset) return;
                    event.preventDefault();
                    const next = Math.max(0, Math.min(lastIndex, index + offset));
                    event.currentTarget.parentElement.querySelector(`[data-day-index="${next}"]`)?.focus();
                  }} />
              : <span key={day} aria-hidden="true" />;
          })}
        </div>
      </div>
      <p className="campus-number" aria-live="polite">{selected || `${activityDays.filter(({ day }) => day >= start.toISOString().slice(0, 10)).length} active days · Select a day for details`}</p>
    </section>
  );
}
