import type { ReactNode } from 'react';
import { AlertTriangle, Lightbulb, MapPinned, NotebookText } from 'lucide-react';
import type { WhiteboardCard } from '../../types/whiteboard';

interface WhiteboardCardRendererProps {
  cards: WhiteboardCard[];
  onOpenSources: (sourceIds: string[]) => void;
}

function CardContainer({
  accent,
  title,
  description,
  tags,
  children,
  onOpenSources,
}: {
  accent: string;
  title: string;
  description: string;
  tags: string[];
  children?: ReactNode;
  onOpenSources: () => void;
}) {
  return (
    <article
      style={{
        width: '100%',
        backgroundColor: 'white',
        borderRadius: '1.25rem',
        padding: '1rem',
        border: '1px solid #f3f4f6',
        boxShadow: '0 10px 24px -22px rgba(15, 23, 42, 0.35)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.625rem' }}>
        <span style={{ width: '0.5rem', height: '0.5rem', borderRadius: '9999px', backgroundColor: accent }} />
        <strong style={{ fontSize: '0.875rem', color: '#111827', lineHeight: 1.35 }}>{title}</strong>
      </div>
      <p style={{ margin: 0, color: '#4b5563', fontSize: '0.8125rem', lineHeight: 1.65 }}>{description}</p>
      {children}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', marginTop: '0.75rem' }}>
        {tags.map((tag) => (
          <span
            key={`${title}-${tag}`}
            style={{
              minHeight: '1.5rem',
              padding: '0 0.625rem',
              borderRadius: '9999px',
              backgroundColor: '#f4f4f5',
              color: '#6b7280',
              fontSize: '0.6875rem',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
            }}
          >
            {tag}
          </span>
        ))}
      </div>
      <button
        type="button"
        onClick={onOpenSources}
        style={{
          marginTop: '0.875rem',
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
        查看来源
      </button>
    </article>
  );
}

function RouteMiniCard({ card, onOpenSources }: { card: WhiteboardCard; onOpenSources: () => void }) {
  return (
    <CardContainer
      accent="#ff2442"
      title={card.title}
      description={card.description}
      tags={card.tags}
      onOpenSources={onOpenSources}
    >
      <div style={{ display: 'grid', gap: '0.5rem', marginTop: '0.75rem' }}>
        {card.payload.locations?.map((location) => (
          <div
            key={`${card.id}-${location}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.625rem 0.75rem',
              borderRadius: '0.875rem',
              backgroundColor: '#fff6f7',
              color: '#4b5563',
              fontSize: '0.75rem',
              fontWeight: 600,
            }}
          >
            <MapPinned size={14} color="#ff2442" />
            <span>{location}</span>
          </div>
        ))}
      </div>
    </CardContainer>
  );
}

function InsightMiniCard({ card, onOpenSources }: { card: WhiteboardCard; onOpenSources: () => void }) {
  return (
    <CardContainer
      accent="#2563eb"
      title={card.title}
      description={card.description}
      tags={card.tags}
      onOpenSources={onOpenSources}
    >
      <div style={{ display: 'grid', gap: '0.5rem', marginTop: '0.75rem' }}>
        {card.payload.tips?.map((tip) => (
          <div
            key={`${card.id}-${tip}`}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.5rem',
              padding: '0.625rem 0.75rem',
              borderRadius: '0.875rem',
              backgroundColor: '#eff6ff',
              color: '#4b5563',
              fontSize: '0.75rem',
              fontWeight: 600,
            }}
          >
            <Lightbulb size={14} color="#2563eb" style={{ marginTop: 2 }} />
            <span>{tip}</span>
          </div>
        ))}
      </div>
    </CardContainer>
  );
}

function WarningMiniCard({ card, onOpenSources }: { card: WhiteboardCard; onOpenSources: () => void }) {
  return (
    <CardContainer
      accent="#f59e0b"
      title={card.title}
      description={card.description}
      tags={card.tags}
      onOpenSources={onOpenSources}
    >
      <div style={{ display: 'grid', gap: '0.5rem', marginTop: '0.75rem' }}>
        {card.payload.warnings?.map((warning) => (
          <div
            key={`${card.id}-${warning}`}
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
            <AlertTriangle size={14} color="#f59e0b" style={{ marginTop: 2 }} />
            <span>{warning}</span>
          </div>
        ))}
      </div>
    </CardContainer>
  );
}

function NoteGroupMiniCard({ card, onOpenSources }: { card: WhiteboardCard; onOpenSources: () => void }) {
  return (
    <CardContainer
      accent="#16a34a"
      title={card.title}
      description={card.description}
      tags={card.tags}
      onOpenSources={onOpenSources}
    >
      <div style={{ display: 'grid', gap: '0.5rem', marginTop: '0.75rem' }}>
        {card.payload.noteIds?.map((noteId) => (
          <div
            key={`${card.id}-${noteId}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.625rem 0.75rem',
              borderRadius: '0.875rem',
              backgroundColor: '#f0fdf4',
              color: '#4b5563',
              fontSize: '0.75rem',
              fontWeight: 600,
            }}
          >
            <NotebookText size={14} color="#16a34a" />
            <span>{noteId}</span>
          </div>
        ))}
      </div>
    </CardContainer>
  );
}

export function WhiteboardCardRenderer({ cards, onOpenSources }: WhiteboardCardRendererProps) {
  if (cards.length === 0) {
    return null;
  }

  return (
    <div style={{ width: '100%', display: 'grid', gap: '0.875rem' }}>
      {cards.map((card) => {
        const commonProps = {
          key: card.id,
          card,
          onOpenSources: () => onOpenSources(card.sourceIds),
        };

        if (card.cardType === 'route') {
          return <RouteMiniCard {...commonProps} />;
        }

        if (card.cardType === 'warning') {
          return <WarningMiniCard {...commonProps} />;
        }

        if (card.cardType === 'note_group') {
          return <NoteGroupMiniCard {...commonProps} />;
        }

        return <InsightMiniCard {...commonProps} />;
      })}
    </div>
  );
}
