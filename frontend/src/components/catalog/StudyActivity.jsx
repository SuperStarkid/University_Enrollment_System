const WEEK_COUNT = 12;

export default function StudyActivity({ activityDays, activityThrough }) {
  if (!activityThrough || !activityDays) {
    return <section className="campus-panel"><h3>Study activity</h3><p>Daily activity history is unavailable.</p></section>;
  }

  const through = new Date(`${activityThrough}T00:00:00Z`);
  const start = new Date(through);
  start.setUTCDate(through.getUTCDate() - through.getUTCDay() - (WEEK_COUNT - 1) * 7);
  const counts = new Map(activityDays.map(({ day, count }) => [day, Number(count)]));
  const dateFormat = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

  return (
    <section className="campus-panel portal-heatmap" aria-labelledby="study-activity">
      <div className="portal-section-heading">
        <div><h3 id="study-activity">Study activity</h3><p>Daily activity across the past {WEEK_COUNT} calendar weeks.</p></div>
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
            const label = `${dateFormat.format(date)}: ${count} ${count === 1 ? 'activity' : 'activities'}`;
            return date <= through
              ? <span key={day} role="img" aria-label={label} title={label} data-level={Math.min(4, count)} />
              : <span key={day} aria-hidden="true" />;
          })}
        </div>
      </div>
      <p className="campus-number">{activityDays.filter(({ day }) => day >= start.toISOString().slice(0, 10)).length} active days</p>
    </section>
  );
}
