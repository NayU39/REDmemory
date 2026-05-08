export type NoteTheme =
  | "城市漫步"
  | "咖啡店"
  | "少排队"
  | "预算可控"
  | "二手书店"
  | "下北泽"
  | "吉祥寺"
  | "代官山"
  | "交通"
  | "住宿"
  | "避坑"
  | "美食"
  | "购物"
  | "拍照"
  | "学习"
  | "护肤";

export type CollectionId = "tokyo" | "default" | "makeup" | "spanish" | "none";

export interface MockNote {
  id: string;
  title: string;
  author: string;
  authorAvatarColor: string;
  coverGradient: string;
  aspectRatio: number;
  tags: string[];
  likedCount: number;
  commentCount: number;
  isTokyoRelated: boolean;
  isSaved: boolean;
  collectionId: CollectionId;
  savedAt?: string;
  themes: NoteTheme[];
  summary: string;
}

export interface MockCollection {
  id: CollectionId;
  name: string;
  count: number;
  description: string;
  coverNoteIds: string[];
  updatedAt: string;
}

export interface MockInsight {
  relatedSavedCount: number;
  unclassifiedRelatedCount: number;
  concentratedSavedPeriod: string;
  highFrequencyThemes: NoteTheme[];
  coreInsight: string;
  evidenceItems: {
    id: string;
    text: string;
    sourceNoteIds: string[];
  }[];
  commentUpdates: {
    id: string;
    noteId: string;
    text: string;
    updatedAt: string;
  }[];
}

export const mockNotes: MockNote[] = [
  {
    id: "tokyo-001",
    title: "东京五天不赶路路线：每天只安排一个主街区",
    author: "慢速旅行记录",
    authorAvatarColor: "#E9B7A8",
    coverGradient: "linear-gradient(135deg, #f8d8c8, #f3a68c)",
    aspectRatio: 1.32,
    tags: ["东京", "五日游", "城市漫步"],
    likedCount: 2380,
    commentCount: 186,
    isTokyoRelated: true,
    isSaved: true,
    collectionId: "tokyo",
    savedAt: "2026-03-12",
    themes: ["城市漫步", "少排队", "预算可控"],
    summary: "用街区而不是景点组织东京五日行程，适合低压力旅行。"
  },
  {
    id: "tokyo-002",
    title: "下北泽半日路线：二手店、唱片店和安静咖啡",
    author: "小林散步中",
    authorAvatarColor: "#B9C7A7",
    coverGradient: "linear-gradient(135deg, #d7e4c0, #9eb384)",
    aspectRatio: 1.46,
    tags: ["下北泽", "二手店", "咖啡"],
    likedCount: 4120,
    commentCount: 244,
    isTokyoRelated: true,
    isSaved: true,
    collectionId: "tokyo",
    savedAt: "2026-03-18",
    themes: ["下北泽", "二手书店", "咖啡店", "城市漫步"],
    summary: "偏生活方式的下北泽路线，强调慢逛和非打卡体验。"
  },
  {
    id: "tokyo-003",
    title: "吉祥寺不是景点，但真的适合留一整天",
    author: "城市边角料",
    authorAvatarColor: "#D8BFA5",
    coverGradient: "linear-gradient(135deg, #f0dbc0, #c7a17a)",
    aspectRatio: 1.18,
    tags: ["吉祥寺", "井之头公园", "东京散步"],
    likedCount: 3560,
    commentCount: 198,
    isTokyoRelated: true,
    isSaved: true,
    collectionId: "tokyo",
    savedAt: "2026-03-26",
    themes: ["吉祥寺", "城市漫步", "咖啡店", "美食"],
    summary: "适合把吉祥寺作为一天主目的地，减少跨区奔波。"
  },
  {
    id: "tokyo-004",
    title: "代官山到中目黑：不用排队也好逛的一条线",
    author: "步行地图",
    authorAvatarColor: "#C8B8D8",
    coverGradient: "linear-gradient(135deg, #e9dcf6, #b99fd6)",
    aspectRatio: 1.4,
    tags: ["代官山", "中目黑", "路线"],
    likedCount: 2980,
    commentCount: 165,
    isTokyoRelated: true,
    isSaved: true,
    collectionId: "tokyo",
    savedAt: "2026-04-01",
    themes: ["代官山", "城市漫步", "少排队", "咖啡店"],
    summary: "用步行路线串联代官山和中目黑，避开热门排队店。"
  },
  {
    id: "tokyo-005",
    title: "东京咖啡店收藏：不只适合拍照，也适合坐下来休息",
    author: "拿铁观察员",
    authorAvatarColor: "#A8846B",
    coverGradient: "linear-gradient(135deg, #e5c7aa, #8d634b)",
    aspectRatio: 1.55,
    tags: ["东京咖啡", "休息点", "旅行节奏"],
    likedCount: 5210,
    commentCount: 301,
    isTokyoRelated: true,
    isSaved: true,
    collectionId: "tokyo",
    savedAt: "2026-04-10",
    themes: ["咖啡店", "城市漫步", "少排队"],
    summary: "按街区整理适合中途休息的咖啡店。"
  },
  {
    id: "tokyo-006",
    title: "东京第一次去别把行程排太满：这几个坑要避开",
    author: "不赶路旅行社",
    authorAvatarColor: "#F2C1B6",
    coverGradient: "linear-gradient(135deg, #ffd8d0, #ef8f7a)",
    aspectRatio: 1.25,
    tags: ["东京避坑", "第一次去东京", "行程"],
    likedCount: 6850,
    commentCount: 420,
    isTokyoRelated: true,
    isSaved: true,
    collectionId: "tokyo",
    savedAt: "2026-04-15",
    themes: ["避坑", "少排队", "交通"],
    summary: "提醒首次东京旅行不要跨区过多，注意交通和排队成本。"
  },
  {
    id: "tokyo-007",
    title: "东京预算控制：交通、吃饭、购物怎么分配比较舒服",
    author: "旅行账本",
    authorAvatarColor: "#A9C7D8",
    coverGradient: "linear-gradient(135deg, #d3edf7, #7fb3c8)",
    aspectRatio: 1.36,
    tags: ["东京预算", "旅行花费", "省钱"],
    likedCount: 3320,
    commentCount: 139,
    isTokyoRelated: true,
    isSaved: true,
    collectionId: "tokyo",
    savedAt: "2026-04-20",
    themes: ["预算可控", "交通", "美食"],
    summary: "将东京五日预算拆成交通、餐食、购物和临时支出。"
  },
  {
    id: "tokyo-008",
    title: "东京二手书店地图：神保町之外也有很多小店",
    author: "纸页收集者",
    authorAvatarColor: "#C9B99A",
    coverGradient: "linear-gradient(135deg, #eee0bf, #b59a6e)",
    aspectRatio: 1.48,
    tags: ["二手书店", "神保町", "东京"],
    likedCount: 2740,
    commentCount: 113,
    isTokyoRelated: true,
    isSaved: true,
    collectionId: "tokyo",
    savedAt: "2026-04-24",
    themes: ["二手书店", "城市漫步", "预算可控"],
    summary: "整理东京二手书店和适合顺路安排的街区。"
  },
  {
    id: "tokyo-009",
    title: "东京交通别硬省：这几种情况直接坐地铁更合理",
    author: "换乘研究所",
    authorAvatarColor: "#8DB6C9",
    coverGradient: "linear-gradient(135deg, #c5e4ef, #5f9bb8)",
    aspectRatio: 1.22,
    tags: ["东京交通", "地铁", "换乘"],
    likedCount: 1910,
    commentCount: 96,
    isTokyoRelated: true,
    isSaved: true,
    collectionId: "tokyo",
    savedAt: "2026-04-27",
    themes: ["交通", "避坑", "预算可控"],
    summary: "根据行程密度选择地铁、步行和短途交通，避免无效省钱。"
  },
  {
    id: "tokyo-010",
    title: "东京住宿选哪里：不要只看离景点近",
    author: "酒店地图君",
    authorAvatarColor: "#CAB6A2",
    coverGradient: "linear-gradient(135deg, #ead7c4, #b8916d)",
    aspectRatio: 1.3,
    tags: ["东京住宿", "选区", "交通"],
    likedCount: 4560,
    commentCount: 278,
    isTokyoRelated: true,
    isSaved: true,
    collectionId: "tokyo",
    savedAt: "2026-04-29",
    themes: ["住宿", "交通", "预算可控"],
    summary: "用交通枢纽和每日路线反推住宿区域。"
  },
  {
    id: "tokyo-011",
    title: "浅草可以去，但别把一天都塞在热门路线里",
    author: "反向打卡",
    authorAvatarColor: "#D69A9A",
    coverGradient: "linear-gradient(135deg, #f5c5c5, #d26c6c)",
    aspectRatio: 1.52,
    tags: ["浅草", "错峰", "东京"],
    likedCount: 3180,
    commentCount: 212,
    isTokyoRelated: true,
    isSaved: true,
    collectionId: "tokyo",
    savedAt: "2026-04-30",
    themes: ["少排队", "避坑", "城市漫步"],
    summary: "建议错峰游览浅草，并拆分热门景点和安静街区。"
  },
  {
    id: "tokyo-012",
    title: "涩谷新宿怎么取舍：第一次去东京不用两个都塞满",
    author: "路线减法",
    authorAvatarColor: "#A4A4C8",
    coverGradient: "linear-gradient(135deg, #d7d7f2, #8c8cc0)",
    aspectRatio: 1.27,
    tags: ["涩谷", "新宿", "行程规划"],
    likedCount: 2890,
    commentCount: 174,
    isTokyoRelated: true,
    isSaved: true,
    collectionId: "tokyo",
    savedAt: "2026-05-01",
    themes: ["避坑", "少排队", "购物"],
    summary: "根据购物和夜间活动需求，在涩谷和新宿之间做取舍。"
  },
  {
    id: "tokyo-013",
    title: "东京五日游路线草稿：适合喜欢散步和咖啡的人",
    author: "周末路线员",
    authorAvatarColor: "#B5C6A9",
    coverGradient: "linear-gradient(135deg, #dce8d2, #8eaa78)",
    aspectRatio: 1.44,
    tags: ["东京五日游", "咖啡", "散步"],
    likedCount: 6120,
    commentCount: 386,
    isTokyoRelated: true,
    isSaved: true,
    collectionId: "tokyo",
    savedAt: "2026-05-02",
    themes: ["城市漫步", "咖啡店", "代官山", "吉祥寺"],
    summary: "以城市漫步和咖啡休息点组织五天路线。"
  },
  {
    id: "tokyo-014",
    title: "东京少排队吃饭清单：不用执着网红店",
    author: "排队恐惧症",
    authorAvatarColor: "#D8C49C",
    coverGradient: "linear-gradient(135deg, #f0dfb8, #caa65f)",
    aspectRatio: 1.34,
    tags: ["东京美食", "少排队", "餐厅"],
    likedCount: 7420,
    commentCount: 512,
    isTokyoRelated: true,
    isSaved: true,
    collectionId: "tokyo",
    savedAt: "2026-05-03",
    themes: ["美食", "少排队", "预算可控"],
    summary: "按街区整理不用长时间排队的餐厅替代方案。"
  },
  {
    id: "tokyo-015",
    title: "东京文具和杂货店：适合顺路逛，不适合专门跑",
    author: "杂货偏执",
    authorAvatarColor: "#C7B8D9",
    coverGradient: "linear-gradient(135deg, #e7d9f7, #ad92d0)",
    aspectRatio: 1.5,
    tags: ["东京购物", "文具", "杂货"],
    likedCount: 2350,
    commentCount: 121,
    isTokyoRelated: true,
    isSaved: true,
    collectionId: "tokyo",
    savedAt: "2026-05-04",
    themes: ["购物", "城市漫步", "预算可控"],
    summary: "把文具杂货店作为路线中的顺路点，而非单独目的地。"
  },
  {
    id: "tokyo-016",
    title: "东京雨天备用路线：美术馆、书店、咖啡店串起来",
    author: "天气备选案",
    authorAvatarColor: "#9CB7C9",
    coverGradient: "linear-gradient(135deg, #d5e7f0, #7ea6bd)",
    aspectRatio: 1.24,
    tags: ["雨天东京", "备用路线", "美术馆"],
    likedCount: 3840,
    commentCount: 202,
    isTokyoRelated: true,
    isSaved: true,
    collectionId: "tokyo",
    savedAt: "2026-05-05",
    themes: ["咖啡店", "二手书店", "避坑"],
    summary: "为雨天准备低移动成本的室内路线。"
  },
  {
    id: "tokyo-017",
    title: "出发前 7 天确认清单：东京旅行别漏这些小事",
    author: "旅行前夜",
    authorAvatarColor: "#E0AFA0",
    coverGradient: "linear-gradient(135deg, #f4d0c5, #df8d78)",
    aspectRatio: 1.38,
    tags: ["出发前", "东京旅行", "清单"],
    likedCount: 4950,
    commentCount: 341,
    isTokyoRelated: true,
    isSaved: true,
    collectionId: "tokyo",
    savedAt: "2026-05-06",
    themes: ["交通", "住宿", "避坑"],
    summary: "提醒出发前确认交通卡、住宿地址、预约和营业时间。"
  },
  {
    id: "tokyo-018",
    title: "东京行程别太满：每天留一个临时空档会舒服很多",
    author: "空档计划",
    authorAvatarColor: "#B7C7BA",
    coverGradient: "linear-gradient(135deg, #d8e6da, #8fb096)",
    aspectRatio: 1.42,
    tags: ["东京行程", "慢旅行", "空档"],
    likedCount: 5310,
    commentCount: 293,
    isTokyoRelated: true,
    isSaved: true,
    collectionId: "tokyo",
    savedAt: "2026-05-07",
    themes: ["城市漫步", "少排队", "避坑"],
    summary: "强调每天预留弹性时间，适合低压力旅行。"
  },

  {
    id: "default-001",
    title: "东京中古店怎么逛：别只去最热门那几家",
    author: "中古试衣间",
    authorAvatarColor: "#B99B8D",
    coverGradient: "linear-gradient(135deg, #e7cfc3, #a77562)",
    aspectRatio: 1.29,
    tags: ["东京中古", "购物", "避坑"],
    likedCount: 3710,
    commentCount: 187,
    isTokyoRelated: true,
    isSaved: true,
    collectionId: "default",
    savedAt: "2026-04-26",
    themes: ["购物", "少排队", "预算可控"],
    summary: "散落在默认收藏夹中的东京购物笔记，可被 AI 识别归并。"
  },
  {
    id: "default-002",
    title: "成田到市区怎么选：价格、时间和行李负担对比",
    author: "机场交通表",
    authorAvatarColor: "#93B8CC",
    coverGradient: "linear-gradient(135deg, #d3edf8, #6ea6c2)",
    aspectRatio: 1.21,
    tags: ["成田机场", "东京交通", "机场"],
    likedCount: 2640,
    commentCount: 146,
    isTokyoRelated: true,
    isSaved: true,
    collectionId: "default",
    savedAt: "2026-05-01",
    themes: ["交通", "预算可控", "避坑"],
    summary: "机场交通相关内容被误放默认收藏夹。"
  },
  {
    id: "default-003",
    title: "东京便利店早餐怎么选：便宜但别乱买",
    author: "便利店早餐",
    authorAvatarColor: "#E0C18A",
    coverGradient: "linear-gradient(135deg, #f4deb0, #d39a3d)",
    aspectRatio: 1.37,
    tags: ["东京便利店", "早餐", "预算"],
    likedCount: 1980,
    commentCount: 88,
    isTokyoRelated: true,
    isSaved: true,
    collectionId: "default",
    savedAt: "2026-05-02",
    themes: ["美食", "预算可控"],
    summary: "适合补充到预算控制和早餐方案中。"
  },
  {
    id: "default-004",
    title: "下北泽小店营业时间很随机，出发前一定再查",
    author: "营业时间警报",
    authorAvatarColor: "#C6A5A5",
    coverGradient: "linear-gradient(135deg, #ebcccc, #bd7d7d)",
    aspectRatio: 1.5,
    tags: ["下北泽", "避坑", "营业时间"],
    likedCount: 2210,
    commentCount: 154,
    isTokyoRelated: true,
    isSaved: true,
    collectionId: "default",
    savedAt: "2026-05-03",
    themes: ["下北泽", "避坑", "少排队"],
    summary: "近期评论价值较高，适合被知识源页唤醒。"
  },
  {
    id: "default-005",
    title: "东京咖啡店别只看榜单：这些店更适合休息",
    author: "休息点地图",
    authorAvatarColor: "#A77D66",
    coverGradient: "linear-gradient(135deg, #e4c2ae, #95624a)",
    aspectRatio: 1.31,
    tags: ["东京咖啡", "休息", "旅行节奏"],
    likedCount: 3070,
    commentCount: 176,
    isTokyoRelated: true,
    isSaved: true,
    collectionId: "default",
    savedAt: "2026-05-04",
    themes: ["咖啡店", "城市漫步"],
    summary: "与东京收藏夹高频主题高度相关，但未被归类。"
  },
  {
    id: "default-006",
    title: "吉祥寺晚一点去反而舒服：避开周末人流的时间表",
    author: "错峰地图",
    authorAvatarColor: "#9FB994",
    coverGradient: "linear-gradient(135deg, #d9ead3, #7fa772)",
    aspectRatio: 1.43,
    tags: ["吉祥寺", "错峰", "东京"],
    likedCount: 2860,
    commentCount: 132,
    isTokyoRelated: true,
    isSaved: true,
    collectionId: "default",
    savedAt: "2026-05-05",
    themes: ["吉祥寺", "少排队", "城市漫步"],
    summary: "可作为知识源中“错峰/少排队”的证据。"
  },
  {
    id: "default-007",
    title: "东京退税和支付方式：第一次去容易忽略的细节",
    author: "旅行付款笔记",
    authorAvatarColor: "#B4B4B4",
    coverGradient: "linear-gradient(135deg, #eeeeee, #a4a4a4)",
    aspectRatio: 1.26,
    tags: ["东京购物", "退税", "支付"],
    likedCount: 1720,
    commentCount: 91,
    isTokyoRelated: true,
    isSaved: true,
    collectionId: "default",
    savedAt: "2026-05-06",
    themes: ["购物", "避坑", "预算可控"],
    summary: "购物和预算相关的散落收藏。"
  },

  {
    id: "feed-001",
    title: "春夏通勤穿搭：低饱和颜色更耐看",
    author: "衣柜整理员",
    authorAvatarColor: "#C9B8A8",
    coverGradient: "linear-gradient(135deg, #eadfd5, #b99b80)",
    aspectRatio: 1.41,
    tags: ["穿搭", "通勤", "春夏"],
    likedCount: 1460,
    commentCount: 76,
    isTokyoRelated: false,
    isSaved: false,
    collectionId: "none",
    themes: [],
    summary: "普通首页信息流内容。"
  },
  {
    id: "feed-002",
    title: "油皮底妆实测：夏天更需要控油而不是厚遮瑕",
    author: "底妆样本间",
    authorAvatarColor: "#E3B0B0",
    coverGradient: "linear-gradient(135deg, #f2cccc, #d77b7b)",
    aspectRatio: 1.36,
    tags: ["油皮", "底妆", "测评"],
    likedCount: 3980,
    commentCount: 240,
    isTokyoRelated: false,
    isSaved: true,
    collectionId: "makeup",
    savedAt: "2026-04-18",
    themes: ["护肤"],
    summary: "用于展示其他收藏夹任务可能性。"
  },
  {
    id: "feed-003",
    title: "西语入门三个月：每天 20 分钟怎么安排",
    author: "语言学习中",
    authorAvatarColor: "#A8BCD8",
    coverGradient: "linear-gradient(135deg, #d5e2f2, #7e9fc8)",
    aspectRatio: 1.28,
    tags: ["西语", "学习", "计划"],
    likedCount: 2160,
    commentCount: 119,
    isTokyoRelated: false,
    isSaved: true,
    collectionId: "spanish",
    savedAt: "2026-04-21",
    themes: ["学习"],
    summary: "用于展示非东京收藏夹。"
  },
  {
    id: "feed-004",
    title: "小户型书桌整理：减少东西比买收纳更重要",
    author: "桌面减法",
    authorAvatarColor: "#B8C8B8",
    coverGradient: "linear-gradient(135deg, #dbe8db, #8fb18f)",
    aspectRatio: 1.47,
    tags: ["收纳", "书桌", "生活方式"],
    likedCount: 1840,
    commentCount: 83,
    isTokyoRelated: false,
    isSaved: false,
    collectionId: "none",
    themes: [],
    summary: "普通首页信息流内容。"
  },
  {
    id: "feed-005",
    title: "周末看展记录：展览路线和附近吃饭点",
    author: "城市周末",
    authorAvatarColor: "#CAB8D8",
    coverGradient: "linear-gradient(135deg, #e7d8f2, #ad8fca)",
    aspectRatio: 1.33,
    tags: ["看展", "周末", "城市"],
    likedCount: 2640,
    commentCount: 158,
    isTokyoRelated: false,
    isSaved: false,
    collectionId: "none",
    themes: [],
    summary: "普通首页信息流内容。"
  }
];

export const mockCollections: MockCollection[] = [
  {
    id: "tokyo",
    name: "东京",
    count: 18,
    description: "两个月内零散收藏，最近 12 天集中升温的东京旅行内容。",
    coverNoteIds: ["tokyo-001", "tokyo-002", "tokyo-005", "tokyo-013"],
    updatedAt: "2026-05-07"
  },
  {
    id: "default",
    name: "默认收藏夹",
    count: 7,
    description: "包含 7 篇未分类但与东京旅行高度相关的内容。",
    coverNoteIds: ["default-001", "default-002", "default-004", "default-005"],
    updatedAt: "2026-05-06"
  },
  {
    id: "makeup",
    name: "油皮底妆",
    count: 1,
    description: "可扩展为测评对比类知识源。",
    coverNoteIds: ["feed-002"],
    updatedAt: "2026-04-18"
  },
  {
    id: "spanish",
    name: "西语学习",
    count: 1,
    description: "可扩展为学习计划类知识源。",
    coverNoteIds: ["feed-003"],
    updatedAt: "2026-04-21"
  }
];

export const mockInsights: MockInsight = {
  relatedSavedCount: 18,
  unclassifiedRelatedCount: 7,
  concentratedSavedPeriod: "最近 12 天",
  highFrequencyThemes: ["城市漫步", "咖啡店", "少排队", "预算可控", "二手书店"],
  coreInsight:
    "你不是在找普通东京攻略，而是在计划一次低压力、少打卡、偏城市漫步的五日旅行。",
  evidenceItems: [
    {
      id: "evidence-001",
      text: "6 篇收藏提到城市漫步，且多集中在下北泽、吉祥寺、代官山等街区。",
      sourceNoteIds: ["tokyo-001", "tokyo-002", "tokyo-003", "tokyo-004", "tokyo-013", "tokyo-018"]
    },
    {
      id: "evidence-002",
      text: "5 篇收藏提到少排队、错峰或不要执着热门店。",
      sourceNoteIds: ["tokyo-004", "tokyo-006", "tokyo-011", "tokyo-014", "default-006"]
    },
    {
      id: "evidence-003",
      text: "4 篇收藏关注咖啡店作为休息点，而不是单纯拍照打卡。",
      sourceNoteIds: ["tokyo-005", "tokyo-013", "tokyo-016", "default-005"]
    },
    {
      id: "evidence-004",
      text: "3 篇收藏关注预算、交通和住宿，说明用户已经进入行前执行阶段。",
      sourceNoteIds: ["tokyo-007", "tokyo-009", "tokyo-010"]
    },
    {
      id: "evidence-005",
      text: "7 篇东京相关内容散落在默认收藏夹中，说明用户有明确旅行意图，但尚未完成整理。",
      sourceNoteIds: [
        "default-001",
        "default-002",
        "default-003",
        "default-004",
        "default-005",
        "default-006",
        "default-007"
      ]
    }
  ],
  commentUpdates: [
    {
      id: "comment-001",
      noteId: "default-004",
      text: "有用户补充：下北泽部分小店近期营业时间变化较多，出发前需要再次确认。",
      updatedAt: "2026-05-06"
    },
    {
      id: "comment-002",
      noteId: "tokyo-014",
      text: "评论区新增多条替代餐厅建议，可避开热门店排队。",
      updatedAt: "2026-05-05"
    },
    {
      id: "comment-003",
      noteId: "tokyo-010",
      text: "近期评论提醒：部分热门住宿区域价格上涨，建议提前比较交通成本。",
      updatedAt: "2026-05-04"
    }
  ]
};

export const mockRemix = {
  id: "remix-tokyo-001",
  title: "东京五日低压力城市漫步 Remix",
  description: "基于你的东京收藏、散落在默认收藏夹中的相关内容，以及近期评论更新重组生成。",
  sourceBreakdown: {
    fromTokyoCollection: 18,
    fromDefaultCollection: 7,
    fromCommentUpdates: 3,
    fromAiStructuring: true
  },
  sections: [
    {
      id: "section-001",
      title: "Day 1：抵达与轻量适应",
      noteIds: ["default-002", "tokyo-009", "tokyo-017"],
      summary: "优先处理机场到市区、住宿确认和交通卡，不安排高强度景点。"
    },
    {
      id: "section-002",
      title: "Day 2：下北泽与二手店",
      noteIds: ["tokyo-002", "default-004", "default-001"],
      summary: "围绕下北泽安排二手店、唱片店和咖啡店，注意营业时间。"
    },
    {
      id: "section-003",
      title: "Day 3：吉祥寺慢逛",
      noteIds: ["tokyo-003", "default-006", "tokyo-005"],
      summary: "把吉祥寺作为一天主目的地，减少跨区移动。"
    },
    {
      id: "section-004",
      title: "Day 4：代官山到中目黑",
      noteIds: ["tokyo-004", "tokyo-013", "tokyo-015"],
      summary: "用步行路线串联街区、咖啡和杂货店。"
    },
    {
      id: "section-005",
      title: "Day 5：弹性购物与雨天备选",
      noteIds: ["tokyo-016", "default-007", "tokyo-018"],
      summary: "保留临时空档，根据天气选择书店、美术馆或购物。"
    }
  ]
};