'use strict'
const $ = (x) => document.getElementById(x),
  canvas = $('stage'),
  ctx = canvas.getContext('2d', { alpha: false })
const source = new Image()
source.src = '/assets/map.png'
// 原图按宽 6000 的坐标系描点。盒子用左上角与宽高，路径按每个直角拐点记录。
const zones = [
  ['history', 14, 162, 933, 428, '历史坐标 · 平行类比', 'snow'],
  ['base', 14, 718, 933, 649, '既有范式（背景底座 · 固化已知探索）', 'violet'],
  ['steps', 1119, 162, 1254, 1205, '智能演进 · 单步决策与自主验收', 'blue'],
  ['parts', 1519, 279, 257, 644, '单步能力要素', 'blue'],
  ['human', 3042, 162, 1917, 1354, '人的转向 · 判断解放、认知外扩与价值锚点', 'jade'],
  ['heart', 4508, 225, 364, 1023, '核心判断与驱动', 'gold'],
  ['limit', 5138, 162, 847, 863, '价值信息与需求失效 · 反面约束', 'red'],
  ['value', 5185, 259, 290, 710, '价值信息（人类侧）', 'gold'],
]
const nodes = [
  ['muscle', 168, 242, 174, 77, '人力 · 畜力', 'snow'],
  ['drive', 433, 242, 150, 77, '大机器', 'snow'],
  ['labor', 715, 242, 198, 77, '手工 / 体力劳动', 'snow'],
  ['mind', 168, 436, 174, 77, '人的智力', 'blue'],
  ['ai', 433, 436, 150, 77, 'AI', 'blue', 1],
  ['brain', 715, 436, 198, 77, '智力劳动', 'blue', 1],
  ['context', 48, 825, 146, 66, '上下文', 'violet'],
  ['hall', 48, 1052, 146, 67, '幻觉风险', 'amber'],
  ['library', 48, 938, 146, 66, '知识库', 'violet'],
  ['ce', 346, 929, 195, 86, '上下文工程', 'violet', 1],
  ['prompt', 661, 798, 248, 94, '提示词|（预先写入要求）', 'violet'],
  ['skill', 661, 986, 248, 97, 'Skill|（固化已验证方法）', 'violet', 1],
  ['harness', 661, 1199, 248, 87, 'Harness 工程|（调度上下文与工具）', 'violet', 1],
  ['step', 1167, 575, 247, 109, '单步决策|（该先做什么）', 'blue', 1],
  ['know', 1550, 340, 194, 69, '知识', 'blue'],
  ['think', 1550, 450, 194, 69, '分析', 'blue'],
  ['plan', 1550, 560, 194, 69, '规划', 'blue'],
  ['tool', 1550, 670, 194, 68, '工具使用', 'blue', 1],
  ['assess', 1550, 779, 194, 69, '审美 · 评估', 'blue'],
  ['info', 1963, 326, 354, 106, '信息中的信息|（有痕逆推 · 旧信息增值）', 'blue'],
  ['software', 1963, 639, 354, 104, '一次性软件|（按任务需要主动编写）', 'blue'],
  ['easy', 2029, 853, 222, 78, '工具易得', 'blue', 1],
  ['next', 1550, 1034, 194, 77, '下一步|（执行本轮操作）', 'blue', 1],
  ['long', 1987, 1191, 308, 103, '长程任务|（自主验收与纠偏）', 'blue'],
  ['edge', 2604, 625, 311, 132, 'AI 能力边界|（持续外扩）', 'ice', 2],
  ['release', 3115, 277, 341, 106, '人的判断得到解放|（无需先掌握全部知识、方法和工具）', 'jade', 1],
  ['level', 3430, 515, 294, 99, '介入粒度自主|（宏观委派 ↔ 细节深追）', 'jade'],
  ['can', 3138, 784, 294, 97, '人的能力边界|（可以先于认知扩张）', 'jade', 1],
  ['try', 3724, 784, 233, 95, '探索与对照', 'jade'],
  ['curious', 3752, 997, 177, 75, '好奇心', 'gold'],
  ['learn', 4121, 784, 294, 97, '人的认知边界|（在实践中扩张）', 'jade', 1],
  ['goal', 4546, 277, 286, 106, '有效需求|（目标定义）', 'gold', 1],
  ['taste', 4546, 511, 286, 107, '验收品味|（好坏与取舍）', 'gold', 1],
  ['want', 4586, 1026, 206, 92, '雄心', 'gold', 2],
  ['person', 4521, 1342, 337, 107, '不断变化的人的价值', 'gold', 2],
  ['why', 5219, 330, 223, 66, '背景与动机', 'gold'],
  ['tacit', 5219, 430, 223, 66, '隐性知识', 'gold'],
  ['life', 5219, 530, 223, 66, '真实体验', 'gold'],
  ['like', 5219, 630, 223, 66, '隐性偏好', 'gold'],
  ['choice', 5219, 729, 223, 66, '价值取舍', 'gold'],
  ['feedback', 5219, 829, 223, 66, '有效反馈', 'gold'],
  ['lost', 5657, 544, 308, 125, '需求失效|（再强的模型也无从替你取舍）', 'red', 1],
]
// 每条记录依次表示起终点、标签、标签中点、颜色、线型和沿线各点。双向箭头只算一条路径。
const paths = [
  ['muscle', 'drive', '对应', 388.5, 254, 'snow', 'n', 349, 281, 426, 281],
  ['drive', 'labor', '部分替代', 649, 254, 'snow', '', 589, 281, 710, 281],
  ['mind', 'ai', '对应', 388.5, 447, 'blue', 'n', 349, 474, 426, 474],
  ['ai', 'brain', '重构', 649, 447, 'blue', '', 589, 474, 710, 474],
  ['brain', 'step', '逐步拆解', 982, 536, 'blue', '', 918, 474, 1033, 474, 1033, 605, 1161, 605],
  ['ce', 'context', '筛选整理', 258, 833, 'violet', '', 340, 947, 309, 947, 309, 858, 200, 858],
  ['ce', 'hall', '有助于降低', 253, 1059, 'amber', 'd', 352, 997, 309, 997, 309, 1085, 200, 1085],
  ['ce', 'library', '按需检索', 258, 945, 'violet', '', 340, 972, 200, 972],
  ['ce', 'harness', '融入', 547, 1123, 'violet', '', 546, 972, 596, 972, 596, 1243, 655, 1243],
  ['harness', 'skill', '按需加载', 846, 1138, 'violet', '', 785, 1194, 785, 1090],
  ['prompt', 'skill', '使用方式对照', 867, 936, 'violet', 'dn', 785, 899, 785, 980],
  ['prompt', 'step', '给出要求', 981, 768, 'violet', 'd', 915, 845, 1033, 845, 1033, 647, 1161, 647],
  ['skill', 'step', '提供方法', 1004, 1056, 'violet', '', 915, 1034, 1069, 1034, 1069, 667, 1161, 667],
  ['harness', 'long', '运行环境支撑', 1446, 1216, 'violet', '', 915, 1243, 1980, 1243],
  [
    'ce',
    'value',
    '上下文的重心，从实现知识转向价值信息',
    2872,
    1570,
    'violet',
    'd',
    427,
    1021,
    427,
    1599,
    5329,
    1599,
    5329,
    975,
  ],
  ['step', 'parts', '自主调动', 1467, 602, 'blue', '', 1421, 630, 1513, 630],
  ['parts', 'info', '知识·工具·规划', 1870, 352, 'blue', '', 1783, 379, 1957, 379],
  ['parts', 'software', '按需编写', 1870, 664, 'blue', '', 1783, 691, 1957, 691],
  ['software', 'info', '测出新信息', 2209, 532, 'blue', 'd', 2140, 633, 2140, 438],
  ['software', 'easy', '降低门槛', 2195, 794, 'blue', '', 2140, 749, 2140, 848],
  ['parts', 'next', '调用工具', 1708, 976, 'blue', '', 1648, 930, 1648, 1028],
  ['next', 'step', '返回结果', 1230, 899, 'blue', 'd', 1544, 1073, 1291, 1073, 1291, 690],
  ['next', 'long', '多步闭环', 1825, 1042, 'blue', '', 1751, 1073, 1879, 1073, 1879, 1218, 1980, 1218],
  ['easy', 'long', '自建验证工具', 2217, 1058, 'blue', 'd', 2140, 937, 2140, 1185],
  ['info', 'edge', '扩展认知维度', 2408, 515, 'ice', '', 2324, 379, 2482, 379, 2482, 654, 2598, 654],
  ['easy', 'edge', '能处理更多问题', 2350, 917, 'ice', '', 2258, 892, 2446, 892, 2446, 697, 2598, 697],
  ['long', 'edge', '拉长自主尺度', 2408, 1036, 'ice', '', 2300, 1243, 2482, 1243, 2482, 731, 2598, 731],
  ['edge', 'release', '承担更多实现工作', 2896, 508, 'jade', '', 2921, 691, 2973, 691, 2973, 330, 3109, 330],
  ['edge', 'person', '持续重塑', 3650, 1365, 'amber', 'd', 2759, 763, 2759, 1395, 4514, 1395],
  ['release', 'level', '执行与判断解耦', 3445, 457, 'jade', '', 3351, 390, 3351, 564, 3424, 564],
  ['release', 'can', '可以先做出来', 3149, 569, 'jade', '', 3234, 390, 3234, 778],
  ['release', 'goal', '精力投向', 4000, 304, 'gold', '', 3462, 330, 4539, 330],
  ['can', 'try', '跨出已知去实践', 3575, 805, 'jade', '', 3438, 833, 3717, 833],
  ['curious', 'try', '驱动尝试', 3897, 934, 'gold', '', 3841, 991, 3841, 885],
  ['try', 'learn', '从结果中习得', 4040, 805, 'jade', '', 3963, 833, 4115, 833],
  ['try', 'taste', '发现新的偏好', 4176, 534, 'gold', '', 3841, 778, 3841, 564, 4539, 564],
  ['learn', 'want', '拓展想象上限', 4420, 1041, 'amber', '', 4268, 887, 4268, 1072, 4579, 1072],
  [
    'can',
    'want',
    '重估可行性 · 重拾搁置的想法',
    3989,
    1157,
    'amber',
    '',
    3285,
    887,
    3285,
    1185,
    4689,
    1185,
    4689,
    1124,
  ],
  ['goal', 'taste', '双向塑造', 4748, 443, 'gold', 'b', 4689, 390, 4689, 505],
  ['want', 'goal', '牵引更大目标', 4818, 811, 'amber', 'd', 4798, 1072, 4894, 1072, 4894, 359, 4838, 359],
  ['heart', 'person', '共同锚定', 4749, 1292, 'amber', '', 4689, 1254, 4689, 1335],
  ['value', 'goal', '追问，明确目标', 5010, 304, 'gold', '', 5179, 330, 4838, 330],
  ['value', 'taste', '显化已有偏好', 5010, 537, 'gold', '', 5179, 564, 4838, 564],
  ['value', 'lost', '若缺失且无从推断', 5567, 575, 'red', 'd', 5482, 607, 5651, 607],
]
const palette = {
  blue: '#1865d2',
  ice: '#244baf',
  snow: '#52677a',
  violet: '#7749c8',
  jade: '#008377',
  gold: '#c47b10',
  amber: '#a7500d',
  red: '#d64940',
}

let audit = false
// 每一段保留原图坐标、视野宽度、俯仰与旋转角度、当前读到的节点和箭线。
const story = [
  [0, '单步决策', 1514, 548, 1500, 0.54, -0.016, 'steps step parts know think plan tool assess', [15]],
  [
    8,
    '验收结果决定下一步',
    1515,
    831,
    1250,
    0.56,
    0.029,
    'step parts tool assess next know think plan',
    [15, 20, 21],
  ],
  [
    17,
    '信息与软件',
    1946,
    593,
    1305,
    0.55,
    -0.025,
    'parts know plan tool info software think assess',
    [16, 17, 18],
  ],
  [24, '自建验证工具', 1929, 991, 1460, 0.54, 0.028, 'next software easy long', [19, 22, 23]],
  [31, '上下文工程', 397, 956, 1100, 0.41, -0.03, 'base context hall library ce', [5, 6, 7]],
  [
    37,
    '已验证的方法',
    493,
    1023,
    1230,
    0.49,
    0.025,
    'base ce prompt skill harness context hall library',
    [8, 9, 10, 5, 6, 7],
  ],
  [44, '要求和方法', 1054, 821, 1110, 0.42, -0.025, 'prompt skill step', [10, 11, 12]],
  [50, '运行环境', 1485, 1162, 1940, 0.37, -0.032, 'harness long next', [13, 22]],
  [57, '三路汇入', 2424, 856, 1800, 0.62, -0.015, 'info easy long edge', [24, 25, 26]],
  [65, '历史坐标', 480, 310, 1260, 0.32, -0.024, 'history muscle drive labor mind ai brain', [0, 1, 2, 3]],
  [74, '逐步拆解', 1024, 541, 1030, 0.45, 0.028, 'brain step', [4]],
  [79, '执行与判断', 3158, 535, 1570, 0.47, 0.023, 'human edge release level can', [27, 29, 30]],
  [86, '探索与对照', 3779, 903, 1580, 0.4, -0.022, 'can try curious learn', [32, 33, 34]],
  [
    93,
    '精力投向与新偏好',
    3974,
    525,
    2075,
    0.33,
    0.01,
    'release try heart goal taste learn',
    [31, 35, 38, 34],
  ],
  [
    103,
    '价值信息',
    5554,
    542,
    1510,
    0.53,
    -0.018,
    'limit value why tacit life like choice feedback lost',
    [43],
  ],
  [
    111,
    '主动追问',
    5000,
    598,
    1490,
    0.45,
    0.018,
    'heart goal taste value why tacit life like choice feedback',
    [41, 42],
  ],
  [
    117,
    '上下文重心迁移',
    2874,
    1443,
    1270,
    0.33,
    -0.012,
    'ce value why tacit life like choice feedback',
    [14],
  ],
  [138, '雄心的两条来路', 3974, 986, 1930, 0.34, -0.028, 'can learn want try', [36, 37, 32, 34]],
  [149, '双向塑造', 4704, 704, 1635, 0.52, 0.016, 'heart goal taste want', [38, 39]],
  [156, '共同锚定', 4711, 886, 2160, 0.57, -0.036, 'heart want person goal taste', [38, 39, 40]],
  [161, '持续重塑', 3749, 944, 2580, 0.41, 0.022, 'edge person heart want goal taste', [28, 40, 38, 39]],
  [172, '全图', 3000, 839, 6740, 0.28, -0.025, '', []],
]
const DURATION = 181,
  chapters = ['单步', '工具', '上下文', '边界', '历史', '人的判断', '价值信息', '长回线', '雄心', '全图']
const jumps = [4, 20, 36.03, 61, 69, 89, 107.53, 118.9, 143, 177]
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const lerp = (a, b, t) => a + (b - a) * t
function ease(v) {
  const t = clamp(v, 0, 1)
  return t * t * (3 - 2 * t)
}
const alpha = (c, a) =>
  c +
  Math.round(clamp(a, 0, 1) * 255)
    .toString(16)
    .padStart(2, '0')
const home = [3000, 815, 6610, 0.225, -0.017],
  plane = [3000, 812, 6350, 0, 0]
let W,
  H,
  D,
  T = 0,
  manual = null,
  playing = false,
  stamp = 0,
  ref = false,
  flat = false,
  drag = null,
  dirty = true
let beat = story[0],
  idx = 0,
  master = 0,
  enter = 0,
  exitTime = 0,
  measure = []
function vis(id, isEdge = false) {
  if (window.reading12?.active) return window.reading12.alphaFor(id, isEdge)
  if (audit) return 1
  const has = (r) => r && (isEdge ? r[8].includes(id) : r[7].split(' ').includes(id))
  let q = has(beat) ? 1 : 0
  if (enter < 1) q = lerp(has(story[idx - 1]) ? 1 : 0, q, enter)
  if (exitTime > 0) q = lerp(q, has(story[idx + 1]) ? 1 : 0, exitTime)
  // 长距离移动时保留经过区域的真实地标，辅助判断方位。
  let field = 0
  for (const [a, b] of [
    [29.7, 32.4],
    [63.7, 66.4],
    [77.5, 80.3],
    [115.2, 137.1],
    [137.35, 139.3],
    [159.6, 171.5],
  ]) {
    field = Math.max(field, 0.29 * ease((T - a) / 0.92) * ease((b - T) / 0.92))
  }
  if (!manual && !master && T >= 30.64 && T < 36.59) {
    const route = isEdge ? id : { context: 5, library: 7, hall: 6 }[id]
    if ([5, 6, 7].includes(route)) {
      const start = traces[route][0][0]
      const amount = ease((T - start + (isEdge ? 0.31 : -0.15)) / (isEdge ? 0.52 : 0.74))
      q *= amount
    }
  }
  if (!manual && !isEdge && id === 'lost' && T >= 103 && T < 107.39) q *= ease((T - 105.99) / 0.83)
  if (id === 'history' && T < 64.5) return 0
  if (
    T < 64.5 &&
    ((isEdge && id < 5) || (!isEdge && ['muscle', 'drive', 'labor', 'mind', 'ai', 'brain'].includes(id)))
  )
    field = 0
  return Math.max(q, master, field)
}
// 运镜在同一张图上连续完成。位置、视野宽度、俯仰、偏航分别插值，转折处保留折线原貌。
function along(a, t) {
  if (t <= a[0][0]) return a[0].slice(1)
  if (t >= a.at(-1)[0]) return a.at(-1).slice(1)
  const i = a.findLastIndex((k) => t >= k[0]),
    p = a[i],
    q = a[i + 1],
    dt = q[0] - p[0],
    v = (t - p[0]) / dt
  return p.slice(1).map((x, k) => {
    const d = k + 1
    const slope = (j) => (a[j + 1][d] - a[j][d]) / (a[j + 1][0] - a[j][0])
    function rate(j) {
      if (!j || j === a.length - 1) return 0
      const m = slope(j - 1),
        n = slope(j)
      return m * n > 0 ? (2 * m * n) / (m + n) : 0
    }
    return lerp(x, q[d], ease(v)) + dt * v * (1 - v) * ((1 - v) * rate(i) - v * rate(i + 1))
  })
}
// 一段运镜先认出源节点，沿线出发，水平段读文字，入弯后留出终点。
const keys = [
  [0, 1514, 548, 1500, 0.54, -0.016],
  [5, 1516, 550, 1448, 0.51, -0.014],
  [8.5, 1610, 749, 1300, 0.57, 0.028],
  [10.9, 1560, 870, 1200, 0.48, 0.032],
  [12.5, 1460, 899, 1050, 0.41, 0.035],
  [14.5, 1404, 778, 1110, 0.46, 0.006],
  [15.8, 1346, 636, 1120, 0.5, -0.021],
  [18, 1946, 593, 1305, 0.55, -0.025],
  [22, 1954, 588, 1260, 0.52, -0.027],
  [25, 1980, 867, 1325, 0.5, 0.016],
  [27.3, 1929, 991, 1460, 0.54, 0.028],
  [29.5, 1983, 1103, 1400, 0.5, 0.01],
  [31, 1167, 982, 2650, 0.32, -0.006],
  [32.5, 397, 956, 1100, 0.41, -0.03],
  [35.5, 401, 956, 1055, 0.39, -0.03],
  [38, 493, 1023, 1230, 0.49, 0.025],
  [42, 508, 1016, 1200, 0.47, 0.025],
  [45, 1054, 821, 1110, 0.42, -0.025],
  [48.1, 1068, 818, 1090, 0.41, -0.024],
  [50.8, 962, 1150, 1065, 0.49, 0.039],
  [52, 1050, 1195, 1250, 0.51, 0.046],
  [53.6, 1485, 1162, 1870, 0.37, -0.032],
  [55.7, 2005, 1145, 1180, 0.39, -0.047],
  [58.6, 2424, 856, 1800, 0.62, -0.015],
  [61.2, 2431, 858, 1750, 0.6, -0.008],
  [63.4, 2480, 842, 1830, 0.56, 0.01],
  [65, 1462, 599, 3950, 0.35, 0.015],
  [66.6, 480, 310, 1260, 0.32, -0.024],
  [72, 490, 313, 1235, 0.31, -0.025],
  [75, 1024, 541, 1030, 0.45, 0.028],
  [77.4, 1141, 567, 1020, 0.43, 0.025],
  [79, 2144, 580, 3410, 0.28, 0.006],
  [80.55, 3158, 535, 1570, 0.47, 0.023],
  [83.6, 3172, 539, 1510, 0.44, 0.019],
  [86.9, 3650, 844, 1560, 0.48, -0.024],
  [89.6, 3779, 903, 1580, 0.4, -0.022],
  [91.7, 3901, 859, 1570, 0.41, -0.028],
  [93.9, 3496, 446, 1340, 0.43, -0.07],
  [95.7, 3950, 497, 1900, 0.34, -0.01],
  [97.9, 3974, 525, 2075, 0.33, 0.01],
  [100.8, 4475, 481, 1220, 0.45, 0.039],
  [102, 4610, 488, 1030, 0.45, 0.04],
  [104.6, 5554, 616, 1664, 0.49, -0.018],
  [109.4, 5546, 616, 1661, 0.458, -0.015],
  [112, 5000, 609, 1648, 0.45, 0.018],
  [115.1, 5017, 609, 1648, 0.41, 0.02],
  [117, 2850, 771, 6310, 0.26, 0.003],
  [118.9, 485, 990, 1100, 0.42, -0.041],
  [119.65, 482, 1034, 1030, 0.5, -0.036],
  [121.5, 618, 1450, 1460, 0.62, -0.1],
  [123.6, 1690, 1461, 2010, 0.62, -0.081],
  [125.9, 2760, 1455, 1840, 0.45, -0.029],
  [127.65, 2874, 1450, 1590, 0.33, -0.012],
  [129, 3000, 1457, 1770, 0.4, 0.019],
  [131.2, 4230, 1466, 2050, 0.61, 0.071],
  [133.2, 5108, 1446, 1450, 0.6, 0.09],
  [134.8, 5300, 941, 1130, 0.48, 0.031],
  [136.3, 5335, 615, 1665, 0.37, -0.013],
  [137.2, 5332, 612, 1669, 0.38, -0.009],
  [138.22, 4312, 779, 2900, 0.29, -0.025],
  [139.5, 3288, 899, 1260, 0.47, -0.04],
  [140.5, 3359, 1010, 1160, 0.42, -0.06],
  [142.4, 3838, 1122, 1660, 0.46, -0.021],
  [143.5, 3974, 986, 1930, 0.34, -0.028],
  [145, 4122, 973, 1850, 0.36, -0.02],
  [147, 4540, 1000, 1130, 0.43, 0.026],
  [149.3, 4710, 933, 1230, 0.49, 0.035],
  [151.6, 4704, 704, 1635, 0.52, 0.016],
  [153.6, 4755, 508, 1280, 0.48, -0.018],
  [155, 4700, 458, 1120, 0.43, -0.03],
  [157.6, 4711, 886, 2160, 0.57, -0.036],
  [158.6, 4711, 886, 2120, 0.55, -0.036],
  [159.4, 4689, 1192, 1700, 0.46, -0.031],
  [161, 3744, 996, 3330, 0.35, -0.012],
  [162.45, 2776, 788, 1330, 0.5, -0.018],
  [163.1, 2843, 908, 1580, 0.58, -0.025],
  [164.9, 3070, 1280, 1780, 0.58, -0.059],
  [166.6, 3749, 944, 2580, 0.41, 0.022],
  [168.3, 4046, 1155, 2260, 0.41, 0.039],
  [170.4, 4563, 1290, 1420, 0.42, 0.025],
  [171.25, 4584, 1316, 1360, 0.42, 0.021],
  [174.4, 3000, 839, 6740, 0.28, -0.025],
  [180.8, ...home],
]
function camera(t) {
  return along(keys, t)
}
// 线条随摄影机在地图上前进。每段实线、虚线及箭头仍沿原有折点。
const traces = {
  5: [
    [31.49, 0],
    [32.65, 1],
  ],
  7: [
    [32.86, 0],
    [33.98, 1],
  ],
  6: [
    [34.24, 0],
    [35.78, 1],
  ],
  8: [
    [37.35, 0],
    [38.85, 1],
  ],
  9: [
    [39.03, 0],
    [40.66, 1],
  ],
  43: [
    [105.36, 0],
    [106.72, 1],
  ],
  41: [
    [111.59, 0],
    [113.25, 1],
  ],
  42: [
    [113.26, 0],
    [114.65, 1],
  ],
  20: [
    [8.1, 0],
    [10.2, 1],
  ],
  21: [
    [10.25, 0],
    [11.9, 0.4],
    [14.45, 1],
  ],
  13: [
    [50.6, 0],
    [53.55, 0.56],
    [55.65, 1],
  ],
  31: [
    [93.2, 0],
    [96.3, 0.46],
    [100.25, 1],
  ],
  14: [
    [118.85, 0],
    [121.25, 578 / 6104],
    [123.6, 1770 / 6104],
    [126, 2875 / 6104],
    [127.65, 3025 / 6104],
    [129.05, 3210 / 6104],
    [131.25, 4418 / 6104],
    [133.3, 5480 / 6104],
    [135.22, 1],
  ],
  37: [
    [138.97, 0],
    [140.65, 0.169],
    [143.62, 0.566],
    [146.26, 1],
  ],
  39: [
    [149, 0],
    [150.7, 0.1],
    [153.7, 1],
  ],
  28: [
    [162.3, 0],
    [164.67, 632 / 2387],
    [166.35, 0.615],
    [170.02, 1],
  ],
}
function progress(i) {
  return window.reading12?.active || !traces[i] || audit || manual || master ? 1 : along(traces[i], T)[0]
}
let view = home,
  scale = 1,
  focal = 1,
  cy = 1,
  sy = 0,
  ca = 1,
  sa = 0
let shiftPanel = 0,
  stretchReading = 1,
  pad12 = 0,
  tourScale12 = 0
function proj(x, y, z = 0) {
  const dx = (x - view[0]) * scale,
    dy = (y - view[1]) * scale,
    U = ca * dx - sa * dy,
    V = sa * dx + ca * dy
  const mul = focal / Math.max(focal * 0.18, focal - (V * sy + z * scale * cy))
  return [
    (W - shiftPanel) * 0.5 + stretchReading * U * mul,
    H * 0.5 - pad12 + (V * cy - z * scale * sy) * mul,
    mul * scale,
  ]
}
function poly(points, fill, stroke, weight = 1, dashed = [], close = true) {
  ctx.beginPath()
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  if (close) ctx.closePath()
  if (fill) {
    ctx.fillStyle = fill
    ctx.fill()
  }
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = weight
    if (dashed.length) ctx.setLineDash(dashed)
    ctx.stroke()
    if (dashed.length) ctx.setLineDash([])
  }
}
function glow(x, y, r, c, op) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, alpha(c, op))
  g.addColorStop(0.38, alpha(c, op * 0.38))
  g.addColorStop(1, alpha(c, 0))
  ctx.fillStyle = g
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r)
}
function words(s, x, y, z, size, c, weight = 450, align = 'center', width = 500) {
  const p = proj(x, y, z)
  if (p[0] < -width * p[2] || p[0] > W + width * p[2] || p[1] < -80 || p[1] > H + 80) return
  if (shiftPanel) {
    const title = size >= 23.5 || weight >= 570
    const cap = title ? 16.7 : 13.8
    const sizeScreen = Math.min(51, Math.max(cap, size * p[2]))
    const maxWidth = Math.max(24, width * stretchReading * p[2])
    ctx.save()
    ctx.translate(p[0], p[1])
    ctx.rotate(view[4])
    ctx.textAlign = align
    ctx.textBaseline = 'middle'
    ctx.fillStyle = c
    ctx.font = weight + ' ' + sizeScreen + 'px -apple-system,"PingFang SC","Microsoft YaHei",sans-serif'
    const span = Math.min(maxWidth, ctx.measureText(s).width)
    ctx.fillText(s, 0, 0.4, maxWidth)
    let edge = align === 'left' ? p[0] : p[0] - span * 0.5
    measure.push([s, edge, p[1] - sizeScreen * 0.5, edge + span, p[1] + sizeScreen * 0.5, sizeScreen])
    ctx.restore()
    return
  }
  const a = proj(x + 1, y, z),
    b = proj(x, y + 1, z)
  ctx.save()
  ctx.transform(a[0] - p[0], a[1] - p[1], b[0] - p[0], b[1] - p[1], p[0], p[1])
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  ctx.fillStyle = c
  ctx.font =
    weight + ' ' + size + "px -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif"
  ctx.fillText(s, 0, 0.5, width)
  if (ctx.globalAlpha > 0.9) {
    const span = Math.min(width, ctx.measureText(s).width) * Math.hypot(a[0] - p[0], a[1] - p[1]),
      height = size * Math.hypot(b[0] - p[0], b[1] - p[1])
    const left = align === 'center' ? p[0] - span / 2 : p[0]
    measure.push([s, left, p[1] - height / 2, left + span, p[1] + height / 2, height])
  }
  ctx.restore()
}
function slab(x, y, w, h, r, z) {
  return [
    [x + r, y],
    [x + w - r, y],
    [x + w, y + r],
    [x + w, y + h - r],
    [x + w - r, y + h],
    [x + r, y + h],
    [x, y + h - r],
    [x, y + r],
  ].map((p) => proj(...p, z))
}
function floor() {
  const base = ctx.createLinearGradient(0, 0, 0, H)
  base.addColorStop(0, '#f9faf5')
  base.addColorStop(0.4, '#f7f7ef')
  base.addColorStop(1, '#e8eee8')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, W, H)
  if (ref && source.complete && source.naturalWidth) {
    const q = proj(0, 0)
    ctx.drawImage(source, q[0], q[1], 6000 * scale, 1613 * scale)
    return
  }
  glow(0.18 * W, 0.4 * H, 0.6 * W, '#afdeff', 0.29)
  glow(0.77 * W, 0.18 * H, 0.58 * W, '#fff2c9', 0.54)
  const pitch = 90
  for (let y = -1000; y <= 2750; y += pitch) {
    poly([proj(-2000, y, -65), proj(7900, y, -65)], null, '#40728815', 0.65, [], false)
  }
  for (let x = -2000; x <= 8000; x += pitch) {
    poly([proj(x, -1000, -65), proj(x, 2750, -65)], null, '#40728815', 0.65, [], false)
  }
  if (!flat)
    for (let side of [-1, 1])
      for (let i = 0; i < 25; i++) {
        const a = []
        for (let x = -1400; x < 7300; x += 32) {
          let y =
            (side > 0 ? 1670 : 28) +
            side * (i * 24 + 64 * Math.sin(x * 0.003 + i * 0.071) + 24 * Math.cos(x * 0.006 + i * 0.087))
          a.push(proj(x, y, -57 + 21 * Math.sin(x * 0.009 + i * 0.15)))
        }
        poly(a, null, alpha(side > 0 ? '#3a7c87' : '#6c8496', 0.23 - i * 0.008), 0.7, [], false)
      }
}
function group(g) {
  const [id, x, y, w, h, name, key] = g,
    c = palette[key],
    k = proj(x + w / 2, y + h / 2)[2]
  const inset = ['parts', 'value', 'heart'].includes(id),
    p = slab(x, y, w, h, inset ? 15 : 38, 0)
  if (p.every((a) => a[0] < -20) || p.every((a) => a[0] > W + 20)) return
  ctx.save()
  ctx.globalAlpha = vis(id)
  if (!ctx.globalAlpha) {
    ctx.restore()
    return
  }
  const l = ctx.createLinearGradient(p[0][0], p[0][1], p[4][0], p[4][1])
  l.addColorStop(0, alpha(c, inset ? 0.095 : 0.051))
  l.addColorStop(0.72, '#fffef8a1')
  l.addColorStop(1, alpha(c, 0.087))
  poly(p, l, alpha(c, 0.59), Math.max(0.75, k * 1.6), [k * 15, k * 10])
  {
    poly([proj(x + 18, y + 21), proj(x + 18, y + 39)], null, c, Math.max(1, 3 * k), [], false)
    words(
      name,
      x + 31,
      y + (shiftPanel && id === 'heart' ? Math.min(22, 36 - 11.4 / k) : 30),
      1,
      20.4,
      c,
      580,
      'left',
      w - 47,
    )
  }
  ctx.restore()
}
function wire(e, i) {
  let [a, b, name, cx, cy, key, kind, ...xy] = e,
    c = palette[key],
    p = []
  for (let j = 0; j < xy.length; j += 2) p.push(proj(xy[j], xy[j + 1], 3))
  if (p.every((a) => a[0] < -2) || p.every((a) => a[0] > W + 2)) return

  const s = p[0][2],
    weight = vis(i, true)
  if (!weight) return
  let width = clamp(2.5 * s, 1, 5)
  ctx.save()
  ctx.globalAlpha = weight
  const f = progress(i),
    dashed = kind.includes('d') ? [13 * s, 11 * s] : []
  if (f < 1 && weight > 0.3) {
    // 以原图距离计算行进量，转弯时连续投影，保持线宽和原图箭头方向。
    poly(p, null, alpha(c, 0.17), width, dashed, false)
    const ds = []
    for (let j = 2; j < xy.length; j += 2) ds.push(Math.hypot(xy[j] - xy[j - 2], xy[j + 1] - xy[j - 1]))
    let rest = ds.reduce((m, n) => m + n, 0) * f
    const traced = [p[0]]
    for (let j = 0; j < ds.length; j++) {
      if (rest <= ds[j]) {
        const v = rest / ds[j]
        traced.push(proj(lerp(xy[j * 2], xy[j * 2 + 2], v), lerp(xy[j * 2 + 1], xy[j * 2 + 3], v), 3))
        break
      }
      rest -= ds[j]
      traced.push(p[j + 1])
    }
    p = traced
  }
  poly(p, null, alpha(c, 0.14), width * 2.65, [], false)
  poly(p, null, alpha(c, 0.95), width, kind.includes('d') ? [13 * s, 11 * s] : [], false)
  function arr(u, v) {
    let angle = Math.atan2(v[1] - u[1], v[0] - u[0]),
      len = clamp(v[2] * 21, 4.6, 45)
    const side = (theta) => [v[0] - len * Math.cos(angle + theta), v[1] - len * Math.sin(angle + theta)]
    poly([side(-0.38), v, side(0.38)], null, c, width * 1.06, [], false)
  }
  if (!kind.includes('n') && (f > 0.001 || weight <= 0.3)) arr(p.at(-2), p.at(-1))
  if (kind.includes('b')) arr(p[1], p[0])

  const size = [1, 3, 5, 6, 7, 8, 10, 20, 21, 23, 25, 43].includes(i)
    ? 17.3
    : i === 28
      ? 26
      : i === 14
        ? 26
        : [13, 31, 35, 37].includes(i)
          ? 24
          : [24, 26, 34, 36, 38].includes(i)
            ? 21.2
            : 18.9
  if (f < 1 && weight > 0.3)
    ctx.globalAlpha = weight * ease((f - ([6, 43].includes(i) ? 0.044 : 0.24)) / 0.19)
  if (name) words(name, cx, cy, 4, size, ['gold', 'amber'].includes(key) ? '#a65a0a' : c, 515)
  ctx.restore()
}
function node(n) {
  const [id, x, y, w, h, text, key, level = 0] = n,
    c = palette[key],
    a = vis(id)
  if (a < 0.01) return
  const active = !window.reading12?.active || window.reading12.isFocus(id),
    depth = flat ? 2 : [8, 12, 16][level] * a,
    mid = proj(x + w * 0.5, y + h * 0.5, depth),
    k = mid[2]
  if (
    mid[0] + w * k * stretchReading < 0 ||
    mid[0] - w * k * stretchReading > W ||
    mid[1] + h * k < 0 ||
    mid[1] - h * k > H
  )
    return
  const b = slab(x, y, w, h, 11, 0),
    f = slab(x, y, w, h, 11, depth)
  ctx.save()
  ctx.globalAlpha = a
  if (!flat) {
    const shade = slab(x + depth * 0.45, y + depth * 0.68, w, h, 11, -3)
    ctx.shadowColor = '#3653644f'
    ctx.shadowOffsetX = 2 * D
    ctx.shadowOffsetY = 5 * D
    ctx.shadowBlur = 8 * D
    poly(shade, '#40516623')
    ctx.shadowColor = 'transparent'
    poly(b, '#d9e2df')
    for (let j = 1; j <= 6; j++) {
      let z = (j + 1) % 8
      let side = [b[j], b[z], f[z], f[j]]
      poly(side, j === 4 ? '#ccd6d5' : '#e2e6df')
      poly(side, alpha(c, j === 4 ? 0.26 : 0.17), alpha(c, 0.19), 0.48)
    }
    poly(b, null, alpha(c, 0.42), clamp(0.9 * k, 0.5, 2))
  }
  const g = ctx.createLinearGradient(f[0][0], f[0][1], f[4][0], f[4][1])
  let strong = window.reading12?.active
    ? active
    : level === 2 || (active && ['step', 'software', 'learn', 'want', 'goal', 'next'].includes(id))
  g.addColorStop(0, '#ffffff')
  g.addColorStop(0.69, '#fbfcfa')
  g.addColorStop(1, alpha(c, 0.17))
  poly(f, '#f7fcf8')
  poly(f, g, alpha(c, 0.86), clamp((level === 2 ? 3 : 1.55) * k, 0.9, 4))
  if (window.reading12?.active && active) poly(f, alpha(c, 0.198), alpha(c, 0.97), clamp(3.15 * k, 2.1, 4.1))
  else if (strong) poly(f, alpha(c, 0.18))
  else if (active || audit || master > 0.3) poly(f, alpha(c, 0.06))
  poly(
    [f[7], f[0], [lerp(f[0][0], f[1][0], 0.35), lerp(f[0][1], f[1][1], 0.35)]],
    null,
    '#ffffffea',
    clamp(2 * k, 0.8, 3),
    [],
    false,
  )
  const [main, sub] = text.split('|')
  let tx = x + w / 2,
    ty = y + h / 2
  if (audit || active || window.reading12?.active) {
    const line2 = playing && !audit && !window.reading12?.active ? null : sub
    const above = shiftPanel ? Math.max(13, 8.25 / k) : 13,
      below = shiftPanel ? Math.max(15, 8.05 / k) : 15
    ctx.globalAlpha = audit ? 1 : a
    const ink = ['gold', 'amber'].includes(key)
      ? '#743b0a'
      : key === 'jade'
        ? '#00544c'
        : key === 'violet'
          ? '#593395'
          : key === 'red'
            ? '#a32d27'
            : '#143956'
    words(
      main,
      tx,
      ty - (line2 ? above : 0),
      depth + 0.35,
      level === 2 ? 26 : 23.5,
      ink,
      580,
      'center',
      w - 18,
    )
    if (line2) words(sub, tx, ty + below, depth + 0.35, level === 2 ? 21 : 19.2, ink, 440, 'center', w - 12)
  }
  ctx.restore()
}
function draw() {
  shiftPanel = window.reading12?.frameWidth() || 0
  stretchReading = window.reading12?.gain || 1
  measure = []
  idx = story.findLastIndex((r) => r[0] <= T)
  beat = story[idx]
  const remaining = (story[idx + 1]?.[0] || DURATION) - T
  enter = idx ? ease((T - beat[0] + 0.6) / 1.2) : 1
  exitTime = idx < story.length - 1 ? ease((0.6 - remaining) / 1.2) : 0
  master = ease((T - 171.2) / 3.0)
  document.body.classList.toggle('verify', audit)
  view = [...(manual || camera(T))]
  if (flat || ref) {
    view[3] = 0
    view[4] = 0
  }
  focal = 1.43 * W
  cy = Math.cos(view[3])
  sy = Math.sin(view[3])
  ca = Math.cos(view[4])
  sa = Math.sin(view[4])
  pad12 = shiftPanel ? 22 : ref || audit ? 0 : 29
  const available12 = Math.max(313, H - (H < 700 ? 184 : 205))
  tourScale12 = shiftPanel || ref || audit ? Math.min(W, H * 0.87 * 2.47) : Math.min(W, available12 * 2.076)
  scale = tourScale12 / view[2]
  document.body.classList.toggle('travel', playing)
  ctx.setTransform(D, 0, 0, D, 0, 0)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  floor()
  if (!ref) {
    zones.forEach(group)
    if (vis('history')) {
      ctx.save()
      ctx.globalAlpha = vis('history')
      words('前两次', 43, 269, 1, 18.8, palette.snow, 500, 'left')
      words('工业革命', 43, 292, 1, 18.8, palette.snow, 500, 'left')
      words('本次', 43, 463, 1, 18.8, palette.blue, 500, 'left')
      words('AI 变革', 43, 486, 1, 18.8, palette.blue, 500, 'left')
      for (let seg of [
        [168, 450],
        [624, 913],
      ])
        poly(
          seg.map((x) => proj(x, 379, 1)),
          null,
          '#799bc293',
          Math.max(0.8, scale * 1.5),
          [12 * scale, 13 * scale],
          false,
        )
      words('// 类比对照 //', 533, 376, 1, 18.5, palette.snow)
      ctx.restore()
    }
    paths.forEach(wire)
    nodes.forEach(node)
    if (vis('history') && !window.reading12?.active) {
      ctx.save()
      ctx.globalAlpha = vis('history')
      words('AI 的下一步：智能边界与人的判断', 14, 38, 0, 40, '#132e43', 530, 'left', 780)
      words('逻辑拓扑图 · 节点为概念，连线为关系', 14, 80, 0, 20.5, '#556b7a', 460, 'left')
      ctx.restore()
    }
  }
  $('now').textContent = T.toFixed(1).padStart(5, '0')
  $('scrub').value = T
  $('status').textContent = ref
    ? '原图核对　·　滚轮可放大'
    : audit
      ? '工程核对　/　42 个节点　·　44 条连线　·　8 个分组'
      : beat[1]
  $('play').textContent = playing ? 'Ⅱ　暂停' : T >= 180.99 ? '▶　重新播放' : '▶　沿线漫游'
  $('fit').textContent = audit ? '返回放映' : '核对全图'
  $('ref').classList.toggle('active', ref)
  $('flat').classList.toggle('active', flat)
  $('ref').textContent = ref ? '回到重绘' : '核对原图'
  $('flat').textContent = flat ? '立体视角' : '正俯视'
  window.reading12?.status()
}
function ground12(x, y) {
  const screenY = y - H * 0.5 + pad12
  const dy = screenY / Math.max(0.11, cy + (screenY * sy) / focal)
  const dx = ((x - (W - shiftPanel) * 0.5) * (1 - (dy * sy) / focal)) / stretchReading
  return [dx, dy]
}
function res() {
  W = innerWidth
  H = innerHeight
  D = Math.min(2.15, Math.max(W > 1680 ? 1 : 1.35, devicePixelRatio || 1))
  canvas.width = W * D
  canvas.height = H * D
  dirty = true
}
function stop() {
  playing = false
  dirty = true
}
function seek(t) {
  stop()
  audit = false
  ref = flat = false
  manual = null
  T = +t
  dirty = true
}
function run() {
  if (playing) {
    stop()
    return
  }
  if (audit || manual || T >= 180.99) T = 0
  seek(T)
  stamp = performance.now() - 1000 * T
  playing = true
  document.body.classList.remove('reveal')
}
function overview() {
  stop()
  if (audit) {
    seek(0)
    return
  }
  audit = true
  T = 0
  manual = [...home]
  flat = ref = false
}
$('play').onclick = run
$('fit').onclick = overview
$('scrub').oninput = (e) => seek(e.target.value)
$('flat').onclick = () => {
  stop()
  manual = [...view]
  ref = false
  flat = !flat
  if (!flat) {
    manual[3] = 0.38
    manual[4] = -0.055
  }
  if (manual[2] > 6000) manual = flat ? [...plane] : [...home]
}
$('ref').onclick = () => {
  stop()
  if (!ref) {
    if (!flat) manual = [...plane]
    flat = ref = true
  } else {
    ref = false
    flat = true
    manual = [...view]
  }
}
$('wide').onclick = () =>
  document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
document.onfullscreenchange = () => {
  $('wide').textContent = document.fullscreenElement ? '退出全屏' : '全屏'
}
$('clean').onclick = () => {
  document.body.classList.add('clean')
  dirty = true
  $('tip').style.opacity = 0.9
  setTimeout(() => ($('tip').style.opacity = 0), 1900)
}
canvas.addEventListener('pointerdown', (e) => {
  if (document.body.classList.contains('clean')) {
    document.body.classList.remove('clean')
    dirty = true
    $('tip').style.opacity = 0
    return
  }
  stop()
  manual = [...view]
  drag = [e.clientX, e.clientY, view[0], view[1]]
  canvas.setPointerCapture(e.pointerId)
})
canvas.addEventListener('pointermove', (e) => {
  if (!drag) return
  const from12 = ground12(drag[0], drag[1]),
    to12 = ground12(e.clientX, e.clientY)
  let x = (from12[0] - to12[0]) / scale,
    y = (from12[1] - to12[1]) / scale
  manual[0] = clamp(drag[2] + x * ca + y * sa, -80, 6080)
  manual[1] = clamp(drag[3] - x * sa + y * ca, -50, 1680)
  dirty = true
})
canvas.onpointerup = canvas.onpointercancel = () => (drag = null)
canvas.ondblclick = () => {
  stop()
  ref = flat = false
  manual = audit ? [...home] : null
}
canvas.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault()
    stop()
    manual = [...view]
    const span = clamp(view[2] * Math.exp(e.deltaY * 0.0015), 420, 7600),
      a = (1 - span / view[2]) / scale
    const [px12, py12] = ground12(e.clientX, e.clientY)
    let dx = px12 * a,
      dy = py12 * a
    manual[0] = clamp(view[0] + dx * ca + dy * sa, -80, 6080)
    manual[1] = clamp(view[1] - dx * sa + dy * ca, -50, 1680)
    manual[2] = span
  },
  { passive: false },
)
chapters.forEach((x, i) => {
  const btn = document.createElement('button')
  btn.textContent = x
  btn.onclick = () => {
    seek(jumps[i])
    if (x === '长回线') run()
  }
  $('ch').appendChild(btn)
})
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault()
    run()
  }
  if (e.key === 'Escape') {
    document.body.classList.remove('clean')
    dirty = true
  }
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault()
    seek(clamp(T + (e.key === 'ArrowRight' ? 1 : -1), 0, 181))
  }
})
let tmr
window.addEventListener('pointermove', () => {
  if (playing) {
    clearTimeout(tmr)
    document.body.classList.add('reveal')
    tmr = setTimeout(() => document.body.classList.remove('reveal'), 1100)
  }
})
window.addEventListener('resize', res)
source.onload = () => (dirty = true)
function tick(now) {
  if (playing) {
    T = clamp((now - stamp) / 1000, 0, 181)
    dirty = true
    if (T >= 181) stop()
  }
  if (dirty) {
    draw()
    dirty = false
  }
  requestAnimationFrame(tick)
}
res()
seek(0)
requestAnimationFrame(tick) // 正片里不插入操作控件。打开配套地图时依据片内秒数找到概念，并沿真实连线继续查阅。

;(() => {
  const { sections, index, tour, guide } = {
    sections: [
      ['提示与上下文', 'prompt context library ce hall skill harness'],
      ['决策与验收', 'step know think plan tool assess parts next'],
      ['工具和长程任务', 'info software easy long edge'],
      ['历史类比', 'muscle drive labor mind ai brain'],
      ['人的判断', 'release level can try curious learn'],
      ['价值信息与需求', 'value why tacit life like choice feedback lost'],
      ['目标与雄心', 'goal taste want heart person'],
    ],
    index: {
      prompt: {
        body: '一段话里有机库、暴风雨和抱拳。镜头里的机甲该有多大、多重，这些感受还要再往下想。',
        at: 0.6666666666666666,
      },
      context: {
        body: '再试一次灯，模型得看到新的渲染图，还要记得原本想要什么效果。',
        at: 214.70833333333337,
      },
      library: { body: '需要看装甲怎么连接时，可以有针对性地取回结构图和参考资料。', at: 318.75 },
      ce: { body: '试灯时拿两张图对照，查动作时看相对位置。每一步都要选对信息和工具。', at: 305.625 },
      hall: { body: '问两只手从哪一帧开始滑，直接拿测量结果核对，模型就少了一次凭空猜测。', at: 305.625 },
      skill: {
        body: '把检查双手接触的办法存下来。以后再拍类似动作，就有一套验证过的做法可以调用。',
        at: 321.0833333333333,
      },
      harness: {
        body: '模型决定换灯位，Harness 把指令交给渲染工具。图出来后，Harness 把新图、原先的拍摄要求、参考图和可用工具一起交给模型，供下一轮判断。',
        at: 211.375,
      },
      step: {
        body: '需求里只说了片尾要抱拳。把这格分镜提前试，能避免肩甲装好以后再拆掉重做。步骤没写明，先做什么、用哪件工具，就得由模型自己选。',
        at: 92.625,
      },
      know: {
        body: '模型从“力量感”想到摄影构图。特写里很难看出实物有多大，一支熟悉的铅笔就能给人参照。到了机库，模型选了观众熟悉、又适合出现在机甲脚边的楼梯。',
        at: 46.375,
      },
      think: {
        body: '同样三格分镜，拍一台玩具也成立。想拍出巨型机甲的力量感，还得让大小有参照、动作有分量。',
        at: 36.083333333333336,
      },
      plan: {
        body: '成片把抱拳排在最后，制作时却值得先试。手臂能抬多高，会影响肩甲的外形。先验证这一点，能省下一次返工。',
        at: 64.08333333333333,
      },
      tool: {
        body: '先用动画工具播放动作。想知道上臂方向变了多少，再用肩和肘的坐标写一个测量程序。',
        at: 86.41666666666667,
      },
      assess: {
        body: '两张图都渲染成功，水痕也都看得见。一张的肩甲太亮，另一张让人一眼看见面镜。模型把画面和拍摄要求放在一起比，才知道哪版可以用。',
        at: 249,
      },
      parts: {
        body: '机械知识让模型想到肩甲会限制动作。它分析了这个风险，决定先试关节，再用工具跑一遍，看看两只手能不能接稳。',
        at: 73.04166666666667,
      },
      next: {
        body: '水痕看得清，肩甲却抢了面镜的光。模型让工具收窄光束，拿到新图再验两件事。面镜还醒目吗？水痕还看得见吗？',
        at: 235.5,
      },
      info: {
        body: '两只手的位置原本就有。程序比较相对运动，才找到了第一次滑开的那一帧。',
        at: 296.29166666666663,
      },
      software: { body: '只为这一次抱拳写一段检查程序，找出手掌和拳头滑开的时刻。', at: 258.25 },
      easy: { body: '当写一个检查程序的代价降下来，只服务一个镜头也值得。', at: 288.91666666666663 },
      long: {
        body: '检查程序发现第 750 帧两只手滑开。模型改完动作，还得重测整段。把验收放到每个关键步骤，能尽早发现偏差，减少后面跟着返工的镜头。',
        at: 329,
      },
      edge: {
        body: '能看出更多细节，能做专用工具，还能在中途纠偏。三件事共同扩大 AI 能独立完成的任务范围。',
        at: 328.9166666666667,
      },
      muscle: { body: '一件东西能不能搬动，曾经很大程度上取决于人和牲畜有多大力气。', at: 413.3333333333333 },
      drive: { body: '看看机甲脚下托着它走的履带。机器能把人的力量延伸得很远。', at: 409.5416666666667 },
      labor: { body: '机器接过一部分搬运工作，人依然要决定该把东西搬到哪里。', at: 413.3333333333333 },
      mind: {
        body: '今天，一个人能完成的智力工作，也开始超出他独自掌握的知识和方法。',
        at: 423.7916666666667,
      },
      ai: { body: '把一句要求转化为可以拍摄的场景，是这次智力分工的例子。', at: 423.7916666666667 },
      brain: { body: '即使还不懂怎么搭一座机库，也可以亲自选择里面的镜头。', at: 428.04166666666674 },
      release: { body: '具体做法可以交给 AI。你仍然要决定让谁看、希望他记住什么。', at: 428.04166666666674 },
      level: { body: '把整场戏交出去，或只接管一个机位。你能自己决定要深入到哪一步。', at: 434.375 },
      can: { body: '我先拿到了能移动的摄影机，然后才逐渐看懂机位。', at: 466.70833333333326 },
      try: {
        body: '从远处看完整的轮廓，再走到栏杆旁仰望。差别要放在一起才容易看见。',
        at: 439.83333333333326,
      },
      curious: { body: '站在楼梯旁，抬头会看见什么？想亲眼比较两种感受，可以成为试拍的起点。', at: 446.75 },
      learn: { body: '两个位置都试过，才看清机位为什么会改变观众感受到的尺度。', at: 470.5 },
      value: {
        body: '同一段画面，给建模师看和给普通观众看，评价标准可能不同。观众是谁，就是有用的信息。',
        at: 487.33333333333326,
      },
      why: { body: '片子给谁看？想让他记住什么？这些背景决定镜头该服务什么目标。', at: 487.33333333333326 },
      tacit: {
        body: '给建模师看时，你可能默认轮廓必须完整。这种没写下来的经验会影响判断。',
        at: 483.70833333333326,
      },
      life: {
        body: '站到栏杆旁，得抬起头才看得到机甲的脸。这份感受可以变成明确的要求。',
        at: 451.08333333333326,
      },
      like: { body: '亲眼比较过两版才发现，自己更想保留仰望的感觉。', at: 510.45833333333326 },
      choice: { body: '这次宁可少拍一部分机甲，也要留住仰望的感觉。', at: 477.45833333333326 },
      feedback: {
        body: '把“我更喜欢第二版”再说具体一点，说明愿意舍去什么、必须保留什么。',
        at: 510.45833333333326,
      },
      lost: {
        body: '当关键取舍既没有说出来，又无法从已有线索推断时，算得再精细也定不出哪一版更合心意。',
        at: 487.33333333333326,
      },
      goal: {
        body: '通过追问或试拍，明确这一段究竟要让观众看清全貌，还是感到自己站在机甲脚下。',
        at: 490.54166666666674,
      },
      taste: { body: '判断画面好不好，要看它为谁服务，也要看你愿意为它舍弃什么。', at: 477.45833333333326 },
      want: {
        body: '以前搁下的分镜又能拍了。懂得了机位，还会想到让观众自己选择视角。',
        at: 556.5416666666667,
      },
      heart: { body: '这一次想让观众看到什么，下一次愿意把哪些选择交给他们？', at: 567.375 },
      person: {
        body: '从决定拍哪一帧，到决定把怎样的选择交给观众。实现能力变了，人的判断也会移到新的地方。',
        at: 567.375,
      },
    },
    tour: [
      [0, 'prompt'],
      [14.18, 'step'],
      [18.5, 'plan'],
      [25.5, 'assess'],
      [36.08, 'think'],
      [46.42, 'know'],
      [58.04, 'think'],
      [64.125, 'plan'],
      [73.04, 'parts'],
      [75.54, 'think'],
      [78.875, 'plan'],
      [86.42, 'tool'],
      [89.66, 'software'],
      [92.62, 'step'],
      [108, 'know'],
      [122.58, 'assess'],
      [128.45, 'think'],
      [135.53, 'know'],
      [148, 'tool'],
      [162, 'assess'],
      [187.59000000000003, 'parts'],
      [198.51, 'assess'],
      [203.33000000000004, 'plan'],
      [211.5, 'harness'],
      [214.95, 'tool'],
      [219.2, 'context'],
      [224.25, 'assess'],
      [234.98, 'step'],
      [237.96, 'tool'],
      [239.875, 'assess'],
      [244.38, 'next'],
      [249, 'assess'],
      [258, 'software'],
      [269.19, 'info'],
      [273.6, 'software'],
      [284.26, 'next'],
      [289, 'easy'],
      [296, 'info'],
      [305.64, 'ce'],
      [316.67, 'prompt'],
      [318.9, 'library'],
      [321.2, 'skill'],
      [326.91, 'harness'],
      [329, 'step'],
      [331, 'next'],
      [332.56, 'software'],
      [333.5, 'next'],
      [334.9, 'long'],
      [338.2, 'edge'],
      [400, 'step'],
      [404.1, 'drive'],
      [406.3, 'choice'],
      [408.5, 'drive'],
      [413.48, 'muscle'],
      [415.72, 'labor'],
      [423.86, 'mind'],
      [425.95000000000005, 'brain'],
      [428.20000000000005, 'release'],
      [434.45000000000005, 'level'],
      [439.9100000000001, 'try'],
      [447, 'life'],
      [455.5, 'taste'],
      [466.5, 'can'],
      [472.54999999999995, 'try'],
      [474.49, 'learn'],
      [477.53, 'choice'],
      [483.8399999999999, 'level'],
      [487.4200000000001, 'why'],
      [492.8299999999999, 'lost'],
      [495.46000000000004, 'goal'],
      [504.52, 'try'],
      [508.63, 'like'],
      [514.13, 'value'],
      [518.5, 'want'],
      [533.8, 'learn'],
      [540.39, 'level'],
      [549.14, 'want'],
      [556.5799999999999, 'can'],
      [559.44, 'learn'],
      [563.65, 'want'],
      [567.48, 'goal'],
      [574.9, 'person'],
      [581.55, 'level'],
    ],
    guide: [
      ['muscle', 'drive', null, '早先靠人力、畜力完成的许多工作，后来可以交给机器。'],
      ['drive', 'labor', '部分替代', '机器接手了一部分体力劳动。'],
      ['mind', 'ai', null, '把机器对体力的扩展，类比到 AI 对智力的扩展。'],
      ['ai', 'brain', null, '理解要求、设计方案和检验结果这些智力工作，开始由人和 AI 分担。'],
      ['brain', 'step', '逐步拆解', '分镜没写先试哪个动作，也没写缺了检查程序该怎么办。每一步都要做决定。'],
      [
        'ce',
        'context',
        '筛选整理',
        '试灯要看两张对照图，查接触要看测量结果。每次给模型的上下文都要跟着任务变。',
      ],
      ['ce', 'hall', '有助于降低', '把可核对的参考图、测量结果和来源交给模型，有助于减少缺乏依据的判断。'],
      ['ce', 'library', '按需检索', '要看关节的连接方式，可以从知识库查找相应视角的参考图。'],
      [
        'ce',
        'harness',
        '融入',
        '上下文工程要解决每一步该提供什么。Harness 在运行时落实这套安排，还要调用工具、接回结果。',
      ],
      ['harness', 'skill', null, '遇到类似的接触问题，Harness 可以调出已经验证过的检查方法。'],
      [
        'prompt',
        'skill',
        '使用方式对照',
        '提示词能直接写下这一次的要求。Skill 可以保存验证过的做法，等任务需要时再调用。',
      ],
      ['prompt', 'step', '给出要求', '“雨打在装甲上有质感”给了模型需要满足的效果。'],
      ['skill', 'step', '提供方法', '掌心和拳头的相对位置怎么测，可以按需取回已有的步骤。'],
      ['harness', 'long', null, 'Harness 一轮轮带回工具结果、当前目标和可用工具，支撑跨多步的任务。'],
      [
        'ce',
        'value',
        '上下文的重心，从实现知识转向价值信息',
        '当实现方法可以交给 AI，人的背景、偏好和取舍就更值得说清楚。',
      ],
      [
        'step',
        'parts',
        null,
        '用户指定了要拍的动作，没指定先后顺序。预见肩甲可能挡住手臂，模型才知道要把关节测试提前。',
      ],
      ['parts', 'info', null, '根据已有的两只手的位置，可以求出它们开始滑开的时刻。'],
      ['parts', 'software', '按需编写', '没有合适的工具时，模型可以自己写一个。'],
      ['software', 'info', '测出新信息', '位置数据本来就有。比较相对位置，才能看出哪一帧开始滑。'],
      ['software', 'easy', '降低门槛', '只检查一个镜头的小工具，也能在需要时做出来。'],
      ['parts', 'next', '调用工具', '模型判断该收窄光束。Harness 将指令交给工具，渲染器按新的设置出图。'],
      [
        'next',
        'step',
        '返回结果',
        '工具能报告渲染完成。模型要把新图和要求对照，判断是否还需调灯。验收的结论决定下一步。',
      ],
      [
        'next',
        'long',
        null,
        '检查程序报出滑动的位置，模型改动后复测。把这样的检查接到每个关键步骤，就能在偏差影响后续工作之前纠正它。',
      ],
      ['easy', 'long', null, '工具容易制作，就能为中间步骤安排检查，尽早发现偏差。'],
      ['info', 'edge', null, '同一批材料可以支撑更多判断，例如求出两只手第一次滑开的时间。'],
      ['easy', 'edge', '能处理更多问题', '手头缺少现成工具时，也有办法继续推进。'],
      ['long', 'edge', null, '能在中途发现问题并纠偏，才有机会把更长的任务做完。'],
      ['edge', 'release', '承担更多实现工作', 'AI 能承担更多具体实现，人可以决定哪些地方自己来。'],
      [
        'edge',
        'person',
        null,
        'AI 能做的事在变，人要做的判断也在变。起初，我选的是让观众看见什么。后来，我得决定哪些选择可以交给观众。',
      ],
      ['release', 'level', null, '可以委托整场戏，也可以只拿回一个机位的控制权。'],
      ['release', 'can', '可以先做出来', '还没掌握搭建机库的技术，就能先在机库里试一个镜头。'],
      ['release', 'goal', null, '有了试拍的条件，人可以更专注于希望观众记住什么。'],
      ['can', 'try', null, '能自由移动镜头，就能亲自比较远景和低机位。'],
      ['curious', 'try', null, '想知道换一个位置会看见什么，可以推动人去试。'],
      ['try', 'learn', null, '把两个机位放在一起，才看懂那一下仰望从何而来。'],
      ['try', 'taste', '发现新的偏好', '试拍让人发现，自己愿意牺牲完整的轮廓，换取仰望的感觉。'],
      ['learn', 'want', null, '看懂了机位的作用，才想到可以把机位交给观众。'],
      [
        'can',
        'want',
        '重估可行性 · 重拾搁置的想法',
        '当年超出预算、只留在本子上的那场戏，现在有机会拍出来了。',
      ],
      ['goal', 'taste', null, '拍给建模师看，完整轮廓很重要。想留下仰望感，反过来也会改变目标。'],
      ['want', 'goal', null, '从拍一条短片到做一间可以自由掌镜的摄影棚，雄心会改变下一轮目标。'],
      ['heart', 'person', '共同锚定', '目标、验收时的取舍和愿意追求的更大可能，一起决定人在这件事里的价值。'],
      [
        'value',
        'goal',
        '追问，明确目标',
        'AI 可以先问你，想让人看清整台机甲，还是想让人感到自己就站在它脚下。你的回答会影响机位的选择。',
      ],
      ['value', 'taste', null, '把自己看重的体验说出来，就有了可用的验收标准。'],
      [
        'value',
        'lost',
        '若缺失且无从推断',
        '全景和仰拍都能表现力量感。光凭这句话，AI 无从知道你更看重什么。关键偏好缺失、又没有线索可以推断时，可以先问你，也可以拍两版让你选。',
      ],
    ],
  }
  const map = Object.fromEntries([...nodes, ...zones].map((n) => [n[0], n]))
  const clock = (t) =>
    [Math.floor(t / 60), Math.floor(t % 60)].map((x) => String(x).padStart(2, '0')).join(':')
  const name = (id) => map[id][5].split('|')[0].replace(/（.*?）/g, '')
  const sets = Object.fromEntries(sections.map(([label, group]) => [label, group.split(' ')]))
  const group = (id) => sections.find(([k]) => sets[k].includes(id))[0]
  const subject = (id) =>
    ({
      know: 'parts',
      think: 'parts',
      plan: 'parts',
      tool: 'parts',
      assess: 'parts',
      why: 'value',
      tacit: 'value',
      life: 'value',
      like: 'value',
      choice: 'value',
      feedback: 'value',
    })[id] || id
  const links = (id) => paths.flatMap(([from, to], i) => (from === id || to === id ? [i] : []))
  const remote = new Map([
    [14, [118.61, 137.19]],
    [37, [138.93, 148.42]],
    [28, [162.275, 171.31]],
    [31, [93.176, 102.57]],
    [13, [50.515, 56.56]],
  ])
  // 每一幅近景只显示这条关系以及相邻概念；需要俯瞰时始终可以从顶栏打开整张图。
  const windows = [
    ['ce context library hall', 34.1, 'context library hall ce', [5, 7, 6]],
    ['prompt skill harness', 39.31, 'ce prompt skill harness', [8, 9, 10]],
    ['step parts know think plan tool assess', 4.4, 'step parts know think plan tool assess', [15]],
    ['next', 11.18, 'step parts know think plan tool assess next', [15, 20, 21]],
    ['info software', 20.5, 'info software', [18]],
    ['easy', 24.61, 'software easy', [19]],
    ['long', 28.12, 'easy next long', [22, 23]],
    ['edge', 60.03, 'info easy long edge', [24, 25, 26]],
    ['muscle drive labor mind ai brain', 70.1, 'muscle drive labor mind ai brain', [0, 1, 2, 3]],
    ['release level', 82.31, 'release level', [29]],
    ['can try curious learn', 89.41, 'can try curious learn', [32, 33, 34]],
    [
      'lost value why tacit life like choice feedback',
      106.71,
      'value why tacit life like choice feedback lost',
      [43],
    ],
    ['goal taste', 153.7, 'goal taste', [38]],
    ['want', 145.34, 'learn want', [36]],
    ['heart', 154.13, 'heart goal taste want', [38, 39]],
    ['person', 159.17, 'want person heart goal taste', [38, 39, 40]],
  ]
  const picker = $('list12'),
    panel = $('sheet12')
  const fragment = new URLSearchParams(location.hash.slice(1))
  const inside = fragment.has('film') && window.parent !== window
  const t0 = clamp(parseFloat(fragment.get('film')) || 0, 0, 588.5)
  const originalKey = tour.findLast(([t]) => t <= t0)[1]
  let selected = originalKey,
    mark = -1,
    groupIds = [],
    shown = [],
    viewing = false
  let focusMotion = 0,
    original = null,
    base = null,
    handoff = false,
    startPoint = null
  let widthGain = 1
  const history = [],
    motion = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const paint = () => {
    dirty = true
  }
  const frameWidth = () =>
    panel.hidden || document.body.classList.contains('clean')
      ? 0
      : W - panel.getBoundingClientRect().left + 10
  const mainName = (id) => (id === 'parts' ? '单步能力要素' : id === 'heart' ? '核心判断与驱动' : name(id))
  function option(key) {
    const el = document.createElement('option')
    el.value = key
    el.textContent = mainName(key)
    return el
  }
  for (let [title, list] of Object.entries(sets)) {
    const el = document.createElement('optgroup')
    el.label = title
    for (let key of list) el.append(option(key))
    picker.append(el)
  }
  function isFocus(id) {
    return id === selected || (mark >= 0 && paths[mark].slice(0, 2).includes(id))
  }
  function alphaFor(id, isEdge) {
    if (!viewing) return undefined
    if (isEdge) {
      if (!shown.includes(id)) return 0
      const [a, b] = paths[id]
      if (mark >= 0) return mark === id ? 1 : 0.22
      return a === subject(selected) || b === subject(selected) ? 1 : 0.61
    }
    if (!groupIds.includes(id)) return 0
    if (isFocus(id)) return 1
    return id === subject(selected) ? 0.94 : mark >= 0 ? 0.48 : 0.83
  }
  function frameBox() {
    const tight = groupIds.map((id) => map[id]).filter(Boolean)
    const edge = shown.flatMap((i) =>
      paths[i].slice(7).reduce((a, n, j) => {
        if (j % 2 === 0) a.push([n])
        else a.at(-1).push(n)
        return a
      }, []),
    )
    let x = Math.min(...tight.map((t) => t[1]), ...edge.map((p) => p[0]))
    let y = Math.min(...tight.map((t) => t[2]), ...edge.map((p) => p[1]))
    let x1 = Math.max(...tight.map((t) => t[1] + t[3]), ...edge.map((p) => p[0]))
    let y1 = Math.max(...tight.map((t) => t[2] + t[4]), ...edge.map((p) => p[1]))
    for (const i of shown) {
      let [, , noun, tx, ty] = paths[i]
      if (noun) {
        x = Math.min(x, tx - noun.length * 10.2)
        x1 = Math.max(x1, tx + noun.length * 10.2)
        y = Math.min(y, ty - 14)
        y1 = Math.max(y1, ty + 14)
      }
    }
    const w = Math.max(367, W - frameWidth()),
      h = Math.max(254, H - (H <= 700 ? 196 : 227))
    const horizontal = (w - Math.min(w * 0.087, 86)) / (x1 - x + 30)
    const magnify = Math.min(1.986, horizontal, (h - 8) / (y1 - y + 38))
    // 竖向过长的关系给中文词组多留横向空间。路由与节点共用投影，文字再依字号校正。
    widthGain = Math.max(1, Math.min(2.41, horizontal / magnify))
    return [
      (x + x1) * 0.5,
      (y + y1) * 0.5 + (y1 - y) * 0.043,
      Math.min(W, H * 0.87 * 2.47) / magnify,
      0.235,
      -0.009,
    ]
  }
  function move(allow) {
    const end = frameBox(),
      from = manual || view
    const same = Math.hypot(from[0] - end[0], from[1] - end[1]) < Math.max(963, end[2] * 1.51)
    const token = ++focusMotion
    if (!allow || !motion() || !same) {
      manual = end
      paint()
      return
    }
    const start = performance.now()
    function step(now) {
      if (!viewing || token !== focusMotion || playing || audit) return
      const f = clamp((now - start) / 467, 0, 1)
      manual = from.map((x, j) => lerp(x, end[j], ease(f)))
      manual[2] *= 1 + Math.sin(pi12 * f) * 0.107
      paint()
      if (f < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }
  const pi12 = Math.PI
  const describe = (i) => {
    const [a, b, verb, , , , type] = paths[i]
    if (i === 43) return '缺少关键价值信息会怎样？'
    if (i === 10) return '提示词和 Skill 怎么配合？'
    if (i === 14) return '上下文的重心如何变化？'
    if (i === 0) return '人力、畜力和大机器的类比'
    if (i === 2) return '人的智力与 AI 的类比'
    if (i === 6) return '怎样降低幻觉风险？'
    if (i === 5) return '哪些信息放进上下文？'
    if (i === 7) return '什么时候查知识库？'
    if (i === 8) return 'Harness 怎样落实上下文工程？'
    if (i === 38) return '目标和验收品味怎样相互影响？'
    if (i === 37) return '为什么以前搁下的事又想做了？'
    if (i === 28) return 'AI 的能力怎样影响人的价值？'
    if (i === 31) return '腾出精力之后关注什么？'
    if (i === 13) return '多步任务靠什么持续推进？'
    const question = {
      1: '哪些工作交给了机器？',
      3: 'AI 怎样改变智力劳动？',
      4: '为什么要看模型每一步的判断？',
      9: '谁来调出已经验证的做法？',
      11: '提示词给了模型什么？',
      12: 'Skill 给了模型什么？',
      15: '一步判断里用到了哪些能力？',
      16: '已有的信息还能告诉我们什么？',
      17: '找不到现成工具时怎么办？',
      18: '程序算出了什么新信息？',
      19: '为什么一个镜头也值得写软件？',
      20: '工具用完，下一步怎么走？',
      21: '测量结果怎样改变下一次判断？',
      22: '短循环怎样支撑长任务？',
      23: '怎样在中途发现偏差？',
      24: '多看出一个细节，能多做什么？',
      25: '会造工具多解决了什么问题？',
      26: '能纠偏为什么重要？',
      27: 'AI 多做一步，人能腾出什么？',
      29: '哪些细节值得亲自决定？',
      30: '还没学会，为什么能先做到？',
      32: '为什么要亲自试两次？',
      33: '好奇心在什么时候起作用？',
      34: '两个机位放在一起能看懂什么？',
      35: '试过以后才知道喜欢什么？',
      36: '看懂了机位，又能想到什么？',
      39: '雄心怎样牵引下一个目标？',
      40: '人的价值由哪些判断共同决定？',
      41: 'AI 可以追问什么？',
      42: '把已有的偏好说清楚有什么用？',
    }
    return question[i] || mainName(a) + '　' + verb + '　' + mainName(b)
  }
  const remember = () => {
    if (viewing) history.push([selected, mark])
  }
  function open(key, i = -1, save = true, animate = true) {
    if (!index[key]) return
    if (i >= 0 && !links(subject(key)).includes(i)) i = -1
    const prev = viewing
    if (save) remember()
    if (!viewing && !handoff) original = { t: T, manual: manual?.slice(), audit, flat, ref }
    handoff = false
    $('trail12').hidden = true
    stop()
    viewing = true
    selected = key
    mark = i
    ref = flat = audit = false
    panel.hidden = false
    $('read').setAttribute('aria-expanded', 'true')
    const win = windows.find((row) => row[0].split(' ').includes(key))
    T = win[1]
    groupIds = win[2].split(' ')
    shown = [...win[3]]
    // 连接两个分区时，给近距离的两端留出完整的阅读空间。远距连线可跟随原有的摄影机行进。
    if (i >= 0 && (!shown.includes(i) || i === 40 || i === 39)) {
      let [a, b] = paths[i]
      if (!remote.has(i)) {
        groupIds = [...new Set([a, b, key])]
        const contents = {
          parts: ['know', 'think', 'plan', 'tool', 'assess'],
          value: ['why', 'tacit', 'life', 'like', 'choice', 'feedback'],
          heart: ['goal', 'taste', 'want'],
        }
        for (const group of [a, b]) if (contents[group]) groupIds.push(...contents[group])
        shown = [i]
      }
    }
    picker.value = key
    const c = palette[map[key][6]]
    document.documentElement.style.setProperty(
      '--accent',
      { gold: '#944804', amber: '#964410', snow: '#455c71', red: '#a62f28', violet: '#6530ad' }[
        map[key][6]
      ] || c,
    )
    $('topic12').textContent = group(key)
    $('anchor12').textContent = index[key].body
    $('note12').hidden = i < 0
    $('note12').textContent = i < 0 ? '' : guide[i][3]
    $('note12').dataset.edge = String(i)
    $('back12').disabled = !history.length
    $('return12').hidden = !inside
    $('clip12').hidden = !inside
    $('return12').textContent = '回到 ' + clock(t0)
    $('clip12').textContent = '▶　例子 ' + clock(index[key].at)
    $('agree12').hidden = inside
    $('agree12').textContent = '片中例子　' + clock(index[key].at)
    const list = $('links12')
    list.replaceChildren()
    const groupKey = subject(key)
    const adjacent = links(groupKey)
    const sortKey = (k) => (shown.includes(k) ? -1 : k === 14 ? 0 : 1)
    adjacent.sort((a, b) => sortKey(a) - sortKey(b))
    const action = $('switch12')
    if (i < 0) {
      action.textContent = ''
      action.disabled = true
    } else {
      const alt = paths[i][0] === groupKey ? paths[i][1] : paths[i][0]
      action.textContent = remote.has(i) ? '沿线漫游　↗' : '查看' + mainName(alt) + '　›'
      action.disabled = false
      action.onclick = () => (remote.has(i) ? follow(i) : open(alt))
    }
    $('flag12').textContent =
      i === -1
        ? '读懂关系'
        : paths[i][6].includes('n')
          ? '对照'
          : paths[i][6].includes('b')
            ? '双向影响'
            : i === 43
              ? '条件'
              : '关系'
    for (let j of adjacent) {
      const b = document.createElement('button')
      b.className = 'linked'
      b.dataset.edge = String(j)
      b.setAttribute('aria-pressed', String(j === mark))
      const text = document.createElement('span'),
        symbol = document.createElement('i')
      text.textContent = describe(j)
      symbol.textContent = j === mark ? '−' : '+'
      b.append(text, symbol)
      b.onclick = () => open(key, j === mark ? -1 : j)
      list.append(b)
    }
    $('body12').scrollTop = 0
    base = win[1]
    move(animate && prev)
    paint()
  }
  function dismiss(revert = true) {
    if (!viewing && !handoff) return
    ++focusMotion
    handoff = false
    viewing = false
    $('read').setAttribute('aria-expanded', 'false')
    $('trail12').hidden = panel.hidden = true
    if (revert && original) {
      stop()
      T = original.t
      manual = original.manual
      audit = original.audit
      ref = original.ref
      flat = original.flat
    } else if (revert) seek(base || 0)
    paint()
  }
  function follow(i) {
    const [start, end] = remote.get(i)
    dismiss(false)
    seek(start)
    run()
    $('trail12').hidden = false
    handoff = true
    const back = () => {
      if (handoff) open(selected, i, false, false)
    }
    $('end12').onclick = back
    const tick = () => {
      if (!handoff) return
      if (!playing || T >= end) return back()
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }
  function hit(x, y) {
    if (ref) return null
    for (const item of nodes) {
      const [key, a, b, w, h, , , priority = 0] = item
      const v = vis(key)
      if (v < 0.39) continue
      const [u, q, s] = proj(a + w / 2, b + h / 2, flat ? 2 : [8, 12, 16][priority] * v)
      if (Math.abs(x - u) < w * s * 0.507 * (viewing ? widthGain : 1) && Math.abs(y - q) < h * s * 0.51 * cy)
        return key
    }
    return null
  }
  function example() {
    if (inside) window.parent.postMessage({ kind: 'example12', at: index[selected].at }, '*')
  }
  $('return12').onclick = () => window.parent.postMessage({ kind: 'back12' }, '*')
  $('clip12').onclick = example
  $('back12').onclick = () => {
    if (history.length) open(...history.pop(), false)
  }
  $('close12').onclick = () => dismiss()
  $('read').onclick = () => (viewing || handoff ? dismiss() : open(selected, -1, false, false))
  picker.onchange = () => open(picker.value)
  for (const id of ['play', 'fit', 'flat', 'ref', 'ch', 'scrub']) {
    const away = () => dismiss(false)
    $(id).addEventListener('click', away, true)
    if (id === 'scrub') $(id).addEventListener('input', away, true)
  }
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      ++focusMotion
      if (document.body.classList.contains('clean')) {
        startPoint = null
        return
      }
      startPoint = [e.clientX, e.clientY, hit(e.clientX, e.clientY)]
    },
    true,
  )
  canvas.addEventListener(
    'wheel',
    () => {
      ++focusMotion
    },
    { capture: true, passive: true },
  )
  canvas.addEventListener('pointerup', (e) => {
    if (!startPoint) return
    const [u, v, key] = startPoint
    startPoint = null
    if (key && Math.hypot(e.clientX - u, e.clientY - v) <= 4 && e.detail < 2) open(key)
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) canvas.style.cursor = hit(e.clientX, e.clientY) ? 'pointer' : 'grab'
  })
  canvas.addEventListener(
    'dblclick',
    (e) => {
      if (viewing) {
        e.stopImmediatePropagation()
        move(true)
      }
    },
    true,
  )
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape' && (viewing || handoff) && !document.body.classList.contains('clean')) {
        e.preventDefault()
        e.stopImmediatePropagation()
        dismiss()
      } else if (e.target.closest('select,option,button')) e.stopImmediatePropagation()
      else if (['Space', 'ArrowRight', 'ArrowLeft'].includes(e.code)) dismiss(false)
    },
    true,
  )
  window.addEventListener('resize', () => {
    if (viewing) move(false)
  })
  const params = fragment.get('node')
  window.reading12 = {
    open,
    alphaFor,
    frameWidth,
    isFocus,
    dismiss,
    get active() {
      return viewing
    },
    get gain() {
      return viewing ? widthGain : 1
    },
    get key() {
      return selected
    },
    get mark() {
      return mark
    },
    get keys() {
      return Object.keys(index)
    },
    get channels() {
      return groupIds
    },
    get edges() {
      return shown
    },
    get tour() {
      return tour
    },
    get index() {
      return index
    },
    status() {
      if (viewing) $('status').textContent = group(selected) + '　/　' + mainName(selected)
      $('hint').textContent = playing
        ? '暂停查看完整注解　拖动平移　滚轮缩放'
        : viewing
          ? '点击节点读关系　拖动平移　滚轮缩放'
          : '点击节点查概念　拖动平移　滚轮缩放　空格播放'
    },
  }
  const loc = fragment.has('edge') ? Number(fragment.get('edge')) : -1
  if (inside || (params && index[params]))
    open(
      index[params] ? params : originalKey,
      Number.isInteger(loc) && loc >= 0 && loc < paths.length ? loc : -1,
      false,
      false,
    )
})()
