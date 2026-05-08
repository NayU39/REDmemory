import type { IncomingMessage, ServerResponse } from 'node:http';
import type { WhiteboardBoardContext, WhiteboardCard, WhiteboardGenerateRequest, WhiteboardNote, WhiteboardResponse, WhiteboardSource } from '../src/types/whiteboard';

type EnvMap = Record<string, string>;

function sendJson(response: ServerResponse, statusCode: number, payload: unknown) {
  response.statusCode = statusCode;
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.end(JSON.stringify(payload));
}

function readJsonBody<T>(request: IncomingMessage): Promise<T> {
  return new Promise((resolve, reject) => {
    let raw = '';

    request.on('data', (chunk) => {
      raw += chunk;
    });

    request.on('end', () => {
      try {
        resolve(JSON.parse(raw) as T);
      } catch (error) {
        reject(error);
      }
    });

    request.on('error', reject);
  });
}

function cleanJsonText(content: string) {
  return content
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

function sourceTypeFromNote(note: WhiteboardNote): WhiteboardSource['type'] {
  return note.source === 'saved' ? 'saved_note' : 'unclassified_note';
}

function makeSource(note: WhiteboardNote, index: number, quote: string, usedFor: string[]): WhiteboardSource {
  return {
    id: `src_${note.id}_${index}`,
    type: sourceTypeFromNote(note),
    noteId: note.id,
    title: note.title,
    quote,
    usedFor,
  };
}

function pickNotesByIds(notes: WhiteboardNote[], ids: string[]) {
  const idSet = new Set(ids);
  return notes.filter((note) => idSet.has(note.id));
}

function createAskFallback(question: string, notes: WhiteboardNote[], boardContext: WhiteboardBoardContext): WhiteboardResponse {
  const lowerQuestion = question.toLowerCase();
  const nicheMode = lowerQuestion.includes('小众') || lowerQuestion.includes('路线');
  const crowdMode = lowerQuestion.includes('避开') || lowerQuestion.includes('人流') || lowerQuestion.includes('排队');
  const firstTimeMode = lowerQuestion.includes('第一次') || lowerQuestion.includes('初次');
  const foodMode = lowerQuestion.includes('吃') || lowerQuestion.includes('咖啡') || lowerQuestion.includes('餐');
  const budgetMode = lowerQuestion.includes('预算') || lowerQuestion.includes('省') || lowerQuestion.includes('花费');

  const sourceNotes = pickNotesByIds(notes, ['tokyo-002', 'tokyo-003', 'tokyo-004', 'tokyo-006', 'default-004', 'default-006']);
  const sources: WhiteboardSource[] = [
    makeSource(sourceNotes[0], 1, sourceNotes[0].summary, ['下北泽路线建议', '半日慢逛安排']),
    makeSource(sourceNotes[1], 2, sourceNotes[1].summary, ['吉祥寺整日安排', '低压力街区选择']),
    makeSource(sourceNotes[2], 3, sourceNotes[2].summary, ['代官山到中目黑步行线', '咖啡店插入点']),
    {
      id: 'src_comment_default_004',
      type: 'comment',
      noteId: 'default-004',
      title: '下北泽小店营业时间很随机，出发前一定再查',
      quote: '评论区最新提醒：近期几家小店临时变更营业时间的频率较高。',
      usedFor: ['营业时间提醒', '避免扑空'],
    },
    {
      id: 'src_comment_default_006',
      type: 'comment',
      noteId: 'default-006',
      title: '吉祥寺晚一点去反而更舒服：周末错峰时间表',
      quote: '高赞评论：如果周末去，晚一点到反而更像在生活区里慢逛。',
      usedFor: ['错峰建议', '减少人流压力'],
    },
  ];

  const cards: WhiteboardCard[] = nicheMode
    ? [
        {
          id: 'route_shimokitazawa',
          cardType: 'route',
          title: '下北泽慢逛线',
          description: '适合二手店、唱片店和安静咖啡串联，工作日下午更舒服。',
          tags: ['工作日优先', '二手店', '咖啡休息'],
          sourceIds: ['src_tokyo-002_1', 'src_comment_default_004'],
          priority: 98,
          payload: {
            locations: ['下北泽南口', '二手店街区', '咖啡店休息站'],
            tips: ['先查营业时间', '不要和远距离购物区拼一天'],
          },
        },
        {
          id: 'route_kichijoji',
          cardType: 'route',
          title: '吉祥寺生活感线',
          description: '井之头公园、杂货和晚餐可以自然串成一整天，节奏最稳。',
          tags: ['整天安排', '公园', '杂货'],
          sourceIds: ['src_tokyo-003_2', 'src_comment_default_006'],
          priority: 94,
          payload: {
            locations: ['井之头公园', '吉祥寺商业街', '晚餐街区'],
            tips: ['下午进入更松弛', '不要再叠加跨区移动'],
          },
        },
        {
          id: 'route_daikanyama',
          cardType: 'route',
          title: '代官山到中目黑步行线',
          description: '书店、买手店和目黑川适合放在同一条步行线上，少排队也不无聊。',
          tags: ['书店', '步行线', '目黑川'],
          sourceIds: ['src_tokyo-004_3'],
          priority: 91,
          payload: {
            locations: ['代官山', '中目黑', '目黑川'],
            tips: ['下午开始最顺', '晚饭选择替代店避免排队'],
          },
        },
      ]
    : crowdMode
      ? [
          {
            id: 'warning_peak_hours',
            cardType: 'warning',
            title: '先错峰，再决定去哪',
            description: '你收藏里的高频建议不是“多去几个点”，而是错开人流高峰和排队时段。',
            tags: ['错峰', '少排队'],
            sourceIds: ['src_tokyo-004_3', 'src_comment_default_006'],
            priority: 96,
            payload: {
              warnings: ['周末吉祥寺中午段更挤', '下北泽临时休息店较多，要先确认营业时间'],
              tips: ['热门区拆到不同天', '饭点超过 30 分钟直接切换备选店'],
            },
          },
          {
            id: 'insight_coffee_buffer',
            cardType: 'insight',
            title: '用咖啡店做缓冲点',
            description: '收藏里多次把咖啡店当作路线中间的体力缓冲，而不是专门打卡点。',
            tags: ['缓冲点', '低压力'],
            sourceIds: ['src_tokyo-004_3', 'src_tokyo-003_2'],
            priority: 88,
            payload: {
              tips: ['长步行路线中间插一个可坐店', '不要把所有吃饭点都押在网红店上'],
            },
          },
        ]
      : firstTimeMode
        ? [
            {
              id: 'insight_first_trip',
              cardType: 'insight',
              title: '第一次去东京，先把密度降下来',
              description: '你收藏里最稳定的共识是：第一次去东京不要靠“多点位”制造充实感。',
              tags: ['第一次去', '密度控制'],
              sourceIds: ['src_tokyo-002_1', 'src_tokyo-003_2', 'src_tokyo-004_3'],
              priority: 95,
              payload: {
                tips: ['每天只放一个核心街区', '把返程日前一天留成可调整的一天'],
              },
            },
            {
              id: 'warning_cross_district',
              cardType: 'warning',
              title: '不要同一天跨太多区',
              description: '真实消耗来自交通、找路和排队，而不是景点数量本身。',
              tags: ['交通消耗', '避坑'],
              sourceIds: ['src_comment_default_004', 'src_comment_default_006'],
              priority: 90,
              payload: {
                warnings: ['同一天跨两个大区以上很容易疲惫', '第一天不要叠加热门景点'],
              },
            },
          ]
      : foodMode
        ? [
            {
              id: 'insight_food_strategy',
              cardType: 'insight',
              title: '更适合你的餐饮策略',
              description: '你的收藏更在意“顺路、少排队、能坐下休息”，所以餐饮安排应嵌进路线，而不是单独追网红店。',
              tags: ['少排队', '咖啡缓冲', '顺路用餐'],
              sourceIds: ['src_tokyo-004_3', 'src_tokyo-003_2'],
              priority: 93,
              payload: {
                tips: ['每个街区都准备 2 到 3 家替代店', '把咖啡店当作中途缓冲点', '热门饭点超过半小时直接切换'],
              },
            },
            {
              id: 'warning_food_peak',
              cardType: 'warning',
              title: '别把吃饭放在最挤的时段',
              description: '从收藏和评论看，真正破坏体验的往往不是吃不到，而是排队挤压了整天节奏。',
              tags: ['错峰吃饭', '保留弹性'],
              sourceIds: ['src_comment_default_006', 'src_comment_default_004'],
              priority: 88,
              payload: {
                warnings: ['周末中午段尽量避开吉祥寺公园周边', '临时休息店较多的街区要先查营业时间'],
              },
            },
          ]
        : budgetMode
          ? [
              {
                id: 'insight_budget',
                cardType: 'insight',
                title: '预算可控的关键不只是省钱',
                description: '你的收藏里反复提到的是减少无效交通、把购物放后面、以及给每天留机动预算。',
                tags: ['预算可控', '交通成本', '返程前购物'],
                sourceIds: ['src_tokyo-004_3', 'src_tokyo-003_2'],
                priority: 92,
                payload: {
                  tips: ['每天留一笔机动预算', '住宿要和交通成本一起算', '购物尽量靠近返程日'],
                },
              },
              {
                id: 'note_group_budget',
                cardType: 'note_group',
                title: '可继续参考的预算相关笔记',
                description: '如果你接下来更关心花费分配，这几类笔记还能继续展开。',
                tags: ['预算', '住宿', '交通'],
                sourceIds: ['src_tokyo-002_1', 'src_tokyo-003_2'],
                priority: 84,
                payload: {
                  noteIds: ['tokyo-007', 'tokyo-010', 'default-002'],
                },
              },
            ]
          : [
            {
              id: 'route_balanced',
              cardType: 'route',
              title: '适合你的平衡路线',
              description: '整体更适合用下北泽、吉祥寺、代官山这类生活感街区构成主轴。',
              tags: boardContext.stylePreference.slice(0, 3),
              sourceIds: ['src_tokyo-002_1', 'src_tokyo-003_2', 'src_tokyo-004_3'],
              priority: 90,
              payload: {
                locations: ['下北泽', '吉祥寺', '代官山'],
                tips: ['每条路线留一个空档', '把咖啡店作为休息站'],
              },
            },
            {
              id: 'note_group_followup',
              cardType: 'note_group',
              title: '继续追问时最值得展开的方向',
              description: `当前问题“${question}”可以继续往路线、错峰、住宿或预算拆得更细。`,
              tags: ['可继续追问', '基于收藏'],
              sourceIds: ['src_tokyo-002_1', 'src_tokyo-003_2'],
              priority: 82,
              payload: {
                noteIds: ['tokyo-002', 'tokyo-003', 'tokyo-010'],
              },
            },
          ];

  return {
    type: 'ask',
    mainAnswer: {
      title: nicheMode
        ? '适合你的 3 条小众路线'
        : crowdMode
          ? '更适合你的避开人流方式'
          : firstTimeMode
            ? '第一次去东京，更适合这样安排'
            : foodMode
              ? '更适合你收藏偏好的吃喝安排'
              : budgetMode
                ? '更适合你的东京预算分配'
            : '更适合你当前收藏偏好的回答',
      summary: nicheMode
        ? '从你收藏的笔记看，下北泽、吉祥寺和代官山到中目黑这一线更符合“低压力、城市漫步、少排队”的方向。'
        : crowdMode
          ? '你的收藏更偏向错峰进入生活感街区，再用咖啡店和备选餐厅吸收排队与移动的不确定性。'
          : firstTimeMode
            ? '第一次去东京时，与其追热门景点数量，不如每天只保留一个主街区和一个可坐下休息的缓冲点。'
            : foodMode
              ? '就你当前收藏来说，最稳的做法不是单独做美食清单，而是把少排队餐厅和咖啡休息点嵌进下北泽、吉祥寺、代官山这些主街区里。'
              : budgetMode
                ? '你的收藏更支持“降低无效交通和排队损耗”的预算思路，而不是单点极限省钱。这样更贴近你要的低压力行程。'
                : `针对“${question}”，现有收藏已经能支持一版偏松弛、少排队、城市漫步的回答；如果你想更精确到某一天或某个街区，还需要补营业时间、住宿位置或同行人数。`,
    },
    tags: nicheMode
      ? ['小众路线', '城市漫步', '低压力', '少排队']
      : crowdMode
        ? ['避开人流', '错峰', '咖啡缓冲', '少排队']
        : firstTimeMode
          ? ['第一次去东京', '密度控制', '低压力']
          : foodMode
            ? ['咖啡店', '少排队', '顺路用餐']
            : budgetMode
              ? ['预算可控', '交通成本', '低压力']
              : ['东京收藏回顾', '基于收藏回答', '可继续追问'],
    sources,
    cards: cards.sort((left, right) => right.priority - left.priority),
  };
}

function createItineraryFallback(notes: WhiteboardNote[]): WhiteboardResponse {
  const sourceNotes = pickNotesByIds(notes, ['tokyo-001', 'default-002', 'tokyo-002', 'default-004', 'tokyo-003', 'default-006', 'tokyo-004', 'tokyo-005', 'tokyo-007', 'tokyo-010', 'tokyo-013', 'tokyo-014']);

  const sources: WhiteboardSource[] = [
    makeSource(sourceNotes[0], 1, sourceNotes[0].summary, ['行程整体节奏', '每天只安排一个主街区']),
    makeSource(sourceNotes[1], 2, sourceNotes[1].summary, ['抵达日交通选择', '第一天低强度安排']),
    makeSource(sourceNotes[2], 3, sourceNotes[2].summary, ['下北泽安排']),
    {
      id: 'src_comment_default_004',
      type: 'comment',
      noteId: 'default-004',
      title: '下北泽小店营业时间很随机，出发前一定再查',
      quote: '评论区最新提醒：近期几家小店临时变更营业时间的频率较高。',
      usedFor: ['营业时间提醒', '生成行程时的 missingInfo'],
    },
    makeSource(sourceNotes[4], 4, sourceNotes[4].summary, ['吉祥寺整天路线']),
    {
      id: 'src_comment_default_006',
      type: 'comment',
      noteId: 'default-006',
      title: '吉祥寺晚一点去反而更舒服：周末错峰时间表',
      quote: '高赞评论：如果周末去，晚一点到反而更像在生活区里慢逛。',
      usedFor: ['吉祥寺错峰建议'],
    },
    makeSource(sourceNotes[6], 5, sourceNotes[6].summary, ['代官山到中目黑路线']),
    makeSource(sourceNotes[7], 6, sourceNotes[7].summary, ['咖啡店作为缓冲点']),
    makeSource(sourceNotes[8], 7, sourceNotes[8].summary, ['预算控制']),
    makeSource(sourceNotes[9], 8, sourceNotes[9].summary, ['住宿与返程安排']),
    makeSource(sourceNotes[10], 9, sourceNotes[10].summary, ['五日游结构']),
    makeSource(sourceNotes[11], 10, sourceNotes[11].summary, ['少排队餐饮方案']),
  ];

  return {
    type: 'create_itinerary',
    mainAnswer: {
      title: '东京五日行程草案',
      summary: '这条路线更贴近你收藏里的真实偏好：少跨区、少排队、把城市漫步和咖啡休息点放在同等重要的位置。',
    },
    tags: ['五日行程', '低压力', '城市漫步', '少排队'],
    sources,
    itinerary: {
      title: '更适合你的东京五日路线',
      days: [
        {
          day: 1,
          title: '抵达与轻量进入',
          theme: '先把节奏放稳',
          route: ['成田机场', '住宿区入住', '晚间附近散步'],
          description: '抵达日不再塞热门景点，优先处理进城、入住和补给，把第一晚留给熟悉城市节奏。',
          warnings: ['如果到达时间偏晚，不要再安排跨区景点', '大件行李优先选少换乘进城方案'],
          sourceIds: ['src_tokyo-001_1', 'src_default-002_2'],
          missingInfo: ['确认航班落地时间', '确认住宿最终区域'],
        },
        {
          day: 2,
          title: '下北泽半日到一日慢逛',
          theme: '二手店与咖啡缓冲',
          route: ['下北泽南口', '二手店街区', '唱片店', '安静咖啡店'],
          description: '把下北泽作为独立主街区安排，围绕二手店、唱片店和咖啡店慢逛，不与远区强行拼接。',
          warnings: ['周末中午后人流会明显增加', '部分小店营业时间变动频繁'],
          sourceIds: ['src_tokyo-002_3', 'src_comment_default_004'],
          missingInfo: ['确认 3 家核心店当天营业时间'],
        },
        {
          day: 3,
          title: '吉祥寺与井之头公园',
          theme: '生活感整日路线',
          route: ['井之头公园', '吉祥寺商业街', '杂货小店', '晚餐街区'],
          description: '这一天只留给吉祥寺，重点不是打卡，而是在公园、商店和晚餐之间保持连续的生活感。',
          warnings: ['周末中午段公园周边更挤', '不建议再叠加涉谷或新宿购物'],
          sourceIds: ['src_tokyo-003_4', 'src_comment_default_006'],
          missingInfo: ['确认当天是否为周末', '确认是否需要提前订晚餐'],
        },
        {
          day: 4,
          title: '代官山到中目黑步行线',
          theme: '书店、咖啡与目黑川',
          route: ['代官山书店', '咖啡店休息', '买手店', '中目黑', '目黑川散步'],
          description: '这一天把书店、咖啡和目黑川串成连续步行线，减少来回折返，适合下午开始走到晚饭。',
          warnings: ['周末热门 brunch 时间段容易排队', '晚饭保留两家替代餐厅更稳'],
          sourceIds: ['src_tokyo-004_5', 'src_tokyo-005_6'],
          missingInfo: ['确认目黑川周边想去的两家店营业时间'],
        },
        {
          day: 5,
          title: '返程前的弹性日',
          theme: '预算可控与临时调整',
          route: ['住宿区附近早餐', '顺路购物', '返程交通'],
          description: '最后一天不再追加硬任务，优先处理返程、顺路购物和预算控制，保留给天气或体力变化的余量。',
          warnings: ['返程日前不要再安排远距离跨区', '购物集中在最后一天更容易控预算'],
          sourceIds: ['src_tokyo-007_7', 'src_tokyo-010_8', 'src_tokyo-013_9', 'src_tokyo-014_10'],
          missingInfo: ['确认返程航班时间', '确认是否需要预留退税时间'],
        },
      ],
    },
  };
}

function createPrompt(payload: WhiteboardGenerateRequest) {
  const modeDescription =
    payload.mode === 'ask'
      ? `如果 mode="ask"：
返回 type、mainAnswer、tags、sources、cards。`
      : `如果 mode="create_itinerary"：
返回 type、mainAnswer、tags、sources、itinerary。
行程需要符合用户偏好：低压力、城市漫步、少排队、咖啡店、预算可控。
每天必须包含 sourceIds、warnings 和 missingInfo。`;

  return `你是小红书收藏夹 AI 助手。你只能基于用户提供的收藏笔记 notes 回答问题。
不要泛泛给东京旅游建议。
不要编造不存在的店铺、路线或笔记。
如果收藏内容不足，请明确说明缺少哪些信息。
每个结论尽量引用具体 noteId 或评论。
输出必须是严格 json，不要 Markdown，不要解释 JSON 外的内容。

${modeDescription}

回答时优先使用 boardContext 中的意图和风格偏好。`;
}

async function callDeepSeek(payload: WhiteboardGenerateRequest, env: EnvMap): Promise<WhiteboardResponse> {
  const apiKey = env.DEEPSEEK_API_KEY;

  if (!apiKey) {
    throw new Error('Missing DEEPSEEK_API_KEY');
  }

  const response = await fetch(`${env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com'}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: env.DEEPSEEK_MODEL || 'deepseek-v4-flash',
      response_format: { type: 'json_object' },
      temperature: 0.3,
      max_tokens: 2200,
      stream: false,
      messages: [
        {
          role: 'system',
          content: createPrompt(payload),
        },
        {
          role: 'user',
          content: JSON.stringify(payload),
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`DeepSeek request failed: ${response.status} ${errorText}`);
  }

  const completion = (await response.json()) as {
    choices?: Array<{
      message?: {
        content?: string;
      };
    }>;
  };

  const content = completion.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error('DeepSeek returned empty content');
  }

  return JSON.parse(cleanJsonText(content)) as WhiteboardResponse;
}

function createFallback(payload: WhiteboardGenerateRequest) {
  return payload.mode === 'create_itinerary'
    ? createItineraryFallback(payload.notes)
    : createAskFallback(payload.question, payload.notes, payload.boardContext);
}

export async function handleAiGenerateRequest(
  request: IncomingMessage,
  response: ServerResponse,
  env: EnvMap,
) {
  if (request.method !== 'POST') {
    sendJson(response, 405, { error: 'Method not allowed' });
    return;
  }

  try {
    const payload = await readJsonBody<WhiteboardGenerateRequest>(request);

    try {
      if (payload.runtimeMode === 'mock') {
        sendJson(response, 200, createFallback(payload));
        return;
      }

      const aiResponse = await callDeepSeek(payload, env);
      sendJson(response, 200, aiResponse);
    } catch {
      sendJson(response, 200, createFallback(payload));
    }
  } catch {
    sendJson(response, 400, { error: 'Invalid JSON body' });
  }
}
