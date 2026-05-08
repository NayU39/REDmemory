import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  MoreHorizontal,
  Sparkles,
} from 'lucide-react';
import { tokyoBoardContext, tokyoBoardNotes } from '../data/whiteboardData';
import { createRequestFailureResponse } from '../lib/whiteboardContract';
import { generateWhiteboardResponse } from '../services/aiWhiteboard';
import type {
  WhiteboardChecklist,
  WhiteboardMode,
  WhiteboardRuntimeMode,
  WhiteboardResponse,
  WhiteboardSource,
} from '../types/whiteboard';
import { ItineraryTimeline } from './whiteboard/ItineraryTimeline';
import { SourceBottomSheet } from './whiteboard/SourceBottomSheet';
import { WhiteboardAnswerCard } from './whiteboard/WhiteboardAnswerCard';
import { WhiteboardCardRenderer } from './whiteboard/WhiteboardCardRenderer';
import { WhiteboardInput } from './whiteboard/WhiteboardInput';

interface TokyoWorkspaceProps {
  onBack: () => void;
}

interface BoardEntry {
  id: string;
  question: string;
  response: WhiteboardResponse;
}

function detectMode(question: string): WhiteboardMode {
  const normalized = question.trim();

  if (/(清单|核对|检查|出发前)/.test(normalized)) {
    return 'create_checklist';
  }

  if (/(行程|五日|安排|规划|五天)/.test(normalized)) {
    return 'create_itinerary';
  }

  return 'ask';
}

function renderChecklistCard(id: string, checklist: WhiteboardChecklist) {
  return (
    <article
      className="animate-zoomIn"
      style={{
        width: '100%',
        backgroundColor: 'white',
        borderRadius: '1.5rem',
        padding: '1.125rem',
        border: '1px solid #f3f4f6',
        boxShadow: '0 18px 34px -26px rgba(15, 23, 42, 0.24)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
        <CheckSquare size={16} color="#10b981" />
        <strong style={{ fontSize: '0.95rem', color: '#111827', letterSpacing: '-0.02em' }}>{checklist.title}</strong>
      </div>

      <p style={{ margin: 0, color: '#4b5563', fontSize: '0.8125rem', lineHeight: 1.7 }}>{checklist.summary}</p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.875rem' }}>
        {checklist.tags.map((tag) => (
          <span
            key={`${id}-${tag}`}
            style={{
              minHeight: '1.5rem',
              padding: '0 0.625rem',
              borderRadius: '9999px',
              backgroundColor: '#ecfdf5',
              color: '#047857',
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

      <div style={{ display: 'grid', gap: '0.75rem', marginTop: '1rem' }}>
        {checklist.sections.map((section) => (
          <section
            key={`${id}-${section.title}`}
            style={{
              borderRadius: '1rem',
              backgroundColor: '#fafafa',
              border: '1px solid #f3f4f6',
              padding: '0.875rem',
            }}
          >
            <strong style={{ display: 'block', fontSize: '0.8125rem', color: '#111827', marginBottom: '0.5rem' }}>
              {section.title}
            </strong>
            <div style={{ display: 'grid', gap: '0.5rem' }}>
              {section.items.map((item) => (
                <div
                  key={`${section.title}-${item}`}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.5rem',
                    color: '#4b5563',
                    fontSize: '0.75rem',
                    lineHeight: 1.6,
                  }}
                >
                  <span
                    style={{
                      width: '0.375rem',
                      height: '0.375rem',
                      marginTop: '0.45rem',
                      borderRadius: '9999px',
                      backgroundColor: '#10b981',
                      flexShrink: 0,
                    }}
                  />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}

const animationStyles = `
  @keyframes slideInRight { from { transform: translateX(20px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
  @keyframes slideInBottom { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
  @keyframes zoomIn { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  @keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.5; } 100% { opacity: 1; } }
  .animate-slideRight { animation: slideInRight 0.35s ease-out forwards; }
  .animate-slideBottom { animation: slideInBottom 0.35s ease-out forwards; }
  .animate-zoomIn { animation: zoomIn 0.35s ease-out forwards; }
  .animate-pulse-slow { animation: pulse 2s infinite ease-in-out; }
  .scrollbar-hide::-webkit-scrollbar { display: none; }
  .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
`;

export function TokyoWorkspace({ onBack }: TokyoWorkspaceProps) {
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<BoardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [runtimeMode, setRuntimeMode] = useState<WhiteboardRuntimeMode>('ai');
  const [studioCollapsed, setStudioCollapsed] = useState(false);
  const [sourceSheetOpen, setSourceSheetOpen] = useState(false);
  const [activeSources, setActiveSources] = useState<WhiteboardSource[]>([]);
  const [pendingQuestion, setPendingQuestion] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const savedCount = useMemo(() => tokyoBoardNotes.filter((note) => note.source === 'saved').length, []);
  const unclassifiedCount = useMemo(
    () => tokyoBoardNotes.filter((note) => note.source === 'unclassified').length,
    [],
  );

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isLoading, sourceSheetOpen]);

  const openSources = (response: WhiteboardResponse, sourceIds?: string[]) => {
    const idSet = sourceIds ? new Set(sourceIds) : null;
    const nextSources = idSet ? response.sources.filter((source) => idSet.has(source.id)) : response.sources;
    setActiveSources(nextSources);
    setSourceSheetOpen(true);
  };

  const submitToAi = async (question: string, mode: WhiteboardMode) => {
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion || isLoading) {
      return;
    }

    const requestPayload = {
      mode,
      runtimeMode,
      question: trimmedQuestion,
      boardContext: tokyoBoardContext,
      notes: tokyoBoardNotes,
    } as const;

    setPendingQuestion(trimmedQuestion);
    setIsLoading(true);

    try {
      const response = await generateWhiteboardResponse(requestPayload);
      setMessages((current) => [
        ...current,
        {
          id: `${mode}-${Date.now()}`,
          question: trimmedQuestion,
          response,
        },
      ]);
      setInputValue('');
    } catch {
      setMessages((current) => [
        ...current,
        {
          id: `client-fallback-${Date.now()}`,
          question: trimmedQuestion,
          response: createRequestFailureResponse(requestPayload),
        },
      ]);
    } finally {
      setPendingQuestion('');
      setIsLoading(false);
    }
  };

  const handleInputSubmit = () => {
    void submitToAi(inputValue, detectMode(inputValue));
  };

  const handleGenerateItinerary = () => {
    void submitToAi('帮我生成五日行程', 'create_itinerary');
  };

  const handleCreateChecklist = () => {
    void submitToAi('帮我生成东京出发前清单', 'create_checklist');
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100dvh',
        width: '100%',
        backgroundColor: '#f8f9fb',
        fontFamily: 'sans-serif',
        color: '#333',
        overflow: 'hidden',
      }}
    >
      <style>{animationStyles}</style>

      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 1rem',
          height: '3rem',
          backgroundColor: 'rgba(255, 255, 255, 0.88)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid #f3f4f6',
          flexShrink: 0,
          zIndex: 20,
        }}
      >
        <button
          type="button"
          onClick={onBack}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '2rem',
            height: '2rem',
            background: 'none',
            border: 'none',
            padding: 0,
          }}
        >
          <ChevronLeft size={24} />
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontWeight: 'bold', fontSize: '1rem' }}>问一问</span>
          <span style={{ color: '#9ca3af', fontSize: '0.875rem', fontWeight: 500 }}>知识流</span>
        </div>
        <button
          type="button"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '2rem',
            height: '2rem',
            background: 'none',
            border: 'none',
            padding: 0,
            color: '#d1d5db',
          }}
        >
          <MoreHorizontal size={24} />
        </button>
      </header>

      <main
        ref={scrollRef}
        className="scrollbar-hide"
        style={{
          flex: 1,
          overflowY: 'auto',
          position: 'relative',
          paddingBottom: studioCollapsed ? '8rem' : '23rem',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            opacity: 0.03,
            backgroundImage: 'radial-gradient(#000 1px, transparent 0)',
            backgroundSize: '24px 24px',
          }}
        />

        <div
          style={{
            padding: '1rem',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '1rem',
          }}
        >
          <section
            style={{
              width: '100%',
              zIndex: 10,
              backgroundColor: 'white',
              borderRadius: '1.25rem',
              padding: '1rem',
              boxShadow: '0 10px 24px -22px rgba(17, 24, 39, 0.25)',
              border: '1px solid rgba(243, 244, 246, 0.95)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                marginBottom: '0.875rem',
              }}
            >
              <span style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: 700 }}>
                当前输出模式：{runtimeMode === 'ai' ? '真实 AI' : 'Mock fallback'}
              </span>
              <button
                type="button"
                onClick={() => setRuntimeMode((current) => (current === 'ai' ? 'mock' : 'ai'))}
                style={{
                  minHeight: '2rem',
                  padding: '0 0.875rem',
                  borderRadius: '9999px',
                  border: `1px solid ${runtimeMode === 'ai' ? '#fecdd3' : '#d1d5db'}`,
                  backgroundColor: runtimeMode === 'ai' ? '#fff1f2' : '#f3f4f6',
                  color: runtimeMode === 'ai' ? '#ff2442' : '#4b5563',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                }}
              >
                切换到 {runtimeMode === 'ai' ? 'Mock' : 'AI'}
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
              <div
                style={{
                  width: '3rem',
                  height: '3rem',
                  backgroundColor: '#fee2e2',
                  borderRadius: '0.875rem',
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Sparkles size={18} color="#ff2442" />
              </div>
              <div style={{ flex: 1 }}>
                <h2 style={{ fontSize: '0.9375rem', fontWeight: 800, letterSpacing: '-0.03em', margin: 0 }}>
                  {tokyoBoardContext.title}
                </h2>
                <p style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '0.25rem', marginBottom: 0 }}>
                  {tokyoBoardContext.source}
                </p>
              </div>
              <ChevronDown size={16} style={{ color: '#d1d5db', marginTop: '0.125rem' }} />
            </div>
          </section>

          <section
            style={{
              width: '100%',
              backgroundColor: 'white',
              borderRadius: '1.5rem',
              padding: '1rem',
              border: '1px solid #f3f4f6',
              boxShadow: '0 12px 26px -22px rgba(17, 24, 39, 0.25)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.625rem' }}>
              <span style={{ width: '0.5rem', height: '0.5rem', borderRadius: '9999px', backgroundColor: '#ff2442' }} />
              <strong style={{ fontSize: '0.875rem', color: '#111827' }}>当前收藏偏好</strong>
            </div>
            <p style={{ margin: 0, color: '#4b5563', fontSize: '0.8125rem', lineHeight: 1.7 }}>
              你目前可供 AI 参考的东京相关资料有 {savedCount} 篇已收藏笔记和 {unclassifiedCount} 篇未分类但强相关内容。
              提问时 AI 会优先引用这些笔记和评论，而不是给泛泛的东京攻略。
            </p>
          </section>

          <div style={{ width: '100%', display: 'grid', gap: '1rem' }}>
            {messages.map((message) => (
              <div key={message.id} style={{ width: '100%', display: 'grid', gap: '0.875rem' }}>
                <div className="animate-slideRight" style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', paddingRight: '0.25rem' }}>
                  <div
                    style={{
                      backgroundColor: '#f0f0f0',
                      borderRadius: '1rem',
                      borderTopRightRadius: 0,
                      padding: '0.625rem 1rem',
                      fontSize: '0.8125rem',
                      fontWeight: 600,
                      maxWidth: '85%',
                      border: '1px solid white',
                      color: '#374151',
                    }}
                  >
                    {message.question}
                  </div>
                </div>

                <WhiteboardAnswerCard response={message.response} onOpenSources={() => openSources(message.response)} />

                {message.response.type === 'create_itinerary' && message.response.cards.length > 0 ? (
                  <WhiteboardCardRenderer
                    cards={[...message.response.cards].sort((left, right) => right.priority - left.priority)}
                    onOpenSources={(sourceIds) => openSources(message.response, sourceIds)}
                  />
                ) : null}

                {message.response.type === 'create_itinerary' ? (
                  <ItineraryTimeline
                    itinerary={message.response.itinerary}
                    onOpenSources={(sourceIds) => openSources(message.response, sourceIds)}
                  />
                ) : null}

                {message.response.type === 'create_checklist'
                  ? renderChecklistCard(`${message.id}-checklist`, message.response.checklist)
                  : null}
              </div>
            ))}
          </div>

          {isLoading ? (
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="animate-slideRight" style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', paddingRight: '0.25rem' }}>
                <div
                  style={{
                    backgroundColor: '#f0f0f0',
                    borderRadius: '1rem',
                    borderTopRightRadius: 0,
                    padding: '0.625rem 1rem',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    maxWidth: '85%',
                    border: '1px solid white',
                    color: '#374151',
                  }}
                >
                  {pendingQuestion}
                </div>
              </div>

              <div className="animate-pulse-slow" style={{ width: '100%', display: 'flex', justifyContent: 'flex-start' }}>
                <div
                  style={{
                    backgroundColor: 'white',
                    padding: '0.625rem 1rem',
                    borderRadius: '9999px',
                    border: '1px solid #f3f4f6',
                    boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: '#9ca3af',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                  }}
                >
                  <Sparkles size={14} color="#ff2442" />
                  AI 正在整理收藏、评论和路线线索...
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </main>

      <footer
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 40,
          backgroundImage: 'linear-gradient(to top, #f8f9fb, #f8f9fb 80%, transparent)',
          paddingTop: '2.5rem',
        }}
      >
        <div
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.96)',
            backdropFilter: 'blur(24px)',
            borderTopLeftRadius: '2.5rem',
            borderTopRightRadius: '2.5rem',
            boxShadow: '0 -12px 40px rgba(0, 0, 0, 0.08)',
            borderTop: '1px solid #f3f4f6',
            padding: '1.25rem 1.5rem 2rem',
            paddingBottom: 'calc(2rem + env(safe-area-inset-bottom))',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 900, letterSpacing: '-0.025em' }}>Studio</span>
            <button
              type="button"
              onClick={() => setStudioCollapsed((current) => !current)}
              aria-label={studioCollapsed ? '展开 Studio' : '折叠 Studio'}
              style={{
                width: '1.6rem',
                height: '1.6rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '9999px',
                backgroundColor: '#f8fafc',
                color: '#94a3b8',
                border: '1px solid #f1f5f9',
              }}
            >
              {studioCollapsed ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          </div>

          {!studioCollapsed ? (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.625rem', marginBottom: '1.5rem' }}>
                {[
                  { id: 'remix', label: 'Remix', icon: Sparkles, color: '#3b82f6', disabled: true },
                  { id: 'checklist', label: '清单', icon: CheckSquare, color: '#10b981', disabled: false },
                  { id: 'calendar', label: '行程', icon: Calendar, color: '#ff4d4f', disabled: false },
                  { id: 'ai', label: runtimeMode === 'ai' ? 'AI' : 'Mock', icon: Sparkles, color: '#ff2442', disabled: false },
                ].map((tool) => (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={
                      tool.id === 'calendar'
                        ? handleGenerateItinerary
                        : tool.id === 'checklist'
                          ? handleCreateChecklist
                          : tool.id === 'ai'
                            ? () => setRuntimeMode((current) => (current === 'ai' ? 'mock' : 'ai'))
                            : undefined
                    }
                    disabled={tool.disabled || isLoading}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '0.85rem 0',
                      backgroundColor: 'rgba(249, 250, 251, 0.72)',
                      borderRadius: '1.25rem',
                      border: '1px solid white',
                      boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
                      opacity: tool.disabled ? 0.58 : 1,
                    }}
                  >
                    <tool.icon size={18} style={{ color: tool.color, marginBottom: '0.375rem' }} />
                    <span style={{ fontSize: '0.625rem', color: '#6b7280', fontWeight: 700 }}>{tool.label}</span>
                  </button>
                ))}
              </div>

              <WhiteboardInput
                value={inputValue}
                isLoading={isLoading}
                onChange={setInputValue}
                onSubmit={handleInputSubmit}
              />
            </>
          ) : null}
        </div>
      </footer>

      <SourceBottomSheet
        isOpen={sourceSheetOpen}
        sources={activeSources}
        onClose={() => setSourceSheetOpen(false)}
      />
    </div>
  );
}
