// =========================================================
// Meta
// =========================================================

export const STORIES_VERSION = '2026-03-30' as const;

// =========================================================
// Types
// =========================================================

export type StoryPriority = 'P0' | 'P1' | 'P2' | 'P3';
export type StoryStatus = 'todo' | 'doing' | 'done';

export type StoryModule =
  | '起卦'
  | '排盘'
  | '可视化'
  | '批语'
  | '历史'
  | '学习'
  | '设置'
  | '分享导出'
  | '无障碍';

export type StoryPage =
  | '起卦首页'
  | '排盘结果页'
  | '历史记录页'
  | '个人中心页'
  | '学习模式'
  | '全局';

export type DataRef =
  | 'WuZhaoPan'
  | 'SiZhi'
  | 'PiYu'
  | 'XiangData'
  | 'ShenShaItem'
  | 'ThemeSettings'
  | 'HistoryRecord';

export interface DataContract {
  /** UI/路由/计算所需的输入字段 */
  input: string[];
  /** 功能产出的输出字段（用于渲染/后续流程） */
  output: string[];
  /** 本地持久化（IndexedDB/LocalStorage）字段 */
  storage?: string[];
  /** 外部依赖（接口/SDK/静态数据/第三方库） */
  external?: string[];
  /** 引用到的核心数据结构（对应 types/ 下的定义） */
  refs?: DataRef[];
}

export interface Story {
  id: `S-${number}`;
  title: string;
  module: StoryModule;
  page: StoryPage;
  priority: StoryPriority;
  status: StoryStatus;
  summary: string;
  acceptanceCriteria: string[];
  data: DataContract;
  prdRefs: string[];
}

// =========================================================
// Story blocks (grouped for readability)
// =========================================================

const stDivination: Story[] = [
  {
    id: 'S-001',
    title: '起卦首页：占事输入 + 时间模式（实时/定时）',
    module: '起卦',
    page: '起卦首页',
    priority: 'P0',
    status: 'todo',
    summary:
      '提供起卦首页的核心输入：占事文本、实时起卦/定时起卦切换，并展示“今日干支 + 节气提示”的顶部信息位。',
    acceptanceCriteria: [
      '首页包含：Logo、今日干支展示位、节气提示位、占事输入框',
      '可切换“当前时间/选择时间”，选择时间支持历史时间点',
      '占事输入框有占位文案（如“问升职/感情/健康...”）',
      '点击“开始排盘”进入结果页并携带当前输入'
    ],
    data: {
      input: ['question: string', 'useCurrentTime: boolean', 'customDate?: Date'],
      output: ['draftPanInput（用于路由/结果页初始化）'],
      storage: ['localStorage: lastQuestion（草稿）']
    },
    prdRefs: ['PRD 三-1 智能起卦系统', 'PRD 四-页面1 起卦首页']
  },
  {
    id: 'S-002',
    title: '数字起卦：6个数字输入 + 随机摇卦入口（占位实现）',
    module: '起卦',
    page: '起卦首页',
    priority: 'P0',
    status: 'todo',
    summary:
      '在首页提供 6 个数字输入框，并提供随机生成入口（PRD 提到铜钱动画/震动反馈，首版先占位）。',
    acceptanceCriteria: [
      '页面展示 6 个数字输入框',
      '输入限制为 1-100（PRD 描述范围），超出范围给出提示或自动纠正策略（后续细化）',
      '提供“摇卦/随机”按钮，可一次性填充 6 数',
      '输入可本地暂存（用于刷新/返回不丢失）'
    ],
    data: {
      input: ['numbers: [n1..n6]'],
      output: ['numbers: [number, number, number, number, number, number]'],
      storage: ['localStorage: lastQuestion, lastNumbers（草稿）']
    },
    prdRefs: ['PRD 三-1 数字起卦（手动/随机/语音）', 'PRD 四-页面1 起卦区']
  },
];

const stCalendarAndCalc: Story[] = [
  {
    id: 'S-003',
    title: '时间计算：四柱换算（年/月/日/时）与节气交接（本地计算）',
    module: '排盘',
    page: '起卦首页',
    priority: 'P0',
    status: 'todo',
    summary:
      '输入时间后自动计算四值干支，需考虑节气交接；提供真太阳时（可选）入口与误差边界提示。',
    acceptanceCriteria: [
      '输入时间后能得到 year/month/day/hour 四柱字符串与拆分字段（干/支）',
      '月柱/年柱计算考虑节气交界（PRD/TECH_DESIGN/AGENTS均强调）',
      '可选真太阳时：根据经度调整（入口/开关具备，首版可先不实现算法细节）',
      '异常日期范围给出友好错误信息'
    ],
    data: {
      input: ['date: Date', 'longitude?: number', 'useTrueSolarTime?: boolean'],
      output: ['siZhi: {year,month,day,hour,...}', 'jieqiHint?: string', 'error?: string'],
      external: ['节气交节时刻数据（本地静态数据或库）'],
      refs: ['SiZhi']
    },
    prdRefs: ['PRD 三-1 三值自动换算', 'PRD 三-1 技术要点：节气精确计算/真太阳时']
  },
  {
    id: 'S-004',
    title: '五行换算：余数定五行（num % 5）',
    module: '排盘',
    page: '全局',
    priority: 'P0',
    status: 'todo',
    summary:
      '将输入数字按余数映射为五行（PRD/AGENTS 指定：1木2火3金4水0土）。',
    acceptanceCriteria: [
      '实现 num->WuXing 映射：1木2火3金4水0土',
      '支持负数取绝对值；超大数按策略处理（AGENTS 提到可取后两位，后续实现）',
      '单元测试覆盖边界：5->土，8->金'
    ],
    data: {
      input: ['num: number'],
      output: ['wuXing: 木|火|土|金|水']
    },
    prdRefs: ['PRD 三-2 核心算法：余数定五行']
  },
];

const stVisualization: Story[] = [
  {
    id: 'S-005',
    title: '五兆盘可视化：固定方位布局（东木 南火 中宫兆 西金 北水/下方土水并排）',
    module: '可视化',
    page: '排盘结果页',
    priority: 'P0',
    status: 'todo',
    summary:
      '结果页展示五兆盘：中宫兆 + 五乡，并遵循固定方位。首版可用简单栅格实现，后续再上 Canvas/关系线。',
    acceptanceCriteria: [
      '结果页 Tab A 展示五兆盘（中宫+五乡）',
      '五乡布局固定（PRD：东木南火中土西金水北；AGENTS：下方土/水并排可适配）',
      '用五行色区分宫位（使用 Tailwind 主题色 wuxing.*）',
      '点击某乡可打开详情占位（弹层或侧栏）'
    ],
    data: {
      input: ['zhao: WuXing', 'zhiList: WuXing[]', 'xiangData: XiangData[]（后续）'],
      output: ['可视化渲染状态（选中宫位、详情面板等）'],
      refs: ['WuZhaoPan', 'XiangData']
    },
    prdRefs: ['PRD 三-2 五兆盘可视化', 'PRD 四-页面2 Tab A', 'PRD 六-视觉：五方色']
  },
  {
    id: 'S-006',
    title: '多层信息展示：六亲/伏六神/行六神/神煞标记（占位到可用）',
    module: '可视化',
    page: '排盘结果页',
    priority: 'P1',
    status: 'todo',
    summary:
      '在盘面或详情中逐层叠加：六亲、伏六神（基于日干）、行六神（基于月支）、神煞标记（驿马/劫煞/空亡等）。',
    acceptanceCriteria: [
      '可切换或展开多层信息展示（至少有展示位）',
      '伏六神来源于日干；行六神来源于月支（PRD 指定）',
      '神煞以 tag/徽标形式展示，占位数据可先为空数组',
      '空亡时显示“空亡”标记（样式灰色）'
    ],
    data: {
      input: ['siZhi.dayGan', 'siZhi.monthZhi', 'xunKong', 'shenSha[]'],
      output: ['每乡：liuQin, fuShen, xingShen, shenShaTags'],
      refs: ['WuZhaoPan', 'SiZhi', 'ShenShaItem']
    },
    prdRefs: ['PRD 三-2 多层信息展示', 'PRD 三-1 技术要点：旬空/神煞', 'PRD 四-页面2 Tab C']
  },
];

const stInterpretation: Story[] = [
  {
    id: 'S-007',
    title: '批语：规则引擎基础批语（大势/五神吉位/兆与并/五乡详批）',
    module: '批语',
    page: '排盘结果页',
    priority: 'P1',
    status: 'todo',
    summary:
      '结果页 Tab B 展示卡片式批语，首版先做规则引擎批语骨架与占位文案，后续补全规则细节。',
    acceptanceCriteria: [
      '结果页包含 Tab B：卡片式批语区',
      '至少包含：大势、五神吉位、兆与并、五乡详批四块',
      '大势支持吉/凶/平标签颜色（绿/红/黄）',
      '批语结构与排盘 JSON 数据可对齐（便于 AI 输入）'
    ],
    data: {
      input: ['WuZhaoPan（完整排盘结果对象）', 'question: string'],
      output: ['PiYu: {daShi, wuShenJiWei, zhaoYuBing, xiangZhiDetails[]}'],
      refs: ['WuZhaoPan', 'PiYu']
    },
    prdRefs: ['PRD 三-3 基础批语（规则引擎）', 'PRD 四-页面2 Tab B']
  },
  {
    id: 'S-008',
    title: 'AI深度解读：按钮触发 + 输入排盘JSON + 用户问题（可选联网）',
    module: '批语',
    page: '排盘结果页',
    priority: 'P2',
    status: 'todo',
    summary:
      '结果页提供“深度解析”按钮，按需联网调用 LLM 生成解读并可引用古籍来源（RAG 后续）。',
    acceptanceCriteria: [
      '提供“深度解析”按钮与加载状态',
      '请求输入包含：排盘 JSON + 用户问题',
      '输出为一段可渲染的解读文本',
      '在无网络/失败时给出可恢复提示'
    ],
    data: {
      input: ['panJson', 'question'],
      output: ['aiInterpretation: string'],
      external: ['LLM API（例如 DeepSeek）'],
      refs: ['WuZhaoPan', 'PiYu']
    },
    prdRefs: ['PRD 三-3 AI深度解读（LLM增强）', 'PRD 四-页面2 Tab B AI解读区']
  },
];

const stHistoryAndExport: Story[] = [
  {
    id: 'S-009',
    title: '历史与档案：自动保存排盘记录 + 添加占验反馈',
    module: '历史',
    page: '历史记录页',
    priority: 'P1',
    status: 'todo',
    summary:
      '自动保存每次排盘记录，历史页按日期分组展示，并支持对记录添加“占验反馈”用于后续优化。',
    acceptanceCriteria: [
      '每次生成排盘后自动持久化保存一条记录',
      '历史页按日期分组展示（时间轴/列表）',
      '支持按事主/占事关键词搜索',
      '支持添加反馈字段（例如：应验/不应验/备注）'
    ],
    data: {
      input: ['WuZhaoPan（含 id/timestamp/question/numbers/结果/批语）'],
      output: ['historyList', 'historyDetail'],
      storage: ['IndexedDB（优先）或 LocalStorage（兜底）'],
      refs: ['HistoryRecord', 'WuZhaoPan']
    },
    prdRefs: ['PRD 三-4 历史与档案', 'PRD 四-页面3 历史记录']
  },
  {
    id: 'S-010',
    title: '导出分享：生成长图分享（含二维码）',
    module: '分享导出',
    page: '排盘结果页',
    priority: 'P2',
    status: 'todo',
    summary:
      '结果页提供导出为图片/长图用于分享的能力（首版可先做导出入口与占位）。',
    acceptanceCriteria: [
      '结果页有“分享/保存图片”入口（悬浮按钮或工具栏）',
      '可生成包含盘面+批语的导出视图',
      '生成图片后可下载/复制（Web）或保存到相册（小程序后续）'
    ],
    data: {
      input: ['renderedPan', 'piYu'],
      output: ['exportImageBlobOrDataUrl'],
      refs: ['WuZhaoPan', 'PiYu']
    },
    prdRefs: ['PRD 三-4 导出功能：长图分享（带二维码）', 'PRD 四-页面2 悬浮按钮']
  },
];

const stLearningAndSettings: Story[] = [
  {
    id: 'S-011',
    title: '学习模式：起卦教学 + 古籍库 + 案例库（信息架构占位）',
    module: '学习',
    page: '学习模式',
    priority: 'P3',
    status: 'todo',
    summary:
      '提供学习模式入口，包含：教学流程、古籍章节索引、经典占例列表（首版只做结构与占位内容）。',
    acceptanceCriteria: [
      '从首页底部快捷入口可进入学习模块（路由/页面占位）',
      '展示教学步骤（数字→五行→排盘）结构',
      '古籍库/案例库列表可浏览（静态占位数据）'
    ],
    data: {
      input: [],
      output: ['learningSections', 'bookChapters', 'caseList'],
      storage: ['静态 JSON（首版）']
    },
    prdRefs: ['PRD 三-5 学习模式', 'PRD 四-页面1 底部快捷入口']
  },
  {
    id: 'S-012',
    title: '免责声明与合规：首次使用弹窗 + 结果页固定提示',
    module: '设置',
    page: '全局',
    priority: 'P0',
    status: 'todo',
    summary:
      '按 PRD 要求提供免责声明：首次使用弹窗 + 结果页底部固定文案。',
    acceptanceCriteria: [
      '首次进入应用展示“仅供娱乐参考，切勿迷信”弹窗，并可勾选不再提示',
      '结果页底部固定显示“传统文化研究，非科学预测”提示',
      '用户选择记录本地保存'
    ],
    data: {
      input: ['firstRun: boolean'],
      output: ['dismissedDisclaimer: boolean'],
      storage: ['localStorage: dismissedDisclaimer']
    },
    prdRefs: ['PRD 合规：仅供娱乐参考/避免迷信风险（PRD 多处提及）']
  },
  {
    id: 'S-013',
    title: '无障碍与夜间体验：深色模式 + 色盲模式（占位）',
    module: '无障碍',
    page: '个人中心页',
    priority: 'P2',
    status: 'todo',
    summary:
      '按 PRD 要求支持深色模式与色盲模式（首版先提供设置入口与主题切换骨架）。',
    acceptanceCriteria: [
      '提供深色模式开关（设置页或个人中心）',
      '提供色盲模式开关（用图标辅助区分：⚡克、↗扶、↘抑）',
      '主题切换后关键文本对比度可读'
    ],
    data: {
      input: ['theme: light|dark', 'colorBlindMode: boolean'],
      output: ['UI theme state'],
      storage: ['localStorage: theme, colorBlindMode'],
      refs: ['ThemeSettings']
    },
    prdRefs: ['PRD 六-无障碍：深色模式/色盲模式']
  }
];

// =========================================================
// Export (flat array) + optional indexes
// =========================================================

/**
 * Stories 来自 PRD「三、核心功能」「四、页面结构」「六、界面设计要点」。
 * 目的：把 PRD 需求拆成可开发的任务单元，并显式列出所需数据与验收标准。
 */
export const stories: Story[] = [
  ...stDivination,
  ...stCalendarAndCalc,
  ...stVisualization,
  ...stInterpretation,
  ...stHistoryAndExport,
  ...stLearningAndSettings
];

export const storyBlocks = {
  divination: stDivination,
  calendarAndCalc: stCalendarAndCalc,
  visualization: stVisualization,
  interpretation: stInterpretation,
  historyAndExport: stHistoryAndExport,
  learningAndSettings: stLearningAndSettings
} as const;

