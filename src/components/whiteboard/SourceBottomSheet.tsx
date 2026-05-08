import type { WhiteboardSource } from '../../types/whiteboard';

interface SourceBottomSheetProps {
  isOpen: boolean;
  sources: WhiteboardSource[];
  onClose: () => void;
}

function formatSourceType(type: WhiteboardSource['type']) {
  if (type === 'saved_note') {
    return '已收藏';
  }

  if (type === 'unclassified_note') {
    return '未分类';
  }

  return '评论';
}

export function SourceBottomSheet({ isOpen, sources, onClose }: SourceBottomSheetProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        display: 'flex',
        alignItems: 'flex-end',
        backgroundColor: 'rgba(15, 23, 42, 0.34)',
      }}
      onClick={onClose}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '430px',
          margin: '0 auto',
          borderTopLeftRadius: '1.75rem',
          borderTopRightRadius: '1.75rem',
          backgroundColor: 'white',
          padding: '1rem 1rem calc(1.25rem + env(safe-area-inset-bottom))',
          boxShadow: '0 -20px 40px rgba(15, 23, 42, 0.12)',
          maxHeight: '72vh',
          overflowY: 'auto',
        }}
      >
        <div style={{ width: '2.5rem', height: '0.25rem', borderRadius: '9999px', backgroundColor: '#e5e7eb', margin: '0 auto 1rem' }} />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, letterSpacing: '-0.03em', color: '#111827' }}>
              查看来源
            </h3>
            <p style={{ margin: '0.25rem 0 0', fontSize: '0.75rem', color: '#9ca3af' }}>
              仅展示本次回答实际引用到的收藏笔记和评论
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              minHeight: '2rem',
              padding: '0 0.875rem',
              borderRadius: '9999px',
              border: '1px solid #e5e7eb',
              backgroundColor: '#fff',
              color: '#4b5563',
              fontSize: '0.75rem',
              fontWeight: 700,
            }}
          >
            关闭
          </button>
        </div>

        <div style={{ display: 'grid', gap: '0.75rem' }}>
          {sources.map((source) => (
            <article
              key={source.id}
              style={{
                padding: '0.875rem',
                borderRadius: '1rem',
                border: '1px solid #f1f5f9',
                backgroundColor: '#fafafa',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '0.5rem' }}>
                <strong style={{ fontSize: '0.875rem', color: '#111827', lineHeight: 1.4 }}>{source.title}</strong>
                <span
                  style={{
                    flexShrink: 0,
                    minHeight: '1.5rem',
                    padding: '0 0.625rem',
                    borderRadius: '9999px',
                    backgroundColor: source.type === 'comment' ? '#eff6ff' : '#fef3f2',
                    color: source.type === 'comment' ? '#2563eb' : '#ff2442',
                    fontSize: '0.6875rem',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  {formatSourceType(source.type)}
                </span>
              </div>

              <p style={{ margin: 0, color: '#4b5563', fontSize: '0.8125rem', lineHeight: 1.65 }}>
                {source.quote}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', marginTop: '0.75rem' }}>
                {source.usedFor.map((item) => (
                  <span
                    key={`${source.id}-${item}`}
                    style={{
                      minHeight: '1.5rem',
                      padding: '0 0.625rem',
                      borderRadius: '9999px',
                      backgroundColor: '#fff',
                      color: '#6b7280',
                      border: '1px solid #e5e7eb',
                      fontSize: '0.6875rem',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                    }}
                  >
                    {item}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
