import { Sparkles } from 'lucide-react';
import type { WhiteboardResponse } from '../../types/whiteboard';

interface WhiteboardAnswerCardProps {
  response: WhiteboardResponse;
  onOpenSources: () => void;
}

function getSourceSummary(response: WhiteboardResponse) {
  const noteSourceCount = response.sources.filter((source) => source.type !== 'comment').length;
  const commentCount = response.sources.filter((source) => source.type === 'comment').length;

  return `基于 ${noteSourceCount} 篇收藏 · ${commentCount} 条评论`;
}

export function WhiteboardAnswerCard({ response, onOpenSources }: WhiteboardAnswerCardProps) {
  return (
    <article
      className="animate-zoomIn"
      style={{
        width: '100%',
        backgroundColor: 'white',
        borderRadius: '2rem',
        padding: '1.5rem',
        boxShadow: '0 18px 30px -18px rgba(17, 24, 39, 0.22)',
        border: '1px solid rgba(243, 244, 246, 0.95)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.875rem', color: '#ff2442' }}>
        <Sparkles size={14} />
        <span style={{ fontSize: '0.6875rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          AI Board
        </span>
      </div>

      <h3
        style={{
          color: '#111827',
          fontWeight: 900,
          fontSize: '1.25rem',
          lineHeight: 1.25,
          marginTop: 0,
          marginBottom: '0.875rem',
          letterSpacing: '-0.03em',
        }}
      >
        {response.mainAnswer.title}
      </h3>

      <p style={{ fontSize: '0.875rem', color: '#4b5563', lineHeight: 1.75, fontWeight: 500, margin: 0 }}>
        {response.mainAnswer.summary}
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1rem' }}>
        {response.tags.map((tag) => (
          <span
            key={tag}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              minHeight: '1.75rem',
              padding: '0 0.75rem',
              borderRadius: '9999px',
              backgroundColor: '#f4f4f5',
              color: '#52525b',
              fontSize: '0.6875rem',
              fontWeight: 700,
            }}
          >
            {tag}
          </span>
        ))}
      </div>

      <div
        style={{
          marginTop: '1.25rem',
          paddingTop: '0.875rem',
          borderTop: '1px solid #f4f4f5',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
        }}
      >
        <span style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: 600 }}>{getSourceSummary(response)}</span>
        <button
          type="button"
          onClick={onOpenSources}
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
          查看来源
        </button>
      </div>
    </article>
  );
}
