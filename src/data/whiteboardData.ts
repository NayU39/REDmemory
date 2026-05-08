import { mockNotes } from './mock-data';
import type { WhiteboardBoardContext, WhiteboardNote } from '../types/whiteboard';

interface NoteEnrichment {
  title: string;
  date: string;
  location?: string;
  summary: string;
  usefulDetails: string[];
  comments: string[];
  image?: string;
}

const tokyoBoardNoteIds = [
  'tokyo-001',
  'tokyo-002',
  'tokyo-003',
  'tokyo-004',
  'tokyo-005',
  'tokyo-006',
  'tokyo-007',
  'tokyo-010',
  'tokyo-013',
  'tokyo-014',
  'default-002',
  'default-004',
  'default-005',
  'default-006',
] as const;

const noteEnrichmentMap: Record<(typeof tokyoBoardNoteIds)[number], NoteEnrichment> = {
  'tokyo-001': {
    title: '东京五天不赶路路线：每天只安排一个主街区',
    date: '2026-03-10',
    location: '新宿 / 清澄白河',
    summary: '建议用“街区”而不是“景点清单”组织东京五日游，每天只聚焦一个区域更轻松。',
    usefulDetails: ['第一天尽量只做入住和附近轻散步', '跨区安排过多会让后两天体力断档', '适合慢逛、拍照和临时加咖啡店'],
    comments: ['评论区有人补充：第一晚安排东京都厅或附近便利店补给最省心', '有人提醒：不要把浅草和涉谷硬塞进同一天'],
  },
  'tokyo-002': {
    title: '下北泽半日路线：二手店、唱片店和安静咖啡',
    date: '2026-03-18',
    location: '下北泽',
    summary: '更适合把下北泽作为半日到一日慢逛区，而不是顺路打卡点。',
    usefulDetails: ['Vintage 店和唱片店集中在南口周边', '下午两点后不少店才完全开门', '建议预留一段坐下休息的咖啡时间'],
    comments: ['高赞评论：周末 11 点前后人开始变多，工作日更舒服', '有人说晚一点去氛围更松弛，但营业时间一定要提前确认'],
  },
  'tokyo-003': {
    title: '吉祥寺不是景点，但真的适合留一整天',
    date: '2026-03-26',
    location: '吉祥寺 / 井之头公园',
    summary: '吉祥寺更像“生活感路线”，适合公园、杂货、咖啡和晚餐串成一整天。',
    usefulDetails: ['井之头公园更适合上午和傍晚散步', '不建议同天再塞太多远距离购物区', '杂货店和小店适合顺路逛，不用做硬性清单'],
    comments: ['评论区提到：周末中午公园周边排队明显，错开饭点体验更好'],
  },
  'tokyo-004': {
    title: '代官山到中目黑：不用排队也好逛的一条线',
    date: '2026-04-01',
    location: '代官山 / 中目黑',
    summary: '适合步行串联书店、咖啡、买手店和目黑川，而不是追逐热门餐厅。',
    usefulDetails: ['代官山适合下午开始，走到中目黑吃晚饭', '目黑川夜间散步氛围更好', '避开周末热门 brunch 时间段'],
    comments: ['有人补充：书店和咖啡店之间步行衔接顺，不需要额外打车'],
  },
  'tokyo-005': {
    title: '东京咖啡店收藏：不只适合拍照，也适合坐下来休息',
    date: '2026-04-10',
    location: '清澄白河 / 代官山 / 吉祥寺',
    summary: '咖啡店在你的收藏里更像“缓冲点”，适合放在步行路线中间做休息站。',
    usefulDetails: ['清澄白河适合白天喝咖啡和慢走', '代官山更适合下午插入一站', '优先选可坐久的店，不追求网红打卡'],
    comments: ['评论区有人整理了几家“不排长队也舒服”的备选店'],
  },
  'tokyo-006': {
    title: '第一次去东京别把行程排太满：这几个坑要避开',
    date: '2026-04-15',
    location: '东京全域',
    summary: '第一次去东京最常见的问题不是“没去够”，而是“同一天跨区太多”。',
    usefulDetails: ['一天跨两个大区以上很容易疲惫', '通勤时间和排队时间要算进总预算', '把热门区拆到不同天更稳'],
    comments: ['高赞评论：新宿、涩谷、浅草不要都挤在一条线里'],
  },
  'tokyo-007': {
    title: '东京预算控制：交通、吃饭、购物怎么分配更舒服',
    date: '2026-04-20',
    location: '东京全域',
    summary: '预算可控的核心不是极限省钱，而是减少无效交通和冲动消费。',
    usefulDetails: ['每天预留固定机动预算', '住宿和交通合在一起评估，不只看房价', '购物安排在返程前更容易控预算'],
    comments: ['评论区有人建议把便利店早餐当稳定低成本选项'],
  },
  'tokyo-010': {
    title: '东京住宿选哪里：不要只看离景点近',
    date: '2026-04-29',
    location: '新宿 / 浅草桥 / 日本桥',
    summary: '住宿应反推自你每天的路线，而不是盲目选热门住宿区。',
    usefulDetails: ['如果以城市漫步为主，新宿未必是唯一答案', '靠近地铁换乘顺的区域更省体力', '返程日的机场交通要一起考虑'],
    comments: ['最新评论提醒：部分热门住宿区价格波动大，要提前比交通成本'],
  },
  'tokyo-013': {
    title: '东京五日游草案：适合喜欢散步和咖啡的人',
    date: '2026-05-02',
    location: '下北泽 / 吉祥寺 / 代官山',
    summary: '你的收藏偏好更适合“慢逛街区 + 咖啡缓冲 + 少排队”的五日结构。',
    usefulDetails: ['建议把代官山和中目黑放在同一天', '下北泽适合工作日安排', '吉祥寺适合做一整天低压力路线'],
    comments: ['评论区提到：第五天最好保留弹性，不要再塞远距离移动'],
  },
  'tokyo-014': {
    title: '东京少排队吃饭清单：不执着网红店也能吃得好',
    date: '2026-05-03',
    location: '下北泽 / 吉祥寺 / 中目黑',
    summary: '对你来说更重要的是“顺路好吃”和“少排队”，而不是追头部榜单。',
    usefulDetails: ['饭点前后错峰最有效', '同街区保留 2 到 3 家替代店', '热门店排队超过 30 分钟就切换'],
    comments: ['高赞评论提供了几家替代餐厅，集中在吉祥寺和中目黑'],
  },
  'default-002': {
    title: '成田到市区怎么选：价格、时间和行李负担对比',
    date: '2026-05-01',
    location: '成田机场 / 东京市区',
    summary: '机场进城方案会直接影响第一天体力，拖行李时不必强行最便宜。',
    usefulDetails: ['大件行李时优先少换乘', '晚到东京建议直接住交通更稳的区域', '第一天别叠加热门景点'],
    comments: ['评论区有人补充：如果到达时间偏晚，宁可压缩第一天也别硬赶'],
  },
  'default-004': {
    title: '下北泽小店营业时间很随机，出发前一定再查',
    date: '2026-05-03',
    location: '下北泽',
    summary: '下北泽路线的最大不确定性不是路线，而是小店营业时间变化。',
    usefulDetails: ['出发前检查 3 到 4 家核心店是否营业', '周二周三更容易遇到临时休息', '备一条咖啡店兜底线更稳'],
    comments: ['评论区最新提醒：近期几家小店临时变更营业时间的频率较高'],
  },
  'default-005': {
    title: '东京咖啡店别只看榜单：这些店更适合休息',
    date: '2026-05-04',
    location: '清澄白河 / 代官山',
    summary: '你的收藏明显偏向“能坐下休息”的咖啡店，而不是只出片的店。',
    usefulDetails: ['优先选有座位和周转慢的店', '避开中午最挤的一波', '放在长步行路线中间效果最好'],
    comments: ['评论区有人补充清澄白河下午 3 点后更好坐'],
  },
  'default-006': {
    title: '吉祥寺晚一点去反而更舒服：周末错峰时间表',
    date: '2026-05-05',
    location: '吉祥寺',
    summary: '吉祥寺适合晚一点进入，上午和午间人流高峰过去后体验更松弛。',
    usefulDetails: ['下午两点后更适合逛小店', '晚餐前后散步体感更好', '周末不建议中午卡着公园和商业街'],
    comments: ['高赞评论：如果周末去，晚一点到反而更像在生活区里慢逛'],
  },
};

export const tokyoBoardContext: WhiteboardBoardContext = {
  title: '东京收藏回顾',
  source: '来自搜索：东京五日游怎么安排',
  collectionName: '东京',
  intent: '国庆东京五日游规划',
  stylePreference: ['松弛', '低压力', '城市漫步', '少排队', '咖啡店', '预算可控'],
};

const noteIdSet = new Set<string>(tokyoBoardNoteIds);

export const tokyoBoardNotes: WhiteboardNote[] = mockNotes
  .filter((note) => noteIdSet.has(note.id))
  .map((note) => {
    const enrichment = noteEnrichmentMap[note.id as keyof typeof noteEnrichmentMap];
    const isTokyoCollection = note.collectionId === 'tokyo';

    return {
      id: note.id,
      title: enrichment.title,
      author: note.author,
      date: enrichment.date,
      collectedAt: note.savedAt ?? enrichment.date,
      collection: isTokyoCollection ? '东京' : '默认收藏夹',
      source: isTokyoCollection ? 'saved' : 'unclassified',
      tags: note.tags,
      location: enrichment.location,
      summary: enrichment.summary,
      usefulDetails: enrichment.usefulDetails,
      comments: enrichment.comments,
      image: enrichment.image,
    };
  });
