import { type PointerEvent as ReactPointerEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Lock,
  MapPin,
  MoreHorizontal,
  Move,
  Trash2,
  Unlock,
  ZoomIn,
  ZoomOut,
  Sparkles,
} from 'lucide-react';
import { tokyoBoardContext, tokyoBoardNotes } from '../data/whiteboardData';
import { generateWhiteboardResponse } from '../services/aiWhiteboard';
import type {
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

interface ChecklistSection {
  title: string;
  items: string[];
}

interface ChecklistMessage {
  id: string;
  kind: 'checklist';
  question: string;
  title: string;
  summary: string;
  tags: string[];
  sections: ChecklistSection[];
}

type BoardEntry =
  | {
      id: string;
      kind: 'ai';
      question: string;
      response: WhiteboardResponse;
    }
  | ChecklistMessage;

type CardOffset = {
  x: number;
  y: number;
};

type CardLayout = CardOffset & {
  detached: boolean;
  baseTop: number;
  height: number;
};

const animationStyles = `
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes slideInRight { from { transform: translateX(20px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
  @keyframes slideInBottom { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
  @keyframes zoomIn { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  @keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.5; } 100% { opacity: 1; } }
  @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  .animate-fadeIn { animation: fadeIn 0.3s ease-out forwards; }
  .animate-slideRight { animation: slideInRight 0.35s ease-out forwards; }
  .animate-slideBottom { animation: slideInBottom 0.35s ease-out forwards; }
  .animate-zoomIn { animation: zoomIn 0.35s ease-out forwards; }
  .animate-pulse-slow { animation: pulse 2s infinite ease-in-out; }
  .animate-spin-slow { animation: spin 1s linear infinite; }
  .scrollbar-hide::-webkit-scrollbar { display: none; }
  .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
`;

function detectMode(question: string): WhiteboardMode {
  const normalized = question.toLowerCase();

  if (/(行程|五日|安排|规划|五天)/.test(normalized)) {
    return 'create_itinerary';
  }

  return 'ask';
}

export function TokyoWorkspace({ onBack }: TokyoWorkspaceProps) {
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<BoardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [runtimeMode, setRuntimeMode] = useState<WhiteboardRuntimeMode>('ai');
  const [boardUnlocked, setBoardUnlocked] = useState(false);
  const [boardScale, setBoardScale] = useState(1);
  const [cardLayouts, setCardLayouts] = useState<Record<string, CardLayout>>({});
  const [studioCollapsed, setStudioCollapsed] = useState(false);
  const [sourceSheetOpen, setSourceSheetOpen] = useState(false);
  const [activeSources, setActiveSources] = useState<WhiteboardSource[]>([]);
  const [pendingQuestion, setPendingQuestion] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const boardCanvasRef = useRef<HTMLDivElement>(null);
  const messageRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const draggingRef = useRef<{
    id: string;
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const savedCount = useMemo(
    () => tokyoBoardNotes.filter((note) => note.source === 'saved').length,
    [],
  );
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
    const nextSources = idSet
      ? response.sources.filter((source) => idSet.has(source.id))
      : response.sources;
    setActiveSources(nextSources);
    setSourceSheetOpen(true);
  };

  const submitToAi = async (question: string, mode: WhiteboardMode) => {
    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || isLoading) {
      return;
    }

    setPendingQuestion(trimmedQuestion);
    setIsLoading(true);

    try {
      const response = await generateWhiteboardResponse({
        mode,
        runtimeMode,
        question: trimmedQuestion,
        boardContext: tokyoBoardContext,
        notes: tokyoBoardNotes,
      });

      setMessages((current) => [
        ...current,
        {
          id: `${mode}-${Date.now()}`,
          kind: 'ai',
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
          kind: 'ai',
          question: trimmedQuestion,
          response: {
            type: 'ask',
            mainAnswer: {
              title: '暂时没拿到实时结果',
              summary: '本地接口没有成功返回结果。可以重试，或者直接点击“生成行程”继续演示 fallback 流程。',
            },
            tags: ['请求失败', '可重试'],
            sources: [],
            cards: [],
          },
        },
      ]);
    } finally {
      setPendingQuestion('');
      setIsLoading(false);
    }
  };

  const handleInputSubmit = () => {
    const mode = detectMode(inputValue);
    void submitToAi(inputValue, mode);
  };

  const handleGenerateItinerary = () => {
    void submitToAi('帮我生成五日行程', 'create_itinerary');
  };

  const handleCreateChecklist = () => {
    const checklistMessage: ChecklistMessage = {
      id: `checklist-${Date.now()}`,
      kind: 'checklist',
      question: '出发前我需要核对什么？',
      title: '东京出发前核对清单',
      summary: '这份清单先覆盖出发前最容易遗漏的确认项，重点是交通、住宿、营业时间和预算准备。',
      tags: ['出发前', '核对事项', '低风险出行'],
      sections: [
        {
          title: '证件与基础信息',
          items: ['确认护照与签证状态', '确认航班时间、航站楼和行李额度', '把住宿地址与电话保存到手机离线可查'],
        },
        {
          title: '交通与行程节奏',
          items: ['确认成田或羽田进城方案', '不要把抵达日塞进热门景点', '把每天的主街区控制在 1 个为主'],
        },
        {
          title: '营业时间与预约',
          items: ['复查下北泽核心小店营业时间', '确认想去的咖啡店是否有临时休息', '如果周末去吉祥寺，尽量错开中午段'],
        },
        {
          title: '预算与支付',
          items: ['准备交通、餐饮和临时机动预算', '确认常用支付方式是否可用', '把购物集中在返程前一天或当天'],
        },
      ],
    };

    setMessages((current) => [...current, checklistMessage]);
  };

  const toggleRuntimeMode = () => {
    setRuntimeMode((current) => (current === 'ai' ? 'mock' : 'ai'));
  };

  const toggleBoardUnlocked = () => {
    setBoardUnlocked((current) => !current);
  };

  const updateBoardScale = (delta: number) => {
    setBoardScale((current) => Math.min(1.4, Math.max(0.6, Number((current + delta).toFixed(2)))));
  };

  const handleCardPointerDown = (event: ReactPointerEvent<HTMLDivElement>, id: string) => {
    if (!boardUnlocked) {
      return;
    }

    const target = event.target as HTMLElement;
    if (target.closest('button, input, textarea')) {
      return;
    }

    const cardElement = messageRefs.current[id];
    const canvasElement = boardCanvasRef.current;
    const currentRect = cardElement?.getBoundingClientRect();
    const canvasRect = canvasElement?.getBoundingClientRect();
    const currentLayout = cardLayouts[id];
    const baseTop = currentLayout?.baseTop ?? ((currentRect?.top ?? 0) - (canvasRect?.top ?? 0) + (scrollRef.current?.scrollTop ?? 0));
    const height = currentLayout?.height ?? currentRect?.height ?? 0;
    const currentOffset = currentLayout ?? { x: 0, y: 0, detached: false, baseTop, height };

    setCardLayouts((current) => ({
      ...current,
      [id]: {
        ...currentOffset,
        detached: true,
        baseTop,
        height,
      },
    }));

    draggingRef.current = {
      id,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: currentOffset.x,
      originY: currentOffset.y,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleCardPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const draggingState = draggingRef.current;

    if (!draggingState || draggingState.pointerId !== event.pointerId) {
      return;
    }

    const nextX = draggingState.originX + (event.clientX - draggingState.startX) / boardScale;
    const nextY = draggingState.originY + (event.clientY - draggingState.startY) / boardScale;

    setCardLayouts((current) => ({
      ...current,
      [draggingState.id]: {
        ...(current[draggingState.id] ?? {
          x: 0,
          y: 0,
          detached: true,
          baseTop: 0,
          height: 0,
        }),
        x: nextX,
        y: nextY,
        detached: true,
      },
    }));
  };

  const handleCardPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const draggingState = draggingRef.current;

    if (!draggingState || draggingState.pointerId !== event.pointerId) {
      return;
    }

    draggingRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleDeleteEntry = (id: string) => {
    setMessages((current) => current.filter((message) => message.id !== id));
    setCardLayouts((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
    delete messageRefs.current[id];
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
                onClick={toggleRuntimeMode}
                style={{
                  minHeight: '2rem',
                  padding: '0 0.875rem',
                  borderRadius: '9999px',
                  border: `1px solid ${runtimeMode === 'ai' ? '#fecdd3' : '#d1d5db'}`,
                  backgroundColor: runtimeMode === 'ai' ? '#fff1f2' : '#f3f4f6',
                  color: runtimeMode === 'ai' ? '#ff2442' : '#4b5563',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  flexShrink: 0,
                }}
              >
                切换到{runtimeMode === 'ai' ? ' Mock' : ' AI'}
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
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.75rem' }}>
                  {tokyoBoardContext.stylePreference.map((tag) => (
                    <span
                      key={tag}
                      style={{
                        minHeight: '1.625rem',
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

          <div
            ref={boardCanvasRef}
            style={{
              width: '100%',
              transform: `scale(${boardScale})`,
              transformOrigin: 'top center',
              transition: draggingRef.current ? 'none' : 'transform 0.2s ease',
              position: 'relative',
            }}
          >
            {messages.map((message) => {
              const layout = cardLayouts[message.id];
              const isDetached = Boolean(layout?.detached);
              const offset = layout ?? { x: 0, y: 0, detached: false, baseTop: 0, height: 0 };
              const cardBody = (
                <div
                  ref={(node) => {
                    messageRefs.current[message.id] = node;
                  }}
                  onPointerDown={(event) => handleCardPointerDown(event, message.id)}
                  onPointerMove={handleCardPointerMove}
                  onPointerUp={handleCardPointerUp}
                  onPointerCancel={handleCardPointerUp}
                  style={{
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.875rem',
                    transform: isDetached ? `translate(${offset.x}px, ${offset.y}px)` : undefined,
                    transition: draggingRef.current?.id === message.id ? 'none' : 'transform 0.18s ease',
                    cursor: boardUnlocked ? 'grab' : 'default',
                    touchAction: boardUnlocked ? 'none' : 'auto',
                    position: isDetached ? 'absolute' : 'relative',
                    top: isDetached ? offset.baseTop : undefined,
                    left: 0,
                    right: 0,
                    zIndex: draggingRef.current?.id === message.id ? 3 : 1,
                  }}
                >
                  {boardUnlocked ? (
                    <div
                      style={{
                        width: '100%',
                        display: 'flex',
                        justifyContent: 'flex-end',
                        paddingRight: '0.25rem',
                        gap: '0.375rem',
                        marginBottom: '-0.375rem',
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          minHeight: '1.5rem',
                          padding: '0 0.5rem',
                          borderRadius: '9999px',
                          backgroundColor: 'rgba(255,255,255,0.92)',
                          border: '1px solid #f3f4f6',
                          color: '#9ca3af',
                          fontSize: '0.6875rem',
                          fontWeight: 700,
                        }}
                      >
                        <Move size={12} />
                        拖拽排布
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteEntry(message.id)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          minHeight: '1.5rem',
                          padding: '0 0.5rem',
                          borderRadius: '9999px',
                          backgroundColor: 'rgba(255,255,255,0.92)',
                          border: '1px solid #f3f4f6',
                          color: '#ef4444',
                          fontSize: '0.6875rem',
                          fontWeight: 700,
                        }}
                      >
                        <Trash2 size={12} />
                        删除
                      </button>
                    </div>
                  ) : null}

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

                  {message.kind === 'ai' ? (
                    <>
                      <WhiteboardAnswerCard
                        response={message.response}
                        onOpenSources={() => openSources(message.response)}
                      />

                      {message.response.type === 'ask' ? (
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
                    </>
                  ) : (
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
                        <strong style={{ fontSize: '0.95rem', color: '#111827', letterSpacing: '-0.02em' }}>{message.title}</strong>
                      </div>

                      <p style={{ margin: 0, color: '#4b5563', fontSize: '0.8125rem', lineHeight: 1.7 }}>
                        {message.summary}
                      </p>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.875rem' }}>
                        {message.tags.map((tag) => (
                          <span
                            key={`${message.id}-${tag}`}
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
                        {message.sections.map((section) => (
                          <section
                            key={`${message.id}-${section.title}`}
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
                  )}
                </div>
              );

              return isDetached ? (
                <div key={message.id}>
                  <div style={{ height: offset.height + 14 }} />
                  {cardBody}
                </div>
              ) : (
                <div key={message.id}>{cardBody}</div>
              );
            })}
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.8125rem', fontWeight: 900, letterSpacing: '-0.025em', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                Studio
                <span className="animate-pulse-slow" style={{ width: '0.375rem', height: '0.375rem', backgroundColor: '#ef4444', borderRadius: '9999px' }} />
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <button
                  type="button"
                  onClick={() => updateBoardScale(-0.05)}
                  disabled={!boardUnlocked}
                  style={{
                    width: '1.8rem',
                    height: '1.8rem',
                    borderRadius: '9999px',
                    border: '1px solid #e5e7eb',
                    backgroundColor: 'white',
                    color: '#6b7280',
                    opacity: boardUnlocked ? 1 : 0.45,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <ZoomOut size={13} />
                </button>
                <span style={{ minWidth: '2.2rem', textAlign: 'center', fontSize: '0.75rem', fontWeight: 800, color: '#4b5563' }}>
                  {Math.round(boardScale * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => updateBoardScale(0.05)}
                  disabled={!boardUnlocked}
                  style={{
                    width: '1.8rem',
                    height: '1.8rem',
                    borderRadius: '9999px',
                    border: '1px solid #e5e7eb',
                    backgroundColor: 'white',
                    color: '#6b7280',
                    opacity: boardUnlocked ? 1 : 0.45,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <ZoomIn size={13} />
                </button>
                <button
                  type="button"
                  onClick={toggleBoardUnlocked}
                  style={{
                    minHeight: '1.9rem',
                    padding: '0 0.625rem',
                    borderRadius: '9999px',
                    border: `1px solid ${boardUnlocked ? '#fdba74' : '#d1d5db'}`,
                    backgroundColor: boardUnlocked ? '#fff7ed' : '#f3f4f6',
                    color: boardUnlocked ? '#ea580c' : '#4b5563',
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                  }}
                >
                  {boardUnlocked ? <Unlock size={13} /> : <Lock size={13} />}
                  解锁
                </button>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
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
              <button
                type="button"
                aria-label="更多"
                style={{
                  width: '1.5rem',
                  height: '1.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '9999px',
                  backgroundColor: '#f8fafc',
                  color: '#cbd5e1',
                  border: '1px solid #f1f5f9',
                }}
              >
                <MoreHorizontal size={14} />
              </button>
            </div>
          </div>

          {!studioCollapsed ? (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.625rem', marginBottom: '1.5rem' }}>
                {[
                  { id: 'remix', label: 'Remix', icon: Sparkles, color: '#3b82f6', disabled: true },
                  { id: 'checklist', label: '清单', icon: CheckSquare, color: '#10b981', disabled: false },
                  { id: 'map', label: '地图', icon: MapPin, color: '#a855f7', disabled: true },
                  { id: 'generate', label: '生成行程', icon: Calendar, color: '#ff4d4f', disabled: false },
                ].map((tool) => (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={
                      tool.id === 'generate'
                        ? handleGenerateItinerary
                        : tool.id === 'checklist'
                          ? handleCreateChecklist
                          : undefined
                    }
                    disabled={tool.disabled || isLoading}
                    title={tool.id === 'remix' ? '下一步支持将当前白板重组为新合集' : undefined}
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
                      transition: 'all 0.2s',
                      opacity: tool.disabled ? 0.58 : 1,
                    }}
                  >
                    <tool.icon size={18} style={{ color: tool.color, marginBottom: '0.375rem' }} />
                    <span
                      style={{
                        fontSize: tool.id === 'generate' ? '0.625rem' : '0.5rem',
                        color: '#6b7280',
                        fontWeight: tool.id === 'generate' ? 700 : 900,
                        textTransform: tool.id === 'generate' ? 'none' : 'uppercase',
                        letterSpacing: tool.id === 'generate' ? 0 : '-0.025em',
                      }}
                    >
                      {tool.label}
                    </span>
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
