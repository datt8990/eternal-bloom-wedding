import React from 'react';
import { Calendar } from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export default function CalendarWidgetSection() {
  const { wedding, theme } = useWedding();
  if (wedding.visibleSections?.calendar === false) return null;

  const parsed = new Date(wedding.date.iso);
  const year = Number.isNaN(parsed.getTime()) ? 2026 : parsed.getFullYear();
  const monthIdx = Number.isNaN(parsed.getTime()) ? 11 : parsed.getMonth(); // 0..11
  const weddingDay = Number.isNaN(parsed.getTime()) ? 20 : parsed.getDate();

  const firstDayJs = new Date(year, monthIdx, 1).getDay(); // 0=Sun..6=Sat
  const offset = (firstDayJs + 6) % 7; // Mon=0..Sun=6
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const isLight = theme.paperTone === 'light-beige';

  return (
    <section id="calendar-section" className="wedding-section" style={{ paddingTop: 32, paddingBottom: 32 }}>
      <div
        className={isLight ? 'glass-ivory-card ornate-border' : 'glass-panel ornate-border'}
        style={{
          maxWidth: 520,
          margin: '0 auto',
          borderRadius: 24,
          padding: 'clamp(22px, 4vw, 34px)',
          textAlign: 'center',
        }}
      >
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--accent-gold-bright)', marginBottom: 6 }}>
          <Calendar size={15} />
          <span style={{ fontSize: '0.72rem', letterSpacing: '0.26em', textTransform: 'uppercase', fontWeight: 600 }}>
            Save The Date
          </span>
        </div>

        <h3 className="font-display" style={{ fontSize: '1.85rem', color: isLight ? 'var(--text-primary)' : 'var(--text-on-dark)', marginBottom: 4 }}>
          Tháng {monthIdx + 1} · {year}
        </h3>
        <p style={{ fontSize: '0.82rem', color: isLight ? 'var(--text-secondary)' : 'var(--text-muted-dark)', marginBottom: 18 }}>
          {wedding.date.dayOfWeek}, ngày {weddingDay} tháng {monthIdx + 1} ({wedding.date.lunarDate})
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6, marginBottom: 8 }}>
          {WEEKDAYS.map((wd) => (
            <div
              key={wd}
              style={{
                fontSize: '0.72rem',
                fontWeight: 600,
                color: isLight ? 'var(--text-secondary)' : 'var(--accent-gold-bright)',
                padding: '4px 0',
              }}
            >
              {wd}
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
          {cells.map((day, i) => {
            if (!day) return <div key={`empty-${i}`} />;
            const isWeddingDay = day === weddingDay;
            return (
              <div
                key={day}
                style={{
                  height: 38,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  fontSize: '0.88rem',
                  fontWeight: isWeddingDay ? 700 : 400,
                  color: isWeddingDay
                    ? '#fff'
                    : isLight
                    ? 'var(--text-primary)'
                    : 'var(--text-on-dark)',
                  borderRadius: '50%',
                  background: isWeddingDay
                    ? 'linear-gradient(135deg, #eb586e, #c93b52)'
                    : 'transparent',
                  boxShadow: isWeddingDay ? '0 4px 16px rgba(235, 88, 110, 0.45)' : 'none',
                }}
              >
                {day}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
