import type {
  WhiteboardCard,
  WhiteboardChecklist,
  WhiteboardGenerateRequest,
  WhiteboardResponse,
  WhiteboardSource,
} from '../types/whiteboard.js';

function asString(value: unknown, fallback = '') {
  return typeof value === 'string' ? value : fallback;
}

function asStringArray(value: unknown) {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string');
  }

  if (typeof value === 'string' && value.trim()) {
    return [value];
  }

  return [];
}

function sourceTypeFromNote(note: WhiteboardGenerateRequest['notes'][number]): WhiteboardSource['type'] {
  return note.source === 'saved' ? 'saved_note' : 'unclassified_note';
}

function buildLocalSources(payload: WhiteboardGenerateRequest, limit = 6): WhiteboardSource[] {
  return payload.notes.slice(0, limit).map((note, index) => ({
    id: `local_src_${index + 1}`,
    type: sourceTypeFromNote(note),
    noteId: note.id,
    title: note.title,
    quote: note.summary,
    usedFor: [payload.mode === 'create_itinerary' ? '行程依据' : payload.mode === 'create_checklist' ? '清单依据' : '回答依据'],
  }));
}

function buildAskCards(question: string, sources: WhiteboardSource[]): WhiteboardCard[] {
  return [
    {
      id: 'ask_route',
      cardType: 'route',
      title: `围绕“${question}”的街区建议`,
      description: '优先用下北泽、吉祥寺和代官山这类生活感街区组织路线，更符合当前收藏偏好。',
      tags: ['城市漫步', '低压力', '少排队'],
      sourceIds: sources.slice(0, 2).map((item) => item.id),
      priority: 95,
      payload: {
        locations: ['下北泽', '吉祥寺', '代官山'],
      },
    },
    {
      id: 'ask_insight',
      cardType: 'insight',
      title: '为什么这更适合你',
      description: '当前收藏明显更偏向低压力、少排队和非打卡式路线，而不是高密度热门点位。',
      tags: ['收藏偏好', '松弛感'],
      sourceIds: sources.map((item) => item.id),
      priority: 88,
      payload: {
        tips: ['跨区越少，体感越稳定', '返程前一天尽量留空档'],
      },
    },
  ];
}

function buildMockItineraryCards(): WhiteboardCard[] {
  return [
    {
      id: 'itinerary_route_anchor',
      cardType: 'route',
      title: '五天主街区分配',
      description: '把抵达、下北泽、吉祥寺、代官山到中目黑、返程缓冲拆成五段，避免同一天跨太多区。',
      tags: ['五日结构', '低压力', '少跨区'],
      sourceIds: ['local_src_1', 'local_src_2', 'local_src_3'],
      priority: 96,
      payload: {
        locations: ['抵达日轻量进入', '下北泽', '吉祥寺', '代官山到中目黑', '返程缓冲'],
      },
    },
    {
      id: 'itinerary_warning_hours',
      cardType: 'warning',
      title: '这份行程最依赖营业时间复查',
      description: '路线本身已经稳定，但几处体验质量会直接受小店营业时间和周末拥挤度影响。',
      tags: ['营业时间', '避坑', '错峰'],
      sourceIds: ['local_src_1', 'local_src_2'],
      priority: 92,
      payload: {
        warnings: ['出发前复查核心小店营业时间', '周末尽量避开中午最高峰', '热门 brunch 预留替代店'],
      },
    },
    {
      id: 'itinerary_budget_logic',
      cardType: 'insight',
      title: '预算可控的关键不是删点位',
      description: '真正让行程稳下来的是减少无效移动、把购物压到最后、并给返程日留足机动空间。',
      tags: ['预算可控', '返程日', '机动空间'],
      sourceIds: ['local_src_2', 'local_src_3'],
      priority: 88,
      payload: {
        tips: ['把购物集中到最后一天', '住宿和机场交通一起算总成本', '每天保留少量机动预算'],
      },
    },
  ];
}

function buildMockChecklist(): WhiteboardChecklist {
  return {
    title: '出发前核对清单',
    summary: '在正式出发前，先把证件、营业时间和返程机动项核对一遍。',
    tags: ['行前检查', '东京出行', '低风险'],
    sections: [
      {
        title: '证件与入住',
        items: ['确认护照与签证状态', '确认首晚入住信息和到达路线', '保存住宿地址到离线地图'],
      },
      {
        title: '营业时间',
        items: ['复查核心小店营业时间', '确认两家咖啡店作为路线缓冲点', '周末尽量避开中午高峰'],
      },
      {
        title: '返程与预算',
        items: ['确认返程航班与机场交通', '给最后一天保留顺路购物和机动预算', '准备常用支付方式与少量现金'],
      },
    ],
  };
}

function normalizeSources(raw: any): WhiteboardSource[] {
  const sourceList = Array.isArray(raw?.sources)
    ? raw.sources
    : Array.isArray(raw?.sourceList)
      ? raw.sourceList
      : Array.isArray(raw?.refs)
        ? raw.refs
        : [];

  return sourceList.map((source: any, index: number) => ({
    id: asString(source?.id ?? source?.sourceId ?? source?.source_id, `src_${index + 1}`),
    type:
      source?.type === 'comment'
        ? 'comment'
        : source?.type === 'unclassified_note'
          ? 'unclassified_note'
          : 'saved_note',
    noteId: asString(source?.noteId ?? source?.note_id ?? source?.sourceId ?? source?.source_id, `note_${index + 1}`),
    title: asString(source?.title ?? source?.noteTitle ?? source?.note_title, '引用来源'),
    quote: asString(source?.quote ?? source?.summary ?? source?.content, ''),
    usedFor: asStringArray(source?.usedFor ?? source?.used_for ?? source?.usage),
  }));
}

function normalizeCards(raw: any): WhiteboardCard[] {
  const cardList = Array.isArray(raw?.cards)
    ? raw.cards
    : Array.isArray(raw?.items)
      ? raw.items
      : Array.isArray(raw?.sections)
        ? raw.sections
        : [];

  return cardList.map((card: any, index: number) => ({
    id: asString(card?.id, `card_${index + 1}`),
    cardType:
      card?.cardType === 'warning' || card?.card_type === 'warning' || card?.type === 'warning'
        ? 'warning'
        : card?.cardType === 'note_group' || card?.card_type === 'note_group' || card?.type === 'note_group'
          ? 'note_group'
          : card?.cardType === 'insight' || card?.card_type === 'insight' || card?.type === 'insight'
            ? 'insight'
            : 'route',
    title: asString(card?.title, `卡片 ${index + 1}`),
    description: asString(card?.description ?? card?.summary ?? card?.content, ''),
    tags: asStringArray(card?.tags),
    sourceIds: asStringArray(card?.sourceIds ?? card?.source_ids ?? card?.sourceId ?? card?.source_id),
    priority: typeof card?.priority === 'number' ? card.priority : 50 - index,
    payload: {
      locations: asStringArray(card?.payload?.locations ?? card?.locations),
      warnings: asStringArray(card?.payload?.warnings ?? card?.warnings),
      noteIds: asStringArray(card?.payload?.noteIds ?? card?.payload?.note_ids ?? card?.noteIds),
      tips: asStringArray(card?.payload?.tips ?? card?.tips),
    },
  }));
}

function normalizeScheduleItems(day: any) {
  const scheduleItems = Array.isArray(day?.schedule)
    ? day.schedule
    : Array.isArray(day?.timeline)
      ? day.timeline
      : Array.isArray(day?.activities)
        ? day.activities
        : [];

  return scheduleItems
    .map((item: any) => {
      if (typeof item === 'string') {
        return item;
      }

      const time = asString(item?.time);
      const activity = asString(item?.activity ?? item?.title ?? item?.name);
      const location = asString(item?.location ?? item?.place);
      return [time, activity, location].filter(Boolean).join(' · ');
    })
    .filter(Boolean);
}

function normalizeItinerary(raw: any) {
  const itinerary = raw?.itinerary ?? raw?.plan ?? raw?.schedule ?? null;

  if (!itinerary) {
    return null;
  }

  const dayCollection = Array.isArray(itinerary?.days)
    ? itinerary.days
    : Array.isArray(itinerary?.items)
      ? itinerary.items
      : Array.isArray(itinerary?.timeline)
        ? itinerary.timeline
        : itinerary?.days && typeof itinerary.days === 'object'
          ? Object.values(itinerary.days)
          : [];

  const globalWarnings = asStringArray(raw?.warnings ?? itinerary?.warnings);
  const globalMissingInfo = asStringArray(raw?.missingInfo ?? raw?.missing_info ?? itinerary?.missingInfo ?? itinerary?.missing_info);

  return {
    title: asString(itinerary?.title, '东京漫步时间线'),
    days: dayCollection.map((day: any, index: number) => {
      const scheduleRoute = normalizeScheduleItems(day);
      const route = asStringArray(day?.route ?? day?.locations ?? day?.activities ?? day?.stops);
      const normalizedRoute = route.length > 0 ? route : scheduleRoute;
      const warnings = asStringArray(day?.warnings ?? day?.cautions ?? day?.alerts);
      const missingInfo = asStringArray(day?.missingInfo ?? day?.missing_info ?? day?.todo ?? day?.needsConfirmation);
      const sourceIds = asStringArray(day?.sourceIds ?? day?.source_ids ?? day?.sources);

      return {
        day: typeof day?.day === 'number' ? day.day : typeof day?.dayNumber === 'number' ? day.dayNumber : index + 1,
        title: asString(day?.title ?? day?.name ?? day?.dayTitle, `第 ${index + 1} 天`),
        theme: asString(day?.theme ?? day?.focus ?? day?.location, '当日主题'),
        route: normalizedRoute,
        description: asString(day?.description ?? day?.summary ?? day?.notes, normalizedRoute[0] ? `围绕 ${normalizedRoute[0]} 展开安排。` : ''),
        warnings: warnings.length > 0 ? warnings : globalWarnings,
        sourceIds,
        missingInfo: missingInfo.length > 0 ? missingInfo : globalMissingInfo,
      };
    }),
  };
}

function normalizeChecklist(raw: any): WhiteboardChecklist | undefined {
  const checklist = raw?.checklist ?? raw?.packingList ?? raw?.todoList ?? null;

  if (!checklist) {
    return undefined;
  }

  const sections = Array.isArray(checklist?.sections)
    ? checklist.sections
    : Array.isArray(checklist?.groups)
      ? checklist.groups
      : [];

  return {
    title: asString(checklist?.title, '出发前核对清单'),
    summary: asString(checklist?.summary, '已根据行程结果整理出可执行的出发前清单。'),
    tags: asStringArray(checklist?.tags),
    sections: sections
      .map((section: any, index: number) => ({
        title: asString(section?.title, `清单分组 ${index + 1}`),
        items: asStringArray(section?.items ?? section?.entries ?? section?.checkpoints),
      }))
      .filter((section: { title: string; items: string[] }) => section.items.length > 0),
  };
}

export function createMockWhiteboardResponse(payload: WhiteboardGenerateRequest): WhiteboardResponse {
  const sources = buildLocalSources(payload);

  if (payload.mode === 'create_itinerary') {
    return {
      type: 'create_itinerary',
      mainAnswer: {
        title: '[Mock] 东京五日行程草案',
        summary: '这是基于当前收藏偏好生成的 mock 行程，重点维持城市漫步、少排队和预算可控的节奏。',
      },
      tags: ['Mock模式', '五日行程', '低压力', '城市漫步'],
      sources,
      cards: buildMockItineraryCards(),
      itinerary: {
        title: '[Mock] 更适合你的东京五日路线',
        days: [
          {
            day: 1,
            title: '抵达与轻量进入',
            theme: '先熟悉城市节奏',
            route: ['机场进城', '入住', '附近散步'],
            description: '第一天不堆热门景点，优先完成进城、入住和附近轻量活动。',
            warnings: ['不要把抵达日排满', '大件行李优先少换乘'],
            sourceIds: sources.slice(0, 2).map((item) => item.id),
            missingInfo: ['确认航班时间', '确认住宿位置'],
          },
          {
            day: 2,
            title: '下北泽慢逛',
            theme: '二手店与咖啡缓冲',
            route: ['下北泽', '二手店', '咖啡店'],
            description: '把下北泽作为半日到一日街区，不和远距离购物区硬拼。',
            warnings: ['先查营业时间'],
            sourceIds: sources.slice(0, 2).map((item) => item.id),
            missingInfo: ['确认核心店铺营业时间'],
          },
          {
            day: 3,
            title: '吉祥寺生活感线',
            theme: '公园与杂货',
            route: ['井之头公园', '商业街', '晚餐'],
            description: '适合一整天低压力慢逛，减少跨区移动。',
            warnings: ['周末中午段更挤'],
            sourceIds: sources.slice(1, 3).map((item) => item.id),
            missingInfo: ['确认是否周末出行'],
          },
          {
            day: 4,
            title: '代官山到中目黑',
            theme: '书店与步行线',
            route: ['代官山', '咖啡店', '中目黑'],
            description: '适合把书店、买手店和目黑川步行线串联起来。',
            warnings: ['热门 brunch 时间段容易排队'],
            sourceIds: sources.map((item) => item.id),
            missingInfo: ['确认两家备选店'],
          },
          {
            day: 5,
            title: '返程前弹性日',
            theme: '购物与返程',
            route: ['住宿区附近', '顺路购物', '返程'],
            description: '保留给购物、天气变化和返程交通。',
            warnings: ['不要再安排远距离跨区'],
            sourceIds: sources.map((item) => item.id),
            missingInfo: ['确认返程航班时间'],
          },
        ],
      },
    };
  }

  if (payload.mode === 'create_checklist') {
    return {
      type: 'create_checklist',
      mainAnswer: {
        title: '[Mock] 东京出发前核对清单',
        summary: '这是基于当前东京收藏和常见行前风险生成的 mock 清单。',
      },
      tags: ['Mock模式', '行前检查', '低风险出行'],
      sources,
      checklist: {
        ...buildMockChecklist(),
        title: '[Mock] 出发前核对清单',
      },
    };
  }

  return {
    type: 'ask',
    mainAnswer: {
      title: `[Mock] 关于“${payload.question}”的收藏回答`,
      summary: '当前 mock 结果会稳定基于东京收藏偏好给出一版结构化回答，适合演示白板、来源和卡片渲染链路。',
    },
    tags: ['Mock模式', '基于收藏', '可继续追问'],
    sources,
    cards: buildAskCards(payload.question, sources),
  };
}

export function createRequestFailureResponse(payload: WhiteboardGenerateRequest): WhiteboardResponse {
  if (payload.mode === 'create_itinerary') {
    return {
      ...createMockWhiteboardResponse({ ...payload, runtimeMode: 'mock' }),
      mainAnswer: {
        title: '暂时没拿到实时行程结果',
        summary: '实时接口没有成功返回，先用本地行程结构继续渲染，方便你验证时间线、卡片和来源链路。',
      },
      tags: ['请求失败', '已切换本地兜底', '可重试'],
    } as WhiteboardResponse;
  }

  if (payload.mode === 'create_checklist') {
    return {
      ...createMockWhiteboardResponse({ ...payload, runtimeMode: 'mock' }),
      mainAnswer: {
        title: '暂时没拿到实时清单结果',
        summary: '实时接口没有成功返回，先用本地清单结构继续渲染，方便你验证前端展示链路。',
      },
      tags: ['请求失败', '已切换本地兜底', '可重试'],
    } as WhiteboardResponse;
  }

  return {
    type: 'ask',
    mainAnswer: {
      title: '暂时没拿到实时结果',
      summary: '实时接口没有成功返回，当前先只保留主回答卡片。你可以重试，或直接点“生成行程”验证完整链路。',
    },
    tags: ['请求失败', '可重试'],
    sources: [],
    cards: [],
  };
}

export function normalizeWhiteboardResponse(payload: WhiteboardGenerateRequest, raw: any): WhiteboardResponse {
  const itinerary = normalizeItinerary(raw);
  const checklist = normalizeChecklist(raw);
  const cards = normalizeCards(raw).sort((left, right) => right.priority - left.priority);
  const sources = normalizeSources(raw);
  const mainAnswerRaw = raw?.mainAnswer ?? raw?.main_answer ?? raw?.answer ?? {};
  const inferredType =
    raw?.type === 'create_checklist' || (!itinerary && checklist)
      ? 'create_checklist'
      : raw?.type === 'create_itinerary' || raw?.type === 'itinerary' || itinerary
        ? 'create_itinerary'
        : 'ask';

  const title = asString(
    (typeof mainAnswerRaw === 'string' ? undefined : mainAnswerRaw?.title) ?? raw?.title,
    inferredType === 'create_itinerary'
      ? itinerary?.title || '东京五日行程草案'
      : inferredType === 'create_checklist'
        ? checklist?.title || '东京出发前核对清单'
        : `关于“${payload.question}”的回答`,
  );

  const summary = asString(
    (typeof mainAnswerRaw === 'string' ? mainAnswerRaw : mainAnswerRaw?.summary ?? mainAnswerRaw?.content) ?? raw?.summary,
    inferredType === 'create_itinerary'
      ? '已根据返回结果整理为可渲染的行程结构。'
      : inferredType === 'create_checklist'
        ? '已根据返回结果整理为可执行的清单结构。'
        : '已根据返回结果整理为可渲染的白板回答结构。',
  );

  const tags = asStringArray(raw?.tags);

  if (inferredType === 'create_itinerary') {
    return {
      type: 'create_itinerary',
      mainAnswer: {
        title,
        summary,
      },
      tags,
      sources,
      cards,
      itinerary: itinerary ?? {
        title: '东京五日行程草案',
        days: [],
      },
    };
  }

  if (inferredType === 'create_checklist') {
    return {
      type: 'create_checklist',
      mainAnswer: {
        title,
        summary,
      },
      tags,
      sources,
      checklist: checklist ?? buildMockChecklist(),
    };
  }

  return {
    type: 'ask',
    mainAnswer: {
      title,
      summary,
    },
    tags,
    sources,
    cards,
  };
}
