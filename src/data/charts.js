/**
 * 图表原始数据与 ECharts option builder。
 *
 * 来源：
 * - _analysis/js/script-2.js 946–1173 行（chartGenreStruct / chartGenreSupply /
 *   chartScissors / chartJobs / chartMarket 的 option 原文）
 * - _analysis/html/pleasure-vulgar.html、creator.html、capacity.html（图题 / 注释）
 *
 * 约定：
 * - 数字、类目、单位、注释与原文逐字一致，不在这里补写图题或解读；
 * - 本文件不写死任何主题色，颜色全部由 build*(palette) 的 palette 参数注入；
 * - 第二个参数 `{ compact: true }` 复刻原脚本「容器宽度 < 540px」的窄屏适配。
 */

/* ---------- 证物 2-1 图①：题材结构占比（北大国发院报告） ---------- */
export const GENRE_STRUCT = {
  axisName: '题材占比（%）',
  categories: [
    '古风言情 / 年代等（1–3%）',
    '中腰部题材（各约 3%）',
    '家庭伦理',
    '宫廷',
    '大女主',
    '都市日常',
    '都市情感',
  ],
  values: [2, 3, 6.2, 6.4, 9.0, 11.8, 23.5],
  emphasisIndex: 6,
  emphasisLabel: '{c}% · 近四分之一',
  tooltipFormat: '{b}：{c}%',
};

/* ---------- 证物 2-1 图②：供给集中（DataEye 2025 年报 · 抖音端原生全年口径） ---------- */
export const GENRE_SUPPLY = {
  axisName: '关联短剧数（部）',
  categories: ['乡村（第 20 名 · 已算热门）', '逆袭（第 1 名）'],
  compactCategories: ['乡村（第 20 名）', '逆袭（第 1 名）'],
  values: [4412, 48917],
  lowIndex: 0,
  emphasisIndex: 1,
  emphasisLabel: '48,917 部 · 断层第一',
  emphasisLabelCompact: '48,917 部',
  gapLabel: '11 倍断层',
  tooltipFormat: '{b}：{c} 部',
};

/* ---------- 证物 2-2：剪刀差（使用时长上行 · 完播率低位徘徊） ---------- */
export const SCISSORS = {
  categories: ['2025-01', '2025-08'],
  seriesNames: {
    usage: '人均单日使用时长（分钟）',
    ai: 'AI 短剧完播率（参考区间）',
    real: '真人短剧完播率（参考区间）',
  },
  usage: [95.7, 120.5],
  ai: [15, 15],
  real: [40, 40],
  usageLabel: '{c} 分钟',
  aiLabel: '不足 15%',
  realLabel: '40% 以上',
  usageAxis: { name: '分钟', min: 0, max: 140 },
  rateAxis: { name: '完播率', min: 0, max: 50 },
};

/* ---------- 证物 3-2：行业两极（被替代 / 超负荷） ---------- */
export const JOBS = {
  axisName: '万人次',
  categories: ['2024 年', '2025 年'],
  values: [1.52, 13.68],
  max: 15,
  gapLabel: '≈9 倍',
  tooltipFormat: '{b}：{c} 万人次',
};

/* ---------- 证物 4-4：市场规模对标电影票房 ---------- */
export const MARKET = {
  axisName: '亿元',
  categories: ['2021', '2023', '2024', '2025'],
  values: [36.8, 374, 504.4, 1000],
  emphasisIndex: 3,
  emphasisLabel: '1000+',
  boxOffice: 425,
  boxOfficeLabel: '2024 年电影票房 425 亿元',
};

const FONT_FAMILY =
  '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif';

/**
 * 把主题调色板折算成图表 token。
 * 序列语义：青绿主色 / 蓝灰第二序列 / 酒红警示 / 金色仅小面积。
 */
function tokens(palette) {
  const source = palette && typeof palette === 'object' ? palette : {};
  const chart = source.chart && typeof source.chart === 'object' ? source.chart : {};
  const series = Array.isArray(chart.series) ? chart.series : [];
  const soft = Array.isArray(chart.seriesSoft) ? chart.seriesSoft : [];
  const fallback = 'currentColor';

  return {
    text: chart.text || source.ink || fallback,
    textDim: chart.textDim || source.inkDim || fallback,
    axis: chart.axis || source.line || fallback,
    split: chart.split || source.line || fallback,
    primary: series[0] || source.accent || fallback,
    primaryDeep: series[4] || series[0] || source.accent || fallback,
    secondary: series[1] || source.accent2 || fallback,
    secondaryDeep: series[5] || series[1] || source.accent2 || fallback,
    alert: chart.negative || source.alert || series[2] || fallback,
    string: source.string || chart.negative || source.alert || fallback,
    gold: source.gold || chart.warning || fallback,
    softPrimary: soft[0] || 'transparent',
    // 深色主题用浅色 ink，浅色主题用纸色，保证酒红块上的文字可读。
    onStrong: source.theme === 'light' ? source.paper : source.ink,
    tooltip: {
      backgroundColor: chart.tooltipBg || source.paper || 'transparent',
      borderColor: chart.tooltipBorder || source.line || 'transparent',
      borderWidth: 1,
      textStyle: {
        color: chart.tooltipText || source.ink || fallback,
        fontSize: 12,
        fontFamily: FONT_FAMILY,
      },
    },
    font: FONT_FAMILY,
  };
}

function horizontalGradient(from, to) {
  return {
    type: 'linear',
    x: 0,
    y: 0,
    x2: 1,
    y2: 0,
    colorStops: [
      { offset: 0, color: from },
      { offset: 1, color: to },
    ],
  };
}

function verticalGradient(from, to) {
  return {
    type: 'linear',
    x: 0,
    y: 0,
    x2: 0,
    y2: 1,
    colorStops: [
      { offset: 0, color: from },
      { offset: 1, color: to },
    ],
  };
}

function labelStyle(t, fontSize) {
  return { color: t.textDim, fontSize, fontFamily: t.font };
}

function nameStyle(t, fontSize) {
  return { color: t.textDim, fontSize, fontFamily: t.font };
}

function axisLineStyle(t) {
  return { lineStyle: { color: t.axis } };
}

function splitLineStyle(t) {
  return { lineStyle: { color: t.split } };
}

function baseOption(t) {
  return {
    backgroundColor: 'transparent',
    textStyle: { fontFamily: t.font },
  };
}

/**
 * 证物 2-1 图①：题材结构占比。
 * 类目名较长，统一交给 containLabel 核算，避免桌面/窄屏两侧裁切；
 * 窄屏红条太短，长标签会溢出压住类目名，只留数字（与原文脚本一致）。
 */
export function buildGenreStructOption(palette, options = {}) {
  const t = tokens(palette);
  const compact = Boolean(options.compact);

  return {
    ...baseOption(t),
    // 原脚本桌面端固定 grid.left=150；最长类目「古风言情 / 年代等（1–3%）」
    // 在 12.5px 下约 158px，会从画布左侧被裁掉，这里统一交给 containLabel 核算。
    grid: { left: 8, right: compact ? 44 : 60, top: 16, bottom: 30, containLabel: true },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      ...t.tooltip,
      formatter: GENRE_STRUCT.tooltipFormat,
    },
    xAxis: {
      type: 'value',
      name: GENRE_STRUCT.axisName,
      nameTextStyle: nameStyle(t, 11),
      splitLine: splitLineStyle(t),
      axisLine: axisLineStyle(t),
      axisTick: axisLineStyle(t),
      axisLabel: { ...labelStyle(t, 11), formatter: '{value}%' },
    },
    yAxis: {
      type: 'category',
      data: GENRE_STRUCT.categories,
      axisLine: axisLineStyle(t),
      axisTick: axisLineStyle(t),
      axisLabel: labelStyle(t, compact ? 11 : 12.5),
    },
    series: [
      {
        type: 'bar',
        barWidth: '58%',
        data: GENRE_STRUCT.values.map((value, index) => {
          if (index !== GENRE_STRUCT.emphasisIndex) return value;
          return {
            value,
            itemStyle: {
              color: horizontalGradient(t.string, t.alert),
              borderRadius: [0, 4, 4, 0],
            },
            label: {
              show: true,
              position: 'insideRight',
              color: t.onStrong,
              fontWeight: 700,
              formatter: compact ? '{c}%' : GENRE_STRUCT.emphasisLabel,
            },
          };
        }),
        itemStyle: {
          color: horizontalGradient(t.primaryDeep, t.primary),
          borderRadius: [0, 4, 4, 0],
        },
        label: {
          show: true,
          position: 'right',
          color: t.textDim,
          fontSize: 12,
          fontFamily: t.font,
          formatter: '{c}%',
        },
      },
    ],
  };
}

/**
 * 证物 2-1 图②：抖音端原生题材关联短剧数 TOP20 的头部两项。
 * 窄屏缩短类目名；「48,917 部」只保留数字，「断层第一」由图题与正文承担。
 */
export function buildGenreSupplyOption(palette, options = {}) {
  const t = tokens(palette);
  const compact = Boolean(options.compact);
  const categories = compact ? GENRE_SUPPLY.compactCategories : GENRE_SUPPLY.categories;
  const lowValue = GENRE_SUPPLY.values[GENRE_SUPPLY.lowIndex];
  const highValue = GENRE_SUPPLY.values[GENRE_SUPPLY.emphasisIndex];

  return {
    ...baseOption(t),
    grid: compact
      ? { left: 8, right: 20, top: 14, bottom: 32, containLabel: true }
      : { left: 210, right: 110, top: 16, bottom: 30 },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      ...t.tooltip,
      formatter: GENRE_SUPPLY.tooltipFormat,
    },
    xAxis: {
      type: 'value',
      name: GENRE_SUPPLY.axisName,
      nameTextStyle: nameStyle(t, compact ? 10 : 11),
      splitLine: splitLineStyle(t),
      axisLine: axisLineStyle(t),
      axisTick: axisLineStyle(t),
      axisLabel: labelStyle(t, compact ? 10 : 11),
    },
    yAxis: {
      type: 'category',
      data: categories,
      axisLine: axisLineStyle(t),
      axisTick: axisLineStyle(t),
      axisLabel: labelStyle(t, compact ? 11.5 : 12.5),
    },
    series: [
      {
        type: 'bar',
        barWidth: '52%',
        data: [
          {
            value: lowValue,
            itemStyle: {
              color: horizontalGradient(t.secondary, t.secondaryDeep),
              borderRadius: [0, 4, 4, 0],
            },
          },
          {
            value: highValue,
            itemStyle: {
              color: horizontalGradient(t.string, t.alert),
              borderRadius: [0, 4, 4, 0],
            },
            label: {
              show: true,
              position: 'insideRight',
              color: t.onStrong,
              fontWeight: 700,
              fontSize: compact ? 11 : 12,
              formatter: compact
                ? GENRE_SUPPLY.emphasisLabelCompact
                : GENRE_SUPPLY.emphasisLabel,
            },
          },
        ],
        label: {
          show: true,
          position: 'right',
          color: t.textDim,
          fontSize: compact ? 11 : 12,
          fontFamily: t.font,
          formatter: (params) => `${params.value.toLocaleString('en-US')} 部`,
        },
        markLine: {
          silent: true,
          symbol: 'none',
          lineStyle: { color: t.alert, type: 'dashed', width: 1.6 },
          label: compact
            ? { show: false }
            : {
                show: true,
                position: 'middle',
                formatter: GENRE_SUPPLY.gapLabel,
                color: t.onStrong,
                fontSize: 12,
                fontWeight: 700,
                backgroundColor: t.alert,
                padding: [3, 9],
                borderRadius: 3,
                fontFamily: t.font,
              },
          data: [
            [
              { coord: [categories[GENRE_SUPPLY.emphasisIndex], highValue] },
              { coord: [categories[GENRE_SUPPLY.lowIndex], lowValue] },
            ],
          ],
        },
      },
    ],
  };
}

/**
 * 证物 2-2：使用时长上行 / 完播率下行的剪刀差。
 * 窄屏图例三项改小字、顶部加高避免压到折线标签；隐藏左右轴名。
 */
export function buildScissorsOption(palette, options = {}) {
  const t = tokens(palette);
  const compact = Boolean(options.compact);
  const legendData = [
    SCISSORS.seriesNames.usage,
    SCISSORS.seriesNames.ai,
    SCISSORS.seriesNames.real,
  ];

  return {
    ...baseOption(t),
    grid: compact
      ? { left: 44, right: 48, top: 86, bottom: 32 }
      : { left: 60, right: 66, top: 52, bottom: 36 },
    legend: {
      top: 4,
      data: legendData,
      textStyle: { color: t.textDim, fontSize: compact ? 10.5 : 12.5, fontFamily: t.font },
      itemGap: compact ? 6 : 10,
      itemWidth: compact ? 14 : 25,
      itemHeight: compact ? 8 : 14,
    },
    tooltip: {
      trigger: 'axis',
      ...t.tooltip,
    },
    xAxis: {
      type: 'category',
      data: SCISSORS.categories,
      boundaryGap: false,
      axisLine: axisLineStyle(t),
      axisTick: axisLineStyle(t),
      axisLabel: labelStyle(t, compact ? 11 : 12),
    },
    yAxis: [
      {
        type: 'value',
        name: compact ? '' : SCISSORS.usageAxis.name,
        min: SCISSORS.usageAxis.min,
        max: SCISSORS.usageAxis.max,
        nameTextStyle: nameStyle(t, 11),
        splitLine: splitLineStyle(t),
        axisLine: axisLineStyle(t),
        axisLabel: labelStyle(t, 11),
      },
      {
        type: 'value',
        name: compact ? '' : SCISSORS.rateAxis.name,
        min: SCISSORS.rateAxis.min,
        max: SCISSORS.rateAxis.max,
        nameTextStyle: nameStyle(t, 11),
        splitLine: { show: false },
        axisLine: axisLineStyle(t),
        axisLabel: { ...labelStyle(t, 11), formatter: '{value}%' },
      },
    ],
    series: [
      {
        name: SCISSORS.seriesNames.usage,
        type: 'line',
        data: SCISSORS.usage,
        symbol: 'circle',
        symbolSize: 9,
        lineStyle: { color: t.primary, width: 3 },
        itemStyle: { color: t.primary },
        label: {
          show: true,
          position: 'top',
          color: t.primary,
          fontSize: 12.5,
          fontWeight: 700,
          fontFamily: t.font,
          formatter: SCISSORS.usageLabel,
        },
        areaStyle: { color: t.softPrimary },
      },
      {
        name: SCISSORS.seriesNames.ai,
        type: 'line',
        yAxisIndex: 1,
        data: SCISSORS.ai,
        symbol: 'none',
        lineStyle: { color: t.alert, width: 2.4, type: 'dashed' },
        itemStyle: { color: t.alert },
        label: {
          show: true,
          position: 'insideEndTop',
          color: t.alert,
          fontSize: 12,
          fontFamily: t.font,
          formatter: SCISSORS.aiLabel,
        },
      },
      {
        name: SCISSORS.seriesNames.real,
        type: 'line',
        yAxisIndex: 1,
        data: SCISSORS.real,
        symbol: 'none',
        lineStyle: { color: t.secondary, width: 2.4, type: 'dashed' },
        itemStyle: { color: t.secondary },
        label: {
          show: true,
          position: 'insideEndBottom',
          color: t.secondary,
          fontSize: 12,
          fontFamily: t.font,
          formatter: SCISSORS.realLabel,
        },
      },
    ],
  };
}

/** 证物 3-2：行业的两极（被替代 / 超负荷）。 */
export function buildJobsOption(palette, options = {}) {
  const t = tokens(palette);
  const compact = Boolean(options.compact);

  return {
    ...baseOption(t),
    grid: compact
      ? { left: 8, right: 12, top: 56, bottom: 34, containLabel: true }
      : { left: 60, right: 34, top: 50, bottom: 40 },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      ...t.tooltip,
      formatter: JOBS.tooltipFormat,
    },
    xAxis: {
      type: 'category',
      data: JOBS.categories,
      axisLine: axisLineStyle(t),
      axisTick: axisLineStyle(t),
      axisLabel: labelStyle(t, compact ? 11 : 12),
    },
    yAxis: {
      type: 'value',
      name: JOBS.axisName,
      max: JOBS.max,
      nameTextStyle: nameStyle(t, compact ? 10 : 11),
      splitLine: splitLineStyle(t),
      axisLine: axisLineStyle(t),
      axisLabel: labelStyle(t, 11),
    },
    series: [
      {
        type: 'bar',
        barWidth: '34%',
        data: JOBS.values,
        itemStyle: {
          color: verticalGradient(t.primary, t.primaryDeep),
          borderRadius: [4, 4, 0, 0],
        },
        label: {
          show: true,
          position: 'top',
          color: t.textDim,
          fontSize: 13,
          fontFamily: t.font,
          formatter: '{c}',
        },
        markLine: {
          silent: true,
          symbol: 'none',
          lineStyle: { color: t.alert, type: 'dashed', width: 2 },
          label: {
            show: true,
            position: 'middle',
            distance: 8,
            formatter: JOBS.gapLabel,
            color: t.onStrong,
            fontSize: 12,
            fontWeight: 700,
            backgroundColor: t.alert,
            padding: [3, 9],
            borderRadius: 3,
            fontFamily: t.font,
          },
          data: [
            [
              { coord: [JOBS.categories[0], JOBS.values[0]] },
              { coord: [JOBS.categories[1], JOBS.values[1]] },
            ],
          ],
        },
      },
    ],
  };
}

/** 证物 4-4：微短剧市场规模 vs 电影票房。 */
export function buildMarketOption(palette, options = {}) {
  const t = tokens(palette);
  const compact = Boolean(options.compact);

  return {
    ...baseOption(t),
    grid: compact
      ? { left: 8, right: 10, top: 64, bottom: 32, containLabel: true }
      : { left: 56, right: 30, top: 46, bottom: 40 },
    tooltip: {
      trigger: 'axis',
      ...t.tooltip,
    },
    xAxis: {
      type: 'category',
      data: MARKET.categories,
      axisLine: axisLineStyle(t),
      axisTick: axisLineStyle(t),
      axisLabel: labelStyle(t, compact ? 11 : 12),
    },
    yAxis: {
      type: 'value',
      name: MARKET.axisName,
      nameTextStyle: nameStyle(t, compact ? 10 : 11),
      splitLine: splitLineStyle(t),
      axisLine: axisLineStyle(t),
      axisLabel: labelStyle(t, 11),
    },
    series: [
      {
        type: 'bar',
        barWidth: '44%',
        data: MARKET.values.map((value, index) => {
          if (index !== MARKET.emphasisIndex) return value;
          return {
            value,
            label: {
              show: true,
              position: 'top',
              color: t.primary,
              fontWeight: 700,
              fontSize: 12,
              fontFamily: t.font,
              formatter: MARKET.emphasisLabel,
            },
          };
        }),
        itemStyle: {
          color: verticalGradient(t.primary, t.primaryDeep),
          borderRadius: [4, 4, 0, 0],
        },
        label: {
          show: true,
          position: 'top',
          color: t.textDim,
          fontSize: 12,
          fontFamily: t.font,
          formatter: '{c}',
        },
        markLine: {
          symbol: 'none',
          silent: true,
          lineStyle: { color: t.gold, type: 'dashed', width: 2 },
          label: {
            show: true,
            position: 'insideStartTop',
            color: t.gold,
            fontSize: 12.5,
            fontFamily: t.font,
            formatter: MARKET.boxOfficeLabel,
          },
          data: [{ yAxis: MARKET.boxOffice }],
        },
      },
    ],
  };
}

export default {
  GENRE_STRUCT,
  GENRE_SUPPLY,
  SCISSORS,
  JOBS,
  MARKET,
  buildGenreStructOption,
  buildGenreSupplyOption,
  buildScissorsOption,
  buildJobsOption,
  buildMarketOption,
};
