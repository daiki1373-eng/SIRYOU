let state;
let saveTimer = null;
let saveManager = {
  open: false,
  mode: "load"
};
let templateManager = {
  open: false,
  focus: "template"
};
let reviewPanel = {
  open: false
};
let blockEditSession = null;
let historyState = {
  undoStack: [],
  redoStack: [],
  suspend: false
};

const SNAPSHOT_STORAGE_KEY = "proposal-builder-snapshots-v1";
const MASTER_TEMPLATE_STORAGE_KEY = "proposal-builder-master-templates-v1";
const DEFAULT_MASTER_TEMPLATE_KEY = "proposal-builder-default-template-id-v1";
const GLOBAL_SIGNATURE_SETTINGS_KEY = "proposal-builder-global-signature-settings-v1";
const HISTORY_LIMIT = 80;
const SYSTEM_TEMPLATE_IDS = [
  "master-template-default-1",
  "master-template-default-2",
  "master-template-default-3",
  "master-template-default-4",
  "master-template-default-5",
  "master-template-default-6"
];
const PRIMARY_SYSTEM_TEMPLATE_ID = SYSTEM_TEMPLATE_IDS[0];
const SYSTEM_TEMPLATE_ID_SET = new Set(SYSTEM_TEMPLATE_IDS);
const KB_LOGO_RELATIVE_PATH = "./素材/求人ボックスロゴ.png";

const NUMERIC_STYLE_KEYS = new Set([
  "titleSize",
  "subtitleSize",
  "bodySize",
  "captionSize",
  "footerSize",
  "paddingX",
  "paddingTop",
  "paddingBottom",
  "sectionGap",
  "cardGap",
  "lineHeight",
  "titleLineWidth",
  "titleLineHeight",
  "heroLogoSize",
  "heroGap",
  "previewScale",
  "pageNumberStart"
]);

const SIMULATION_PERIOD_OPTIONS = ["30", "60", "90"];

const AUTO_COMPACT_STYLE = {
  titleSize: 30,
  subtitleSize: 13,
  bodySize: 11,
  captionSize: 10,
  footerSize: 8,
  paddingX: 30,
  paddingTop: 24,
  paddingBottom: 26,
  sectionGap: 10,
  cardGap: 8,
  lineHeight: 1.48,
  titleLineWidth: 120,
  titleLineHeight: 3,
  heroLogoSize: 42,
  heroGap: 22
};

const AUTO_POLISH_STYLE = {
  titleSize: 34,
  subtitleSize: 14,
  bodySize: 12,
  captionSize: 10,
  footerSize: 8,
  paddingX: 40,
  paddingTop: 28,
  paddingBottom: 30,
  sectionGap: 12,
  cardGap: 9,
  lineHeight: 1.52,
  titleLineWidth: 150,
  titleLineHeight: 4,
  heroLogoSize: 50,
  heroGap: 24
};

const AUTO_COMPACT_BLOCKS = {
  cover: {
    "cover-main": { scale: 1, width: 100, y: 0 }
  },
  issues: {
    "issues-head": { width: 103 },
    "issues-card-1": { width: 103, scale: 1.02 },
    "issues-card-2": { width: 103, scale: 1.02 },
    "issues-card-3": { width: 103, scale: 1.02 },
    "issues-note": { width: 103 }
  },
  strategy: {
    "strategy-head": { width: 103 },
    "strategy-cols": { width: 104, scale: 1.03 },
    "strategy-bottom": { width: 103 },
    "strategy-compare": { width: 104 }
  },
  triad: {
    "triad-head": { width: 103 },
    "triad-cols": { width: 104, scale: 1.02 },
    "triad-bottom": { width: 103 }
  },
  measures: {
    "measures-head": { width: 103 },
    "measures-card-1": { width: 103 },
    "measures-card-2": { width: 103 },
    "measures-card-3": { width: 103 },
    "measures-card-4": { width: 103 },
    "measures-note": { width: 103 }
  },
  simulation: {
    "simulation-head": { width: 103 },
    "simulation-table": { width: 105, scale: 1.03 },
    "simulation-note": { width: 103 }
  },
  funnel: {
    "funnel-head": { width: 103 },
    "funnel-table": { width: 103 },
    "funnel-result": { width: 104, scale: 1.02 }
  },
  merit: {
    "merit-head": { width: 103 },
    "merit-card-1": { width: 103 },
    "merit-card-2": { width: 103 },
    "merit-card-3": { width: 103 },
    "merit-note": { width: 103 }
  },
  cases: {
    "cases-head": { width: 103 },
    "cases-main": { width: 106, scale: 1.05 }
  },
  conclusion: {
    "conclusion-head": { width: 103 },
    "conclusion-card-1": { width: 103 },
    "conclusion-card-2": { width: 103 },
    "conclusion-card-3": { width: 103 },
    "conclusion-note": { width: 103 }
  },
  closing: {
    "closing-main": { scale: 1, width: 100, y: 0 }
  }
};

const AUTO_POLISH_BLOCKS = {
  cover: {
    "cover-main": { scale: 1, width: 100, y: 0 }
  },
  triad: {
    "triad-cols": { width: 103, scale: 1.01 },
    "triad-bottom": { width: 102 }
  },
  simulation: {
    "simulation-table": { width: 103, scale: 1.02 },
    "simulation-note": { width: 102 }
  },
  funnel: {
    "funnel-table": { width: 102 },
    "funnel-result": { width: 103, scale: 1.01 }
  },
  cases: {
    "cases-main": { width: 104, scale: 1.03 }
  },
  closing: {
    "closing-main": { scale: 1, width: 100, y: 0 }
  }
};

const DEFAULT_TEMPLATE_BLOCKS = {
  cover: {
    "cover-main": { scale: 1, width: 100, y: 0 }
  },
  triad: {
    "triad-head": { width: 100 },
    "triad-cols": { width: 100, scale: 1 },
    "triad-bottom": { width: 100 }
  },
  funnel: {
    "funnel-head": { width: 100 },
    "funnel-table": { width: 100, scale: 1 },
    "funnel-result": { width: 100, scale: 1 }
  },
  merit: {
    "merit-head": { width: 100 },
    "merit-card-1": { width: 100 },
    "merit-card-2": { width: 100 },
    "merit-card-3": { width: 100 },
    "merit-note": { width: 100 }
  },
  conclusion: {
    "conclusion-head": { width: 100 },
    "conclusion-card-1": { width: 100 },
    "conclusion-card-2": { width: 100 },
    "conclusion-card-3": { width: 100 },
    "conclusion-note": { width: 100, y: 14 }
  },
  closing: {
    "closing-main": { scale: 1, width: 100, y: 0 }
  }
};

const LEGACY_TEMPLATE_BLOCK_FIXES = {
  cover: {
    "cover-main": [
      { match: { scale: 1.08, width: 110, y: -16 }, replace: { scale: 1, width: 100, y: 0 } },
      { match: { scale: 1.08, width: 108, y: -8 }, replace: { scale: 1, width: 100, y: 0 } },
      { match: { scale: 1.05, width: 105, y: -4 }, replace: { scale: 1, width: 100, y: 0 } },
      { match: { scale: 1.04, width: 100, y: 0 }, replace: { scale: 1, width: 100, y: 0 } },
      { match: { scale: 1.07, width: 103, y: -6 }, replace: { scale: 1, width: 100, y: 0 } }
    ]
  },
  funnel: {
    "funnel-head": [
      { match: { width: 103 }, replace: { width: 100 } }
    ],
    "funnel-table": [
      { match: { width: 104, scale: 1.02 }, replace: { width: 100, scale: 1 } },
      { match: { width: 103, scale: 1.02 }, replace: { width: 100, scale: 1 } },
      { match: { width: 102 }, replace: { width: 100, scale: 1 } }
    ],
    "funnel-result": [
      { match: { width: 104, scale: 1.02 }, replace: { width: 100, scale: 1 } },
      { match: { width: 103, scale: 1.01 }, replace: { width: 100, scale: 1 } }
    ]
  },
  merit: {
    "merit-head": [
      { match: { width: 103 }, replace: { width: 100 } }
    ],
    "merit-card-1": [
      { match: { width: 103 }, replace: { width: 100 } }
    ],
    "merit-card-2": [
      { match: { width: 103 }, replace: { width: 100 } }
    ],
    "merit-card-3": [
      { match: { width: 103 }, replace: { width: 100 } }
    ]
  },
  conclusion: {
    "conclusion-head": [
      { match: { width: 103 }, replace: { width: 100 } }
    ],
    "conclusion-card-1": [
      { match: { width: 103 }, replace: { width: 100 } }
    ],
    "conclusion-card-2": [
      { match: { width: 103 }, replace: { width: 100 } }
    ],
    "conclusion-card-3": [
      { match: { width: 103 }, replace: { width: 100 } }
    ],
    "conclusion-note": [
      { match: { width: 103 }, replace: { width: 100, y: 14 } },
      { match: { width: 100 }, replace: { width: 100, y: 14 } }
    ]
  },
  closing: {
    "closing-main": [
      { match: { scale: 1.08, width: 110, y: -14 }, replace: { scale: 1, width: 100, y: 0 } },
      { match: { scale: 1.08, width: 108, y: -8 }, replace: { scale: 1, width: 100, y: 0 } },
      { match: { scale: 1.05, width: 105, y: -4 }, replace: { scale: 1, width: 100, y: 0 } },
      { match: { scale: 1.04, width: 100, y: 0 }, replace: { scale: 1, width: 100, y: 0 } },
      { match: { scale: 1.07, width: 103, y: -6 }, replace: { scale: 1, width: 100, y: 0 } }
    ]
  }
};

function objectMatches(source, match) {
  return Object.entries(match).every(([key, value]) => source?.[key] === value);
}

function normalizeHeroLogoBlockState(templateId, blockId, blockState) {
  const isCoverHero = templateId === "cover" && blockId === "cover-main";
  const isClosingHero = templateId === "closing" && blockId === "closing-main";
  if (!isCoverHero && !isClosingHero) {
    return blockState;
  }
  return {
    ...blockState,
    x: 0,
    y: Math.max(0, Number(blockState?.y) || 0),
    scale: Math.max(0.55, Math.min(1, Number(blockState?.scale) || 1)),
    width: Math.max(55, Math.min(100, Number(blockState?.width) || 100))
  };
}

function applyLegacyTemplateBlockFixes(templateId, blockStates) {
  const fixes = LEGACY_TEMPLATE_BLOCK_FIXES[templateId];
  if (!blockStates) {
    return blockStates;
  }
  const nextStates = deepClone(blockStates);
  if (fixes) {
    Object.entries(fixes).forEach(([blockId, rules]) => {
      const current = nextStates[blockId];
      if (!current) {
        return;
      }
      const rule = rules.find((item) => objectMatches(current, item.match));
      if (rule) {
        nextStates[blockId] = {
          ...current,
          ...rule.replace
        };
      }
    });
  }
  Object.keys(nextStates).forEach((blockId) => {
    const current = nextStates[blockId];
    if (!current) {
      return;
    }
    nextStates[blockId] = normalizeHeroLogoBlockState(templateId, blockId, current);
  });
  return nextStates;
}

function getTemplateId(slide) {
  return slide?.templateId || slide?.id || "";
}

function buildBaseTemplatePayload() {
  return {
    slides: SLIDE_DEFS.map((def) => ({
      id: def.id,
      templateId: def.id,
      on: def.on,
      vals: Object.fromEntries(def.fields.map((field) => [field.k, field.d])),
      blockStates: deepClone(DEFAULT_TEMPLATE_BLOCKS[def.id] || {})
    })),
    style: deepClone(DEFAULT_STYLE),
    deal: deepClone(DEFAULT_DEAL),
    ui: {
      editorTab: "content",
      previewMode: "current",
      selectedSlideId: SLIDE_DEFS[0]?.id || "cover",
      selectedBlockId: null,
      previewFocusId: SLIDE_DEFS[0]?.id || "cover"
    },
    meta: {
      lastSavedAt: null
    }
  };
}

function buildPayloadSlide(templateId, values = {}, options = {}) {
  const def = SLIDE_DEFS.find((slide) => slide.id === templateId);
  if (!def) {
    throw new Error(`Unknown templateId: ${templateId}`);
  }
  const baseValues = Object.fromEntries(def.fields.map((field) => [field.k, field.d]));
  const mergedValues = templateId === "simulation"
    ? normalizeSimulationValues({ ...baseValues, ...values })
    : { ...baseValues, ...values };
  return {
    id: options.id || templateId,
    templateId,
    on: typeof options.on === "boolean" ? options.on : def.on,
    vals: mergedValues,
    blockStates: deepClone(DEFAULT_TEMPLATE_BLOCKS[templateId] || {})
  };
}

function isSystemMasterTemplate(templateOrId) {
  const id = typeof templateOrId === "string" ? templateOrId : templateOrId?.id;
  return SYSTEM_TEMPLATE_ID_SET.has(id) || Boolean(templateOrId?.isSystem);
}

function setPayloadSlideValues(payload, templateId, values) {
  const slide = payload.slides.find((item) => (item.templateId || item.id) === templateId);
  if (!slide?.vals || !values) {
    return;
  }
  Object.entries(values).forEach(([key, value]) => {
    if (key in slide.vals) {
      slide.vals[key] = value;
    }
  });
}

function getSlideFieldDefaultValue(templateId, key) {
  const slide = SLIDE_DEFS.find((item) => item.id === templateId);
  const field = slide?.fields?.find((item) => item.k === key);
  return field?.d || "";
}

function normalizeGlobalSignatureSettings(raw = {}) {
  return {
    ownerName: toText(raw.ownerName),
    signatureCompany: toText(raw.signatureCompany),
    signatureDivision: normalizeMultiline(raw.signatureDivision || "").trim(),
    signatureLabel: toText(raw.signatureLabel),
    senderService: toText(raw.senderService)
  };
}

function loadGlobalSignatureSettingsRecord() {
  try {
    const raw = localStorage.getItem(GLOBAL_SIGNATURE_SETTINGS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.warn("共通署名設定の読込に失敗しました", error);
    return null;
  }
}

function loadGlobalSignatureSettings() {
  const record = loadGlobalSignatureSettingsRecord();
  return record ? normalizeGlobalSignatureSettings(record) : null;
}

function saveGlobalSignatureSettings(settings) {
  localStorage.setItem(GLOBAL_SIGNATURE_SETTINGS_KEY, JSON.stringify({
    ...normalizeGlobalSignatureSettings(settings),
    updatedAt: new Date().toISOString()
  }));
}

function getGlobalSignatureSettingsUpdatedAt() {
  return loadGlobalSignatureSettingsRecord()?.updatedAt || null;
}

function findSlideByTemplateInCollection(slides, templateId) {
  return Array.isArray(slides)
    ? slides.find((slide) => (slide.templateId || slide.id) === templateId) || null
    : null;
}

function getCurrentGlobalSignatureSettings() {
  const closing = findSlideByTemplateInCollection(state?.slides, "closing");
  const deal = state?.deal || {};
  return normalizeGlobalSignatureSettings({
    ownerName: deal.ownerName || deal.mailSenderName || closing?.vals?.rep || "",
    signatureCompany: closing?.vals?.company || deal.mailSenderCompany || DEFAULT_DEAL.mailSenderCompany,
    signatureDivision: closing?.vals?.division || getSlideFieldDefaultValue("closing", "division"),
    signatureLabel: closing?.vals?.repLabel || getSlideFieldDefaultValue("closing", "repLabel"),
    senderService: deal.mailSenderService || DEFAULT_DEAL.mailSenderService
  });
}

function getGlobalSignatureSettingsSeed() {
  return loadGlobalSignatureSettings() || getCurrentGlobalSignatureSettings();
}

function applyGlobalSignatureSettingsToSlidesAndDeal(slides, deal, settings) {
  const normalized = normalizeGlobalSignatureSettings(settings);
  if (deal) {
    deal.ownerName = normalized.ownerName;
    deal.mailSenderName = normalized.ownerName;
    deal.mailSenderCompany = normalized.signatureCompany;
    deal.mailSenderService = normalized.senderService;
  }
  const closing = findSlideByTemplateInCollection(slides, "closing");
  if (closing?.vals) {
    closing.vals.company = normalized.signatureCompany;
    closing.vals.division = normalized.signatureDivision;
    closing.vals.repLabel = normalized.signatureLabel;
    closing.vals.rep = normalized.ownerName;
  }
}

function applyGlobalSignatureSettingsToPayload(payload, settings) {
  const nextPayload = payload || buildBaseTemplatePayload();
  nextPayload.deal = {
    ...DEFAULT_DEAL,
    ...(nextPayload.deal || {})
  };
  applyGlobalSignatureSettingsToSlidesAndDeal(nextPayload.slides, nextPayload.deal, settings);
  return nextPayload;
}

function applySavedGlobalSignatureSettingsToPayload(payload) {
  const savedSettings = loadGlobalSignatureSettings();
  return savedSettings ? applyGlobalSignatureSettingsToPayload(payload, savedSettings) : payload;
}

function buildTemplatePayloadWithOverrides({ slideValues = {}, dealValues = {}, styleValues = {} } = {}) {
  const payload = buildBaseTemplatePayload();
  Object.entries(slideValues).forEach(([templateId, values]) => {
    setPayloadSlideValues(payload, templateId, values);
  });
  payload.deal = {
    ...payload.deal,
    ...dealValues
  };
  payload.style = {
    ...payload.style,
    ...styleValues
  };
  payload.style.footerText = stripUrlsFromFooterText(payload.style.footerText);
  return payload;
}

const HUMAN_AGENCY_STYLE_VALUES = {
  theme: "custom",
  titleSize: 31,
  subtitleSize: 13,
  bodySize: 11,
  captionSize: 10,
  paddingX: 54,
  paddingTop: 38,
  paddingBottom: 40,
  sectionGap: 16,
  cardGap: 10,
  lineHeight: 1.58,
  titleLineWidth: 164,
  heroLogoSize: 44,
  heroGap: 44,
  accent: "#3160d2",
  accentDark: "#1d42b3",
  accentSoft: "#eaf0ff",
  surfaceSoft: "#f7f9ff",
  gold: "#deb847",
  calloutBg: "#fce4e4",
  calloutText: "#cb4f50",
  showFooter: false,
  showPageNumber: true
};

const FIELD_GUIDE_LIBRARY = {
  simulation: {
    simRole: {
      badge: "営業が入力",
      help: "クライアントに伝わりやすいよう、職種 → 雇用形態 → エリアの順で整理します。"
    },
    simEmployment: {
      badge: "営業が入力",
      help: "正社員 / パート / 契約社員など、提案対象の雇用形態を明記します。"
    },
    simArea: {
      badge: "営業が入力",
      help: "都道府県や拠点群など、商談で合意した対象エリアを入力します。"
    },
    simTarget: {
      badge: "補足条件",
      help: "複数勤務地や初回配信など、対象条件の補足があれば短く添えます。"
    },
    budget: {
      badge: "営業が入力",
      help: "提案全体の予算を総額で入力します。30日・60日・90日のどれでも共通で使う基準です。"
    },
    deliveryBudget: {
      badge: "営業が入力",
      help: "60日・90日を選んだときだけ使います。フリークリック込みの配信予算を入れます。"
    },
    period: {
      badge: "営業が入力",
      help: "30日 / 60日 / 90日から選びます。60日・90日では配信予算の入力欄が追加されます。"
    },
    cpcMin: {
      badge: "自動計算に使う",
      help: "下限・上限を入れると、クリック数と応募数のレンジを自動で算出します。"
    },
    cpcMax: {
      badge: "自動計算に使う",
      help: "クリック単価の見立ては、過去実績や競合状況に合わせて保守的に置くのがおすすめです。"
    },
    cvrMin: {
      badge: "自動計算に使う",
      help: "応募率の下限・上限は、原稿改善前後の差分が分かるよう幅を持たせます。"
    },
    cvrMax: {
      badge: "自動計算に使う",
      help: "応募率は 0.8〜1.2% など、初期仮説として説明しやすいレンジで置くと使いやすくなります。"
    },
    efficiencyDisplayMode: {
      badge: "クライアント向け表示",
      help: "クライアント向け資料では、具体金額ではなく『ぼかして表示』が安全です。"
    },
    performanceSummary: {
      badge: "提案メッセージ",
      help: "金額を出さない代わりに、応募効率をどう評価するかを一文で添えます。"
    }
  },
  funnel: {
    applyN: {
      badge: "営業が入力",
      help: "応募数はシミュレーション結果や過去実績をもとに、現実的な着地点で入力します。"
    },
    spiR: {
      badge: "自動計算に使う",
      help: "書類通過率・面接化率・内定率の3段階で置くと、改善ポイントが伝わりやすくなります。"
    },
    ivR: {
      badge: "自動計算に使う",
      help: "歩留まりが甘すぎると説得力が落ちるため、営業現場で説明しやすい数字に寄せます。"
    },
    offerR: {
      badge: "自動計算に使う",
      help: "内定率は高すぎる仮説を避け、クライアントが納得しやすいラインで置きます。"
    },
    resultDisplayMode: {
      badge: "クライアント向け表示",
      help: "採用コストの具体金額は通常非表示にし、採用数や見立てで伝えるのがおすすめです。"
    },
    calcBudget: {
      badge: "内部検討向け",
      help: "参考計算用です。具体金額を出す場合だけ使い、通常は入力しなくても問題ありません。"
    }
  },
  cases: {
    caseMetricDisplayMode: {
      badge: "クライアント向け表示",
      help: "他社実績は、具体金額よりも『どんな成果が出たか』を先に見せる方が通りやすいです。"
    },
    c1Pos: {
      badge: "営業が入力",
      help: "職種 → 雇用形態 → エリアの順で情報をそろえると、比較しやすい事例になります。"
    },
    c1Emp: {
      badge: "営業が入力",
      help: "雇用形態が違うと成果差の説明が変わるため、事例でも分けておくと安全です。"
    },
    c1Area: {
      badge: "営業が入力",
      help: "都市圏 / 地方など、エリア差が成果に影響する場合は必ず入れておきます。"
    },
    c1Outcome: {
      badge: "成果の要約",
      help: "『直接応募比率が上がった』『採用計画が立てやすくなった』など、定性的な成果を短くまとめます。"
    }
  }
};

const FIELD_EXAMPLE_LIBRARY = {
  cover: {
    subtitle: [
      "採用計画を前に進めるためのご提案",
      "応募量と応募品質を両立する採用改善のご提案"
    ],
    planDesc: [
      "現状の採用導線を整理し、必要人数を安定確保するための改善案です。",
      "紹介依存を抑えながら、直接応募を増やすための運用設計をご提案します。"
    ],
    tagline: [
      "今必要なのは、単発施策ではなく再現性のある採用導線です",
      "応募数だけでなく、採用につながる接点設計へ"
    ]
  },
  issues: {
    pageSubtitle: [
      "採用数を伸ばしにくい構造的な課題",
      "応募獲得と選考歩留まりの両面課題"
    ],
    bottomMsg: [
      "媒体選定・原稿設計・初期選考を一体で見直すことで、採用成果は改善しやすくなります。",
      "今ある施策を活かしつつ、成果につながる工程から優先的に整えることが重要です。"
    ]
  },
  strategy: {
    bottomText: [
      "広告任せではなく、採用計画から逆算して応募導線を設計する",
      "必要人数を安定確保できる、再現性の高い採用運用へ移行する"
    ],
    compare3Value: [
      "高止まり -> 説明しやすい水準へ",
      "読みにくい -> 月次で判断しやすい状態へ"
    ]
  },
  measures: {
    m1D: [
      "現場が求める人物像を再整理し、求人で伝える優先順位を明確にします。",
      "応募後ではなく応募前からミスマッチを減らせるよう、訴求内容を組み直します。"
    ],
    m2D: [
      "勤務地、職種、配信条件を見直し、必要なターゲットへ届く設定に整えます。",
      "広告予算と配信期間を切り分け、複数月でも説明しやすい試算へ整理します。"
    ],
    m3D: [
      "応募後の連絡速度や選考導線を整え、面接化率と辞退抑制の両立を図ります。",
      "現場負荷を増やしすぎない範囲で、初期見極めの精度を高める流れへ調整します。"
    ]
  },
  conclusion: {
    closingMsg: [
      "まずは優先職種・配信期間・評価指標をそろえ、改善の1サイクルを着実に回すご提案です。",
      "短期の応募獲得だけでなく、次回以降も再現できる採用運用へつなげるご提案です。"
    ]
  },
  simulation: {
    simNote: [
      "広告予算と配信期間を切り分けることで、30日以外の提案でも説明しやすい試算になります。",
      "初回提案では強気すぎる数字を避け、クライアントが納得しやすい中間レンジで設計しています。"
    ],
    performanceSummary: [
      "初期検証として現実的な応募効率を見込める水準です。",
      "まずは十分に検証価値のあるレンジで、次の改善判断につなげやすい試算です。"
    ]
  },
  funnel: {
    fNote: [
      "歩留まりを分解して示すことで、どの工程を改善すると採用数が伸びるか共有しやすくなります。",
      "応募数の大小だけでなく、面接化率と内定率まで見て改善余地を明確にします。"
    ],
    resultAbstract: [
      "初期配信として現実的な採用到達ラインを狙える設計です。",
      "営業説明しやすい、無理のない歩留まりを前提にした見立てです。"
    ]
  }
};

function buildTemplatePayloadHumanAgency() {
  const payload = buildBaseTemplatePayload();
  payload.slides = [
    buildPayloadSlide("cover", {
      subtitle: "人材紹介の活用と自社採用強化のご提案",
      planDesc: "人材紹介費の見直しと、自社応募の拡大を\n両立する採用改善のご提案をいたします。",
      tagline: "紹介に頼りきらず、安定して採用できる体制へ"
    }),
    buildPayloadSlide("issues", {
      pageTitle: "現状課題の整理",
      pageSubtitle: "人材紹介中心の採用でよくお伺いするお困りごと",
      issue1Title: "採用1名あたりの費用が高止まりしている",
      issue1Desc: "紹介手数料は1名採用ごとに発生するため、\n採用人数が増えるほど費用の総額が膨らんでいきます。\n固定費（紹介費）と変動費（媒体広告）のバランス見直しが必要です。",
      issue2Title: "自社への直接応募が少ない",
      issue2Desc: "求人媒体の活用が限定的な場合、\n求職者との接点が紹介会社に偏りやすくなります。\n自社で母集団を作れる仕組みが必要です。",
      issue3Title: "採用スピードが読みづらい",
      issue3Desc: "紹介会社からの推薦タイミングに左右されるため、\n採用計画との間にズレが生じやすくなります。\n毎月安定した応募が入る仕組みがあれば、計画精度が高まります。",
      bottomMsg: "紹介をやめるのではなく、自社応募の導線を追加することで、紹介との最適なバランスを作れます。"
    }),
    buildPayloadSlide("strategy", {
      pageTitle: "まず結論 ― どちらが向いているか",
      leftHeader: "人材紹介（成果報酬型）",
      rightHeader: "求人ボックス（おすすめ）",
      goal1: "",
      goal1D: "○ 採用が決まったときのみ支払いが発生\n○ ピンポイント・高単価職種に向く\n△ 採用1名あたりの費用が高額になりやすい\n△ 複数採用になると費用総額が膨らみやすい\n△ 採用単価の改善余地が見えにくい",
      goal2: "", goal2D: "",
      goal5: "", goal5D: "",
      goal3: "",
      goal3D: "○ 初期費用なし・掲載無料から始められる\n○ 月の予算上限を自社でコントロールできる\n○ 求人内容の改善で採用単価を下げられる\n○ 複数職種・継続採用に向いている\n○ データを見ながら毎月改善できる",
      goal4: "", goal4D: "",
      goal6: "", goal6D: "",
      bottomLabel: "",
      bottomText: "紹介を卒業する必要はありません。役割分担して併用することで、それぞれの強みを活かした採用が可能です。",
      compare1Label: "", compare1Value: "",
      compare2Label: "", compare2Value: "",
      compare3Label: "", compare3Value: ""
    }, { id: "strategy-human-agency-conclusion" }),
    buildPayloadSlide("cases", {
      pageTitle: "人材紹介との主な違い",
      pageSubtitle: "費用の発生タイミングと改善の仕組みに違いがあります",
      headerItemLabel: "比較項目",
      headerValueLabel: "違い",
      c1Co: "人材紹介（成果報酬型） と 求人ボックス",
      customRows: [
        "費用の発生||人材紹介: 採用決定・入社時（1名あたり数十〜数百万円） / 求人ボックス: 求人がクリックされた時（1クリック数百円程度）",
        "月額費用の管理||人材紹介: 採用数によって変動 / 求人ボックス: 月の予算上限で管理可能",
        "1名あたりの費用||人材紹介: 明確だが高額になりやすい / 求人ボックス: 求人内容の改善で下げていける",
        "改善の進め方||人材紹介: 改善の余地が見えにくい / 求人ボックス: クリック・応募データで改善可能",
        "採用スピード||人材紹介: 推薦タイミング次第 / 求人ボックス: 予算を増やせばすぐに露出を強化可能",
        "向いているケース||人材紹介: 少数採用・高度な専門職 / 求人ボックス: 複数職種・継続的な採用活動"
      ].join("\n"),
      footerNote: "求人ボックスは費用を自社でコントロールでき、改善しながら採用単価を下げていける仕組みです。"
    }, { id: "cases-human-agency-compare" }),
    buildPayloadSlide("merit", {
      pageTitle: "求人ボックスを使う3つの理由",
      me1T: "採用予算を「自社でコントロール」できる",
      me1D: "月の採用計画に合わせて、予算・掲載量・改善の進め方を\n自社でコントロールできます。\n人材紹介と違い、費用の上限をあらかじめ決めて運用できるため、\n予期せぬ費用増加のリスクを抑えられます。",
      me2T: "求人内容の改善で採用単価を下げていける",
      me2D: "タイトル・条件・写真・応募の流れを見直すことで、\n1応募あたり・1採用あたりの費用を継続的に改善していけます。\n求人内容の作成・改善は弊社側で対応いたします。",
      me3T: "採用が必要なタイミングで素早く動ける",
      me3D: "急ぎで採用したい職種だけ露出を強めたり、\n採用が決まったら停止したりと、\n状況に合わせたメリハリのある運用ができます。\n紹介会社に依頼してから推薦が来るまでの待ち時間も解消できます。",
      bottomMsg: "紹介だけに依存せず、自社で採用を回せる基盤を少しずつ作っていくご提案です。"
    }, { id: "merit-human-agency-reasons" }),
    buildPayloadSlide("strategy", {
      pageTitle: "使い分けの考え方",
      leftHeader: "人材紹介が向くケース",
      rightHeader: "求人ボックスが向くケース",
      goal1: "",
      goal1D: "・高度な専門職・管理職の少数採用\n・ピンポイントで1名だけ採りたい\n・初期費用を抑えて成果が出た分だけ払いたい",
      goal2: "", goal2D: "",
      goal5: "", goal5D: "",
      goal3: "",
      goal3D: "・継続的な採用・常に母集団を作りたい\n・複数職種・複数拠点での採用\n・採用単価を下げながら採用したい",
      goal4: "", goal4D: "",
      goal6: "", goal6D: "",
      bottomLabel: "おすすめの組み合わせ",
      bottomText: "人材紹介でピンポイントの専門職・管理職を補完しながら、\n求人ボックスで継続的な母集団形成 → 採用単価の最適化",
      compare1Label: "", compare1Value: "",
      compare2Label: "", compare2Value: "",
      compare3Label: "", compare3Value: ""
    }, { id: "strategy-human-agency-usage" }),
    buildPayloadSlide("cases", {
      pageTitle: "よくあるご質問",
      headerItemLabel: "質問",
      headerValueLabel: "回答",
      c1Co: "Q&A",
      customRows: [
        "Q. 成果報酬型のほうがムダがないのでは？||A. 成果報酬型は採用が決まってから費用が発生する反面、1名あたりの採用単価が高くなりやすく、採用人数が増えると総額が大きく膨らみます。求人ボックスは予算内で改善を重ねることで、中長期で採用単価を下げやすい仕組みです。",
        "Q. クリックだけ増えて応募・採用につながらないのが心配です。||A. 求人内容の改善と配信設定の調整をセットで行い、応募率を高める運用が重要です。タイトル・条件・応募の流れの見直しが特に効果的です。求人の作成・改善は弊社側で対応いたしますので、貴社のご負担を抑えながら進められます。",
        "Q. どちらか一方に絞るべきですか？||A. 人材紹介＝ピンポイント採用、求人ボックス＝継続的な母集団形成、という役割分担で併用いただいている企業が多くいらっしゃいます。紹介費の総額を抑えつつ、採用の安定化が期待できます。",
        "Q. 求人内容の作成は自社でやる必要がありますか？||A. 求人の作成・改善・配信の設定・月次のご報告まで、弊社側でまとめて対応いたします。貴社のご負担は最小限で進めていただけます。"
      ].join("\n"),
      footerNote: "ご不明な点があればお気軽にお問い合わせください。"
    }, { id: "cases-human-agency-faq" }),
    buildPayloadSlide("simulation", {
      pageTitle: "運用シミュレーション",
      simRole: "営業職",
      simEmployment: "正社員",
      simArea: "東京都",
      simTarget: "営業職／正社員／東京都で求人ボックスを90日間運用した場合の想定",
      headerItemLabel: "項目",
      headerValueLabel: "想定",
      pointLabel: "ポイント",
      budget: "300000",
      period: "90",
      customRows: [
        "ご予算||300,000 円 / 90日",
        "想定クリック単価||約 150 〜 237 円||1クリックあたりの費用（上限設定で管理可能）",
        "想定クリック数||約 1,265 〜 2,000 件||求人が見られた回数",
        "想定応募率||約 0.35 〜 0.50 %||クリックから応募に至る割合",
        "想定応募数||約 4 〜 10 件",
        "想定応募単価||約 30,000 〜 75,000 円||1応募あたりにかかる費用"
      ].join("\n"),
      simNote: "上記は東京都の営業職・正社員での一般的な目安です。人材紹介の1名あたり採用単価（年収の30〜35％が一般的）と比較すると、自社応募で採用できた場合の費用を大幅に抑えられる可能性があります。紹介併用を前提に、母集団形成の一部を担う想定での試算です。"
    }),
    buildPayloadSlide("measures", {
      pageTitle: "ご提案まとめ",
      pageSubtitle: "人材紹介＋求人ボックスの併用で、採用コストを最適化する",
      m1T: "人材紹介はピンポイント採用で継続活用",
      m1D: "専門職・管理職などで必要な採用は、\n引き続き人材紹介で進めていただけます。",
      m2T: "求人ボックスで継続的な母集団を形成",
      m2D: "複数職種・継続採用の領域は自社応募で賄い、\n紹介手数料の総額を抑える構造をつくります。",
      m3T: "改善しながら採用単価を下げていく",
      m3D: "クリック数・応募数・採用結果をもとに、\n毎月改善提案をお伝えいたします。",
      m4T: "求人作成から運用まで弊社で対応",
      m4D: "求人の作成・改善・配信の設定・月次のご報告まで\n弊社でまとめて対応いたします。\n貴社のご負担を最小限に、採用の仕組みを整えていきます。",
      bottomMsg: "紹介を卒業するのではなく、役割分担して使うことで採用コストを最適化するご提案です。貴社の採用成功に向けて、弊社で伴走させていただければ幸いです。"
    }, { id: "measures-human-agency-summary" }),
    buildPayloadSlide("closing", {
      company: "株式会社カカクコム",
      division: "HRカンパニー\n営業本部\nクライアント営業1部"
    })
  ];
  payload.style = {
    ...payload.style,
    ...HUMAN_AGENCY_STYLE_VALUES
  };
  payload.deal = {
    ...payload.deal,
    proposalName: "人材紹介の活用と自社採用強化のご提案",
    currentChannel: "人材紹介会社を中心に運用。求人媒体の活用は限定的で、自社応募が少ない。",
    mainIssue: "採用人数の増加に伴って紹介手数料の総額が膨らみやすい。",
    proposalPoint: "人材紹介を活かしつつ、自社応募の導線を追加して採用コストと採用スピードを最適化する。",
    nextAction: "優先職種と継続採用ポジションを整理し、併用前提の初期設計を進める。"
  };
  payload.style.footerText = stripUrlsFromFooterText(payload.style.footerText);
  payload.ui = {
    ...payload.ui,
    selectedSlideId: "cover",
    previewFocusId: "cover"
  };
  payload.meta = {
    ...payload.meta,
    exactSlides: true
  };
  return payload;
}

function buildTemplatePayloadNoPaidHistory() {
  const payload = buildBaseTemplatePayload();
  payload.slides = [
    buildPayloadSlide("cover", {
      subtitle: "採用立ち上げのご提案",
      planDesc: "無料掲載を中心とした採用活動から、\n有料掲載を安全に始めるための段階的なご提案です。",
      tagline: "初めての有料運用でも、小さく始めて着実に成果を確認"
    }),
    buildPayloadSlide("issues", {
      pageTitle: "現状課題の整理",
      pageSubtitle: "無料掲載だけで運用されている企業でよくお伺いするお困りごと",
      issue1Title: "応募数が時期によって大きく変動する",
      issue1Desc: "無料掲載だけでは露出の量をコントロールしづらく、\n採用したい時期に応募が不足してしまうことがあります。\n必要なときに必要な人数を集められる仕組みが求められます。",
      issue2Title: "効果の確認がしづらく、改善の判断が難しい",
      issue2Desc: "どの求人にどれくらい反応があったか、どのキーワードで見られているかが\n見えにくく、改善すべきポイントを判断しづらい状況になりがちです。\nクリック数や応募数のデータで改善の方向性を見極めることができます。",
      issue3Title: "競合他社と比較したときに求人が埋もれやすい",
      issue3Desc: "有料掲載を使っている他社が検索結果で上位に並ぶため、\n無料掲載だけでは表示機会で不利になりやすい傾向があります。\n有料掲載で露出を確保することで、比較検討の場面で選ばれやすくなります。",
      bottomMsg: "無料掲載を続けながら、まずは小さな予算で有料掲載を試し、段階的に検証していくご提案です。"
    }),
    buildPayloadSlide("strategy", {
      pageTitle: "まず結論 ― どちらを軸にすべきか",
      leftHeader: "無料掲載（補助・土台）",
      rightHeader: "有料掲載（おすすめ）",
      goal1: "",
      goal1D: "○ 費用0円で掲載できる\n△ 求人内容の質・更新・需要に左右される\n△ 反応が出るまで時間がかかることがある\n△ 露出量のコントロールが難しい\n△ 採用時期が読みにくい",
      goal2: "", goal2D: "",
      goal5: "", goal5D: "",
      goal3: "",
      goal3D: "○ クリックされた時のみ費用が発生\n○ 予算の上限は自社で決められる\n○ 予算を入れれば露出を増やせる\n○ 応募の量・質を調整しやすい\n○ データで改善しながら運用できる",
      goal4: "", goal4D: "",
      goal6: "", goal6D: "",
      bottomLabel: "",
      bottomText: "無料掲載をやめる必要はありません。無料で土台を作りながら、有料で露出を強化する使い方がおすすめです。",
      compare1Label: "", compare1Value: "",
      compare2Label: "", compare2Value: "",
      compare3Label: "", compare3Value: ""
    }, { id: "strategy-no-paid-conclusion" }),
    buildPayloadSlide("cases", {
      pageTitle: "無料掲載と有料掲載の違い",
      pageSubtitle: "役割の違いを理解したうえで、組み合わせて活用できます",
      headerItemLabel: "比較項目",
      headerValueLabel: "違い",
      c1Co: "無料掲載 と 有料掲載",
      customRows: [
        "費用||無料掲載: 0円 / 有料掲載: クリックされた時のみ発生（予算上限は自社で管理）",
        "露出の作り方||無料掲載: 求人内容の質・需要次第 / 有料掲載: 予算を入れれば増やせる",
        "採用スピード||無料掲載: 反応待ちで時間がかかる / 有料掲載: 応募の立ち上がりが早い",
        "応募の量の調整||無料掲載: 見立てが難しい / 有料掲載: 予算・設定で調整可能",
        "改善の進め方||無料掲載: 効果が見えにくい / 有料掲載: データを見ながら改善可能",
        "位置づけ||無料掲載: 補助・土台 / 有料掲載: 採用活動の主軸として推奨"
      ].join("\n"),
      footerNote: "無料掲載は原稿の土台づくりに、有料掲載は採用活動の主軸として、それぞれ役割が異なります。"
    }, { id: "cases-no-paid-compare" }),
    buildPayloadSlide("merit", {
      pageTitle: "有料掲載を推奨する3つの理由",
      me1T: "必要な人数を、必要な時期に集められる",
      me1D: "無料掲載のように「反応待ち」になりにくく、\n採用の主導権を貴社側で握れるのが有料掲載の強みです。\n予算と配信設計で、応募の量を安定的に作れます。",
      me2T: "運用を続けるほど応募効率が上がる",
      me2D: "クリック数・応募数のデータを見ながら、\n求人内容や配信の設定を少しずつ改善していけます。\n1応募あたり・1採用あたりの費用を下げていくことが可能です。\n求人内容の作成・改善は弊社側で対応いたします。",
      me3T: "無料掲載との併用で成果を最大化できる",
      me3D: "無料掲載で求人内容の土台を整えながら、\n有料掲載で露出を強化することで、相乗効果が生まれます。\nタイトル・条件・写真・応募の流れが整うほど、\n有料掲載の効果も底上げされる構造です。",
      bottomMsg: "無料掲載で得られた反応データも、有料掲載の改善に活かせます。"
    }, { id: "merit-no-paid-reasons" }),
    buildPayloadSlide("measures", {
      pageTitle: "おすすめの運用フロー",
      pageSubtitle: "初めての有料運用でも、段階的に始められます",
      m1T: "STEP 1 重点職種・重点拠点を決める",
      m1D: "まずは採用優先度の高い職種・拠点に絞って\n少額予算から有料掲載を開始いたします。\nいきなり大きな予算を投入せず、検証から始める設計です。",
      m2T: "STEP 2 反応のデータを確認する",
      m2D: "クリック数・クリック単価・応募数の傾向を確認し、\nどの求人が見られているか、どこで離脱しているかを把握します。",
      m3T: "STEP 3 求人内容を改善する",
      m3D: "タイトル・条件・写真・応募の流れを見直し、\n応募率を高める改善を進めます。\n※ 改善作業は弊社側で対応いたします。",
      m4T: "STEP 4 反応の良い求人に予算を集中する",
      m4D: "データで効果が確認できた求人に予算を寄せ、\n配信の設計を最適化していきます。",
      bottomMsg: "小さく始めて、データで確認しながら広げていく設計のため、無理なく有料運用を立ち上げられます。"
    }, { id: "measures-no-paid-flow" }),
    buildPayloadSlide("measures", {
      pageTitle: "成果を出すポイント",
      pageSubtitle: "有料掲載を始める前に、整えておきたい要素",
      m1T: "タイトル",
      m1D: "条件や仕事の魅力を明確に入れることで、\n検索結果で目に留まりやすく、ミスマッチ応募も減らせます。",
      m2T: "仕事内容・給与・勤務地",
      m2D: "情報の抜け漏れがあると求職者が離脱してしまうため、\n基本情報をしっかり埋めることが第一歩です。",
      m3T: "写真",
      m3D: "職場の雰囲気や働く様子がわかる写真を追加することで、\n求職者の検討率が高まります。",
      m4T: "応募の流れ",
      m4D: "応募フォームの入力項目が多すぎると離脱につながります。\n必要な項目に絞ることで応募率の向上が期待できます。",
      bottomMsg: "上記の改善は弊社側で対応いたします。貴社のご負担を最小限に、求人内容を整えてから有料掲載をスタートいたします。"
    }, { id: "measures-no-paid-points" }),
    buildPayloadSlide("simulation", {
      pageTitle: "運用シミュレーション",
      simRole: "営業職",
      simEmployment: "正社員",
      simArea: "東京都",
      simTarget: "営業職／正社員／東京都で求人ボックスを90日間運用した場合の想定",
      headerItemLabel: "項目",
      headerValueLabel: "想定",
      pointLabel: "ポイント",
      budget: "300000",
      period: "90",
      customRows: [
        "ご予算||300,000 円 / 90日",
        "想定クリック単価||約 150 〜 237 円||1クリックあたりの費用（上限設定で管理可能）",
        "想定クリック数||約 1,265 〜 2,000 件||求人が見られた回数",
        "想定応募率||約 0.35 〜 0.50 %||クリックから応募に至る割合",
        "想定応募数||約 4 〜 10 件",
        "想定応募単価||約 30,000 〜 75,000 円||1応募あたりにかかる費用"
      ].join("\n"),
      simNote: "上記は東京都の営業職・正社員での一般的な目安です。初回の運用は検証を重視した設計で、成果を確認してから徐々に予算を拡大していく前提です。応募数は求人内容や求職者の状況によって変わるため確約はできかねますが、改善を重ねることで数値の向上が見込めます。"
    }),
    buildPayloadSlide("cases", {
      pageTitle: "よくあるご質問",
      headerItemLabel: "質問",
      headerValueLabel: "回答",
      c1Co: "Q&A",
      customRows: [
        "Q. 無料掲載だけではダメですか？||A. 無料でも反応が出ることはありますが、露出の量をコントロールしづらく、採用したい時期に応募が入るかが読みにくくなります。採用計画に合わせて動かすなら、有料掲載との併用が効果的です。",
        "Q. 予算が膨らんでしまいそうで不安です。||A. 予算の上限をあらかじめ設定して運用できるため、決めた金額を超えることはありません。少額から始めて、効果を確認しながら徐々に拡大する設計が可能です。",
        "Q. 無料と有料は同時に使えますか？||A. はい。無料掲載は求人内容の土台づくりに、有料掲載は露出の主戦力として、併用いただくのが効率的です。",
        "Q. 求人内容の作成は自社でやる必要がありますか？||A. 求人の作成・改善・配信の設定・月次のご報告まで、弊社側でまとめて対応いたします。初めての有料運用でも、貴社のご負担は最小限で進められます。"
      ].join("\n"),
      footerNote: "ご不明な点があればお気軽にお問い合わせください。"
    }, { id: "cases-no-paid-faq" }),
    buildPayloadSlide("closing", {
      company: "株式会社カカクコム",
      division: "HRカンパニー\n営業本部\nクライアント営業1部"
    })
  ];
  payload.style = {
    ...payload.style,
    ...HUMAN_AGENCY_STYLE_VALUES
  };
  payload.deal = {
    ...payload.deal,
    proposalName: "採用立ち上げのご提案",
    currentChannel: "無料掲載を中心に運用。過去に有料掲載の実施なし。",
    mainIssue: "応募数の変動が大きく、採用時期や改善の判断がしづらい。",
    proposalPoint: "無料掲載を土台にしつつ、有料掲載を少額から段階的に始めて採用の主軸をつくる。",
    nextAction: "重点職種と重点拠点を整理し、初回の少額テスト設計を進める。"
  };
  payload.style.footerText = stripUrlsFromFooterText(payload.style.footerText);
  payload.ui = {
    ...payload.ui,
    selectedSlideId: "cover",
    previewFocusId: "cover"
  };
  payload.meta = {
    ...payload.meta,
    exactSlides: true
  };
  return payload;
}

function buildTemplatePayloadHelloWork() {
  const payload = buildBaseTemplatePayload();
  payload.slides = [
    buildPayloadSlide("cover", {
      subtitle: "ハローワーク運用の見直しご提案",
      planDesc: "現在のハローワーク運用を踏まえ、\nWeb検索層への広がりと応募数の底上げをご提案いたします。",
      tagline: "ハローワークの強みを活かしながら、応募チャネルを拡げる"
    }),
    buildPayloadSlide("issues", {
      pageTitle: "現状課題の整理",
      pageSubtitle: "ハローワーク運用でよくお伺いするお困りごと",
      issue1Title: "応募数が伸び悩んでいる",
      issue1Desc: "公的機関としての信頼性はある一方で、\nWeb検索で仕事を探している層には届きにくく、\n応募数の頭打ちを感じているというお声をいただきます。\nWeb検索層への露出を追加することで、応募の底上げが期待できます。",
      issue2Title: "求人内容の修正や改善に手間がかかる",
      issue2Desc: "掲載内容の変更や募集条件の見直しに時間がかかり、\n採用状況に合わせた素早い調整が難しいケースがあります。\n掲載中でもいつでも修正・停止・再開できる仕組みが必要です。",
      issue3Title: "応募の効果が数字で見えづらい",
      issue3Desc: "どのキーワードから応募が来ているのか、\nどの求人が見られているのかといったデータが取りにくく、\n改善の方向性が判断しにくいというお声も多くあります。\nクリック数・応募数を数字で確認できる仕組みで、改善が進めやすくなります。",
      bottomMsg: "ハローワークの無料掲載はそのままに、Web検索層への広がりと改善の仕組みを追加することで、採用活動の幅が広がります。"
    }),
    buildPayloadSlide("strategy", {
      pageTitle: "まず結論 ― どちらが向いているか",
      leftHeader: "ハローワーク",
      rightHeader: "求人ボックス（おすすめ）",
      goal1: "",
      goal1D: "○ 原則無料で掲載できる\n○ 公的機関としての信頼性がある\n△ Web検索層には届きにくい\n△ 修正・改善に手間がかかりやすい\n△ 効果の可視化が限定的",
      goal2: "", goal2D: "",
      goal5: "", goal5D: "",
      goal3: "",
      goal3D: "○ 無料掲載＋必要に応じて有料で露出強化\n○ Web検索で仕事を探している層に届きやすい\n○ 求人内容の修正・停止・再開が柔軟にできる\n○ クリック数・応募数・流入キーワードで改善可能\n○ 最短即日から掲載開始できる",
      goal4: "", goal4D: "",
      goal6: "", goal6D: "",
      bottomLabel: "",
      bottomText: "ハローワークを卒業する必要はありません。併用することで、それぞれの強みを活かした採用活動が可能です。",
      compare1Label: "", compare1Value: "",
      compare2Label: "", compare2Value: "",
      compare3Label: "", compare3Value: ""
    }, { id: "strategy-conclusion" }),
    buildPayloadSlide("cases", {
      pageTitle: "ハローワークとの主な違い",
      pageSubtitle: "役割分担を理解したうえで、組み合わせて活用できます",
      headerItemLabel: "比較項目",
      headerValueLabel: "違い",
      c1Co: "ハローワーク と 求人ボックス",
      customRows: [
        "掲載費用||ハローワーク: 原則無料 / 求人ボックス: 無料掲載＋有料で露出強化",
        "集客の仕組み||ハローワーク: ハローワーク利用者が中心 / 求人ボックス: Web検索で仕事を探す層に届く",
        "掲載後の改善||ハローワーク: 修正に手間がかかりやすい / 求人ボックス: 求人の修正・停止・再開が柔軟",
        "応募の連絡手段||ハローワーク: 連絡手段が分散しやすい / 求人ボックス: 管理画面で一元管理",
        "効果の確認||ハローワーク: 確認できる指標が限定的 / 求人ボックス: クリック・応募データで改善可能",
        "緊急募集への対応||ハローワーク: 反映までに時間がかかる / 求人ボックス: 最短即日から掲載開始可能"
      ].join("\n"),
      footerNote: "ハローワークとは届く層も改善の進め方も異なるため、重複ではなく補完関係で活用できます。"
    }, { id: "cases-hello-work-compare" }),
    buildPayloadSlide("merit", {
      pageTitle: "求人ボックスを使う3つの理由",
      me1T: "Web検索層の取りこぼしを「上乗せ」できる",
      me1D: "ハローワークだけでは届きにくい\nWeb検索で仕事を探す層にも求人を届けられます。\nハローワークの応募に上乗せする形で、応募数の底上げが期待できます。",
      me2T: "求人内容の改善と配信設計で応募率を上げられる",
      me2D: "タイトル・条件・写真・応募の流れを見直すことで、\n応募率や採用効率を継続的に改善していくことが可能です。\n求人の作成・改善は弊社側で対応いたします。",
      me3T: "必要なタイミングで素早く動ける",
      me3D: "急ぎで採用したい職種だけ露出を強めたり、\n採用が決まったら停止したりと、\n状況に合わせたメリハリのある運用ができます。",
      bottomMsg: "ハローワークの安定した基盤の上に、求人ボックスでWeb検索層への広がりを追加するイメージです。"
    }, { id: "merit-hello-work-reasons" }),
    buildPayloadSlide("strategy", {
      pageTitle: "使い分けの考え方",
      leftHeader: "ハローワークが向くケース",
      rightHeader: "求人ボックスが向くケース",
      goal1: "",
      goal1D: "・公的なチャネルを活用した安定運用\n・費用をかけずに幅広く掲載したい\n・地域密着型の採用",
      goal2: "", goal2D: "",
      goal5: "", goal5D: "",
      goal3: "",
      goal3D: "・Web検索で仕事を探す層に届けたい\n・複数職種・複数拠点で採用したい\n・データを見ながら改善しながら運用したい",
      goal4: "", goal4D: "",
      goal6: "", goal6D: "",
      bottomLabel: "おすすめの組み合わせ",
      bottomText: "ハローワークで無料の基盤を維持しながら、\n求人ボックスでWeb検索層への広がり＋改善運用",
      compare1Label: "", compare1Value: "",
      compare2Label: "", compare2Value: "",
      compare3Label: "", compare3Value: ""
    }, { id: "strategy-hello-work-usage" }),
    buildPayloadSlide("cases", {
      pageTitle: "よくあるご質問",
      headerItemLabel: "質問",
      headerValueLabel: "回答",
      c1Co: "Q&A",
      customRows: [
        "Q. ハローワークだけで十分ではないですか？||A. ハローワークは無料の基盤として有効ですが、Web検索で仕事を探している層には届きにくい傾向があります。求人ボックスを併用することで、応募数と応募の質の両立が期待できます。",
        "Q. 有料掲載は必須ですか？||A. 無料でも掲載可能です。有料掲載は露出を強めたい場合にご利用いただける仕組みで、予算の上限は貴社側でコントロールできます。応募数や採用状況に応じて、柔軟にスタート・停止が可能です。",
        "Q. どちらか一方に絞るべきですか？||A. ハローワーク＝無料の安定基盤、求人ボックス＝Web層への上乗せ、という役割分担で併用いただいている企業が多くいらっしゃいます。どちらも活かす運用をご提案いたします。",
        "Q. 求人内容の作成は自社でやる必要がありますか？||A. 求人の作成・改善・配信の設定・月次のご報告まで、弊社側でまとめて対応いたします。貴社のご負担は最小限で進めていただけます。"
      ].join("\n"),
      footerNote: "ご不明な点があればお気軽にお問い合わせください。"
    }, { id: "cases-hello-work-faq" }),
    buildPayloadSlide("simulation", {
      pageTitle: "運用シミュレーション",
      simRole: "営業職",
      simEmployment: "正社員",
      simArea: "東京都",
      simTarget: "営業職／正社員／東京都で求人ボックスを90日間運用した場合の想定",
      headerItemLabel: "項目",
      headerValueLabel: "想定",
      pointLabel: "ポイント",
      budget: "300000",
      period: "90",
      customRows: [
        "ご予算||300,000 円 / 90日",
        "想定クリック単価||約 150 〜 237 円||1クリックあたりの費用（上限設定で管理可能）",
        "想定クリック数||約 1,265 〜 2,000 件||求人が見られた回数",
        "想定応募率||約 0.35 〜 0.50 %||クリックから応募に至る割合",
        "想定応募数||約 4 〜 10 件",
        "想定応募単価||約 30,000 〜 75,000 円||1応募あたりにかかる費用"
      ].join("\n"),
      simNote: "上記は東京都の営業職・正社員での一般的な目安です。応募数は求人内容や求職者の状況によって変わるため確約はできかねますが、届け先の絞り込みと求人改善により、クリック単価やクリックの入り方は改善が見込めます。ハローワークでの応募に上乗せする形での想定数値です。"
    }),
    buildPayloadSlide("measures", {
      pageTitle: "ご提案まとめ",
      pageSubtitle: "ハローワーク＋求人ボックスの併用で、採用の幅を広げる",
      m1T: "ハローワークの無料掲載はそのまま維持",
      m1D: "既存の採用基盤はそのまま活かし、\n求人ボックスを新しい応募チャネルとして追加します。",
      m2T: "Web検索層への広がりで応募数を底上げ",
      m2D: "ハローワークだけでは届きにくい層にも求人を届け、\n応募数の安定的な増加を目指します。",
      m3T: "改善しながら運用できる仕組み",
      m3D: "クリック数・応募数・流入キーワードのデータをもとに、\n毎月改善提案をお伝えいたします。",
      m4T: "求人作成から運用まで弊社で対応",
      m4D: "求人の作成・改善・配信の設定・月次のご報告まで\n弊社でまとめて対応いたします。\n貴社のご負担を最小限に、採用活動を前に進めていきます。",
      bottomMsg: "ハローワークを卒業するのではなく、組み合わせて使うことで採用の幅を広げるご提案です。貴社の採用成功に向けて、弊社で伴走させていただければ幸いです。"
    }, { id: "measures-hello-work-summary" }),
    buildPayloadSlide("closing", {
      company: "株式会社カカクコム",
      division: "HRカンパニー\n営業本部\nクライアント営業1部"
    })
  ];
  payload.style = {
    ...payload.style,
    ...HUMAN_AGENCY_STYLE_VALUES
  };
  payload.deal = {
    ...payload.deal,
    proposalName: "ハローワーク運用の見直しご提案",
    currentChannel: "ハローワーク運用が中心。Web検索層への広がりと改善の進め方に課題がある。",
    mainIssue: "無料の基盤はある一方で、応募数の伸び悩みと効果の見えづらさがある。",
    proposalPoint: "ハローワークを維持しながら、求人ボックスでWeb検索層への広がりと改善運用を追加する。",
    nextAction: "対象職種と優先採用条件を整理し、併用前提の初期設計を進める。"
  };
  payload.style.footerText = stripUrlsFromFooterText(payload.style.footerText);
  payload.ui = {
    ...payload.ui,
    selectedSlideId: "cover",
    previewFocusId: "cover"
  };
  payload.meta = {
    ...payload.meta,
    exactSlides: true
  };
  return payload;
}

function buildTemplatePayloadIndeedHelloWorkHybrid() {
  const payload = buildBaseTemplatePayload();
  payload.slides = [
    buildPayloadSlide("cover", {
      subtitle: "ハローワーク＋インディード運用の見直しご提案",
      planDesc: "現在のハローワーク・インディードの運用を踏まえ、\n採用チャネルの拡張と応募効率の改善をご提案いたします。",
      tagline: "2媒体の「届きにくい層」に求人ボックスで上乗せ"
    }),
    buildPayloadSlide("issues", {
      pageTitle: "現状課題の整理",
      pageSubtitle: "ハローワーク＋インディードを併用されている企業でよくお伺いするお困りごと",
      issue1Title: "2媒体でカバーしきれない層が残っている",
      issue1Desc: "ハローワークは窓口利用者、インディードは登録ユーザーが中心の集客となり、\n複数の求人サイトを横断して比較検討する層には届きにくい傾向があります。\n取りこぼしている層への露出追加で、応募数の底上げが期待できます。",
      issue2Title: "インディードのクリック単価が想定より高くなっている",
      issue2Desc: "自動入札が中心のため、競合他社の動きで単価が急に上がることがあり、\n予算消化のスピードが読みにくいというお声を多くいただきます。\nクリック単価に上限を設けた運用で、費用の見通しを立てやすくなります。",
      issue3Title: "運用工数・改善の判断軸が定まっていない",
      issue3Desc: "2媒体を同時に運用されていると、どちらを優先して改善すべきか、\nどの指標で判断すべきかが曖昧になりがちです。\n運用代行と月次レポートで、改善の進め方を統一できます。",
      bottomMsg: "ハローワーク・インディードを続けながら、求人ボックスで届かない層への上乗せと運用の仕組み化を進めるご提案です。"
    }),
    buildPayloadSlide("triad", {
      pageTitle: "まず結論 ― 3媒体の役割分担",
      col1Header: "ハローワーク（無料の土台）",
      col1Body: "○ 原則無料で掲載できる\n○ 公的機関としての信頼性\n△ Web検索層には届きにくい\n△ 修正・改善に手間がかかる",
      col2Header: "インディード（Web層の主力）",
      col2Body: "○ Web検索層に広く届く\n○ クリック課金で始めやすい\n△ 除外設定の自由度が限定的\n△ 自動入札で単価が急に上がることがある",
      col3Header: "求人ボックス（上乗せ・効率化） ★ おすすめ",
      col3Body: "○ 複数の求人サイトを横断検索する層に届く\n○ クリック単価に上限を設定できる\n○ 除外キーワード・届け先の絞り込みが細かい\n○ 求人作成から運用まで弊社が代行",
      bottomText: "どれか1つを卒業するのではなく、3媒体の役割を整理して組み合わせることで、採用の幅が広がります。"
    }, { id: "triad-indeed-hw-role" }),
    buildPayloadSlide("triad", {
      pageTitle: "3媒体の違い",
      pageSubtitle: "それぞれの強みと弱みを整理しています",
      col1Header: "ハローワーク",
      col1Body: "掲載費用：原則無料\n主な利用者層：ハローワーク利用者\nクリック単価：-\n除外設定：なし\n届け先の絞り込み：限定的\n掲載後の改善：修正に手間がかかる\n効果の確認：指標が限定的",
      col2Header: "インディード",
      col2Body: "掲載費用：クリック課金（無料掲載も可能）\n主な利用者層：インディード登録・検索層\nクリック単価：自動入札が中心（競合で急騰することあり）\n除外設定：自由度が限定的\n届け先の絞り込み：制限が多い\n掲載後の改善：セルフ運用が基本\n効果の確認：基本指標中心",
      col3Header: "求人ボックス",
      col3Body: "掲載費用：クリック課金（無料掲載も可能）\n主な利用者層：複数サイトを横断する層\nクリック単価：1円単位で上限設定が可能（上限1,000円まで）\n除外設定：細かく設定が可能\n届け先の絞り込み：年齢・性別・雇用形態で調整可能\n掲載後の改善：弊社が求人作成から運用まで対応\n効果の確認：キーワード別・日別で詳細に確認可能",
      bottomText: "3媒体は「届く層」「単価のコントロール性」「運用サポート」で違いがあり、補完関係で活用できます。"
    }, { id: "triad-indeed-hw-diff" }),
    buildPayloadSlide("merit", {
      pageTitle: "求人ボックスを追加する3つの理由",
      me1T: "2媒体では届きにくい層にアプローチできる",
      me1D: "求人ボックスは複数の求人サイトをまとめて検索できる仕組みのため、\nハローワーク・インディードを見ていない求職者にも届けられます。\n重複を避けた新しい母集団を獲得することが可能です。",
      me2T: "ムダクリックを抑えて応募効率を高められる",
      me2D: "「日払い」「短期」「シニア」「学生」など採用対象外のキーワードからの\nクリックを細かく除外でき、年齢・性別・雇用形態で届ける層も絞れます。\nインディードでは難しい細かな調整が、求人ボックスでは可能です。",
      me3T: "クリック単価に上限を設定できる",
      me3D: "1円単位で上限を決められるため、競合他社の動きで単価が急騰しても\n想定外の費用消化を防げます。\nインディードの運用と並行しても、費用の見通しが立てやすくなります。",
      bottomMsg: "求人作成から運用・月次レポートまで弊社で対応いたしますので、既存2媒体の運用に手を加えず追加できます。"
    }, { id: "merit-indeed-hw-reasons" }),
    buildPayloadSlide("triad", {
      pageTitle: "おすすめの役割分担",
      col1Header: "ハローワーク",
      col1Body: "無料の安定基盤として維持\n公的チャネルでの露出は継続し、\n地域密着型の採用で活用します。",
      col2Header: "インディード",
      col2Body: "Web層の主力として継続\n既存の運用はそのまま維持しつつ、\nクリック単価の見直しタイミングで調整します。",
      col3Header: "求人ボックス（追加）",
      col3Body: "取りこぼし層への上乗せ\n2媒体に届きにくい層への露出と、\n除外設定・届け先絞り込みで応募効率を改善します。",
      bottomLabel: "■ おすすめの組み合わせ",
      bottomText: "ハローワークで無料基盤を維持・インディードで主力の露出を継続しながら、\n求人ボックスで取りこぼし層への上乗せ＋運用の効率化"
    }, { id: "triad-indeed-hw-usage" }),
    buildPayloadSlide("cases", {
      pageTitle: "よくあるご質問",
      headerItemLabel: "質問",
      headerValueLabel: "回答",
      c1Co: "Q&A",
      customRows: [
        "Q. 2媒体で十分ではないですか？||A. 2媒体それぞれに強みがありますが、複数の求人サイトを横断して比較検討する求職者層にはどちらも届きにくい傾向があります。求人ボックスを追加することで、取りこぼしていた層に届けられます。",
        "Q. インディードと求人ボックスは似ていませんか？||A. 同じクリック課金型ですが、クリック単価の上限設定や除外キーワード・届け先の絞り込みの自由度に違いがあります。インディードで高騰しがちな単価を、求人ボックスでは上限管理できる点が大きな違いです。",
        "Q. 3媒体運用の工数が増えませんか？||A. 求人ボックスの運用は弊社側で対応いたします。求人の作成・改善・配信設定・月次レポートまでまとめて対応するため、貴社の工数は増えず、むしろ運用の窓口を1つ集約できます。",
        "Q. 予算が膨らんでしまいそうで不安です。||A. 予算の上限を事前に設定できるため、決めた金額を超えることはありません。少額から始めて、効果を確認しながら徐々に拡大する設計が可能です。"
      ].join("\n"),
      footerNote: "ご不明な点があればお気軽にお問い合わせください。"
    }, { id: "cases-indeed-hw-faq" }),
    buildPayloadSlide("simulation", {
      pageTitle: "運用シミュレーション",
      simRole: "営業職",
      simEmployment: "正社員",
      simArea: "東京都",
      simTarget: "営業職／正社員／東京都で求人ボックスを90日間運用した場合の想定",
      headerItemLabel: "項目",
      headerValueLabel: "想定",
      pointLabel: "ポイント",
      budget: "300000",
      period: "90",
      customRows: [
        "ご予算||300,000 円 / 90日",
        "想定クリック単価||約 150 〜 237 円||1クリックあたりの費用（上限設定で管理可能）",
        "想定クリック数||約 1,265 〜 2,000 件||求人が見られた回数",
        "想定応募率||約 0.35 〜 0.50 %||クリックから応募に至る割合",
        "想定応募数||約 4 〜 10 件",
        "想定応募単価||約 30,000 〜 75,000 円||1応募あたりにかかる費用"
      ].join("\n"),
      simNote: "上記は東京都の営業職・正社員での一般的な目安です。ハローワーク・インディードでの応募に上乗せする形での想定数値です。除外設定・届け先の絞り込み・求人改善により、クリック単価や応募の入り方は改善が見込めます。"
    }),
    buildPayloadSlide("measures", {
      pageTitle: "ご提案まとめ",
      pageSubtitle: "既存2媒体を活かしながら、求人ボックスで上乗せと効率化を実現",
      m1T: "ハローワーク・インディードはそのまま維持",
      m1D: "既存の採用基盤はそのまま活用いただき、\n求人ボックスを補完チャネルとして追加いたします。",
      m2T: "2媒体で届かない層への上乗せ",
      m2D: "複数の求人サイトを横断検索する層にも露出し、\n応募数の底上げを狙います。",
      m3T: "クリック単価の上限管理で費用を安定化",
      m3D: "インディードで高騰しがちなクリック単価を、\n求人ボックスでは上限管理できるため、予算の見通しが立ちます。",
      m4T: "求人作成から運用まで弊社で対応",
      m4D: "3媒体運用でも貴社の工数は増やさず、\n求人作成・配信設定・月次レポートまで弊社で対応いたします。",
      bottomMsg: "既存の2媒体の価値を活かしながら、3媒体目として求人ボックスを追加することで、採用の幅を広げるご提案です。貴社の採用成功に向けて、弊社で伴走させていただければ幸いです。"
    }, { id: "measures-indeed-hw-summary" }),
    buildPayloadSlide("closing", {
      company: "株式会社カカクコム",
      division: "HRカンパニー\n営業本部\nクライアント営業1部"
    })
  ];
  payload.style = {
    ...payload.style,
    ...HUMAN_AGENCY_STYLE_VALUES
  };
  payload.deal = {
    ...payload.deal,
    proposalName: "ハローワーク＋インディード運用の見直しご提案",
    currentChannel: "ハローワークとインディードを併用中。既存2媒体での応募獲得に加えて、取りこぼし層と運用効率の改善が課題。",
    mainIssue: "2媒体で届きにくい層が残り、インディードの単価高騰や改善判断の分散が発生している。",
    proposalPoint: "既存2媒体を維持しつつ、求人ボックスで上乗せ流入と費用のコントロール性を追加する。",
    nextAction: "優先職種と既存2媒体の配分状況を整理し、求人ボックス追加時の初期設計を進める。"
  };
  payload.style.footerText = stripUrlsFromFooterText(payload.style.footerText);
  payload.ui = {
    ...payload.ui,
    selectedSlideId: "cover",
    previewFocusId: "cover"
  };
  payload.meta = {
    ...payload.meta,
    exactSlides: true
  };
  return payload;
}

function buildTemplatePayloadIndeedGeneric() {
  const payload = buildBaseTemplatePayload();
  payload.slides = [
    buildPayloadSlide("cover", {
      subtitle: "インディード運用の見直しご提案",
      planDesc: "現在のインディード運用を踏まえ、\n応募の質と採用効率を改善するご提案をいたします。",
      tagline: "クリック数だけでなく、採用成果につながる運用へ"
    }),
    buildPayloadSlide("issues", {
      pageTitle: "現状課題の整理",
      pageSubtitle: "インディード運用でよくお伺いするお困りごと",
      issue1Title: "クリックは入るが応募につながらない",
      issue1Desc: "求人は見られていても応募までたどり着かない、\n1応募あたりの費用が想定より高くなっているというお声をいただきます。\nクリックされた方の層を絞り込むことで改善が期待できます。",
      issue2Title: "ターゲット外からのクリックが費用を押し上げている",
      issue2Desc: "「シニア」「男性」「学生」など採用対象外の検索からも\nクリックが発生し、そのまま費用が発生してしまうケースがあります。\n除外設定を細かく入れることで、ムダなクリックを抑えられます。",
      issue3Title: "入札単価の急な高騰が読みにくい",
      issue3Desc: "自動入札中心の運用だと、競合他社の動きによって\nクリック単価が急に上がり、1クリックが高額になって全然クリックされない\n上限を決めた運用ができれば、安定した運用が可能になります。",
      bottomMsg: "ムダなクリックを減らし、クリック単価に上限を設けることで、採用単価の安定化が期待できます。"
    }),
    buildPayloadSlide("cases", {
      pageTitle: "インディードとの主な違い",
      pageSubtitle: "同じクリック課金型でも、運用の自由度に違いがあります",
      headerItemLabel: "比較項目",
      headerValueLabel: "違い",
      c1Co: "インディード と 求人ボックス",
      customRows: [
        "課金の仕組み||インディード: クリック課金 / 求人ボックス: クリック課金",
        "クリック単価の運用||インディード: 自動入札が中心 / 求人ボックス: 1円単位で上限設定が可能（上限1,000円まで）",
        "除外キーワード||インディード: 一部設定可能（自由度は限定的） / 求人ボックス: 細かく除外設定が可能",
        "届ける層の調整||インディード: 制限が多い / 求人ボックス: 年齢・性別・雇用形態などで調整が可能",
        "応募者の管理||インディード: 投稿の種類で分かれる / 求人ボックス: 管理画面で一元化",
        "レポート||インディード: 基本指標が中心 / 求人ボックス: キーワード別・日別で詳細に確認可能",
        "サポート体制||インディード: 基本はセルフ運用 / 求人ボックス: 専任担当が伴走（初期設定〜改善提案まで）"
      ].join("\n"),
      footerNote: "どちらもクリック課金型ですが、求人ボックスは「ムダを抑える仕組み」と「サポート体制」に違いがあります。"
    }, { id: "cases-comparison" }),
    buildPayloadSlide("strategy", {
      pageTitle: "求人ボックスの強み（1）",
      pageSubtitle: "ムダなクリックを減らし、予算の効率を高められます",
      leftHeader: "採用対象外のキーワードを細かく除外できる",
      rightHeader: "届ける層を細かく調整できる",
      goal1: "できること",
      goal1D: "「日払い」「短期」「シニア」「学生」など、\n採用対象外の検索からのクリックを抑えられます。",
      goal2: "インディードとの違い",
      goal2D: "インディードでは除外設定の自由度が限定的なため、\n意図しないクリックが発生しやすい構造になっています。\n求人ボックスでは細かな除外設定により、\nムダなクリックを事前に減らすことが可能です。",
      goal3: "できること",
      goal3D: "年齢・性別・雇用形態などで配信を調整できるため、\n採用したい層に予算を集中させられます。",
      goal4: "インディードとの違い",
      goal4D: "インディードでは配信対象の調整に制限があるため、\n求めていない層にも予算が使われやすくなります。\n求人ボックスなら、届けたい層に絞ることで\n1応募あたりの費用を抑える運用が可能です。",
      bottomLabel: "",
      bottomText: "※ 除外・配信調整は該当ユーザーへの表示を完全になくすものではなく、表示の割合を調整する機能です。",
      compare1Label: "除外設定",
      compare1Value: "対象外検索からのクリックを抑制",
      compare2Label: "配信調整",
      compare2Value: "採用したい層へ予算を集中",
      compare3Label: "期待効果",
      compare3Value: "1応募あたりの費用改善"
    }, { id: "strategy-strength-1" }),
    buildPayloadSlide("merit", {
      pageTitle: "求人ボックスの強み（2）",
      pageSubtitle: "クリック単価に上限を設定でき、費用の見通しが立てやすくなります",
      me1T: "手動運用",
      me1D: "1クリックあたり25円〜1,000円の範囲で、\n1円単位で好きな金額を設定できます。\nクリック単価を細かくコントロールしたい場合におすすめです。",
      me2T: "自動運用（おすすめ）",
      me2D: "ご予算に対してクリック数が最大になるよう、\n25円〜300円／500円／700円／1,000円のいずれかの上限内で\n適正な金額に自動調整されます。\n運用の手間を減らしつつ、費用の上限を決めて運用できます。",
      me3T: "インディードとの違い",
      me3D: "インディードは自動入札が中心のため、\n競合他社の動きによってクリック単価が急に上がり、\n予算消化が想定より早まるケースがあります。\n求人ボックスは上限設定ができるため、\n費用の見通しを立てやすい仕組みです。",
      bottomMsg: "予算を守りながら、クリック数を最大化する運用が可能です。"
    }, { id: "merit-strength-2" }),
    buildPayloadSlide("measures", {
      pageTitle: "求人ボックスの強み（3）",
      pageSubtitle: "求人の「質」で上位表示が狙えます",
      m1T: "01 検索キーワードとの一致度",
      m1D: "求人内容のテキストが、求職者の検索キーワードと\nどれだけ一致しているかが評価されます。",
      m2T: "02 情報の充実度",
      m2D: "仕事内容・給与・勤務地など、求職者が重視する情報が\nしっかり記載されているかが評価されます。",
      m3T: "03 情報の新しさ",
      m3D: "古い情報のままではなく、定期的に更新されている求人が\n優遇される仕組みです。",
      m4T: "04 求職者の行動データ",
      m4D: "求職者がどの求人をよく見ているか・応募しているかの\nデータをもとに最適な求人が評価されます。",
      bottomMsg: "求人内容の改善が露出や応募の入り方に反映されやすいのが、求人ボックスの特徴です。求人の作成・改善は弊社側で対応いたします。"
    }, { id: "measures-strength-3" }),
    buildPayloadSlide("strategy", {
      pageTitle: "求人ボックスの強み（4）",
      pageSubtitle: "求人の作成から応募者対応まで、ひとつの画面で完結できます",
      leftHeader: "求人ボックスの「採用ボード」で一気通貫管理",
      rightHeader: "運用・応募者対応",
      goal1: "1 求人の作成",
      goal1D: "決まったフォーマットに入力するだけで投稿でき、\n必要に応じて項目のカスタマイズも可能です。",
      goal2: "2 求人の掲載",
      goal2D: "投稿後は自動で審査が始まり、\n最短即日で掲載が開始されます。",
      goal3: "3 求人の編集",
      goal3D: "掲載中の求人の公開・停止・内容変更は\nいつでも可能です。",
      goal4: "4 応募者の管理",
      goal4D: "管理画面とメールで応募をお知らせし、\n応募者の情報も画面上で確認できます。",
      bottomLabel: "インディードとの違い",
      bottomText: "インディードでは投稿の種類によって管理できる範囲が分かれますが、求人ボックスなら採用業務をひとつの画面に集約できます。",
      compare1Label: "採用ボード",
      compare1Value: "求人の作成・掲載・編集・応募者対応を一元化",
      compare2Label: "掲載開始",
      compare2Value: "投稿後は最短即日で掲載開始",
      compare3Label: "サポート",
      compare3Value: "操作方法のサポートや運用代行も可能"
    }, { id: "strategy-strength-4" }),
    buildPayloadSlide("simulation", {
      pageTitle: "運用シミュレーション",
      simRole: "営業職",
      simEmployment: "正社員",
      simArea: "東京都",
      simTarget: "営業職／正社員／東京都で求人ボックスを90日間運用した場合の想定",
      headerItemLabel: "項目",
      headerValueLabel: "想定",
      pointLabel: "ポイント",
      budget: "300000",
      period: "90",
      customRows: [
        "ご予算||300,000 円 / 90日",
        "想定クリック単価||約 150 〜 237 円||1クリックあたりの費用（上限設定で管理可能）",
        "想定クリック数||約 1,265 〜 2,000 件||求人が見られた回数",
        "想定応募率||約 0.35 〜 0.50 %||クリックから応募に至る割合",
        "想定応募数||約 4 〜 10 件",
        "想定応募単価||約 30,000 〜 75,000 円||1応募あたりにかかる費用"
      ].join("\n"),
      simNote: "上記は東京都の営業職・正社員での一般的な目安です。応募数は求人内容や求職者の状況によって変わるため確約はできかねますが、除外設定・届け先の絞り込み・求人改善により、クリック単価やクリックの入り方は改善が見込めます。インディードとの併用運用も可能で、媒体ごとの特性に合わせた予算配分をご提案いたします。"
    }),
    buildPayloadSlide("cases", {
      pageTitle: "ご提案まとめ",
      pageSubtitle: "インディードとの違い ― 求人ボックスが選ばれる理由",
      headerItemLabel: "項目",
      headerValueLabel: "内容",
      c1Co: "ご提案の要点",
      customRows: [
        "01 ムダクリックを減らせる||除外キーワードと届け先の絞り込みで、予算の効率を高めることが可能です。",
        "02 費用の見通しが立てやすい||クリック単価の上限設定により、急な高騰リスクを抑えた運用ができます。",
        "03 求人の質で上位表示が狙える||入札額だけでなく、求人内容の充実度が検索順位に反映される仕組みです。",
        "04 採用業務をひとつの画面にまとめられる||求人の作成・応募者管理・レポート確認までを採用ボード内で完結できます。",
        "05 専任担当が伴走サポート||初期設定から改善提案まで、追加費用なしで弊社が運用をサポートいたします。",
        "06 インディードとの併用も可能||どちらか一方ではなく、媒体ごとの特性を活かした予算配分のご提案もいたします。"
      ].join("\n"),
      footerNote: "貴社の採用成功に向けて、弊社で伴走させていただければ幸いです。まずはお気軽にご相談ください。"
    }, { id: "cases-summary" }),
    buildPayloadSlide("closing", {
      company: "株式会社カカクコム",
      division: "HRカンパニー\n営業本部\nクライアント営業1部"
    })
  ];
  payload.style = {
    ...payload.style,
    ...HUMAN_AGENCY_STYLE_VALUES
  };
  payload.deal = {
    ...payload.deal,
    proposalName: "インディード運用の見直しご提案",
    currentChannel: "インディード運用を実施中。クリック数に対して応募の質と費用対効果に課題がある。",
    mainIssue: "ターゲット外クリックや単価高騰により、応募単価が安定しにくい。",
    proposalPoint: "ムダクリックの抑制と単価上限の設定により、採用効率の改善を図る。",
    nextAction: "対象職種と採用要件を整理し、比較前提の初期設計を進める。"
  };
  payload.style.footerText = stripUrlsFromFooterText(payload.style.footerText);
  payload.ui = {
    ...payload.ui,
    selectedSlideId: "cover",
    previewFocusId: "cover"
  };
  payload.meta = {
    ...payload.meta,
    exactSlides: true
  };
  return payload;
}

function buildTemplatePayloadUniversalZeroBase() {
  const payload = buildBaseTemplatePayload();
  payload.slides = [
    buildPayloadSlide("cover", {
      subtitle: "採用課題の整理と改善のご提案",
      planDesc: "貴社の採用活動でお困りの点を整理し、\n求人ボックスを活用した改善のご提案をいたします。",
      tagline: "クリックされた分だけのお支払い「求人ボックス」のご提案"
    }),
    buildPayloadSlide("issues", {
      pageSubtitle: "採用活動でよくお伺いするお困りごと",
      issue1Title: "費用をかけているのに求人が見られていない",
      issue1Desc: "期間固定で料金が発生する媒体では、\n求人があまり見られていなくても費用はそのままかかります。\n求人ボックスなら、実際に見られた分だけのお支払いで運用できます。",
      issue2Title: "応募してほしい層からの応募が少ない",
      issue2Desc: "求人のタイトルや内容、届ける相手の設計が合っていないと、\n求めていない層からの応募が増えてしまいます。\n届ける相手を絞り込むことで、応募の質を高められます。",
      issue3Title: "改善の進め方や効果の確認方法がわからない",
      issue3Desc: "求人内容の見直しや設定の調整には時間と知識が必要で、\nどこを改善すべきかの判断が難しいことがあります。\n弊社が運用を代行し、毎月の結果を数字でお伝えいたします。",
      bottomMsg: "見てもらう・応募の質を上げる・改善を続けるの3点を整えることで、採用活動の効率が高まります。"
    }),
    buildPayloadSlide("strategy", {
      pageTitle: "求人ボックスのご紹介",
      pageSubtitle: "月間1,000万人以上が利用する求人サイト",
      leftHeader: "サービスの全体像",
      rightHeader: "配信設計と運用支援",
      goal1: "サービスについて",
      goal1D: "全国の求人情報をまとめて検索できる求人サイトです。\n複数の求人媒体を見比べている意欲の高い求職者に\n自然に見てもらえる仕組みです。",
      goal2: "料金の仕組み",
      goal2D: "求人が表示されるだけでは費用は発生しません。\n求職者が実際に求人をクリックしたときに費用が発生する仕組みです。\n予算は途中でも自由に変更できます。",
      goal3: "届ける相手の設計",
      goal3D: "年齢・性別などで「届けたくない層」を設定できます。\n求めていない層への表示を抑え、\n応募してほしい層に効率よく届けられます。",
      goal4: "運用のサポート",
      goal4D: "求人の作成から改善、配信の設定、結果のご報告まで\n弊社でまとめて対応いたします。",
      bottomLabel: "補足",
      bottomText: "※「届けたくない層」の設定は該当の方への表示を完全になくすものではなく、表示の割合を調整する機能です。",
      compare1Label: "利用者規模",
      compare1Value: "月間1,000万人以上",
      compare2Label: "料金",
      compare2Value: "クリックされた時のみ発生",
      compare3Label: "運用",
      compare3Value: "作成・改善・報告まで弊社対応"
    }),
    buildPayloadSlide("cases", {
      pageTitle: "他媒体との違い",
      pageSubtitle: "比較表",
      headerItemLabel: "比較項目",
      headerValueLabel: "違い",
      c1Co: "掲載型の媒体 と 求人ボックス",
      customRows: [
        "料金の仕組み||掲載型: 決まった期間ごとの固定料金 / 求人ボックス: 見られた（クリック）時のみ発生",
        "費用の発生||掲載型: 見られなくても発生 / 求人ボックス: クリックされた時のみ発生",
        "届け先||掲載型: 媒体の登録者のみ / 求人ボックス: 複数媒体を比較する求職者",
        "途中の調整||掲載型: 期間中の変更は限定的 / 求人ボックス: 期間中でも調整・停止が可能",
        "絞り込み||掲載型: 媒体によって違う / 求人ボックス: 年齢・性別などで届ける層を絞れる",
        "サポート||掲載型: プランにより異なる / 求人ボックス: 求人作成から運用まで弊社対応"
      ].join("\n"),
      footerNote: "見られない期間の費用を抑えつつ、応募してほしい層に絞って届けられる仕組みです。"
    }, { id: "cases-comparison" }),
    buildPayloadSlide("measures", {
      pageTitle: "改善の進め方",
      m1T: "採用要件の整理",
      m1D: "現場が本当に求める人物像・必須条件・歓迎条件を整理いたします。\n届ける相手を決めるうえでも大切な最初のステップです。\n※ 貴社からお話を伺いながら弊社にて進めます。",
      m2T: "求人の作成・改善",
      m2D: "タイトルや仕事内容、給与や働き方の見せ方を見直し、\n検索結果で目に留まりやすい求人へ整えます。\n※ 求人の作成・改善は弊社側で対応いたします。",
      m3T: "届ける相手の設計と運用",
      m3D: "年齢・性別などで「届けたくない層」を設定し、\n求めていない層への表示を抑えながら、\nクリック単価や予算のバランスを調整していきます。\n※ 配信の設定から運用まで弊社側で対応いたします。",
      m4T: "結果の確認と次の打ち手",
      m4D: "クリック数・クリック単価・応募数・クリック率を毎月ご共有し、\n数字を見ながら次の改善策をご提案いたします。\n※ 月次レポートを弊社からお送りいたします。"
    }),
    buildPayloadSlide("simulation", {
      pageTitle: "運用シミュレーション",
      simRole: "営業職",
      simEmployment: "正社員",
      simArea: "東京都",
      simTarget: "営業職／正社員／東京都で90日間運用した場合の想定",
      headerItemLabel: "項目",
      headerValueLabel: "想定",
      budget: "300000",
      deliveryBudget: "300000",
      period: "90",
      customRows: [
        "ご予算||300,000 円 / 90日",
        "想定クリック単価||約 150 〜 237 円||1クリックあたりの費用",
        "想定クリック数||約 1,265 〜 2,000 件||求人が見られた回数",
        "想定応募率||約 0.35 〜 0.50 %||クリックから応募に至る割合",
        "想定応募数||約 4 〜 10 件",
        "想定応募単価||約 30,000 〜 75,000 円||1応募あたりにかかる費用"
      ].join("\n"),
      simNote: "上記は東京都の営業職・正社員での一般的な目安です。応募数は求人内容や求職者の状況によって変わるため確約はできかねますが、届け先の設計と求人の改善により、クリック単価やクリックの入り方は改善が見込めます。運用開始後も状況を見ながら調整してまいります。"
    }),
    buildPayloadSlide("funnel", {
      pageTitle: "応募から採用までの流れ",
      fTitle: "90日運用時の想定（営業職／正社員モデル）",
      rowApplyLabel: "応募数",
      rowSpiLabel: "書類通過数",
      rowInterviewLabel: "面接実施数",
      rowOfferLabel: "内定者数",
      resultTitle: "1名あたりの採用にかかる費用",
      resultValueOverride: "約 300,000 円",
      resultDisplayMode: "hidden",
      applyN: "10",
      spiR: "50",
      ivR: "60",
      offerR: "33",
      calcBudget: "300000",
      fNote: "各ステップの通過率を数字で見ることで、どこに改善の余地があるかを共有しやすくなります。応募後の選考は貴社の基準によるため、状況を伺いながら改善のご提案をお伝えしてまいります。"
    }),
    buildPayloadSlide("cases", {
      pageTitle: "他社実績",
      pageSubtitle: "営業職／正社員採用でご利用いただいた事例",
      headerItemLabel: "項目",
      headerValueLabel: "実績",
      c1Co: "サービス業 / 東京都 / 90日運用",
      customRows: [
        "業界||サービス業",
        "職種||営業職（正社員）",
        "エリア||東京都",
        "運用期間||90日",
        "ご予算||300,000 円",
        "クリック単価||約 180 円",
        "クリック数||約 1,650 件",
        "応募数||7 件",
        "採用数||1 名",
        "採用単価||約 300,000 円"
      ].join("\n"),
      footerNote: "※ 上記は一例です。業界・職種・条件により結果は異なります。"
    }, { id: "cases-results" }),
    buildPayloadSlide("conclusion", {
      pageTitle: "ご提案まとめ",
      co1T: "見られない期間の費用を抑えられる",
      co1D: "実際にクリックされた分だけの費用となるため、\n掲載期間中のムダな費用を抑えてご利用いただけます。",
      co2T: "応募してほしい層に絞って届けられる",
      co2D: "年齢・性別などで届けたくない層を設定でき、\n求める人物像に効率よく届けられます。",
      co3T: "求人の作成から運用まで弊社で対応",
      co3D: "求人の作成・改善・配信の設定・月次のご報告まで\n弊社でまとめて対応するため、貴社のご負担は最小限で進められます。",
      closingMsg: "まずは貴社の優先職種・採用要件・想定予算を整理し、求人ボックスを活用した採用活動につなげるご提案です。貴社の採用成功に向けて、弊社で伴走させていただければ幸いです。"
    }),
    buildPayloadSlide("closing", {
      company: "株式会社カカクコム",
      division: "HRカンパニー\n営業本部\nクライアント営業1部"
    })
  ];
  payload.style = {
    ...payload.style,
    ...HUMAN_AGENCY_STYLE_VALUES
  };
  payload.deal = {
    ...payload.deal,
    proposalName: "求人ボックスご提案",
    currentChannel: "掲載型媒体を中心に採用活動を行っており、費用対効果や応募の質に課題がある。",
    mainIssue: "見られ方・応募の質・改善の進め方を整理しきれていない。",
    proposalPoint: "クリック課金型の求人ボックスを活用し、見られ方と届け先の設計を見直す。",
    nextAction: "優先職種・採用要件・想定予算を整理し、初回配信条件を確定する。"
  };
  payload.style.footerText = stripUrlsFromFooterText(payload.style.footerText);
  payload.ui = {
    ...payload.ui,
    selectedSlideId: "cover",
    previewFocusId: "cover"
  };
  payload.meta = {
    ...payload.meta,
    exactSlides: true
  };
  return payload;
}

function buildSystemMasterTemplates() {
  const signatureUpdatedAt = getGlobalSignatureSettingsUpdatedAt() || "2026-04-22T00:00:00.000Z";
  return [
    {
      id: SYSTEM_TEMPLATE_IDS[0],
      name: "テンプレ1（汎用）",
      updatedAt: signatureUpdatedAt,
      isSystem: true,
      payload: applySavedGlobalSignatureSettingsToPayload(buildTemplatePayloadUniversalZeroBase())
    },
    {
      id: SYSTEM_TEMPLATE_IDS[1],
      name: "テンプレ2（インディード）",
      updatedAt: signatureUpdatedAt,
      isSystem: true,
      payload: applySavedGlobalSignatureSettingsToPayload(buildTemplatePayloadIndeedGeneric())
    },
    {
      id: SYSTEM_TEMPLATE_IDS[2],
      name: "テンプレ3（ハロワ）",
      updatedAt: signatureUpdatedAt,
      isSystem: true,
      payload: applySavedGlobalSignatureSettingsToPayload(buildTemplatePayloadHelloWork())
    },
    {
      id: SYSTEM_TEMPLATE_IDS[3],
      name: "テンプレ4（人材紹介）",
      updatedAt: signatureUpdatedAt,
      isSystem: true,
      payload: applySavedGlobalSignatureSettingsToPayload(buildTemplatePayloadHumanAgency())
    },
    {
      id: SYSTEM_TEMPLATE_IDS[4],
      name: "テンプレ5（過去有料なし）",
      updatedAt: signatureUpdatedAt,
      isSystem: true,
      payload: applySavedGlobalSignatureSettingsToPayload(buildTemplatePayloadNoPaidHistory())
    },
    {
      id: SYSTEM_TEMPLATE_IDS[5],
      name: "テンプレ6（Indeed＋ハロワ）",
      updatedAt: signatureUpdatedAt,
      isSystem: true,
      payload: applySavedGlobalSignatureSettingsToPayload(buildTemplatePayloadIndeedHelloWorkHybrid())
    }
  ];
}

function initializeMasterTemplateStore() {
  const storageKey = "proposal-builder-master-templates-v1";
  const defaultKey = "proposal-builder-default-template-id-v1";
  let templates = [];
  try {
    const raw = localStorage.getItem(storageKey);
    const parsed = raw ? JSON.parse(raw) : [];
    templates = Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    templates = [];
  }

  const systemTemplates = buildSystemMasterTemplates();
  const userTemplates = templates.filter((item) => !SYSTEM_TEMPLATE_ID_SET.has(item.id));
  const merged = [...systemTemplates, ...userTemplates];
  localStorage.setItem(storageKey, JSON.stringify(merged));

  const defaultId = localStorage.getItem(defaultKey);
  const hasDefault = defaultId && merged.some((item) => item.id === defaultId);
  if (!hasDefault) {
    localStorage.setItem(defaultKey, PRIMARY_SYSTEM_TEMPLATE_ID);
  }
}

function createDuplicateId(templateId, existingIds) {
  let index = 2;
  let nextId = `${templateId}__${index}`;
  while (existingIds.has(nextId)) {
    index += 1;
    nextId = `${templateId}__${index}`;
  }
  return nextId;
}

function createSlideInstance(def, saved = {}, forcedId = null) {
  const templateId = saved.templateId || saved.typeId || def.id;
  const values = {};
  def.fields.forEach((field) => {
    values[field.k] = saved.vals && field.k in saved.vals ? saved.vals[field.k] : field.d;
  });
  const normalizedValues = templateId === "simulation"
    ? normalizeSimulationValues(values)
    : values;
  const defaultBlockStates = deepClone(DEFAULT_TEMPLATE_BLOCKS[templateId] || {});
  const normalizedSavedBlockStates = applyLegacyTemplateBlockFixes(
    templateId,
    saved.blockStates ? deepClone(saved.blockStates) : {}
  );
  return {
    ...def,
    id: forcedId || saved.id || templateId,
    templateId,
    on: typeof saved.on === "boolean" ? saved.on : def.on,
    vals: normalizedValues,
    blockStates: {
      ...defaultBlockStates,
      ...normalizedSavedBlockStates
    }
  };
}

function stripUrlsFromFooterText(value) {
  return String(value ?? "")
    .replace(/https?:\/\/[^\s]+/gi, "")
    .replace(/www\.[^\s]+/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function createInitialState(raw) {
  const starterPayload = !raw ? getDefaultMasterTemplatePayload() : null;
  const payload = raw || starterPayload || {};
  const uiSource = raw?.ui || {};
  const defs = Object.fromEntries(SLIDE_DEFS.map((slide) => [slide.id, slide]));
  const savedSlides = Array.isArray(payload?.slides) ? payload.slides : [];
  const existingIds = new Set();
  const slides = [];
  const representedTemplates = new Set();
  const oldStyleCounts = {};
  const exactSlides = Boolean(payload?.meta?.exactSlides);

  savedSlides.forEach((saved) => {
    const templateId = saved.templateId || saved.typeId || (defs[saved.id] ? saved.id : null);
    if (!templateId || !defs[templateId]) {
      return;
    }
    representedTemplates.add(templateId);

    let instanceId = saved.id;
    if (!saved.templateId && !saved.typeId) {
      oldStyleCounts[templateId] = (oldStyleCounts[templateId] || 0) + 1;
      instanceId = oldStyleCounts[templateId] === 1 ? templateId : `${templateId}__${oldStyleCounts[templateId]}`;
    }
    if (!instanceId || existingIds.has(instanceId)) {
      instanceId = createDuplicateId(templateId, existingIds);
    }
    existingIds.add(instanceId);
    slides.push(createSlideInstance(defs[templateId], { ...saved, templateId }, instanceId));
  });

  if (!exactSlides) {
    SLIDE_DEFS.forEach((def) => {
      if (!representedTemplates.has(def.id)) {
        const instanceId = existingIds.has(def.id) ? createDuplicateId(def.id, existingIds) : def.id;
        existingIds.add(instanceId);
        slides.push(createSlideInstance(def, { templateId: def.id }, instanceId));
      }
    });
  }

  const savedStyle = payload?.style || {};
  const preset = THEME_PRESETS[savedStyle.theme] || THEME_PRESETS[DEFAULT_STYLE.theme];
  const style = {
    ...DEFAULT_STYLE,
    ...preset,
    ...savedStyle
  };
  style.footerText = stripUrlsFromFooterText(style.footerText);
  if (!style.footerText) {
    style.footerText = stripUrlsFromFooterText(DEFAULT_STYLE.footerText);
  }

  const selectedSlideId = slides.some((slide) => slide.id === uiSource?.selectedSlideId)
    ? uiSource.selectedSlideId
    : slides[0].id;

  return {
    slides,
    style,
    deal: {
      ...DEFAULT_DEAL,
      ...(payload?.deal || {})
    },
    ui: {
      editorTab: (() => {
        const tab = uiSource?.editorTab;
        if (tab === "deal") {
          return "email";
        }
        return ["content", "design", "email"].includes(tab) ? tab : "content";
      })(),
      contentSearch: uiSource?.contentSearch || "",
      contentFilter: ["all", "empty", "default"].includes(uiSource?.contentFilter) ? uiSource.contentFilter : "all",
      previewMode: uiSource?.previewMode === "all" ? "all" : "current",
      selectedSlideId,
      selectedBlockId: uiSource?.selectedBlockId || null,
      previewFocusId: slides.some((slide) => slide.id === uiSource?.previewFocusId)
        ? uiSource.previewFocusId
        : selectedSlideId
    },
    meta: {
      lastSavedAt: raw?.meta?.lastSavedAt || null,
      exactSlides
    }
  };
}

function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

function loadMasterTemplates() {
  try {
    const raw = localStorage.getItem(MASTER_TEMPLATE_STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch (error) {
    console.warn("共通テンプレートの読込に失敗しました", error);
    return [];
  }
}

function saveMasterTemplates(list) {
  localStorage.setItem(MASTER_TEMPLATE_STORAGE_KEY, JSON.stringify(list));
}

function getDefaultMasterTemplateId() {
  return localStorage.getItem(DEFAULT_MASTER_TEMPLATE_KEY) || "";
}

function setDefaultMasterTemplateId(id) {
  if (id) {
    localStorage.setItem(DEFAULT_MASTER_TEMPLATE_KEY, id);
  } else {
    localStorage.removeItem(DEFAULT_MASTER_TEMPLATE_KEY);
  }
}

function getDefaultMasterTemplate() {
  const id = getDefaultMasterTemplateId();
  if (!id) {
    return null;
  }
  return loadMasterTemplates().find((item) => item.id === id) || null;
}

function getDefaultMasterTemplatePayload() {
  const template = getDefaultMasterTemplate();
  return template?.payload ? deepClone(template.payload) : null;
}

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.warn("保存データの読込に失敗しました", error);
    return null;
  }
}

function getSerializableState() {
  return {
    slides: state.slides.map((slide) => ({
      id: slide.id,
      templateId: getTemplateId(slide),
      on: slide.on,
      vals: slide.vals,
      blockStates: slide.blockStates || {}
    })),
    style: state.style,
    deal: state.deal,
    ui: {
      ...state.ui,
      selectedBlockId: null
    },
    meta: state.meta
  };
}

function getSerializedStateString() {
  return JSON.stringify(getSerializableState());
}

function pushHistorySnapshot() {
  if (historyState.suspend) {
    return;
  }
  const snapshot = getSerializedStateString();
  const last = historyState.undoStack[historyState.undoStack.length - 1];
  if (last === snapshot) {
    return;
  }
  historyState.undoStack.push(snapshot);
  if (historyState.undoStack.length > HISTORY_LIMIT) {
    historyState.undoStack.shift();
  }
  historyState.redoStack = [];
}

function resetHistoryWithCurrentState() {
  historyState.undoStack = [getSerializedStateString()];
  historyState.redoStack = [];
  updateHistoryButtons();
}

function restoreHistoryState(serialized) {
  historyState.suspend = true;
  state = createInitialState(JSON.parse(serialized));
  renderAll();
  saveState();
  historyState.suspend = false;
  updateHistoryButtons();
}

function undoHistory() {
  if (historyState.undoStack.length <= 1) {
    return;
  }
  const current = historyState.undoStack.pop();
  historyState.redoStack.push(current);
  const previous = historyState.undoStack[historyState.undoStack.length - 1];
  restoreHistoryState(previous);
}

function redoHistory() {
  if (!historyState.redoStack.length) {
    return;
  }
  const next = historyState.redoStack.pop();
  historyState.undoStack.push(next);
  restoreHistoryState(next);
}

function loadSnapshots() {
  try {
    const raw = localStorage.getItem(SNAPSHOT_STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch (error) {
    console.warn("保存一覧の読込に失敗しました", error);
    return [];
  }
}

function saveSnapshots(list) {
  localStorage.setItem(SNAPSHOT_STORAGE_KEY, JSON.stringify(list));
}

function getSlide(id) {
  return state.slides.find((slide) => slide.id === id);
}

function getSlideByTemplate(templateId) {
  return state.slides.find((slide) => getTemplateId(slide) === templateId);
}

function getActiveSlides() {
  return state.slides.filter((slide) => slide.on);
}

function getSlideDisplayTitle(slide) {
  return slide?.vals?.pageTitle || slide?.title || "";
}

function getSlideInstanceTitle(slide) {
  const baseTitle = getSlideDisplayTitle(slide);
  const sameTypeSlides = state.slides.filter((item) => getTemplateId(item) === getTemplateId(slide));
  if (sameTypeSlides.length <= 1) {
    return baseTitle;
  }
  const distinctTitles = new Set(sameTypeSlides.map((item) => getSlideDisplayTitle(item)));
  if (distinctTitles.size === sameTypeSlides.length) {
    return baseTitle;
  }
  const order = sameTypeSlides.findIndex((item) => item.id === slide.id) + 1;
  return `${baseTitle} ${order}`;
}

function getBlockState(slide, blockId) {
  if (!slide.blockStates) {
    slide.blockStates = {};
  }
  const current = slide.blockStates[blockId] || {};
  const nextState = normalizeHeroLogoBlockState(getTemplateId(slide), blockId, {
    x: Number(current.x) || 0,
    y: Number(current.y) || 0,
    scale: Number(current.scale) || 1,
    width: Number(current.width) || 100
  });
  slide.blockStates[blockId] = nextState;
  return nextState;
}

function setBlockState(slideId, blockId, updates) {
  const slide = getSlide(slideId);
  if (!slide) {
    return;
  }
  const current = getBlockState(slide, blockId);
  slide.blockStates[blockId] = normalizeHeroLogoBlockState(getTemplateId(slide), blockId, {
    x: Math.round(current.x + (updates.xDelta || 0)),
    y: Math.round(current.y + (updates.yDelta || 0)),
    scale: updates.scale !== undefined ? Math.max(0.55, Math.min(1.7, Number(updates.scale))) : current.scale,
    width: updates.width !== undefined ? Math.max(55, Math.min(130, Number(updates.width))) : current.width
  });
}

function resetBlockState(slideId, blockId) {
  const slide = getSlide(slideId);
  if (!slide?.blockStates) {
    return;
  }
  delete slide.blockStates[blockId];
}

function renderEditableBlock(slide, blockId, label, content, interactive, extraClass = "") {
  const block = getBlockState(slide, blockId);
  const isSelected = interactive && state.ui.selectedBlockId === blockId;
  return `
    <div
      class="editable-block ${extraClass} ${isSelected ? "is-selected" : ""}"
      data-slide-id="${slide.id}"
      data-block-id="${blockId}"
      data-block-label="${escapeHtml(label)}"
      style="--block-x:${block.x}px;--block-y:${block.y}px;--block-scale:${block.scale};--block-width:${block.width}%"
    >
      ${content}
      ${interactive ? `<button class="block-resize-handle" type="button" tabindex="-1" aria-label="${escapeHtml(label)} を拡大縮小"></button>` : ""}
    </div>
  `;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function nl(value) {
  return escapeHtml(value).replace(/\n/g, "<br>");
}

function num(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    return "0";
  }
  return number.toLocaleString("ja-JP");
}

function countText(value) {
  return String(value ?? "").replace(/\s/g, "").length;
}

function sanitizeFilename(value) {
  return String(value || "提案資料").replace(/[\\/:*?"<>|]/g, "").trim() || "提案資料";
}

function escapeRegExp(value) {
  return String(value ?? "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildPdfExportFilename() {
  const rawClientName = String(getSlideByTemplate("cover")?.vals?.clientName || "").trim();
  const rawHonorific = String(state.style.honorific ?? DEFAULT_STYLE.honorific ?? "").trim();
  const rawSuffix = String(state.style.filenameSuffix ?? "").trim();
  const suffix = sanitizeFilename(!rawSuffix || rawSuffix === "提案資料" ? "ご提案資料" : rawSuffix);
  const clientName = sanitizeFilename(rawClientName || "提案資料");
  if (!rawClientName) {
    return `${clientName}_${suffix}.pdf`;
  }
  const normalizedClientName = rawHonorific
    ? rawClientName.replace(new RegExp(`${escapeRegExp(rawHonorific)}$`), "").trim()
    : rawClientName;
  const addHonorific = rawHonorific && !rawClientName.endsWith(rawHonorific) ? rawHonorific : "";
  const clientLabel = sanitizeFilename(`${normalizedClientName}${addHonorific}`);
  return `${clientLabel}_${suffix}.pdf`;
}

function getFieldOptions(field) {
  return Array.isArray(field?.options)
    ? field.options.map((option) => (typeof option === "string"
      ? { value: option, label: option }
      : option))
    : [];
}

function getFieldOptionLabel(field, value) {
  const options = getFieldOptions(field);
  return options.find((option) => String(option.value) === String(value))?.label || String(value ?? "");
}

function getFieldGuide(slide, field) {
  const templateId = getTemplateId(slide);
  const explicit = FIELD_GUIDE_LIBRARY[templateId]?.[field.k];
  if (explicit) {
    return explicit;
  }
  if (field.t === "sel") {
    return {
      badge: "表示設定",
      help: "この項目は資料への見せ方を切り替える設定です。"
    };
  }
  if (field.t === "num") {
    return {
      badge: "数値入力",
      help: "入力した数値は右側プレビューへすぐ反映されます。"
    };
  }
  return {
    badge: field.t === "ta" ? "文章入力" : "入力項目",
    help: field.t === "ta"
      ? "改行もそのままページに反映されます。"
      : "短くまとめると、より読みやすくなります。"
  };
}

function formatFieldCounterText(field, meta) {
  if (meta.isEmpty) {
    return "未入力";
  }
  if (field.t === "sel") {
    return meta.isDefault ? "初期設定のまま" : `選択中: ${getFieldOptionLabel(field, meta.value)}`;
  }
  if (field.t === "num") {
    return meta.isDefault ? "初期値のまま" : `${meta.value}`;
  }
  return meta.isDefault ? "初期値のまま" : `${countText(meta.value)}文字`;
}

function normalizeSimulationPeriod(value) {
  const raw = String(value ?? "").trim();
  if (SIMULATION_PERIOD_OPTIONS.includes(raw)) {
    return raw;
  }
  const numeric = Number(raw.replace(/[^\d.]/g, ""));
  if (!Number.isFinite(numeric)) {
    return "30";
  }
  if (numeric >= 75) {
    return "90";
  }
  if (numeric >= 45) {
    return "60";
  }
  return "30";
}

function getSimulationPeriodValue(source) {
  const values = source?.vals || source || {};
  return Number(normalizeSimulationPeriod(values.period));
}

function shouldShowSimulationDeliveryBudget(source) {
  return getSimulationPeriodValue(source) >= 60;
}

function normalizeSimulationValues(values = {}) {
  const normalized = {
    ...values,
    period: normalizeSimulationPeriod(values.period)
  };
  if (shouldShowSimulationDeliveryBudget(normalized)
    && !String(normalized.deliveryBudget ?? "").trim()
    && Number(normalized.budget) > 0) {
    normalized.deliveryBudget = String(normalized.budget);
  }
  return normalized;
}

function isFieldVisibleForSlide(slide, field) {
  if (!slide || !field) {
    return true;
  }
  if (getTemplateId(slide) === "simulation" && field.k === "deliveryBudget") {
    return shouldShowSimulationDeliveryBudget(slide);
  }
  return true;
}

function getVisibleSlideFields(slide) {
  return Array.isArray(slide?.fields)
    ? slide.fields.filter((field) => isFieldVisibleForSlide(slide, field))
    : [];
}

function parseCustomTableRows(value) {
  return String(value ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label = "", cellValue = "", note = ""] = line.split("||").map((part) => part.trim());
      return {
        label,
        value: cellValue,
        note
      };
    })
    .filter((row) => row.label && row.value);
}

function buildSimulationTargetText(slide = getSlideByTemplate("simulation")) {
  const parts = [
    toText(slide?.vals?.simRole),
    toText(slide?.vals?.simEmployment),
    toText(slide?.vals?.simArea)
  ].filter(Boolean);
  const memo = toText(slide?.vals?.simTarget);
  if (!parts.length) {
    return memo || "対象条件を入力してください";
  }
  return memo ? `${parts.join(" / ")} / ${memo}` : parts.join(" / ");
}

function formatPeriodSummary(period) {
  return `${getSimulationPeriodValue({ period })}日`;
}

function buildFunnelSecondaryDisplay(slide, funnel) {
  const mode = toText(slide?.vals?.resultDisplayMode) || "abstract";
  if (mode === "hidden") {
    return null;
  }
  if (mode === "exact") {
    return {
      label: slide?.vals?.resultSubLabel || "補足",
      value: funnel.cpa > 0 ? `参考: 約 ${num(funnel.cpa)} 円` : "参考予算入力時のみ表示"
    };
  }
  return {
    label: slide?.vals?.resultSubLabel || "補足",
    value: slide?.vals?.resultAbstract || "初期配信として現実的な採用到達ラインを狙える設計です。"
  };
}

function buildCaseMetricRow(slide, index = 1) {
  const mode = toText(slide?.vals?.caseMetricDisplayMode) || "abstract";
  if (mode === "hidden") {
    return null;
  }
  if (mode === "exact") {
    return [slide?.vals?.rowCpaLabel || "参考: 採用コスト", slide?.vals?.[`c${index}CPA`] || ""];
  }
  return [slide?.vals?.rowOutcomeLabel || "成果の見立て", slide?.vals?.[`c${index}Outcome`] || ""];
}

function hasUnsafeClientMetric() {
  const funnel = getSlideByTemplate("funnel");
  const cases = getSlideByTemplate("cases");
  return [funnel?.vals?.resultDisplayMode, cases?.vals?.caseMetricDisplayMode]
    .some((mode) => String(mode || "") === "exact");
}

function jumpToRiskMetricSlide() {
  const funnel = getSlideByTemplate("funnel");
  if (funnel?.vals?.resultDisplayMode === "exact") {
    jumpToTemplateSlide("funnel");
    return;
  }
  jumpToTemplateSlide("cases");
}

function renderFieldExamplePanel(slide) {
  const library = FIELD_EXAMPLE_LIBRARY[getTemplateId(slide)];
  if (!library) {
    return "";
  }
  const fieldsWithExamples = getVisibleSlideFields(slide)
    .filter((field) => Array.isArray(library[field.k]) && library[field.k].length)
    .slice(0, 6);
  if (!fieldsWithExamples.length) {
    return "";
  }
  return `
    <div class="editor-card example-library-card">
      <h3>おすすめ文例</h3>
      <p>よく使う言い回しをそのまま入れられます。叩き台を入れてから、自社用に短く整える使い方がおすすめです。</p>
      <div class="example-library-grid">
        ${fieldsWithExamples.map((field) => `
          <div class="example-library-item">
            <div class="example-library-label">${escapeHtml(field.l)}</div>
            <div class="example-library-options">
              ${library[field.k].map((example, index) => `
                <button class="example-choice" type="button" onclick="applyFieldExample('${slide.id}', '${field.k}', ${index})">
                  <span>${escapeHtml(example)}</span>
                  <strong>この文を入れる</strong>
                </button>
              `).join("")}
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

function labelTheme(name) {
  return {
    classic: "クラシック",
    forest: "フォレスト",
    sunset: "サンセット",
    custom: "カスタム"
  }[name] || name;
}

function labelLayout(name) {
  return {
    compact: "コンパクト",
    standard: "標準",
    spacious: "ゆったり"
  }[name] || name;
}

function simCalc(slide = getSlideByTemplate("simulation")) {
  if (!slide) {
    return {
      period: 30,
      showDeliveryBudget: false,
      deliveryBudget: 0
    };
  }
  return {
    period: getSimulationPeriodValue(slide),
    showDeliveryBudget: shouldShowSimulationDeliveryBudget(slide),
    deliveryBudget: Number(slide.vals.deliveryBudget) || 0
  };
}

function findNearestSimulationSlide(sourceSlide) {
  const currentIndex = state.slides.findIndex((slide) => slide.id === sourceSlide?.id);
  if (currentIndex < 0) {
    return getSlideByTemplate("simulation");
  }
  for (let index = currentIndex - 1; index >= 0; index -= 1) {
    if (getTemplateId(state.slides[index]) === "simulation") {
      return state.slides[index];
    }
  }
  for (let index = currentIndex + 1; index < state.slides.length; index += 1) {
    if (getTemplateId(state.slides[index]) === "simulation") {
      return state.slides[index];
    }
  }
  return getSlideByTemplate("simulation");
}

function funnelCalc(funnel = getSlideByTemplate("funnel")) {
  if (!funnel) {
    return { spi: 0, interview: 0, offer: 0, cpa: 0 };
  }
  const simulation = findNearestSimulationSlide(funnel);
  const applyCount = Number(funnel.vals.applyN) || 0;
  const spi = Math.round(applyCount * (Number(funnel.vals.spiR) || 0) / 100);
  const interview = Math.round(spi * (Number(funnel.vals.ivR) || 0) / 100);
  const offerRate = Number(funnel.vals.offerR) || 0;
  const offerBase = Math.round(interview * offerRate / 100);
  const offer = interview > 0 && offerRate > 0 ? Math.max(1, offerBase) : 0;
  const budget = Number(funnel.vals.calcBudget) || Number(simulation?.vals?.budget) || 0;
  const cpa = offer > 0 ? Math.round(budget / offer) : 0;
  return { spi, interview, offer, cpa };
}

function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveState, 180);
}

function saveState() {
  state.meta.lastSavedAt = new Date().toISOString();
  const serialized = getSerializedStateString();
  localStorage.setItem(STORAGE_KEY, serialized);
  if (!historyState.suspend) {
    const last = historyState.undoStack[historyState.undoStack.length - 1];
    if (serialized !== last) {
      historyState.undoStack.push(serialized);
      if (historyState.undoStack.length > HISTORY_LIMIT) {
        historyState.undoStack.shift();
      }
      historyState.redoStack = [];
    }
  }
  renderSaveStatus();
  updateHistoryButtons();
}

function renderSaveStatus() {
  const label = document.getElementById("save-status");
  if (!label) {
    return;
  }
  if (!state.meta.lastSavedAt) {
    label.textContent = "このパソコンに自動保存しています";
    return;
  }
  const time = new Date(state.meta.lastSavedAt);
  label.textContent = `自動保存: ${time.toLocaleString("ja-JP", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  })}`;
}

function applyAppTheme() {
  document.documentElement.style.setProperty("--ui-accent", state.style.accent);
  document.documentElement.style.setProperty("--ui-accent-soft", state.style.accentSoft);
}

function renderSummary() {
  const total = state.slides.length;
  const active = getActiveSlides().length;
  const current = state.slides.findIndex((slide) => slide.id === state.ui.selectedSlideId) + 1;
  document.getElementById("summary-grid").innerHTML = [
    { label: "全ページ", value: `${total}` },
    { label: "PDFに入る枚数", value: `${active}` },
    { label: "選択中", value: `${current}/${total}` }
  ].map((card) => `
    <div class="summary-card">
      <div class="label">${card.label}</div>
      <div class="value">${card.value}</div>
    </div>
  `).join("");
}

function shouldSkipFieldInAudit(slide, field) {
  if (!slide || !field) {
    return false;
  }
  if (!isFieldVisibleForSlide(slide, field)) {
    return true;
  }
  if (["pageSubtitle", "customRows", "footerNote", "resultValueOverride"].includes(field.k)) {
    return true;
  }
  if (["efficiencyDisplayMode", "resultDisplayMode", "caseMetricDisplayMode"].includes(field.k)) {
    return true;
  }
  if (["calcBudget", "c1CPA"].includes(field.k)) {
    return true;
  }
  return false;
}

function buildFieldAudit() {
  let emptyCount = 0;
  let defaultCount = 0;

  state.slides.forEach((slide) => {
    slide.fields.forEach((field) => {
      if (shouldSkipFieldInAudit(slide, field)) {
        return;
      }
      const value = String(slide.vals[field.k] ?? "").trim();
      const defaultValue = String(field.d ?? "").trim();
      if (!value) {
        emptyCount += 1;
      } else if (value === defaultValue) {
        defaultCount += 1;
      }
    });
  });

  return {
    emptyCount,
    defaultCount,
    hiddenCount: state.slides.filter((slide) => !slide.on).length,
    templateCount: loadMasterTemplates().length
  };
}

function getQuickEditItems() {
  const simulation = getSlideByTemplate("simulation");
  const items = [
    {
      label: "会社名",
      value: getSlideByTemplate("cover")?.vals?.clientName || "",
      placeholder: "株式会社〇〇",
      type: "text",
      onInput: "updateQuickField('cover','clientName', this.value)"
    },
    {
      label: "職種",
      value: simulation?.vals?.simRole || "",
      placeholder: "例：営業職",
      type: "text",
      onInput: "updateQuickField('simulation','simRole', this.value)"
    },
    {
      label: "雇用形態",
      value: simulation?.vals?.simEmployment || "",
      placeholder: "例：正社員",
      type: "text",
      onInput: "updateQuickField('simulation','simEmployment', this.value)"
    },
    {
      label: "エリア",
      value: simulation?.vals?.simArea || "",
      placeholder: "例：首都圏",
      type: "text",
      onInput: "updateQuickField('simulation','simArea', this.value)"
    },
    {
      label: "予算",
      value: simulation?.vals?.budget || "",
      placeholder: "800000",
      type: "number",
      onInput: "updateQuickField('simulation','budget', this.value)"
    }
  ];
  if (shouldShowSimulationDeliveryBudget(simulation)) {
    items.push({
      label: "配信予算（フリークリック込み）",
      value: simulation?.vals?.deliveryBudget || "",
      placeholder: simulation?.vals?.budget || "800000",
      type: "number",
      onInput: "updateQuickField('simulation','deliveryBudget', this.value)"
    });
  }
  items.push(
    {
      label: "日数",
      value: normalizeSimulationPeriod(simulation?.vals?.period),
      type: "select",
      options: SIMULATION_PERIOD_OPTIONS.map((option) => ({ value: option, label: `${option}日` })),
      onChange: "updateQuickField('simulation','period', this.value)"
    },
    {
      label: "想定応募数",
      value: getSlideByTemplate("funnel")?.vals?.applyN || "",
      placeholder: "60",
      type: "number",
      onInput: "updateQuickField('funnel','applyN', this.value)"
    },
    {
      label: "担当者名",
      value: getSlideByTemplate("closing")?.vals?.rep || "",
      placeholder: "山田 太郎",
      type: "text",
      onInput: "updateQuickField('closing','rep', this.value)"
    }
  );
  return items;
}

function renderQuickEditPanel() {
  const host = document.getElementById("quick-edit-panel");
  if (!host) {
    return;
  }
  host.innerHTML = `
    <div class="quick-edit-panel">
      <div class="guide-head">
        <h3>営業が入れる項目を先に編集</h3>
        <p>会社名、対象条件、予算、日数、担当者だけ先に入れると、右側の試算と資料全体が迷いにくくなります。</p>
      </div>
      <div class="quick-edit-grid">
        ${getQuickEditItems().map((item) => `
          <label class="quick-edit-field">
            <span>${escapeHtml(item.label)}</span>
            ${item.type === "select"
              ? `<select class="select" onchange="${item.onChange}">${(item.options || []).map((option) => `
                  <option value="${escapeHtml(option.value)}" ${String(option.value) === String(item.value) ? "selected" : ""}>${escapeHtml(option.label)}</option>
                `).join("")}</select>`
              : `<input class="input" type="${item.type || "text"}" value="${escapeHtml(item.value)}" placeholder="${escapeHtml(item.placeholder || "")}" oninput="${item.onInput}">`}
          </label>
        `).join("")}
      </div>
      <div class="quick-edit-note">予算と日数を先に入れると、配信試算の見え方を整えやすくなります。60日・90日を選ぶと配信予算欄が追加されます。</div>
    </div>
  `;
}

function updateQuickField(templateId, key, value) {
  const slide = getSlideByTemplate(templateId);
  if (!slide) {
    return;
  }
  updateField(slide.id, key, value);
  renderQuickEditPanel();
}

function getSlideFieldState(slide, field) {
  const value = String(slide.vals[field.k] ?? "").trim();
  const defaultValue = String(field.d ?? "").trim();
  return {
    value,
    isEmpty: !value,
    isDefault: Boolean(value) && value === defaultValue
  };
}

function buildCriticalChecks() {
  const cover = getSlideByTemplate("cover");
  const simulation = getSlideByTemplate("simulation");
  const funnel = getSlideByTemplate("funnel");
  const cases = getSlideByTemplate("cases");
  const closing = getSlideByTemplate("closing");

  return [
    {
      label: "会社名が更新されている",
      ok: Boolean(String(cover?.vals?.clientName || "").trim()) && String(cover?.vals?.clientName || "").trim() !== "株式会社〇〇",
      action: "jumpToTemplateSlide('cover')",
      actionLabel: "表紙へ"
    },
    {
      label: "職種・雇用形態・エリアが整理されている",
      ok: Boolean(toText(simulation?.vals?.simRole))
        && Boolean(toText(simulation?.vals?.simEmployment))
        && Boolean(toText(simulation?.vals?.simArea)),
      action: "jumpToTemplateSlide('simulation')",
      actionLabel: "対象条件へ"
    },
    {
      label: "予算・日数・必要時の配信予算が入力されている",
      ok: Number(simulation?.vals?.budget || 0) > 0
        && getSimulationPeriodValue(simulation) > 0
        && (!shouldShowSimulationDeliveryBudget(simulation) || Number(simulation?.vals?.deliveryBudget || 0) > 0),
      action: "jumpToTemplateSlide('simulation')",
      actionLabel: "試算へ"
    },
    {
      label: "採用歩留まりが確認できる",
      ok: Number(funnel?.vals?.applyN || 0) > 0 && Number(funnel?.vals?.offerR || 0) > 0,
      action: "jumpToTemplateSlide('funnel')",
      actionLabel: "歩留まりへ"
    },
    {
      label: "クライアント向けの金額表示がぼかされている",
      ok: !hasUnsafeClientMetric()
        && String(cases?.vals?.caseMetricDisplayMode || "") !== "exact",
      action: "jumpToRiskMetricSlide()",
      actionLabel: "表示設定へ"
    },
    {
      label: "担当者名が入っている",
      ok: Boolean(String(closing?.vals?.rep || "").trim()),
      action: "jumpToTemplateSlide('closing')",
      actionLabel: "担当者へ"
    },
    {
      label: "テンプレメールの宛先とURLが入力できている",
      ok: Boolean(String(state.deal.mailRecipientName || "").trim())
        && Boolean(String(state.deal.mailServiceUrl || "").trim())
        && Boolean(String(state.deal.mailProposalUrl || "").trim()),
      action: "setEditorTab('email')",
      actionLabel: "テンプレメールへ"
    }
  ];
}

function toText(value) {
  return String(value ?? "").trim();
}

function normalizeMultiline(value) {
  return String(value ?? "").replace(/\r\n/g, "\n");
}

function getTemplateMailMergeData() {
  const cover = getSlideByTemplate("cover");
  const closing = getSlideByTemplate("closing");
  const deal = state.deal || {};
  const style = state.style || {};

  return {
    companyName: toText(deal.mailCompanyName) || toText(cover?.vals?.clientName) || "株式会社〇〇",
    recipientName: toText(deal.mailRecipientName) || "〇〇",
    recipientSuffix: toText(deal.mailRecipientSuffix) || "様",
    senderCompany: toText(deal.mailSenderCompany) || toText(style.brandName) || "株式会社カカクコム",
    senderService: toText(deal.mailSenderService) || "求人ボックス",
    senderName: toText(deal.mailSenderName) || toText(deal.ownerName) || toText(closing?.vals?.rep) || "〇〇",
    serviceUrl: toText(deal.mailServiceUrl) || "＜サービス資料URL＞",
    proposalUrl: toText(deal.mailProposalUrl) || "＜提案資料URL＞"
  };
}

function applyMailMerge(templateText, mergeData) {
  const data = mergeData || {};
  return normalizeMultiline(templateText)
    .replace(/\{\{([a-zA-Z0-9_]+)\}\}/g, (_, key) => data[key] ?? "");
}

function getTemplateMailSubject() {
  const template = toText(state.deal.mailSubjectTemplate) || DEFAULT_DEAL.mailSubjectTemplate || "";
  return applyMailMerge(template, getTemplateMailMergeData());
}

function getTemplateMailBody() {
  const template = normalizeMultiline(state.deal.mailBodyTemplate || DEFAULT_DEAL.mailBodyTemplate || "");
  return applyMailMerge(template, getTemplateMailMergeData());
}

function buildTemplateMailText(withSubject = true) {
  const subject = getTemplateMailSubject();
  const body = getTemplateMailBody();
  if (!withSubject) {
    return body;
  }
  return `件名：${subject}\n\n${body}`;
}

async function copyTextToClipboard(text, successLabel) {
  const clipboardText = String(text ?? "").replace(/\r?\n/g, "\r\n");
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(clipboardText);
    } else {
      const area = document.createElement("textarea");
      area.value = clipboardText;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    alert(`${successLabel}をコピーしました。`);
  } catch (error) {
    alert("コピーに失敗しました。");
  }
}

function jumpToTemplateSlide(templateId) {
  const slide = getSlideByTemplate(templateId);
  if (slide) {
    selectSlide(slide.id);
  }
}

function renderGuidedStartPanel() {
  const host = document.getElementById("guided-start-panel");
  if (!host) {
    return;
  }
  const audit = buildFieldAudit();
  const defaultTemplate = getDefaultMasterTemplate();
  const checks = buildCriticalChecks();
  const doneCount = checks.filter((item) => item.ok).length;
  host.innerHTML = `
    <div class="guide-panel">
      <div class="guide-head">
        <h3>提案作成ガイド</h3>
        <p>先にテンプレを選び、会社名・対象条件・予算・日数・担当者の順で埋めると、第三者が見ても伝わる資料に仕上げやすくなります。</p>
      </div>
      <div class="guide-stats">
        <div class="guide-stat">
          <span>未入力</span>
          <strong>${audit.emptyCount}件</strong>
        </div>
        <div class="guide-stat">
          <span>初期値のまま</span>
          <strong>${audit.defaultCount}件</strong>
        </div>
        <div class="guide-stat">
          <span>共通テンプレート</span>
          <strong>${audit.templateCount}件</strong>
        </div>
        <div class="guide-stat">
          <span>提案チェック完了</span>
          <strong>${doneCount}/${checks.length}</strong>
        </div>
      </div>
      <div class="guide-template-note">
        ${defaultTemplate
          ? `新しく始める時の初期テンプレート: <b>${escapeHtml(defaultTemplate.name)}</b>`
          : "新しく始める時の初期テンプレートは、まだ設定されていません。"}
      </div>
      <div class="guide-actions">
        <button class="mini-btn" type="button" onclick="openTemplateManager('template')">テンプレを管理</button>
        <button class="mini-btn" type="button" onclick="jumpToTemplateSlide('cover')">表紙を確認</button>
        <button class="mini-btn" type="button" onclick="jumpToTemplateSlide('simulation')">条件と試算を確認</button>
        <button class="mini-btn" type="button" onclick="jumpToTemplateSlide('closing')">担当者を確認</button>
      </div>
      <div class="guide-check-list">
        <div>1. テンプレートを選ぶ</div>
        <div>2. 会社名、職種、雇用形態、エリアを入れる</div>
        <div>3. 予算・日数・必要時の配信予算を入力する</div>
        <div>4. PDF前に金額表示が安全か確認する</div>
      </div>
      <div class="guide-review-list">
        ${checks.map((item) => `
          <div class="guide-review-item ${item.ok ? "is-ok" : "is-warn"}">
            <span>${item.ok ? "確認済み" : "要確認"}</span>
            <strong>${escapeHtml(item.label)}</strong>
            <button class="mini-btn" type="button" onclick="${item.action}">${item.actionLabel}</button>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

function renderSlideList() {
  const list = document.getElementById("slide-list");
  list.innerHTML = state.slides.map((slide, index) => `
    <div class="slide-item ${slide.id === state.ui.selectedSlideId ? "active" : ""} ${slide.on ? "" : "hidden"}">
      <div class="slide-item-head">
        <div class="slide-index">${String(index + 1).padStart(2, "0")}</div>
        <div class="slide-meta">
          <button class="slide-title-btn" type="button" onclick="selectSlide('${slide.id}')">${escapeHtml(getSlideInstanceTitle(slide))}</button>
          <div class="slide-caption">${getVisibleSlideFields(slide).length}項目 / ${slide.on ? "PDFに含める" : "PDFから除外"}</div>
        </div>
      </div>
      <div class="slide-controls">
        <button class="chip-btn ${slide.on ? "is-active" : ""}" type="button" onclick="setSlideVisibility('${slide.id}', true)">表示</button>
        <button class="chip-btn ${!slide.on ? "is-inactive-active" : ""}" type="button" onclick="setSlideVisibility('${slide.id}', false)">非表示</button>
        <button class="chip-btn" type="button" onclick="duplicateSlide('${slide.id}')">複製</button>
        ${state.slides.filter((item) => getTemplateId(item) === getTemplateId(slide)).length > 1
          ? `<button class="chip-btn chip-btn-danger" type="button" onclick="removeSlide('${slide.id}')">削除</button>`
          : ""}
        <button class="chip-btn" type="button" onclick="moveSlide('${slide.id}', -1)" ${index === 0 ? "disabled" : ""}>上へ</button>
        <button class="chip-btn" type="button" onclick="moveSlide('${slide.id}', 1)" ${index === state.slides.length - 1 ? "disabled" : ""}>下へ</button>
      </div>
    </div>
  `).join("");
}

function renderEditorHeader() {
  const slide = getSlide(state.ui.selectedSlideId);
  document.getElementById("editor-title").innerHTML = `
    <div>
      <h2>${state.ui.editorTab === "content"
        ? escapeHtml(getSlideInstanceTitle(slide))
        : state.ui.editorTab === "email"
          ? "テンプレメール"
          : "見た目を調整"}</h2>
      <p>${state.ui.editorTab === "content"
        ? "文章を入力すると、右側の仕上がり確認にすぐ反映されます。"
        : state.ui.editorTab === "email"
          ? "入力済み情報を自動差し込みしたお礼メールを作成し、1クリックでコピーできます。"
          : "文字サイズ、余白、色、フッターの表示を全ページまとめて調整できます。"}</p>
    </div>
    <div class="tag ${state.ui.editorTab === "content" && !slide.on ? "off" : "ok"}">
      ${state.ui.editorTab === "content"
        ? (slide.on ? "PDFに入る設定です" : "今は PDF に入らない設定です")
        : state.ui.editorTab === "email"
          ? "宛先・URL・署名を自動で本文へ反映します"
        : "全ページ共通の設定です"}
    </div>
  `;
  document.getElementById("tab-content")?.classList.toggle("active", state.ui.editorTab === "content");
  document.getElementById("tab-design")?.classList.toggle("active", state.ui.editorTab === "design");
  document.getElementById("tab-email")?.classList.toggle("active", state.ui.editorTab === "email");
}

function renderContentEditor() {
  const slide = getSlide(state.ui.selectedSlideId);
  const search = state.ui.contentSearch.trim().toLowerCase();
  const visibleFields = getVisibleSlideFields(slide);
  const filteredFields = visibleFields.filter((field) => {
    const meta = getSlideFieldState(slide, field);
    if (state.ui.contentFilter === "empty" && !meta.isEmpty) {
      return false;
    }
    if (state.ui.contentFilter === "default" && !meta.isDefault) {
      return false;
    }
    if (!search) {
      return true;
    }
    return `${field.l} ${meta.value}`.toLowerCase().includes(search);
  });

  const tools = `
    <div class="content-tools">
      <div class="content-tools-row">
        <input class="input content-search" type="text" value="${escapeHtml(state.ui.contentSearch)}" placeholder="入力項目を検索" oninput="updateContentSearch(this.value)">
        <div class="content-filter-group">
          <button class="mini-btn ${state.ui.contentFilter === "all" ? "is-selected" : ""}" type="button" onclick="setContentFilter('all')">すべて</button>
          <button class="mini-btn ${state.ui.contentFilter === "empty" ? "is-selected" : ""}" type="button" onclick="setContentFilter('empty')">未入力のみ</button>
          <button class="mini-btn ${state.ui.contentFilter === "default" ? "is-selected" : ""}" type="button" onclick="setContentFilter('default')">初期値のまま</button>
        </div>
      </div>
      <div class="content-tools-meta">表示中 ${filteredFields.length} / ${visibleFields.length} 項目</div>
    </div>
  `;

  const examplePanel = renderFieldExamplePanel(slide);
  const html = filteredFields.map((field) => {
    const value = slide.vals[field.k];
    const meta = getSlideFieldState(slide, field);
    const guide = getFieldGuide(slide, field);
    const input = field.t === "ta"
      ? `<textarea class="textarea" oninput="updateField('${slide.id}','${field.k}',this.value); updateCounter('${slide.id}-${field.k}-count', this.value)">${escapeHtml(value)}</textarea>`
      : field.t === "sel"
        ? `<select class="select" onchange="updateField('${slide.id}','${field.k}',this.value)">${getFieldOptions(field).map((option) => `
            <option value="${escapeHtml(option.value)}" ${String(option.value) === String(value) ? "selected" : ""}>${escapeHtml(option.label)}</option>
          `).join("")}</select>`
        : `<input class="input" type="${field.t === "num" ? "number" : "text"}" value="${escapeHtml(value)}" ${field.t === "num" ? 'step="any"' : ""} oninput="updateField('${slide.id}','${field.k}',this.value)">`;
    return `
      <div class="editor-card ${meta.isEmpty ? "editor-card-warn" : meta.isDefault ? "editor-card-soft" : ""}">
        <div class="helper-row">
          <div>
            <div class="field-label">${escapeHtml(field.l)}</div>
            <div class="field-help">${escapeHtml(guide.help)}</div>
            <div class="field-meta-row">
              <span class="field-meta-badge">${escapeHtml(guide.badge)}</span>
              ${field.t === "sel" ? `<span class="field-meta-inline">現在: ${escapeHtml(getFieldOptionLabel(field, value))}</span>` : ""}
            </div>
          </div>
          <div class="counter" id="${slide.id}-${field.k}-count">${escapeHtml(formatFieldCounterText(field, meta))}</div>
        </div>
        <div class="setting-grid">
          ${input}
        </div>
      </div>
    `;
  }).join("");

  document.getElementById("editor-content").innerHTML = filteredFields.length
    ? `${tools}${examplePanel}<div class="form-grid">${html}</div>`
    : `${tools}<div class="empty-state">条件に合う入力項目がありません。<br>検索条件や表示条件を変えてください。</div>`;
}

function rangeField(label, key, min, max, step, suffix) {
  return `
    <div class="range-row">
      <label for="${key}">${label}</label>
      <input id="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${state.style[key]}" oninput="updateStyleValue('${key}', this.value); syncValueLabel('${key}-value', this.value, '${suffix}')">
      <div class="range-value" id="${key}-value">${state.style[key]}${suffix}</div>
    </div>
  `;
}

function matchesLayoutPreset(name) {
  const preset = LAYOUT_PRESETS[name];
  return Object.keys(preset).every((key) => Number(state.style[key]) === Number(preset[key]));
}

function renderDesignEditor() {
  const style = state.style;
  const themeButtons = Object.keys(THEME_PRESETS).map((key) => `
    <button class="preset-btn ${style.theme === key ? "active" : ""}" type="button" onclick="applyThemePreset('${key}')">${escapeHtml(labelTheme(key))}</button>
  `).join("");

  const layoutButtons = Object.keys(LAYOUT_PRESETS).map((key) => `
    <button class="preset-btn ${matchesLayoutPreset(key) ? "active" : ""}" type="button" onclick="applyLayoutPreset('${key}')">${escapeHtml(labelLayout(key))}</button>
  `).join("");

  document.getElementById("editor-content").innerHTML = `
    <div class="editor-card">
      <h3>余白を自動で調整</h3>
      <p>スライド全体の余白を自動で詰めたり、読みやすく整えたりできます。詰めすぎた場合は標準状態へ戻せます。</p>
      <div class="deal-action-row">
        <button class="btn" type="button" onclick="applyPresentationPolish()">見やすく整える</button>
        <button class="btn" type="button" onclick="applyAutoCompactLayout()">余白を自動で詰める</button>
        <button class="btn btn-ghost" type="button" onclick="resetAutoCompactLayout()">余白を標準に戻す</button>
      </div>
    </div>

    <div class="editor-card">
      <h3>色の見本</h3>
      <p>全体の雰囲気をまとめて変えたいときに使います。下の色指定で個別に上書きもできます。</p>
      <div class="preset-row">${themeButtons}</div>
      <div class="color-row" style="margin-top:14px">
        <div class="color-chip">
          <label class="field-label" for="accent-color">基本の色</label>
          <input id="accent-color" type="color" value="${style.accent}" oninput="updateStyleValue('accent', this.value)">
        </div>
        <div class="color-chip">
          <label class="field-label" for="accent-dark-color">濃い色</label>
          <input id="accent-dark-color" type="color" value="${style.accentDark}" oninput="updateStyleValue('accentDark', this.value)">
        </div>
        <div class="color-chip">
          <label class="field-label" for="surface-soft-color">やわらかい背景色</label>
          <input id="surface-soft-color" type="color" value="${style.surfaceSoft}" oninput="updateStyleValue('surfaceSoft', this.value)">
        </div>
        <div class="color-chip">
          <label class="field-label" for="callout-bg-color">強調表示の背景色</label>
          <input id="callout-bg-color" type="color" value="${style.calloutBg}" oninput="updateStyleValue('calloutBg', this.value)">
        </div>
      </div>
    </div>

    <div class="editor-card">
      <h3>表示する文字</h3>
      <p>ブランド名、敬称、フッター文言、保存ファイル名を全ページまとめてそろえられます。</p>
      <div class="setting-grid">
        <div class="field">
          <div class="field-label">表紙と裏表紙のブランド名</div>
          <input class="input" type="text" value="${escapeHtml(style.brandName)}" oninput="updateStyleValue('brandName', this.value)">
        </div>
        <div class="field">
          <div class="field-label">表紙の敬称</div>
          <input class="input" type="text" value="${escapeHtml(style.honorific)}" oninput="updateStyleValue('honorific', this.value)" placeholder="御中 / 様 / 空欄">
        </div>
        <div class="field">
          <div class="field-label">フッターに表示する文言</div>
          <input class="input" type="text" value="${escapeHtml(style.footerText)}" oninput="updateStyleValue('footerText', this.value)">
        </div>
        <div class="field">
          <div class="field-label">PDF のファイル名の末尾</div>
          <input class="input" type="text" value="${escapeHtml(style.filenameSuffix)}" oninput="updateStyleValue('filenameSuffix', this.value)">
        </div>
      </div>
    </div>

    <div class="editor-card">
      <h3>文字の大きさ</h3>
      <p>見出しを強調するか、1ページに入る情報量を増やすかをここで調整できます。</p>
      <div class="setting-grid">
        ${rangeField("タイトルサイズ", "titleSize", 24, 40, 1, "px")}
        ${rangeField("サブタイトルサイズ", "subtitleSize", 12, 20, 1, "px")}
        ${rangeField("本文サイズ", "bodySize", 10, 16, 1, "px")}
        ${rangeField("補助文字サイズ", "captionSize", 9, 14, 1, "px")}
        ${rangeField("フッターサイズ", "footerSize", 8, 12, 1, "px")}
        ${rangeField("行間", "lineHeight", 1.3, 2, 0.05, "")}
      </div>
    </div>

    <div class="editor-card">
      <h3>余白と詰まり具合</h3>
      <p>ページの余白、カードの間隔、表紙の見せ方をまとめて調整できます。</p>
      <div class="preset-row">${layoutButtons}</div>
      <div class="setting-grid">
        ${rangeField("左右余白", "paddingX", 36, 80, 1, "px")}
        ${rangeField("上余白", "paddingTop", 24, 60, 1, "px")}
        ${rangeField("下余白", "paddingBottom", 28, 64, 1, "px")}
        ${rangeField("セクション間隔", "sectionGap", 10, 28, 1, "px")}
        ${rangeField("カード間隔", "cardGap", 8, 20, 1, "px")}
        ${rangeField("タイトルライン幅", "titleLineWidth", 120, 260, 1, "px")}
        ${rangeField("表紙ロゴサイズ", "heroLogoSize", 36, 64, 1, "px")}
        ${rangeField("表紙ロゴ下余白", "heroGap", 20, 72, 1, "px")}
      </div>
    </div>

    <div class="editor-card">
      <h3>保存時の表示</h3>
      <p>ページ番号やフッターを表示するかどうかをここで調整します。</p>
      <div class="setting-grid">
        <div class="toggle-row">
          <label for="show-footer">フッターの文言を表示する</label>
          <input id="show-footer" type="checkbox" ${style.showFooter ? "checked" : ""} onchange="updateStyleValue('showFooter', this.checked)">
        </div>
        <div class="toggle-row">
          <label for="show-page-number">ページ番号を表示する</label>
          <input id="show-page-number" type="checkbox" ${style.showPageNumber ? "checked" : ""} onchange="updateStyleValue('showPageNumber', this.checked)">
        </div>
        <div class="field">
          <div class="field-label">ページ番号の開始番号</div>
          <input class="input" type="number" value="${style.pageNumberStart}" step="1" oninput="updateStyleValue('pageNumberStart', this.value)">
        </div>
      </div>
    </div>
  `;
}

function applyAutoCompactLayout() {
  pushHistorySnapshot();
  state.style = {
    ...state.style,
    ...AUTO_COMPACT_STYLE
  };

  state.slides.forEach((slide) => {
    const compactBlocks = AUTO_COMPACT_BLOCKS[getTemplateId(slide)] || {};
    slide.blockStates = slide.blockStates || {};
    Object.entries(compactBlocks).forEach(([blockId, next]) => {
      slide.blockStates[blockId] = {
        x: next.x ?? 0,
        y: next.y ?? 0,
        scale: next.scale ?? 1,
        width: next.width ?? 100
      };
    });
  });

  renderAll();
  scheduleSave();
}

function applyPresentationPolish() {
  pushHistorySnapshot();
  state.style = {
    ...state.style,
    ...AUTO_POLISH_STYLE
  };

  state.slides.forEach((slide) => {
    const polishBlocks = AUTO_POLISH_BLOCKS[getTemplateId(slide)] || {};
    slide.blockStates = {
      ...slide.blockStates
    };
    Object.entries(polishBlocks).forEach(([blockId, next]) => {
      slide.blockStates[blockId] = {
        ...getBlockState(slide, blockId),
        x: next.x ?? 0,
        y: next.y ?? 0,
        scale: next.scale ?? 1,
        width: next.width ?? 100
      };
    });
  });

  renderAll();
  scheduleSave();
}

function resetAutoCompactLayout() {
  pushHistorySnapshot();
  state.style = {
    ...state.style,
    ...LAYOUT_PRESETS.standard,
    titleLineHeight: DEFAULT_STYLE.titleLineHeight
  };
  state.slides.forEach((slide) => {
    slide.blockStates = {};
  });
  renderAll();
  scheduleSave();
}

function updateDealField(key, value) {
  pushHistorySnapshot();
  state.deal[key] = value;
  renderGuidedStartPanel();
  updateDealSummaryBox();
  if (templateManager.open) {
    renderTemplateManager();
  }
  scheduleSave();
}

function applyTemplateMailAutoFill() {
  pushHistorySnapshot();
  const cover = getSlideByTemplate("cover");
  const closing = getSlideByTemplate("closing");

  if (!toText(state.deal.mailCompanyName)) {
    state.deal.mailCompanyName = toText(cover?.vals?.clientName);
  }
  if (!toText(state.deal.mailSenderName)) {
    state.deal.mailSenderName = toText(state.deal.ownerName) || toText(closing?.vals?.rep);
  }
  if (!toText(state.deal.mailSenderCompany)) {
    state.deal.mailSenderCompany = toText(state.style.brandName) || DEFAULT_DEAL.mailSenderCompany;
  }
  if (!toText(state.deal.mailSenderService)) {
    state.deal.mailSenderService = DEFAULT_DEAL.mailSenderService;
  }
  if (!toText(state.deal.mailRecipientSuffix)) {
    state.deal.mailRecipientSuffix = DEFAULT_DEAL.mailRecipientSuffix;
  }

  renderGuidedStartPanel();
  renderEmailEditor();
  if (templateManager.open) {
    renderTemplateManager();
  }
  scheduleSave();
}

function resetTemplateMailDefaults() {
  pushHistorySnapshot();
  state.deal.mailSubjectTemplate = DEFAULT_DEAL.mailSubjectTemplate;
  state.deal.mailBodyTemplate = DEFAULT_DEAL.mailBodyTemplate;
  state.deal.mailRecipientSuffix = DEFAULT_DEAL.mailRecipientSuffix;
  renderEmailEditor();
  renderGuidedStartPanel();
  if (templateManager.open) {
    renderTemplateManager();
  }
  scheduleSave();
}

function renderEmailEditor() {
  const deal = state.deal;
  const preview = buildTemplateMailText(true);
  const merge = getTemplateMailMergeData();

  document.getElementById("editor-content").innerHTML = `
    <div class="editor-card editor-card-soft">
      <h3>差し込み情報</h3>
      <p>ここで入力した値と資料入力済みの値を使って、メール本文へ自動反映します。</p>
      <div class="setting-grid email-grid">
        <div class="field">
          <div class="field-label">会社名</div>
          <input class="input" type="text" value="${escapeHtml(deal.mailCompanyName)}" oninput="updateDealField('mailCompanyName', this.value)" placeholder="例：株式会社〇〇">
        </div>
        <div class="field">
          <div class="field-label">宛名</div>
          <input class="input" type="text" value="${escapeHtml(deal.mailRecipientName)}" oninput="updateDealField('mailRecipientName', this.value)" placeholder="例：山田 太郎">
        </div>
        <div class="field">
          <div class="field-label">敬称</div>
          <input class="input" type="text" value="${escapeHtml(deal.mailRecipientSuffix)}" oninput="updateDealField('mailRecipientSuffix', this.value)" placeholder="例：様">
        </div>
        <div class="field">
          <div class="field-label">送信元会社</div>
          <input class="input" type="text" value="${escapeHtml(deal.mailSenderCompany)}" oninput="updateDealField('mailSenderCompany', this.value)" placeholder="例：株式会社カカクコム">
        </div>
        <div class="field">
          <div class="field-label">サービス名</div>
          <input class="input" type="text" value="${escapeHtml(deal.mailSenderService)}" oninput="updateDealField('mailSenderService', this.value)" placeholder="例：求人ボックス">
        </div>
        <div class="field">
          <div class="field-label">差出人名</div>
          <input class="input" type="text" value="${escapeHtml(deal.mailSenderName)}" oninput="updateDealField('mailSenderName', this.value)" placeholder="例：山田 太郎">
        </div>
        <div class="field">
          <div class="field-label">サービス資料URL</div>
          <input class="input" type="text" value="${escapeHtml(deal.mailServiceUrl)}" oninput="updateDealField('mailServiceUrl', this.value)" placeholder="https://...">
        </div>
        <div class="field">
          <div class="field-label">提案資料URL</div>
          <input class="input" type="text" value="${escapeHtml(deal.mailProposalUrl)}" oninput="updateDealField('mailProposalUrl', this.value)" placeholder="https://...">
        </div>
      </div>
      <div class="email-action-row">
        <button class="btn btn-ghost" type="button" onclick="applyTemplateMailAutoFill()">入力済み情報を自動反映</button>
      </div>
    </div>

    <div class="editor-card">
      <h3>テンプレメールを編集</h3>
      <p>本文は{{companyName}}のような差し込みタグをそのまま編集できます。</p>
      <div class="setting-grid">
        <div class="field">
          <div class="field-label">件名テンプレ</div>
          <input class="input" type="text" value="${escapeHtml(deal.mailSubjectTemplate || DEFAULT_DEAL.mailSubjectTemplate)}" oninput="updateDealField('mailSubjectTemplate', this.value)">
        </div>
        <div class="field">
          <div class="field-label">本文テンプレ</div>
          <textarea class="textarea email-template-body" oninput="updateDealField('mailBodyTemplate', this.value)">${escapeHtml(deal.mailBodyTemplate || DEFAULT_DEAL.mailBodyTemplate)}</textarea>
        </div>
      </div>
      <div class="email-action-row">
        <button class="btn btn-ghost" type="button" onclick="resetTemplateMailDefaults()">文面を初期状態に戻す</button>
      </div>
    </div>

    <div class="editor-card">
      <h3>プレビュー / ワンクリックコピー</h3>
      <p>件名と本文をまとめてコピーできます。メールソフトへそのまま貼り付けて利用してください。</p>
      <div class="email-preview-meta" id="mail-preview-meta">
        宛先: ${escapeHtml(`${merge.companyName} ${merge.recipientName}${merge.recipientSuffix}`)}
      </div>
      <div class="email-preview-box" id="mail-preview-box">${nl(preview)}</div>
      <div class="email-action-row">
        <button class="btn" type="button" onclick="copyTextToClipboard(buildTemplateMailText(true), 'メール文面')">件名+本文をコピー</button>
        <button class="btn btn-ghost" type="button" onclick="copyTextToClipboard(getTemplateMailSubject(), '件名')">件名のみコピー</button>
        <button class="btn btn-ghost" type="button" onclick="copyTextToClipboard(getTemplateMailBody(), '本文')">本文のみコピー</button>
      </div>
    </div>
  `;
}

function updateDealSummaryBox() {
  const merge = getTemplateMailMergeData();
  const meta = document.getElementById("mail-preview-meta");
  if (meta) {
    meta.textContent = `宛先: ${merge.companyName} ${merge.recipientName}${merge.recipientSuffix}`;
  }
  const box = document.getElementById("mail-preview-box");
  if (box) {
    box.innerHTML = nl(buildTemplateMailText(true));
  }
}

function renderEditor() {
  renderEditorHeader();
  if (state.ui.editorTab === "content") {
    renderContentEditor();
  } else if (state.ui.editorTab === "design") {
    renderDesignEditor();
  } else {
    renderEmailEditor();
  }
}

function updateContentSearch(value) {
  state.ui.contentSearch = value;
  renderContentEditor();
  scheduleSave();
}

function setContentFilter(filter) {
  state.ui.contentFilter = filter;
  renderContentEditor();
  scheduleSave();
}

function buildSlideVars() {
  const style = state.style;
  return [
    `--slide-pad-x:${style.paddingX}px`,
    `--slide-pad-top:${style.paddingTop}px`,
    `--slide-pad-bottom:${style.paddingBottom}px`,
    `--section-gap:${style.sectionGap}px`,
    `--card-gap:${style.cardGap}px`,
    `--title-size:${style.titleSize}px`,
    `--subtitle-size:${style.subtitleSize}px`,
    `--body-size:${style.bodySize}px`,
    `--caption-size:${style.captionSize}px`,
    `--footer-size:${style.footerSize}px`,
    `--title-line-width:${style.titleLineWidth}px`,
    `--title-line-height:${style.titleLineHeight}px`,
    `--line-height:${style.lineHeight}`,
    `--hero-logo-size:${style.heroLogoSize}px`,
    `--hero-gap:${style.heroGap}px`,
    `--accent:${style.accent}`,
    `--accent-dark:${style.accentDark}`,
    `--accent-soft:${style.accentSoft}`,
    `--surface-soft:${state.style.surfaceSoft}`,
    `--gold:${style.gold}`,
    `--callout-bg:${style.calloutBg}`,
    `--callout-text:${style.calloutText}`
  ].join(";");
}

function footerHTML(index, slide) {
  if (!state.style.showFooter && !state.style.showPageNumber) {
    return "";
  }
  const templateId = getTemplateId(slide);
  const hideFooterText = templateId === "cover" || templateId === "closing";
  const footerText = stripUrlsFromFooterText(state.style.footerText);
  const left = state.style.showFooter && !hideFooterText ? escapeHtml(footerText) : "";
  const pageNo = (Number(state.style.pageNumberStart) || 0) + index;
  const right = state.style.showPageNumber ? pageNo : "";
  return `<div class="pdf-footer"><span>${left}</span><span>${right}</span></div>`;
}

function renderSlide(slide, index, options = {}) {
  const interactive = Boolean(options.interactive);
  const value = (key) => slide.vals[key] ?? "";
  const text = (key) => escapeHtml(value(key));
  const rich = (key) => nl(value(key));
  let inner = "";

  switch (getTemplateId(slide)) {
    case "cover":
      inner = `
        ${renderEditableBlock(slide, "cover-main", "表紙の中央ブロック", `
        <div class="cover-center">
          <div class="brand-lockup">
            <img class="kb-logo-image" src="${KB_LOGO_RELATIVE_PATH}" alt="求人ボックス ロゴ">
          </div>
          <div class="cover-line"></div>
          <div class="cover-sub">${text("subtitle")}</div>
          <div class="cover-plan">${rich("planDesc")}</div>
          <div class="cover-tag">${text("tagline")}</div>
          ${toText(value("clientName"))
            ? `<div class="cover-client">${text("clientName")} ${escapeHtml(state.style.honorific)}</div>`
            : ""}
        </div>
      `, interactive)}
      `;
      break;

    case "issues":
      inner = `
        ${renderEditableBlock(slide, "issues-head", "見出し", `
          <div class="s-title">${text("pageTitle")}</div>
          <div class="s-title-line"></div>
          <div class="s-subtitle">${text("pageSubtitle")}</div>
        `, interactive)}
        ${[1, 2, 3].map((i) => `
          ${renderEditableBlock(slide, `issues-card-${i}`, `課題カード${i}`, `
          <div class="issue-card">
            <div class="issue-num-bar">0${i}</div>
            <div class="issue-content">
              <h4>${text(`issue${i}Title`)}</h4>
              <p>${rich(`issue${i}Desc`)}</p>
            </div>
          </div>
        `, interactive)}
        `).join("")}
        ${renderEditableBlock(slide, "issues-note", "補足メッセージ", `<div class="callout-pink">${text("bottomMsg")}</div>`, interactive)}
      `;
      break;

    case "strategy": {
      const leftItems = [
        { title: value("goal1"), body: value("goal1D") },
        { title: value("goal2"), body: value("goal2D") },
        { title: value("goal5"), body: value("goal5D") }
      ].filter((item) => toText(item.title) || toText(item.body));
      const rightItems = [
        { title: value("goal3"), body: value("goal3D") },
        { title: value("goal4"), body: value("goal4D") },
        { title: value("goal6"), body: value("goal6D") }
      ].filter((item) => toText(item.title) || toText(item.body));
      const hasBottom = toText(value("bottomLabel")) || toText(value("bottomText"));
      const comparePairs = [
        { label: value("compare1Label"), body: value("compare1Value") },
        { label: value("compare2Label"), body: value("compare2Value") },
        { label: value("compare3Label"), body: value("compare3Value") }
      ].filter((item) => toText(item.label) || toText(item.body));
      inner = `
        ${renderEditableBlock(slide, "strategy-head", "見出し", `
          <div class="s-title">${text("pageTitle")}</div>
          <div class="s-title-line"></div>
          ${toText(value("pageSubtitle")) ? `<div class="s-subtitle">${text("pageSubtitle")}</div>` : ""}
        `, interactive)}
        ${renderEditableBlock(slide, "strategy-cols", "戦略の2列ブロック", `
        <div class="strat-cols">
          <div>
            <div class="strat-col-header">${text("leftHeader")}</div>
            <div class="strat-col-body">
              ${leftItems.map((item) => `<div class="strat-item">${toText(item.title) ? `<h4>${escapeHtml(item.title)}</h4>` : ""}${toText(item.body) ? `<p>${nl(item.body)}</p>` : ""}</div>`).join("")}
            </div>
          </div>
          <div>
            <div class="strat-col-header">${text("rightHeader")}</div>
            <div class="strat-col-body">
              ${rightItems.map((item) => `<div class="strat-item">${toText(item.title) ? `<h4>${escapeHtml(item.title)}</h4>` : ""}${toText(item.body) ? `<p>${nl(item.body)}</p>` : ""}</div>`).join("")}
            </div>
          </div>
        </div>
        `, interactive)}
        ${hasBottom
          ? renderEditableBlock(slide, "strategy-bottom", "目指す姿", `<div class="strat-bottom">${escapeHtml(value("bottomLabel"))}${toText(value("bottomLabel")) && toText(value("bottomText")) ? "：" : ""}${nl(value("bottomText"))}</div>`, interactive)
          : ""}
        ${comparePairs.length
          ? renderEditableBlock(slide, "strategy-compare", "比較表", `
        <div class="strat-compare">
          ${comparePairs.map((item) => `<div><div class="strat-compare-header">${escapeHtml(item.label)}</div><div class="strat-compare-cell">${escapeHtml(item.body)}</div></div>`).join("")}
        </div>
        `, interactive)
          : ""}
      `;
      break;
    }

    case "triad": {
      const columns = [
        { header: value("col1Header"), body: value("col1Body") },
        { header: value("col2Header"), body: value("col2Body") },
        { header: value("col3Header"), body: value("col3Body") }
      ].filter((item) => toText(item.header) || toText(item.body));
      const hasBottom = toText(value("bottomLabel")) || toText(value("bottomText"));
      inner = `
        ${renderEditableBlock(slide, "triad-head", "見出し", `
          <div class="s-title">${text("pageTitle")}</div>
          <div class="s-title-line"></div>
          ${toText(value("pageSubtitle")) ? `<div class="s-subtitle">${text("pageSubtitle")}</div>` : ""}
        `, interactive)}
        ${renderEditableBlock(slide, "triad-cols", "3列ブロック", `
        <div class="triad-cols">
          ${columns.map((item) => `
            <div class="triad-col">
              <div class="triad-col-header">${escapeHtml(item.header)}</div>
              <div class="triad-col-body">${nl(item.body)}</div>
            </div>
          `).join("")}
        </div>
        `, interactive)}
        ${hasBottom
          ? renderEditableBlock(slide, "triad-bottom", "補足メッセージ", `<div class="triad-bottom">${escapeHtml(value("bottomLabel"))}${toText(value("bottomLabel")) && toText(value("bottomText")) ? "：" : ""}${nl(value("bottomText"))}</div>`, interactive)
          : ""}
      `;
      break;
    }

    case "measures":
      inner = `
        ${renderEditableBlock(slide, "measures-head", "見出し", `
          <div class="s-title">${text("pageTitle")}</div>
          <div class="s-title-line"></div>
          ${toText(value("pageSubtitle")) ? `<div class="s-subtitle">${text("pageSubtitle")}</div>` : ""}
        `, interactive)}
        ${[1, 2, 3, 4].map((i) => `
          ${renderEditableBlock(slide, `measures-card-${i}`, `施策カード${i}`, `
          <div class="measure-card">
            <div class="measure-num">${i}</div>
            <div class="measure-content">
              <h4>${text(`m${i}T`)}</h4>
              <p>${rich(`m${i}D`)}</p>
            </div>
          </div>
        `, interactive)}
        `).join("")}
        ${toText(value("bottomMsg"))
          ? renderEditableBlock(slide, "measures-note", "補足メッセージ", `<div class="callout-pink">${text("bottomMsg")}</div>`, interactive)
          : ""}
      `;
      break;

    case "simulation": {
      const sim = simCalc(slide);
      const simTarget = buildSimulationTargetText(slide);
      const customRows = parseCustomTableRows(value("customRows"));
      const simRows = customRows.length
        ? customRows
        : [
            { label: value("budgetLabel"), value: `${num(value("budget"))} 円`, note: "" },
            ...(sim.showDeliveryBudget
              ? [{ label: value("deliveryBudgetLabel"), value: `${num(sim.deliveryBudget)} 円`, note: "" }]
              : []),
            { label: value("periodLabel"), value: formatPeriodSummary(sim.period), note: "" }
          ];
      inner = `
        ${renderEditableBlock(slide, "simulation-head", "見出し", `
          <div class="s-title">${text("pageTitle")}</div>
          <div class="s-title-line"></div>
          <div class="s-subtitle">${escapeHtml(simTarget)}</div>
        `, interactive)}
        ${renderEditableBlock(slide, "simulation-table", "シミュレーション表", `
        <table class="sim-table">
          <tr><th>${text("headerItemLabel")}</th><th>${text("headerValueLabel")}</th></tr>
          ${simRows.map((row) => `<tr><td><b>${escapeHtml(row.label)}</b></td><td>${escapeHtml(row.value)}${row.note ? `<div class="sim-subnote">└ ${escapeHtml(row.note)}</div>` : ""}</td></tr>`).join("")}
        </table>
        `, interactive)}
        ${renderEditableBlock(slide, "simulation-note", "補足メッセージ", `<div class="callout-orange"><b>${text("pointLabel")}</b><br>${rich("simNote")}</div>`, interactive)}
      `;
      break;
    }

    case "funnel": {
      const funnel = funnelCalc(slide);
      const secondaryDisplay = buildFunnelSecondaryDisplay(slide, funnel);
      const resultValue = toText(value("resultValueOverride")) || `${num(funnel.offer)} 名`;
      inner = `
        ${renderEditableBlock(slide, "funnel-head", "見出し", `
          <div class="s-title">${text("pageTitle")}</div>
          <div class="s-title-line"></div>
          <div class="s-subtitle">${text("fTitle")}</div>
        `, interactive)}
        ${renderEditableBlock(slide, "funnel-table", "歩留まり表", `
        <table class="funnel-table">
          <tr><th>${text("headerPhaseLabel")}</th><th>${text("headerRateLabel")}</th><th>${text("headerCountLabel")}</th></tr>
          <tr><td>${text("rowApplyLabel")}</td><td>100%</td><td>${text("applyN")} 件</td></tr>
          <tr><td>${text("rowSpiLabel")}</td><td>${text("spiR")}%</td><td>${funnel.spi} 名</td></tr>
          <tr><td>${text("rowInterviewLabel")}</td><td>${text("ivR")}%</td><td>${funnel.interview} 名</td></tr>
          <tr><td>${text("rowOfferLabel")}</td><td>${text("offerR")}%</td><td>${funnel.offer} 名</td></tr>
        </table>
        `, interactive)}
        ${renderEditableBlock(slide, "funnel-result", "結果と補足", `
        <div class="funnel-highlight">
          <div class="funnel-big">
            <div class="label">${text("resultTitle")}</div>
            <div class="num">${escapeHtml(resultValue)}</div>
            ${secondaryDisplay ? `
              <div class="sub">
                <span>${escapeHtml(secondaryDisplay.label)}</span>
                <strong>${escapeHtml(secondaryDisplay.value)}</strong>
              </div>
            ` : ""}
          </div>
          <div class="funnel-note">${rich("fNote")}</div>
        </div>
        `, interactive)}
      `;
      break;
    }

    case "merit":
      inner = `
        ${renderEditableBlock(slide, "merit-head", "見出し", `
          <div class="s-title">${text("pageTitle")}</div>
          <div class="s-title-line"></div>
          ${toText(value("pageSubtitle")) ? `<div class="s-subtitle">${text("pageSubtitle")}</div>` : ""}
        `, interactive)}
        ${[1, 2, 3].map((i) => `
          ${renderEditableBlock(slide, `merit-card-${i}`, `メリットカード${i}`, `
          <div class="merit-card">
            <div class="merit-num-bar">0${i}</div>
            <div class="merit-content">
              <h4>${text(`me${i}T`)}</h4>
              <p>${rich(`me${i}D`)}</p>
            </div>
          </div>
        `, interactive)}
        `).join("")}
        ${toText(value("bottomMsg"))
          ? renderEditableBlock(slide, "merit-note", "補足メッセージ", `<div class="callout-pink">${text("bottomMsg")}</div>`, interactive)
          : ""}
      `;
      break;

    case "cases":
      {
      const customRows = parseCustomTableRows(value("customRows"));
      inner = `
        ${renderEditableBlock(slide, "cases-head", "見出し", `
          <div class="s-title">${text("pageTitle")}</div>
          <div class="s-title-line"></div>
          ${toText(value("pageSubtitle")) ? `<div class="s-subtitle">${text("pageSubtitle")}</div>` : ""}
        `, interactive)}
        <div class="cases-grid">
          ${[1].map((i) => `
            ${renderEditableBlock(slide, "cases-main", "他社実績", `
            <div class="case-card">
              <div class="case-header">${text(`c${i}Co`)}</div>
              <div class="case-body">
                <table class="sim-table case-table">
                  <tr><th>${text("headerItemLabel")}</th><th>${text("headerValueLabel")}</th></tr>
                  ${(customRows.length
                    ? customRows.map((row) => [row.label, row.value])
                    : [
                        [value("rowIndustryLabel"), value(`c${i}Ind`)],
                        [value("rowRoleLabel"), value(`c${i}Pos`)],
                        [value("rowEmploymentLabel"), value(`c${i}Emp`)],
                        [value("rowAreaLabel"), value(`c${i}Area`)],
                        [value("rowBudgetLabel"), value(`c${i}Bud`)],
                        [value("rowApplyLabel"), value(`c${i}App`)],
                        [value("rowHireLabel"), value(`c${i}Hire`)],
                        buildCaseMetricRow(slide, i),
                        ...(toText(value(`c${i}Outcome`)) && toText(value("rowOutcomeLabel"))
                          ? [[value("rowOutcomeLabel"), value(`c${i}Outcome`)]]
                          : [])
                      ]
                  ).filter((row) => Array.isArray(row) && toText(row[1]))
                    .map((row) => `<tr><td><b>${escapeHtml(row[0])}</b></td><td>${escapeHtml(row[1])}</td></tr>`).join("")}
                </table>
                ${toText(value("footerNote")) ? `<div class="cases-footnote">${rich("footerNote")}</div>` : ""}
              </div>
            </div>
            `, interactive)}
          `).join("")}
        </div>
      `;
      break;
      }

    case "conclusion":
      inner = `
        ${renderEditableBlock(slide, "conclusion-head", "見出し", `
          <div class="s-title">${text("pageTitle")}</div>
          <div class="s-title-line"></div>
        `, interactive)}
        ${[1, 2, 3].map((i) => `
          ${renderEditableBlock(slide, `conclusion-card-${i}`, `結論カード${i}`, `
          <div class="concl-card">
            <div class="concl-num">0${i}</div>
            <div class="concl-content">
              <h4>${text(`co${i}T`)}</h4>
              <p>${rich(`co${i}D`)}</p>
            </div>
          </div>
        `, interactive)}
        `).join("")}
        ${renderEditableBlock(slide, "conclusion-note", "締めメッセージ", `<div class="concl-bottom">${text("closingMsg")}</div>`, interactive)}
      `;
      break;

    case "closing":
      inner = `
        ${renderEditableBlock(slide, "closing-main", "裏表紙の中央ブロック", `
        <div class="closing-center">
          <div class="brand-lockup">
            <img class="kb-logo-image" src="${KB_LOGO_RELATIVE_PATH}" alt="求人ボックス ロゴ">
          </div>
          <div class="closing-company">${text("company")}</div>
          <div class="closing-div">${rich("division")}</div>
        </div>
        `, interactive)}
      `;
      break;
  }

  return `<div class="pdf-slide slide-${getTemplateId(slide)}" style="${buildSlideVars()}">${inner}${footerHTML(index, slide)}</div>`;
}

function getPreviewSlides() {
  return state.ui.previewMode === "all"
    ? getActiveSlides()
    : [getSlide(state.ui.selectedSlideId)].filter(Boolean);
}

function getPreviewTarget() {
  const previewSlides = getPreviewSlides();
  if (!previewSlides.length) {
    return null;
  }
  if (state.ui.previewMode === "current") {
    return previewSlides[0];
  }
  const focused = previewSlides.find((slide) => slide.id === state.ui.previewFocusId);
  return focused || previewSlides[0];
}

function getSelectedBlockLabel() {
  const selected = document.querySelector(".editable-block.is-selected");
  return selected?.dataset?.blockLabel || "";
}

function renderBlockToolbar() {
  const host = document.getElementById("preview-block-toolbar");
  if (!host) {
    return;
  }
  const targetSlide = getPreviewTarget();
  if (!targetSlide || !state.ui.selectedBlockId) {
    host.innerHTML = `
      <div class="block-toolbar-empty">
        右の仕上がり確認でブロックをクリックすると、ドラッグで移動、右下ハンドルや下のボタンでサイズ調整できます。
      </div>
    `;
    return;
  }
  const block = getBlockState(targetSlide, state.ui.selectedBlockId);
  const label = getSelectedBlockLabel() || "選択中のブロック";
  host.innerHTML = `
    <div class="block-toolbar">
      <div class="block-toolbar-head">
        <strong>${escapeHtml(label)}</strong>
        <span>ドラッグでも、下の数値入力でも調整できます</span>
      </div>
      <div class="block-toolbar-grid">
        <div class="block-toolbar-row">
          <span>大きさ</span>
          <button type="button" class="mini-btn" onclick="adjustSelectedBlockScale(-0.05)">小さく</button>
          <button type="button" class="mini-btn" onclick="adjustSelectedBlockScale(0.05)">大きく</button>
          <label class="block-number-field">
            <span>倍率</span>
            <input class="mini-input" type="number" min="55" max="170" step="1" value="${Math.round(block.scale * 100)}" oninput="setSelectedBlockScalePercent(this.value)">
          </label>
        </div>
        <div class="block-toolbar-row">
          <span>幅</span>
          <button type="button" class="mini-btn" onclick="adjustSelectedBlockWidth(-5)">狭く</button>
          <button type="button" class="mini-btn" onclick="adjustSelectedBlockWidth(5)">広く</button>
          <label class="block-number-field">
            <span>幅%</span>
            <input class="mini-input" type="number" min="55" max="130" step="1" value="${Math.round(block.width)}" oninput="setSelectedBlockWidthValue(this.value)">
          </label>
        </div>
        <div class="block-toolbar-row">
          <span>位置</span>
          <label class="block-number-field">
            <span>X</span>
            <input class="mini-input" type="number" step="1" value="${Math.round(block.x)}" oninput="setSelectedBlockCoordinate('x', this.value)">
          </label>
          <label class="block-number-field">
            <span>Y</span>
            <input class="mini-input" type="number" step="1" value="${Math.round(block.y)}" oninput="setSelectedBlockCoordinate('y', this.value)">
          </label>
        </div>
        <div class="block-toolbar-row">
          <span>細かく</span>
          <button type="button" class="mini-btn" onclick="nudgeSelectedBlock(0,-1)">上1</button>
          <button type="button" class="mini-btn" onclick="nudgeSelectedBlock(-1,0)">左1</button>
          <button type="button" class="mini-btn" onclick="nudgeSelectedBlock(1,0)">右1</button>
          <button type="button" class="mini-btn" onclick="nudgeSelectedBlock(0,1)">下1</button>
        </div>
        <div class="block-toolbar-row">
          <span>標準</span>
          <button type="button" class="mini-btn" onclick="nudgeSelectedBlock(0,-6)">上</button>
          <button type="button" class="mini-btn" onclick="nudgeSelectedBlock(-6,0)">左</button>
          <button type="button" class="mini-btn" onclick="nudgeSelectedBlock(6,0)">右</button>
          <button type="button" class="mini-btn" onclick="nudgeSelectedBlock(0,6)">下</button>
        </div>
        <div class="block-toolbar-row">
          <span>調整を戻す</span>
          <button type="button" class="mini-btn" onclick="resetSelectedBlock()">初期位置へ戻す</button>
        </div>
      </div>
    </div>
  `;
}

function renderPreview() {
  const list = document.getElementById("preview-list");
  document.getElementById("preview-current").classList.toggle("active", state.ui.previewMode === "current");
  document.getElementById("preview-all").classList.toggle("active", state.ui.previewMode === "all");

  const previewSlides = getPreviewSlides();
  if (!previewSlides.length) {
    list.innerHTML = `<div class="empty-state">表示するページがありません。<br>左の一覧で、少なくとも 1 ページを表示する設定にしてください。</div>`;
    renderBlockToolbar();
    return;
  }

  const activeSlides = getActiveSlides();
  const scale = Math.max(0.4, Math.min(1, Number(state.style.previewScale) / 100));
  const targetSlide = getPreviewTarget();
  const targetIndex = Math.max(0, previewSlides.findIndex((slide) => slide.id === targetSlide.id));
  const pageIndex = Math.max(0, activeSlides.findIndex((slide) => slide.id === targetSlide.id));
  const pageNo = pageIndex + (Number(state.style.pageNumberStart) || 0);
  const previewHeight = Math.ceil(540 * scale + 32);

  list.innerHTML = `
    <div class="preview-card preview-card-main">
      <div class="preview-head preview-head-main">
        <div class="preview-title-block">
          <h3>${escapeHtml(getSlideInstanceTitle(targetSlide))}</h3>
          <p>${targetSlide.on ? `ページ番号 ${pageNo}` : "確認用の表示です"}</p>
        </div>
        <div class="preview-nav">
          <button class="preview-nav-btn" type="button" onclick="stepPreview(-1)" ${targetIndex === 0 ? "disabled" : ""}>前へ</button>
          <div class="preview-position">${targetIndex + 1} / ${previewSlides.length}</div>
          <button class="preview-nav-btn" type="button" onclick="stepPreview(1)" ${targetIndex === previewSlides.length - 1 ? "disabled" : ""}>次へ</button>
        </div>
      </div>
      <div class="preview-stage preview-stage-main" style="height:${previewHeight}px">
        <div class="preview-inner" style="transform:scale(${scale})">
          ${renderSlide(targetSlide, pageIndex, { interactive: true })}
        </div>
      </div>
      ${state.ui.previewMode === "all" ? `
        <div class="preview-strip">
          ${previewSlides.map((slide, index) => {
            const slidePageIndex = Math.max(0, activeSlides.findIndex((item) => item.id === slide.id));
            const slidePageNo = slidePageIndex + (Number(state.style.pageNumberStart) || 0);
            return `
              <button class="preview-strip-item ${slide.id === targetSlide.id ? "active" : ""}" type="button" onclick="setPreviewFocus('${slide.id}')">
                <div class="num">${String(index + 1).padStart(2, "0")}</div>
                <div class="title">${escapeHtml(getSlideInstanceTitle(slide))}</div>
                <div class="meta">ページ番号 ${slidePageNo}</div>
              </button>
            `;
          }).join("")}
        </div>
      ` : ""}
    </div>
  `;
  renderBlockToolbar();
}

function syncPreviewScale() {
  const label = document.getElementById("preview-scale-value");
  const input = document.getElementById("preview-scale");
  if (label) {
    label.textContent = `${state.style.previewScale}%`;
  }
  if (input && String(input.value) !== String(state.style.previewScale)) {
    input.value = state.style.previewScale;
  }
}

function updateHistoryButtons() {
  const undoButton = document.getElementById("undo-button");
  const redoButton = document.getElementById("redo-button");
  if (undoButton) {
    undoButton.disabled = historyState.undoStack.length <= 1;
  }
  if (redoButton) {
    redoButton.disabled = historyState.redoStack.length === 0;
  }
}

function hasBlockingModalOpen() {
  return Boolean(saveManager.open || templateManager.open || reviewPanel.open);
}

function updateModalInterlock() {
  document.body.classList.toggle("app-modal-open", hasBlockingModalOpen());
}

function buildReviewFindings() {
  const findings = [];
  state.slides.forEach((slide) => {
    slide.fields.forEach((field) => {
      if (shouldSkipFieldInAudit(slide, field)) {
        return;
      }
      const meta = getSlideFieldState(slide, field);
      if (meta.isEmpty || meta.isDefault) {
        findings.push({
          slideId: slide.id,
          slideTitle: getSlideInstanceTitle(slide),
          label: field.l,
          status: meta.isEmpty ? "未入力" : "初期値のまま"
        });
      }
    });
  });
  return findings;
}

function openReviewPanel() {
  reviewPanel.open = true;
  updateModalInterlock();
  renderReviewPanel();
}

function closeReviewPanel() {
  reviewPanel.open = false;
  document.getElementById("review-overlay")?.classList.add("hidden");
  updateModalInterlock();
}

function jumpToReviewField(slideId) {
  closeReviewPanel();
  selectSlide(slideId);
  setEditorTab("content");
}

function renderReviewPanel() {
  const overlay = document.getElementById("review-overlay");
  const summaryHost = document.getElementById("review-summary-grid");
  const listHost = document.getElementById("review-list");
  if (!overlay || !summaryHost || !listHost) {
    return;
  }
  const findings = buildReviewFindings();
  const checks = buildCriticalChecks();
  const okCount = checks.filter((item) => item.ok).length;
  overlay.classList.remove("hidden");
  updateModalInterlock();
  summaryHost.innerHTML = [
    { label: "最終チェック完了", value: `${okCount}/${checks.length}` },
    { label: "未入力項目", value: `${findings.filter((item) => item.status === "未入力").length}` },
    { label: "初期値のまま", value: `${findings.filter((item) => item.status === "初期値のまま").length}` }
  ].map((card) => `
    <div class="summary-card">
      <div class="label">${card.label}</div>
      <div class="value">${card.value}</div>
    </div>
  `).join("");

  listHost.innerHTML = `
    <div class="review-section">
      <h4>提案の必須チェック</h4>
      <div class="review-item-list">
        ${checks.map((item) => `
          <div class="review-item ${item.ok ? "is-ok" : "is-warn"}">
            <div>
              <strong>${escapeHtml(item.label)}</strong>
              <p>${item.ok ? "確認済みです。" : "PDF前に見直しがおすすめです。"}</p>
            </div>
            <button class="mini-btn" type="button" onclick="${item.action}">${item.actionLabel}</button>
          </div>
        `).join("")}
      </div>
    </div>
    <div class="review-section">
      <h4>気になる入力項目</h4>
      ${findings.length ? `
        <div class="review-item-list">
          ${findings.slice(0, 24).map((item) => `
            <div class="review-item ${item.status === "未入力" ? "is-warn" : ""}">
              <div>
                <strong>${escapeHtml(item.slideTitle)} / ${escapeHtml(item.label)}</strong>
                <p>${item.status}</p>
              </div>
              <button class="mini-btn" type="button" onclick="jumpToReviewField('${item.slideId}')">ここを開く</button>
            </div>
          `).join("")}
        </div>
      ` : `<div class="empty-state">気になる入力項目はありません。<br>このまま PDF に進めます。</div>`}
    </div>
  `;
}

function renderAll() {
  applyAppTheme();
  renderSaveStatus();
  renderSummary();
  renderQuickEditPanel();
  renderGuidedStartPanel();
  renderSlideList();
  renderEditor();
  renderPreview();
  syncPreviewScale();
  updateHistoryButtons();
  if (saveManager.open) {
    renderSaveManager();
  }
  if (templateManager.open) {
    renderTemplateManager();
  }
  if (reviewPanel.open) {
    renderReviewPanel();
  }
  updateModalInterlock();
}

function updateCounter(id, value) {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = `${countText(value)}文字`;
  }
}

function syncValueLabel(id, value, suffix) {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = `${value}${suffix}`;
  }
}

function selectSlide(id) {
  state.ui.selectedSlideId = id;
  state.ui.previewFocusId = id;
  state.ui.selectedBlockId = null;
  renderAll();
}

function setEditorTab(tab) {
  state.ui.editorTab = ["content", "design", "email"].includes(tab) ? tab : "content";
  renderAll();
  scheduleSave();
}

function setPreviewMode(mode) {
  state.ui.previewMode = mode;
  if (mode === "all" && !getActiveSlides().some((slide) => slide.id === state.ui.previewFocusId)) {
    state.ui.previewFocusId = getActiveSlides()[0]?.id || state.ui.selectedSlideId;
  }
  renderPreview();
  scheduleSave();
}

function setPreviewFocus(id) {
  state.ui.previewFocusId = id;
  state.ui.selectedBlockId = null;
  renderPreview();
}

function stepPreview(delta) {
  const previewSlides = getPreviewSlides();
  if (!previewSlides.length) {
    return;
  }
  const target = getPreviewTarget();
  const currentIndex = Math.max(0, previewSlides.findIndex((slide) => slide.id === target.id));
  const nextIndex = currentIndex + delta;
  if (nextIndex < 0 || nextIndex >= previewSlides.length) {
    return;
  }
  state.ui.previewFocusId = previewSlides[nextIndex].id;
  renderPreview();
}

function toggleSlideVisibility(id) {
  const slide = getSlide(id);
  if (!slide) {
    return;
  }
  setSlideVisibility(id, !slide.on);
}

function setSlideVisibility(id, visible) {
  const slide = getSlide(id);
  if (!slide || slide.on === visible) {
    return;
  }
  pushHistorySnapshot();
  slide.on = visible;
  if (!slide.on && state.ui.previewFocusId === id) {
    state.ui.previewFocusId = getActiveSlides().find((item) => item.id !== id)?.id || state.ui.selectedSlideId;
  }
  renderAll();
  scheduleSave();
}

function moveSlide(id, delta) {
  pushHistorySnapshot();
  const index = state.slides.findIndex((slide) => slide.id === id);
  const nextIndex = index + delta;
  if (index < 0 || nextIndex < 0 || nextIndex >= state.slides.length) {
    return;
  }
  const [slide] = state.slides.splice(index, 1);
  state.slides.splice(nextIndex, 0, slide);
  renderAll();
  scheduleSave();
}

function duplicateSlide(id) {
  pushHistorySnapshot();
  const index = state.slides.findIndex((slide) => slide.id === id);
  if (index < 0) {
    return;
  }
  const source = state.slides[index];
  const templateId = getTemplateId(source);
  const existingIds = new Set(state.slides.map((slide) => slide.id));
  const newId = createDuplicateId(templateId, existingIds);
  const copy = createSlideInstance(
    Object.fromEntries(SLIDE_DEFS.map((slide) => [slide.id, slide]))[templateId],
    {
      templateId,
      on: source.on,
      vals: JSON.parse(JSON.stringify(source.vals)),
      blockStates: JSON.parse(JSON.stringify(source.blockStates || {}))
    },
    newId
  );
  state.slides.splice(index + 1, 0, copy);
  state.ui.selectedSlideId = copy.id;
  state.ui.previewFocusId = copy.id;
  renderAll();
  scheduleSave();
}

function removeSlide(id) {
  pushHistorySnapshot();
  const slide = getSlide(id);
  if (!slide) {
    return;
  }
  const sameTypeSlides = state.slides.filter((item) => getTemplateId(item) === getTemplateId(slide));
  if (sameTypeSlides.length <= 1) {
    alert("このスライドは最後の1枚なので削除できません。");
    return;
  }
  if (!confirm(`「${getSlideInstanceTitle(slide)}」を削除しますか？`)) {
    return;
  }
  state.slides = state.slides.filter((item) => item.id !== id);
  if (state.ui.selectedSlideId === id) {
    state.ui.selectedSlideId = state.slides[Math.max(0, state.slides.findIndex((item) => item.id === sameTypeSlides[0]?.id))]?.id || state.slides[0]?.id;
  }
  if (state.ui.previewFocusId === id) {
    state.ui.previewFocusId = getActiveSlides()[0]?.id || state.ui.selectedSlideId;
  }
  renderAll();
  scheduleSave();
}

function setAllSlidesVisible(isVisible) {
  pushHistorySnapshot();
  state.slides.forEach((slide) => {
    slide.on = isVisible;
  });
  state.ui.previewFocusId = isVisible ? (getActiveSlides()[0]?.id || state.ui.selectedSlideId) : state.ui.selectedSlideId;
  renderAll();
  scheduleSave();
}

function selectFirstVisible() {
  const first = getActiveSlides()[0];
  if (first) {
    selectSlide(first.id);
  }
}

function updateField(slideId, key, value) {
  pushHistorySnapshot();
  const slide = getSlide(slideId);
  const templateId = getTemplateId(slide);
  const previousBudget = String(slide.vals.budget ?? "");
  if (templateId === "simulation" && key === "period") {
    slide.vals.period = normalizeSimulationPeriod(value);
    if (shouldShowSimulationDeliveryBudget(slide)
      && !String(slide.vals.deliveryBudget ?? "").trim()
      && Number(slide.vals.budget) > 0) {
      slide.vals.deliveryBudget = String(slide.vals.budget);
    }
  } else {
    slide.vals[key] = value;
    if (templateId === "simulation"
      && key === "budget"
      && shouldShowSimulationDeliveryBudget(slide)
      && (!String(slide.vals.deliveryBudget ?? "").trim() || String(slide.vals.deliveryBudget) === previousBudget)) {
      slide.vals.deliveryBudget = String(value ?? "");
    }
  }
  renderPreview();
  if (templateId === "simulation" && key === "period") {
    renderEditor();
  }
  renderQuickEditPanel();
  renderGuidedStartPanel();
  renderSummary();
  if (reviewPanel.open) {
    renderReviewPanel();
  }
  if (templateManager.open) {
    renderTemplateManager();
  }
  scheduleSave();
}

function applyFieldExample(slideId, key, index) {
  const slide = getSlide(slideId);
  const examples = FIELD_EXAMPLE_LIBRARY[getTemplateId(slide)]?.[key] || [];
  if (!slide || examples[index] === undefined) {
    return;
  }
  updateField(slideId, key, examples[index]);
  renderContentEditor();
}

function selectBlock(slideId, blockId) {
  state.ui.selectedSlideId = slideId;
  state.ui.previewFocusId = slideId;
  state.ui.selectedBlockId = blockId;
  renderPreview();
}

function adjustSelectedBlockScale(delta) {
  const slide = getPreviewTarget();
  if (!slide || !state.ui.selectedBlockId) {
    return;
  }
  pushHistorySnapshot();
  const current = getBlockState(slide, state.ui.selectedBlockId);
  setBlockState(slide.id, state.ui.selectedBlockId, { scale: current.scale + delta });
  renderPreview();
  scheduleSave();
}

function setSelectedBlockScalePercent(value) {
  const slide = getPreviewTarget();
  if (!slide || !state.ui.selectedBlockId) {
    return;
  }
  pushHistorySnapshot();
  setBlockState(slide.id, state.ui.selectedBlockId, { scale: Number(value) / 100 });
  renderPreview();
  scheduleSave();
}

function adjustSelectedBlockWidth(delta) {
  const slide = getPreviewTarget();
  if (!slide || !state.ui.selectedBlockId) {
    return;
  }
  pushHistorySnapshot();
  const current = getBlockState(slide, state.ui.selectedBlockId);
  setBlockState(slide.id, state.ui.selectedBlockId, { width: current.width + delta });
  renderPreview();
  scheduleSave();
}

function setSelectedBlockWidthValue(value) {
  const slide = getPreviewTarget();
  if (!slide || !state.ui.selectedBlockId) {
    return;
  }
  pushHistorySnapshot();
  setBlockState(slide.id, state.ui.selectedBlockId, { width: Number(value) });
  renderPreview();
  scheduleSave();
}

function nudgeSelectedBlock(xDelta, yDelta) {
  const slide = getPreviewTarget();
  if (!slide || !state.ui.selectedBlockId) {
    return;
  }
  pushHistorySnapshot();
  setBlockState(slide.id, state.ui.selectedBlockId, { xDelta, yDelta });
  renderPreview();
  scheduleSave();
}

function setSelectedBlockCoordinate(axis, value) {
  const slide = getPreviewTarget();
  if (!slide || !state.ui.selectedBlockId || !["x", "y"].includes(axis)) {
    return;
  }
  pushHistorySnapshot();
  const current = getBlockState(slide, state.ui.selectedBlockId);
  slide.blockStates[state.ui.selectedBlockId] = normalizeHeroLogoBlockState(getTemplateId(slide), state.ui.selectedBlockId, {
    ...current,
    [axis]: Math.round(Number(value) || 0)
  });
  renderPreview();
  scheduleSave();
}

function resetSelectedBlock() {
  const slide = getPreviewTarget();
  if (!slide || !state.ui.selectedBlockId) {
    return;
  }
  pushHistorySnapshot();
  resetBlockState(slide.id, state.ui.selectedBlockId);
  renderPreview();
  scheduleSave();
}

function updateStyleValue(key, value) {
  pushHistorySnapshot();
  if (NUMERIC_STYLE_KEYS.has(key)) {
    state.style[key] = Number(value);
  } else if (key === "footerText") {
    state.style[key] = stripUrlsFromFooterText(value);
  } else {
    state.style[key] = value;
  }

  if (["accent", "accentDark", "accentSoft", "surfaceSoft", "gold", "calloutBg", "calloutText"].includes(key)) {
    state.style.theme = "custom";
  }

  applyAppTheme();
  renderPreview();
  if (templateManager.open) {
    renderTemplateManager();
  }
  scheduleSave();
}

function applyThemePreset(name) {
  pushHistorySnapshot();
  state.style = {
    ...state.style,
    theme: name,
    ...THEME_PRESETS[name]
  };
  renderAll();
  scheduleSave();
}

function applyLayoutPreset(name) {
  pushHistorySnapshot();
  state.style = {
    ...state.style,
    ...LAYOUT_PRESETS[name]
  };
  renderAll();
  scheduleSave();
}

function getDefaultSnapshotName() {
  const clientName = sanitizeFilename(getSlideByTemplate("cover")?.vals?.clientName || "提案資料");
  const now = new Date();
  const stamp = `${now.getMonth() + 1}月${now.getDate()}日 ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  return `${clientName} ${stamp}`;
}

function getDefaultMasterTemplateName() {
  const clientName = getSlideByTemplate("cover")?.vals?.clientName || "提案資料";
  return `${clientName} 共通テンプレート`;
}

function getPayloadSlide(payload, templateId) {
  return payload?.slides?.find((slide) => (slide.templateId || slide.id) === templateId) || null;
}

function buildTemplateSummary(payload) {
  const cover = getPayloadSlide(payload, "cover");
  const simulation = getPayloadSlide(payload, "simulation");
  const closing = getPayloadSlide(payload, "closing");
  const activeCount = Array.isArray(payload?.slides) ? payload.slides.filter((slide) => slide.on).length : 0;
  const period = simulation?.vals?.period ? `${simulation.vals.period}日` : null;
  return {
    clientName: cover?.vals?.clientName || "未設定",
    repName: closing?.vals?.rep || "未設定",
    budget: simulation?.vals?.budget
      ? `${num(simulation.vals.budget)}円${period ? ` / ${period}` : ""}`
      : "未設定",
    activeCount
  };
}

function groupSlidesByTemplateId(slides) {
  const grouped = {};
  slides.forEach((slide) => {
    const templateId = getTemplateId(slide);
    if (!grouped[templateId]) {
      grouped[templateId] = [];
    }
    grouped[templateId].push(slide);
  });
  return grouped;
}

function applyTemplatePayloadToCurrent(payload, includeDesign) {
  const templateState = createInitialState(payload);
  const currentGroups = groupSlidesByTemplateId(state.slides);
  const templateGroups = groupSlidesByTemplateId(templateState.slides);

  Object.entries(currentGroups).forEach(([templateId, currentSlides]) => {
    const templateSlides = templateGroups[templateId];
    if (!templateSlides?.length) {
      return;
    }
    currentSlides.forEach((slide, index) => {
      const source = templateSlides[Math.min(index, templateSlides.length - 1)];
      slide.fields.forEach((field) => {
        if (source.vals && field.k in source.vals) {
          slide.vals[field.k] = source.vals[field.k];
        }
      });
      if (getTemplateId(slide) === "simulation") {
        slide.vals = normalizeSimulationValues(slide.vals);
      }
      if (includeDesign) {
        slide.on = source.on;
        slide.blockStates = deepClone(source.blockStates || {});
      }
    });
  });

  if (includeDesign) {
    const preset = THEME_PRESETS[payload?.style?.theme] || THEME_PRESETS[DEFAULT_STYLE.theme];
    state.style = {
      ...DEFAULT_STYLE,
      ...preset,
      ...payload.style
    };
  }
}

function normalizeTemplateManagerFocus(mode) {
  return ["template", "gift", "happy"].includes(mode) ? mode : "template";
}

function getTemplateManagerModeConfig(focus) {
  if (focus === "gift") {
    return {
      title: "テンプレートの書き出し",
      subtitle: "共有用ファイル（.json）を書き出して、他の担当者へテンプレートを渡せます。複製・名前調整もここで完結します。",
      listTitle: "書き出しできるテンプレート一覧",
      emptyMessage: "書き出せるテンプレートがありません。<br>先に「今の資料をテンプレ登録」で追加してください。",
      primaryActionLabel: "今の資料をテンプレ登録",
      primaryAction: saveCurrentMasterTemplate,
      primaryActionGhost: true
    };
  }
  if (focus === "happy") {
    return {
      title: "テンプレートの読み込み",
      subtitle: "他の担当者から受け取った共有ファイル（.json）を取り込み、そのまま資料へ反映できます。まずは上の読み込みボタンから進めてください。",
      listTitle: "読み込み後に使えるテンプレート一覧",
      emptyMessage: "まだ読み込み済みのテンプレートがありません。<br>上の「ファイルから読み込む」から共有ファイルを取り込んでください。",
      primaryActionLabel: "ファイルから読み込む",
      primaryAction: openMasterTemplateImport,
      primaryActionGhost: false
    };
  }
  return {
    title: "登録テンプレート一覧",
    subtitle: "普段使うテンプレートの適用・編集・更新・初期設定を管理します。ファイル共有は「書き出し」「読み込み」タブから行えます。",
    listTitle: "テンプレート管理一覧",
    emptyMessage: "登録テンプレートがありません。<br>「今の資料をテンプレ登録」で作成してください。",
    primaryActionLabel: "今の資料をテンプレ登録",
    primaryAction: saveCurrentMasterTemplate,
    primaryActionGhost: true
  };
}

function renderTemplateManagerActions(template, focus, isDefault, isSystem) {
  const actions = [];

  if (focus === "gift") {
    actions.push(`<button class="storage-action storage-action-primary" type="button" onclick="exportMasterTemplate('${template.id}')">ファイルに書き出し</button>`);
    actions.push(`<button class="storage-action" type="button" onclick="editMasterTemplate('${template.id}')">開いて確認</button>`);
    actions.push(`<button class="storage-action" type="button" onclick="duplicateMasterTemplate('${template.id}')">複製</button>`);
    if (!isSystem) {
      actions.push(`<button class="storage-action" type="button" onclick="renameMasterTemplate('${template.id}')">名前変更</button>`);
    }
    return actions.join("");
  }

  if (focus === "happy") {
    actions.push(`<button class="storage-action storage-action-primary" type="button" onclick="applyMasterTemplate('${template.id}', true)">このテンプレを使う</button>`);
    actions.push(`<button class="storage-action" type="button" onclick="editMasterTemplate('${template.id}')">開いて確認</button>`);
    actions.push(`<button class="storage-action" type="button" onclick="duplicateMasterTemplate('${template.id}')">複製して保管</button>`);
    actions.push(`<button class="storage-action" type="button" onclick="toggleDefaultMasterTemplate('${template.id}')">${isDefault ? "初期設定を外す" : "新規作成時の初期設定にする"}</button>`);
    if (!isSystem) {
      actions.push(`<button class="storage-action" type="button" onclick="renameMasterTemplate('${template.id}')">名前変更</button>`);
    }
    return actions.join("");
  }

  actions.push(`<button class="storage-action storage-action-primary" type="button" onclick="applyMasterTemplate('${template.id}', true)">このテンプレを使う</button>`);
  actions.push(`<button class="storage-action" type="button" onclick="editMasterTemplate('${template.id}')">開いて編集</button>`);
  actions.push(`<button class="storage-action" type="button" onclick="duplicateMasterTemplate('${template.id}')">複製</button>`);
  if (!isSystem) {
    actions.push(`<button class="storage-action" type="button" onclick="overwriteMasterTemplate('${template.id}')">現在の資料で更新</button>`);
  }
  actions.push(`<button class="storage-action" type="button" onclick="toggleDefaultMasterTemplate('${template.id}')">${isDefault ? "初期設定を外す" : "新規作成時の初期設定にする"}</button>`);
  if (!isSystem) {
    actions.push(`<button class="storage-action" type="button" onclick="renameMasterTemplate('${template.id}')">名前変更</button>`);
    actions.push(`<button class="storage-action danger" type="button" onclick="deleteMasterTemplate('${template.id}')">削除</button>`);
  }
  return actions.join("");
}

function renderTemplateManagerItem(template, focus, defaultId) {
  const summary = buildTemplateSummary(template.payload || {});
  const isDefault = template.id === defaultId;
  const isSystem = isSystemMasterTemplate(template);
  return `
    <div class="storage-item">
      <div class="storage-item-head">
        <div>
          <div class="storage-item-title">
            ${escapeHtml(template.name)}
            ${isDefault ? '<span class="default-template-badge">初期テンプレート</span>' : ""}
            ${isSystem ? '<span class="default-template-badge">元データ</span>' : ""}
          </div>
          <div class="storage-item-meta">
            更新日時: ${new Date(template.updatedAt).toLocaleString("ja-JP")} / 会社名: ${escapeHtml(summary.clientName)} / 予算/日数: ${escapeHtml(summary.budget)} / PDFに入る枚数: ${summary.activeCount}
          </div>
        </div>
      </div>
      <div class="storage-item-actions">
        ${renderTemplateManagerActions(template, focus, isDefault, isSystem)}
      </div>
    </div>
  `;
}

function renderTemplateManagerSection(sectionTitle, sectionSub, templates, focus, defaultId) {
  if (!templates.length) {
    return "";
  }
  return `
    <div class="template-section">
      <div class="template-section-head">
        <h5>${sectionTitle}</h5>
        <p>${sectionSub}</p>
      </div>
      <div class="template-section-list">
        ${templates.map((template) => renderTemplateManagerItem(template, focus, defaultId)).join("")}
      </div>
    </div>
  `;
}

function renderGlobalSignatureSettingsCard() {
  const settings = getGlobalSignatureSettingsSeed();
  return `
    <div class="template-save-form">
      <div class="template-section-head">
        <h5>共通担当者 / 署名設定</h5>
        <p>担当者名や裏表紙の署名欄をまとめて設定できます。今の資料だけに反映することも、登録済みテンプレート全件へ反映することもできます。</p>
      </div>
      <div class="setting-grid email-grid">
        <div class="field">
          <div class="field-label">担当者名</div>
          <input class="input" id="global-signature-owner-name" type="text" value="${escapeHtml(settings.ownerName)}" placeholder="例：山田 太郎">
        </div>
        <div class="field">
          <div class="field-label">署名会社名</div>
          <input class="input" id="global-signature-company" type="text" value="${escapeHtml(settings.signatureCompany)}" placeholder="例：株式会社カカクコム">
        </div>
        <div class="field">
          <div class="field-label">サービス名</div>
          <input class="input" id="global-signature-service" type="text" value="${escapeHtml(settings.senderService)}" placeholder="例：求人ボックス">
        </div>
        <div class="field">
          <div class="field-label">担当者見出し</div>
          <input class="input" id="global-signature-label" type="text" value="${escapeHtml(settings.signatureLabel)}" placeholder="例：担当">
        </div>
        <div class="field" style="grid-column:1/-1">
          <div class="field-label">署名部署</div>
          <textarea class="textarea" id="global-signature-division" placeholder="例：HRカンパニー&#10;営業本部&#10;クライアント営業1部">${escapeHtml(settings.signatureDivision)}</textarea>
        </div>
      </div>
      <div class="template-inline-actions">
        <button class="btn btn-ghost" type="button" onclick="applyGlobalSignatureSettingsToCurrent()">今の資料に反映</button>
        <button class="btn" type="button" onclick="applyGlobalSignatureSettingsToAllTemplates()">全テンプレートに反映</button>
      </div>
    </div>
  `;
}

function readGlobalSignatureSettingsFromForm() {
  return normalizeGlobalSignatureSettings({
    ownerName: document.getElementById("global-signature-owner-name")?.value || "",
    signatureCompany: document.getElementById("global-signature-company")?.value || "",
    signatureDivision: document.getElementById("global-signature-division")?.value || "",
    signatureLabel: document.getElementById("global-signature-label")?.value || "",
    senderService: document.getElementById("global-signature-service")?.value || ""
  });
}

function applyGlobalSignatureSettingsToCurrent() {
  const settings = readGlobalSignatureSettingsFromForm();
  pushHistorySnapshot();
  applyGlobalSignatureSettingsToSlidesAndDeal(state.slides, state.deal, settings);
  renderAll();
  saveState();
  alert("担当者名と署名欄を、現在の資料へ反映しました。");
}

function applyGlobalSignatureSettingsToAllTemplates() {
  const settings = readGlobalSignatureSettingsFromForm();
  if (!confirm("担当者名と署名欄を、現在の資料と登録済みテンプレート全件へ反映しますか？")) {
    return;
  }

  pushHistorySnapshot();
  applyGlobalSignatureSettingsToSlidesAndDeal(state.slides, state.deal, settings);
  saveGlobalSignatureSettings(settings);

  const updatedAt = new Date().toISOString();
  const templates = loadMasterTemplates().map((template) => ({
    ...template,
    updatedAt,
    payload: applyGlobalSignatureSettingsToPayload(deepClone(template.payload || buildBaseTemplatePayload()), settings)
  }));
  saveMasterTemplates(templates);

  renderAll();
  saveState();
  alert("担当者名と署名欄を、現在の資料と全テンプレートへ反映しました。");
}

function openTemplateManager(mode = "template") {
  templateManager.open = true;
  templateManager.focus = normalizeTemplateManagerFocus(mode);
  updateModalInterlock();
  renderTemplateManager();
}

function setTemplateManagerFocus(mode) {
  templateManager.focus = normalizeTemplateManagerFocus(mode);
  if (templateManager.open) {
    renderTemplateManager();
    return;
  }
  openTemplateManager(mode);
}

function closeTemplateManager() {
  templateManager.open = false;
  document.getElementById("template-overlay")?.classList.add("hidden");
  updateModalInterlock();
}

function renderTemplateManager() {
  const overlay = document.getElementById("template-overlay");
  const title = document.getElementById("template-title");
  const subtitle = document.getElementById("template-subtitle");
  const listTitle = document.getElementById("template-list-title");
  const list = document.getElementById("template-list");
  const count = document.getElementById("template-count");
  const receiveCard = document.getElementById("template-receive-card");
  const primaryAction = document.getElementById("template-primary-action");
  if (!overlay || !title || !subtitle || !listTitle || !list || !count) {
    return;
  }

  const focus = normalizeTemplateManagerFocus(templateManager.focus);
  templateManager.focus = focus;
  const modeConfig = getTemplateManagerModeConfig(focus);
  const templates = loadMasterTemplates().sort((a, b) => {
    const aIsSystem = isSystemMasterTemplate(a);
    const bIsSystem = isSystemMasterTemplate(b);
    if (aIsSystem && !bIsSystem) {
      return -1;
    }
    if (!aIsSystem && bIsSystem) {
      return 1;
    }
    return new Date(b.updatedAt) - new Date(a.updatedAt);
  });
  const defaultId = getDefaultMasterTemplateId();

  overlay.classList.remove("hidden");
  updateModalInterlock();
  title.textContent = modeConfig.title;
  subtitle.textContent = modeConfig.subtitle;
  listTitle.textContent = modeConfig.listTitle;
  count.textContent = `${templates.length}件`;

  ["template", "gift", "happy"].forEach((mode) => {
    document.getElementById(`template-focus-${mode}`)?.classList.toggle("is-selected", mode === focus);
  });

  if (receiveCard) {
    receiveCard.classList.toggle("hidden", focus !== "happy");
  }

  if (primaryAction) {
    primaryAction.textContent = modeConfig.primaryActionLabel;
    primaryAction.onclick = modeConfig.primaryAction;
    primaryAction.classList.toggle("btn-ghost", modeConfig.primaryActionGhost);
  }

  if (!templates.length) {
    list.innerHTML = `<div class="empty-state">${modeConfig.emptyMessage}</div>`;
    return;
  }

  const systemTemplates = templates.filter((template) => isSystemMasterTemplate(template));
  const customTemplates = templates.filter((template) => !isSystemMasterTemplate(template));

  list.innerHTML = [
    focus === "template" ? renderGlobalSignatureSettingsCard() : "",
    renderTemplateManagerSection(
      "共通ベーステンプレート",
      "最初から入っている土台です。用途に合わせて複製して使うと運用しやすくなります。",
      systemTemplates,
      focus,
      defaultId
    ),
    renderTemplateManagerSection(
      "登録テンプレート",
      "各担当者が作成・調整したテンプレートです。案件や業界ごとに分けて管理できます。",
      customTemplates,
      focus,
      defaultId
    )
  ].join("");
}

function saveCurrentMasterTemplate() {
  const input = document.getElementById("master-template-name");
  let name = input?.value?.trim() || "";
  if (!name) {
    const nextName = prompt("テンプレート名を入力してください。", getDefaultMasterTemplateName());
    if (nextName === null) {
      return;
    }
    name = nextName.trim();
  }
  if (!name) {
    alert("テンプレート名を入力してください。");
    input?.focus();
    return;
  }
  const templates = loadMasterTemplates();
  templates.unshift({
    id: `template-${Date.now()}`,
    name,
    updatedAt: new Date().toISOString(),
    payload: getSerializableState()
  });
  saveMasterTemplates(templates);
  if (input) {
    input.value = "";
  }
  renderGuidedStartPanel();
  renderTemplateManager();
}

function overwriteMasterTemplate(id) {
  const templates = loadMasterTemplates();
  const template = templates.find((item) => item.id === id);
  if (!template) {
    alert("更新するテンプレートを見つけられませんでした。");
    return;
  }
  if (isSystemMasterTemplate(template)) {
    alert("初期搭載テンプレートは上書きできません。必要な場合は複製してご利用ください。");
    return;
  }
  if (!confirm(`「${template.name}」を現在の資料内容で更新しますか？`)) {
    return;
  }
  template.updatedAt = new Date().toISOString();
  template.payload = getSerializableState();
  saveMasterTemplates(templates);
  renderGuidedStartPanel();
  renderTemplateManager();
}

function applyMasterTemplate(id, includeDesign) {
  const template = loadMasterTemplates().find((item) => item.id === id);
  if (!template?.payload) {
    alert("反映するテンプレートを見つけられませんでした。");
    return;
  }
  const message = includeDesign
    ? "このテンプレートの入力内容と見た目を、現在の資料へまとめて反映しますか？"
    : "このテンプレートの入力項目を、現在の資料へまとめて反映しますか？";
  if (!confirm(message)) {
    return;
  }
  pushHistorySnapshot();
  applyTemplatePayloadToCurrent(template.payload, includeDesign);
  renderAll();
  saveState();
  closeTemplateManager();
}

function editMasterTemplate(id) {
  const template = loadMasterTemplates().find((item) => item.id === id);
  if (!template?.payload) {
    alert("編集するテンプレートを見つけられませんでした。");
    return;
  }
  if (!confirm("このテンプレートを現在の資料として開き、編集しますか？今の自動保存内容は上書きされます。")) {
    return;
  }
  state = createInitialState(template.payload);
  renderAll();
  saveState();
  resetHistoryWithCurrentState();
  closeTemplateManager();
}

function toggleDefaultMasterTemplate(id) {
  const defaultId = getDefaultMasterTemplateId();
  setDefaultMasterTemplateId(defaultId === id ? "" : id);
  renderGuidedStartPanel();
  renderTemplateManager();
}

function exportMasterTemplate(id) {
  const template = loadMasterTemplates().find((item) => item.id === id);
  if (!template?.payload) {
    alert("書き出すテンプレートを見つけられませんでした。");
    return;
  }
  downloadJsonFile(`${sanitizeFilename(template.name)}_共通テンプレート.json`, {
    format: "proposal-builder-master-template-v1",
    exportedAt: new Date().toISOString(),
    template
  });
}

function openMasterTemplateImport() {
  const input = document.getElementById("template-file-input");
  if (!input) {
    alert("受け取り用のファイル入力を見つけられませんでした。画面を開き直して再度お試しください。");
    return;
  }
  input.click();
}

function importMasterTemplateFile(event) {
  const [file] = event.target.files || [];
  if (!file) {
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      const template = parsed?.template || parsed;
      if (!template?.payload?.slides || !template?.payload?.style) {
        throw new Error("invalid");
      }
      const templates = loadMasterTemplates();
      templates.unshift({
        id: `template-${Date.now()}`,
        name: template.name || file.name.replace(/\.json$/i, ""),
        updatedAt: new Date().toISOString(),
        payload: template.payload
      });
      saveMasterTemplates(templates);
      renderGuidedStartPanel();
      if (templateManager.open) {
        renderTemplateManager();
      }
      alert("共通テンプレートを受け取りました。");
    } catch (error) {
      alert("共通テンプレートを読み込めませんでした。");
    } finally {
      event.target.value = "";
    }
  };
  reader.readAsText(file, "utf-8");
}

function duplicateMasterTemplate(id) {
  const templates = loadMasterTemplates();
  const source = templates.find((item) => item.id === id);
  if (!source?.payload) {
    alert("複製するテンプレートを見つけられませんでした。");
    return;
  }
  const nextName = prompt("複製後のテンプレート名を入力してください。", `${source.name} コピー`);
  if (nextName === null) {
    return;
  }
  const name = nextName.trim();
  if (!name) {
    alert("テンプレート名を入力してください。");
    return;
  }
  templates.unshift({
    id: `template-${Date.now()}`,
    name,
    updatedAt: new Date().toISOString(),
    payload: deepClone(source.payload)
  });
  saveMasterTemplates(templates);
  renderGuidedStartPanel();
  renderTemplateManager();
}

function renameMasterTemplate(id) {
  const templates = loadMasterTemplates();
  const template = templates.find((item) => item.id === id);
  if (!template) {
    alert("名前を変えるテンプレートを見つけられませんでした。");
    return;
  }
  if (isSystemMasterTemplate(template)) {
    alert("初期搭載テンプレートは名前変更できません。");
    return;
  }
  const nextName = prompt("新しいテンプレート名を入力してください。", template.name);
  if (nextName === null) {
    return;
  }
  const name = nextName.trim();
  if (!name) {
    alert("テンプレート名を入力してください。");
    return;
  }
  template.name = name;
  template.updatedAt = new Date().toISOString();
  saveMasterTemplates(templates);
  renderGuidedStartPanel();
  renderTemplateManager();
}

function deleteMasterTemplate(id) {
  const templates = loadMasterTemplates();
  const template = templates.find((item) => item.id === id);
  if (!template) {
    return;
  }
  if (isSystemMasterTemplate(template)) {
    alert("初期搭載テンプレートは削除できません。");
    return;
  }
  if (!confirm(`「${template.name}」を削除しますか？`)) {
    return;
  }
  saveMasterTemplates(templates.filter((item) => item.id !== id));
  if (getDefaultMasterTemplateId() === id) {
    setDefaultMasterTemplateId("");
  }
  renderGuidedStartPanel();
  renderTemplateManager();
}

function buildSharePackage(name, payload) {
  return {
    format: "proposal-builder-share-v1",
    exportedAt: new Date().toISOString(),
    name,
    payload
  };
}

function downloadJsonFile(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = "";
  for (let index = 0; index < bytes.length; index += chunkSize) {
    const chunk = bytes.subarray(index, index + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getPrintableBaseHref() {
  try {
    const base = document.baseURI || window.location.href || "./";
    return new URL("./", base).href;
  } catch (error) {
    return "./";
  }
}

async function imageUrlToDataUrl(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const context = canvas.getContext("2d");
        if (!context) {
          resolve("");
          return;
        }
        context.drawImage(img, 0, 0);
        resolve(canvas.toDataURL("image/png"));
      } catch (error) {
        resolve("");
      }
    };
    img.onerror = () => resolve("");
    img.src = url;
  });
}

async function resolvePrintableLogoSrc() {
  const absoluteLogoUrl = (() => {
    try {
      return new URL(KB_LOGO_RELATIVE_PATH, getPrintableBaseHref()).href;
    } catch (error) {
      return KB_LOGO_RELATIVE_PATH;
    }
  })();
  const dataUrl = await imageUrlToDataUrl(absoluteLogoUrl);
  return dataUrl || absoluteLogoUrl;
}

function replacePrintableLogoSource(html, logoSrc) {
  const safeLogoSrc = escapeHtml(logoSrc || KB_LOGO_RELATIVE_PATH);
  const logoSrcPattern = /src="\.\/素材\/求人ボックスロゴ\.png"/g;
  return html.replace(logoSrcPattern, `src="${safeLogoSrc}"`);
}

async function waitForElementImages(element, timeoutMs = 3200) {
  if (!element) {
    return;
  }
  const images = Array.from(element.querySelectorAll("img"));
  if (!images.length) {
    return;
  }
  const done = Promise.all(images.map((img) => new Promise((resolve) => {
    if (img.complete) {
      resolve();
      return;
    }
    const onLoad = () => resolve();
    const onError = () => resolve();
    img.addEventListener("load", onLoad, { once: true });
    img.addEventListener("error", onError, { once: true });
  })));
  await Promise.race([done, wait(timeoutMs)]);
}

async function savePdfFile(pdf, filename) {
  if (window.pywebview?.api?.save_pdf) {
    const base64 = arrayBufferToBase64(pdf.output("arraybuffer"));
    return window.pywebview.api.save_pdf(filename, base64);
  }
  pdf.save(filename);
  return { saved: true, path: filename, browserDownload: true };
}

async function readAppStylesheet() {
  try {
    const response = await fetch("./画面スタイル.css");
    if (response.ok) {
      return response.text();
    }
  } catch (error) {
    console.warn("画面スタイル.css の取得に失敗したため、読み込み済みスタイルから組み立てます。", error);
  }

  try {
    return Array.from(document.styleSheets).map((sheet) => {
      try {
        return Array.from(sheet.cssRules || []).map((rule) => rule.cssText).join("\n");
      } catch (error) {
        return "";
      }
    }).join("\n");
  } catch (error) {
    console.warn("読み込み済みスタイルの取得に失敗しました。", error);
    return "";
  }
}

async function buildPrintableHtml(activeSlides) {
  const cssText = await readAppStylesheet();
  const printableBaseHref = getPrintableBaseHref();
  const printableLogoSrc = await resolvePrintableLogoSrc();
  const slidesHtml = activeSlides.map((slide, index) => `
    <section class="print-page">
      ${renderSlide(slide, index)}
    </section>
  `).join("");
  const resolvedSlidesHtml = replacePrintableLogoSource(slidesHtml, printableLogoSrc);

  return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<base href="${escapeHtml(printableBaseHref)}">
<title>提案資料PDF</title>
<style>
${cssText}
html,body{
  margin:0;
  padding:0;
  background:#ffffff;
}
body{
  font-family:"Yu Gothic UI","Hiragino Sans","Meiryo",sans-serif;
}
@page{
  size: 960px 540px;
  margin:0;
}
.print-root{
  width:960px;
}
.print-page{
  width:960px;
  height:540px;
  page-break-after:always;
  break-after:page;
  overflow:hidden;
}
.print-page:last-child{
  page-break-after:auto;
  break-after:auto;
}
.print-page .pdf-slide{
  border:none;
  border-radius:0;
  margin:0;
}
</style>
</head>
<body>
  <main class="print-root">${resolvedSlidesHtml}</main>
</body>
</html>`;
}

async function savePdfWithHiddenBrowser(activeSlides, filename) {
  if (!window.pywebview?.api?.save_pdf_via_browser) {
    return null;
  }
  const htmlContent = await buildPrintableHtml(activeSlides);
  return window.pywebview.api.save_pdf_via_browser(filename, htmlContent);
}

function exportSharedFile() {
  const clientName = sanitizeFilename(getSlideByTemplate("cover")?.vals?.clientName || "提案資料");
  downloadJsonFile(
    `${clientName}_共有設定.json`,
    buildSharePackage(`${clientName} 共有設定`, getSerializableState())
  );
}

function exportSnapshotFile(id) {
  const snapshot = loadSnapshots().find((item) => item.id === id);
  if (!snapshot?.payload) {
    alert("書き出す保存パターンを見つけられませんでした。");
    return;
  }
  const filename = `${sanitizeFilename(snapshot.name)}_共有設定.json`;
  downloadJsonFile(filename, buildSharePackage(snapshot.name, snapshot.payload));
}

function openShareImport() {
  document.getElementById("share-file-input").click();
}

function importSharedFile(event) {
  const [file] = event.target.files || [];
  if (!file) {
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      const payload = parsed?.payload || parsed;
      if (!payload?.slides || !payload?.style || !payload?.ui) {
        throw new Error("invalid");
      }
      if (!confirm("共有ファイルの内容をこの画面へ読み込みますか？今の自動保存内容は上書きされます。")) {
        return;
      }
      state = createInitialState(payload);
      renderAll();
      saveState();
      resetHistoryWithCurrentState();
      alert("共有ファイルを読み込みました。");
    } catch (error) {
      alert("共有ファイルを読み込めませんでした。");
    } finally {
      event.target.value = "";
    }
  };
  reader.readAsText(file, "utf-8");
}

function openSaveManager(mode) {
  saveManager.open = true;
  saveManager.mode = mode;
  updateModalInterlock();
  renderSaveManager();
}

function closeSaveManager() {
  saveManager.open = false;
  const overlay = document.getElementById("storage-overlay");
  overlay.classList.add("hidden");
  updateModalInterlock();
}

function renderSaveManager() {
  const overlay = document.getElementById("storage-overlay");
  const title = document.getElementById("storage-title");
  const subtitle = document.getElementById("storage-subtitle");
  const form = document.getElementById("storage-save-form");
  const list = document.getElementById("storage-list");
  const count = document.getElementById("storage-count");
  const input = document.getElementById("snapshot-name");
  const snapshots = loadSnapshots().sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  overlay.classList.remove("hidden");
  updateModalInterlock();
  title.textContent = saveManager.mode === "save" ? "保存パターンを追加" : "保存パターンを開く";
  subtitle.textContent = saveManager.mode === "save"
    ? "このパソコン内に保存できます。名前を変えて複数パターン保存できます。"
    : "このパソコン内に保存してある内容を開けます。";
  form.classList.toggle("hidden", saveManager.mode !== "save");
  input.value = getDefaultSnapshotName();
  if (saveManager.mode === "save") {
    setTimeout(() => input.focus(), 0);
  }
  count.textContent = `${snapshots.length}件`;

  if (!snapshots.length) {
    list.innerHTML = `<div class="empty-state">まだ保存パターンがありません。<br>「保存パターンを追加」から最初の保存を作成してください。</div>`;
    return;
  }

  list.innerHTML = snapshots.map((snapshot) => {
    const payload = snapshot.payload || {};
    const slideCount = Array.isArray(payload.slides) ? payload.slides.filter((slide) => slide.on).length : 0;
    return `
      <div class="storage-item">
        <div class="storage-item-head">
          <div>
            <div class="storage-item-title">${escapeHtml(snapshot.name)}</div>
            <div class="storage-item-meta">更新日時: ${new Date(snapshot.updatedAt).toLocaleString("ja-JP")} / PDFに入る枚数: ${slideCount}</div>
          </div>
        </div>
        <div class="storage-item-actions">
          <button class="storage-action" type="button" onclick="loadSnapshot('${snapshot.id}')">開く</button>
          ${saveManager.mode === "save" ? `<button class="storage-action" type="button" onclick="overwriteSnapshot('${snapshot.id}')">今の内容で上書き</button>` : ""}
          <button class="storage-action" type="button" onclick="exportSnapshotFile('${snapshot.id}')">共有用に書き出す</button>
          <button class="storage-action" type="button" onclick="duplicateSnapshot('${snapshot.id}')">別名で複製</button>
          <button class="storage-action" type="button" onclick="renameSnapshot('${snapshot.id}')">名前変更</button>
          <button class="storage-action danger" type="button" onclick="deleteSnapshot('${snapshot.id}')">削除</button>
        </div>
      </div>
    `;
  }).join("");
}

function saveCurrentSnapshot() {
  const input = document.getElementById("snapshot-name");
  const name = input.value.trim();
  if (!name) {
    alert("保存パターン名を入力してください。");
    input.focus();
    return;
  }
  const snapshots = loadSnapshots();
  snapshots.unshift({
    id: `snapshot-${Date.now()}`,
    name,
    updatedAt: new Date().toISOString(),
    payload: getSerializableState()
  });
  saveSnapshots(snapshots);
  renderSaveManager();
}

function overwriteSnapshot(id) {
  const snapshots = loadSnapshots();
  const snapshot = snapshots.find((item) => item.id === id);
  if (!snapshot) {
    return;
  }
  snapshot.updatedAt = new Date().toISOString();
  snapshot.payload = getSerializableState();
  saveSnapshots(snapshots);
  renderSaveManager();
}

function duplicateSnapshot(id) {
  const snapshots = loadSnapshots();
  const source = snapshots.find((item) => item.id === id);
  if (!source?.payload) {
    alert("複製する保存パターンを見つけられませんでした。");
    return;
  }
  const nextName = prompt("複製後の保存パターン名を入力してください。", `${source.name} コピー`);
  if (nextName === null) {
    return;
  }
  const name = nextName.trim();
  if (!name) {
    alert("保存パターン名を入力してください。");
    return;
  }
  snapshots.unshift({
    id: `snapshot-${Date.now()}`,
    name,
    updatedAt: new Date().toISOString(),
    payload: JSON.parse(JSON.stringify(source.payload))
  });
  saveSnapshots(snapshots);
  renderSaveManager();
}

function renameSnapshot(id) {
  const snapshots = loadSnapshots();
  const snapshot = snapshots.find((item) => item.id === id);
  if (!snapshot) {
    alert("名前を変える保存パターンを見つけられませんでした。");
    return;
  }
  const nextName = prompt("新しい保存パターン名を入力してください。", snapshot.name);
  if (nextName === null) {
    return;
  }
  const name = nextName.trim();
  if (!name) {
    alert("保存パターン名を入力してください。");
    return;
  }
  snapshot.name = name;
  snapshot.updatedAt = new Date().toISOString();
  saveSnapshots(snapshots);
  renderSaveManager();
}

function loadSnapshot(id) {
  const snapshots = loadSnapshots();
  const snapshot = snapshots.find((item) => item.id === id);
  if (!snapshot?.payload) {
    alert("保存した内容を開けませんでした。");
    return;
  }
  state = createInitialState(snapshot.payload);
  renderAll();
  saveState();
  resetHistoryWithCurrentState();
  closeSaveManager();
}

function deleteSnapshot(id) {
  if (!confirm("この保存パターンを削除しますか？")) {
    return;
  }
  const snapshots = loadSnapshots().filter((item) => item.id !== id);
  saveSnapshots(snapshots);
  renderSaveManager();
}

function resetState() {
  const hasDefaultTemplate = Boolean(getDefaultMasterTemplate());
  if (!confirm(hasDefaultTemplate
    ? "入力した内容と見た目の設定をリセットしますか？新しく始める時の初期テンプレートが設定されているため、リセット後はその内容から始まります。"
    : "入力した内容と見た目の設定を、最初の状態に戻しますか？")) {
    return;
  }
  localStorage.removeItem(STORAGE_KEY);
  state = createInitialState(null);
  renderAll();
  saveState();
  resetHistoryWithCurrentState();
}

async function exportPDF() {
  const activeSlides = getActiveSlides();
  if (!activeSlides.length) {
    alert("PDF に保存するページがありません。左の一覧で、少なくとも 1 ページを表示する設定にしてください。");
    return;
  }
  if (!window.jspdf || typeof html2canvas !== "function") {
    alert("PDF保存に必要なライブラリを読み込めませんでした。アプリを開き直して、もう一度お試しください。");
    return;
  }

  const overlay = document.getElementById("export-overlay");
  const status = document.getElementById("export-status");
  const bar = document.getElementById("export-progress-bar");
  const text = document.getElementById("export-progress-text");
  const area = document.getElementById("pdf-render-area");

  overlay.style.display = "flex";
  bar.style.width = "0%";
  text.textContent = "0%";

  try {
    const filename = buildPdfExportFilename();

    status.textContent = "Chrome / Edge の隠しウィンドウで PDF を準備しています…";
    const browserResult = await savePdfWithHiddenBrowser(activeSlides, filename);
    if (browserResult?.cancelled) {
      return;
    }
    if (browserResult?.saved) {
      bar.style.width = "100%";
      text.textContent = "100%";
      status.textContent = "PDF を保存しました。";
      await new Promise((resolve) => setTimeout(resolve, 160));
      alert("PDFを保存しました。");
      return;
    }

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: "landscape", unit: "px", format: [960, 540] });

    for (let i = 0; i < activeSlides.length; i += 1) {
      const percent = Math.round((i / activeSlides.length) * 100);
      status.textContent = `ページ ${i + 1}/${activeSlides.length} を準備しています…`;
      bar.style.width = `${percent}%`;
      text.textContent = `${percent}%`;

      area.innerHTML = renderSlide(activeSlides[i], i);
      const element = area.firstElementChild;
      await waitForElementImages(element);
      await wait(80);

      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: "#ffffff",
        width: 960,
        height: 540,
        useCORS: true
      });

      const image = canvas.toDataURL("image/jpeg", 0.96);
      if (i > 0) {
        pdf.addPage([960, 540], "landscape");
      }
      pdf.addImage(image, "JPEG", 0, 0, 960, 540);
    }

    bar.style.width = "100%";
    text.textContent = "100%";
    status.textContent = "PDF を保存しています…";
    await new Promise((resolve) => setTimeout(resolve, 160));

    const result = await savePdfFile(pdf, filename);
    if (result?.cancelled) {
      return;
    }
    if (result?.saved === false) {
      throw new Error(result.error || "save_failed");
    }
    alert("PDFを保存しました。");
  } catch (error) {
    console.error("PDF保存に失敗しました", error);
    alert("PDFを保存できませんでした。アプリを開き直して再度お試しください。");
  } finally {
    area.innerHTML = "";
    overlay.style.display = "none";
  }
}

function getPreviewScaleFactor() {
  return Math.max(0.4, Math.min(1, Number(state.style.previewScale) / 100));
}

function beginBlockDrag(block, startEvent, mode) {
  const slideId = block.dataset.slideId;
  const blockId = block.dataset.blockId;
  const slide = getSlide(slideId);
  if (!slide) {
    return;
  }
  pushHistorySnapshot();
  selectBlock(slideId, blockId);
  const current = getBlockState(slide, blockId);
  blockEditSession = {
    mode,
    slideId,
    blockId,
    startX: startEvent.clientX,
    startY: startEvent.clientY,
    baseX: current.x,
    baseY: current.y,
    baseScale: current.scale,
    baseWidth: current.width
  };
  startEvent.preventDefault();
}

document.addEventListener("pointerdown", (event) => {
  const handle = event.target.closest(".block-resize-handle");
  if (handle) {
    beginBlockDrag(handle.closest(".editable-block"), event, "resize");
    return;
  }
  const block = event.target.closest(".editable-block");
  if (!block || !document.getElementById("preview-list")?.contains(block)) {
    return;
  }
  beginBlockDrag(block, event, "move");
});

document.addEventListener("pointermove", (event) => {
  if (!blockEditSession) {
    return;
  }
  const scaleFactor = getPreviewScaleFactor();
  const dx = (event.clientX - blockEditSession.startX) / scaleFactor;
  const dy = (event.clientY - blockEditSession.startY) / scaleFactor;
  if (blockEditSession.mode === "move") {
    const slide = getSlide(blockEditSession.slideId);
    slide.blockStates[blockEditSession.blockId] = normalizeHeroLogoBlockState(getTemplateId(slide), blockEditSession.blockId, {
      ...getBlockState(slide, blockEditSession.blockId),
      x: Math.round(blockEditSession.baseX + dx),
      y: Math.round(blockEditSession.baseY + dy)
    });
  } else {
    const slide = getSlide(blockEditSession.slideId);
    slide.blockStates[blockEditSession.blockId] = normalizeHeroLogoBlockState(getTemplateId(slide), blockEditSession.blockId, {
      ...getBlockState(slide, blockEditSession.blockId),
      scale: Math.max(0.55, Math.min(1.7, Number((blockEditSession.baseScale + ((dx + dy) / 420)).toFixed(3)))),
      width: Math.max(55, Math.min(130, Math.round(blockEditSession.baseWidth + (dx / 6))))
    });
  }
  renderPreview();
});

document.addEventListener("pointerup", () => {
  if (!blockEditSession) {
    return;
  }
  blockEditSession = null;
  scheduleSave();
});

document.addEventListener("wheel", (event) => {
  const block = event.target.closest(".editable-block");
  if (!block || !document.getElementById("preview-list")?.contains(block)) {
    return;
  }
  selectBlock(block.dataset.slideId, block.dataset.blockId);
  adjustSelectedBlockScale(event.deltaY > 0 ? -0.03 : 0.03);
  event.preventDefault();
}, { passive: false });

window.addEventListener("keydown", (event) => {
  const isTyping = event.target instanceof HTMLElement
    && event.target.closest("input, textarea, select, [contenteditable='true']");
  if (event.key === "Escape" && saveManager.open) {
    closeSaveManager();
    return;
  }
  if (event.key === "Escape" && templateManager.open) {
    closeTemplateManager();
    return;
  }
  if (event.key === "Escape" && reviewPanel.open) {
    closeReviewPanel();
    return;
  }

  if (hasBlockingModalOpen()) {
    if (!isTyping && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
    }
    return;
  }

  if (!isTyping && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z" && !event.shiftKey) {
    event.preventDefault();
    undoHistory();
    return;
  }
  if (!isTyping && (((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "y")
    || ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === "z"))) {
    event.preventDefault();
    redoHistory();
    return;
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
    event.preventDefault();
    openSaveManager("save");
    return;
  }
  if (event.key === "Escape" && state.ui.selectedBlockId) {
    state.ui.selectedBlockId = null;
    renderPreview();
    return;
  }
  if (isTyping || !state.ui.selectedBlockId) {
    return;
  }

  const step = event.shiftKey ? 18 : 6;
  if (event.key === "ArrowUp") {
    event.preventDefault();
    nudgeSelectedBlock(0, -step);
  } else if (event.key === "ArrowDown") {
    event.preventDefault();
    nudgeSelectedBlock(0, step);
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    nudgeSelectedBlock(-step, 0);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    nudgeSelectedBlock(step, 0);
  } else if (event.key === "+" || event.key === "=") {
    event.preventDefault();
    adjustSelectedBlockScale(0.03);
  } else if (event.key === "-") {
    event.preventDefault();
    adjustSelectedBlockScale(-0.03);
  }
});

initializeMasterTemplateStore();
state = createInitialState(loadSavedState());
renderAll();
saveState();
resetHistoryWithCurrentState();
