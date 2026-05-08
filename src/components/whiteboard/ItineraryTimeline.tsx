import { Calendar, ChevronDown, ChevronUp, CircleAlert, MapPin } from 'lucide-react';
import { useState } from 'react';
import type { WhiteboardItinerary } from '../../types/whiteboard';

interface ItineraryTimelineProps {
  itinerary: WhiteboardItinerary;
  onOpenSources: (sourceIds: string[]) => void;
}

export function ItineraryTimeline({ itinerary, onOpenSources }: ItineraryTimelineProps) {
  const [expandedDay, setExpandedDay] = useState<number>(1);

  return (
    <section
      className="animate-slideBottom"
      style={{
        width: '100%',
        backgroundColor: 'white',
        borderRadius: '1.75rem',
        padding: '1.25rem',
        border: '1px solid #f3f4f6',
        boxShadow: '0 18px 34px -24px rgba(15, 23, 42, 0.28)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.875rem' }}>
        <Calendar size={16} color="#ff2442" />
        <strong style={{ fontSize: '0.9375rem', color: '#111827', letterSpacing: '-0.03em' }}>{itinerary.title}</strong>
      </div>

      <div style={{ display: 'grid', gap: '0.75rem' }}>
        {itinerary.days.map((day) => {
          const isExpanded = expandedDay === day.day;

          return (
            <article
              key={day.day}
              style={{
                borderRadius: '1.25rem',
                border: '1px solid #f3f4f6',
                backgroundColor: isExpanded ? '#fffdfd' : '#fff',
                overflow: 'hidden',
              }}
            >
              <button
                type="button"
                onClick={() => setExpandedDay(isExpanded ? -1 : day.day)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                  padding: '0.95rem 1rem',
                  background: 'none',
                  border: 'none',
                  textAlign: 'left',
                }}
              >
                <div>
                  <span style={{ display: 'block', color: '#ff2442', fontSize: '0.6875rem', fontWeight: 800, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                    Day {day.day}
                  </span>
                  <strong style={{ display: 'block', marginTop: '0.25rem', color: '#111827', fontSize: '0.9375rem', lineHeight: 1.3 }}>
                    {day.title}
                  </strong>
                  <span style={{ display: 'block', marginTop: '0.2rem', color: '#6b7280', fontSize: '0.75rem' }}>
                    {day.theme}
                  </span>
                </div>
                {isExpanded ? <ChevronUp size={18} color="#9ca3af" /> : <ChevronDown size={18} color="#9ca3af" />}
              </button>

              {isExpanded ? (
                <div style={{ padding: '0 1rem 1rem' }}>
                  <p style={{ margin: '0 0 0.875rem', color: '#4b5563', fontSize: '0.8125rem', lineHeight: 1.7 }}>{day.description}</p>

                  <div style={{ display: 'grid', gap: '0.5rem', marginBottom: '0.875rem' }}>
                    {day.route.map((item) => (
                      <div
                        key={`${day.day}-${item}`}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          padding: '0.625rem 0.75rem',
                          borderRadius: '0.875rem',
                          backgroundColor: '#f9fafb',
                          color: '#374151',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                        }}
                      >
                        <MapPin size={14} color="#ff2442" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'grid', gap: '0.5rem', marginBottom: '0.875rem' }}>
                    {day.warnings.map((warning) => (
                      <div
                        key={`${day.day}-${warning}`}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '0.5rem',
                          padding: '0.625rem 0.75rem',
                          borderRadius: '0.875rem',
                          backgroundColor: '#fff7ed',
                          color: '#4b5563',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                        }}
                      >
                        <CircleAlert size={14} color="#f59e0b" style={{ marginTop: 2 }} />
                        <span>{warning}</span>
                      </div>
                    ))}
                  </div>

                  {day.missingInfo.length > 0 ? (
                    <div style={{ display: 'grid', gap: '0.4rem', marginBottom: '0.875rem' }}>
                      {day.missingInfo.map((info) => (
                        <span key={`${day.day}-${info}`} style={{ color: '#9ca3af', fontSize: '0.75rem', lineHeight: 1.5 }}>
                          需要确认：{info}
                        </span>
                      ))}
                    </div>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => onOpenSources(day.sourceIds)}
                    style={{
                      minHeight: '2rem',
                      padding: '0 0.875rem',
                      borderRadius: '9999px',
                      border: '1px solid #e5e7eb',
                      backgroundColor: 'white',
                      color: '#374151',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                    }}
                  >
                    查看引用
                  </button>
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}
