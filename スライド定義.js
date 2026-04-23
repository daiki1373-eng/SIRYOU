const STORAGE_KEY = "proposal-builder-desktop-v2";

const THEME_PRESETS = {
  classic: {
    accent: "#3160d2",
    accentDark: "#1d42b3",
    accentSoft: "#eaf0ff",
    surfaceSoft: "#f7f9ff",
    gold: "#deb847",
    calloutBg: "#fce4e4",
    calloutText: "#cb4f50"
  },
  forest: {
    accent: "#0f766e",
    accentDark: "#115e59",
    accentSoft: "#ccfbf1",
    surfaceSoft: "#f0fdfa",
    gold: "#b58930",
    calloutBg: "#ecfdf5",
    calloutText: "#166534"
  },
  sunset: {
    accent: "#ea580c",
    accentDark: "#c2410c",
    accentSoft: "#ffedd5",
    surfaceSoft: "#fff7ed",
    gold: "#d97706",
    calloutBg: "#fff1f2",
    calloutText: "#be123c"
  }
};

const LAYOUT_PRESETS = {
  compact: {
    titleSize: 28,
    subtitleSize: 13,
    bodySize: 11,
    captionSize: 10,
    footerSize: 8,
    paddingX: 44,
    paddingTop: 32,
    paddingBottom: 34,
    sectionGap: 14,
    cardGap: 10,
    titleLineWidth: 150,
    heroLogoSize: 42,
    heroGap: 34,
    lineHeight: 1.5
  },
  standard: {
    titleSize: 32,
    subtitleSize: 14,
    bodySize: 12,
    captionSize: 11,
    footerSize: 9,
    paddingX: 56,
    paddingTop: 40,
    paddingBottom: 44,
    sectionGap: 18,
    cardGap: 12,
    titleLineWidth: 180,
    heroLogoSize: 48,
    heroGap: 50,
    lineHeight: 1.6
  },
  spacious: {
    titleSize: 34,
    subtitleSize: 15,
    bodySize: 13,
    captionSize: 12,
    footerSize: 10,
    paddingX: 66,
    paddingTop: 46,
    paddingBottom: 48,
    sectionGap: 22,
    cardGap: 15,
    titleLineWidth: 210,
    heroLogoSize: 54,
    heroGap: 58,
    lineHeight: 1.72
  }
};

const DEFAULT_STYLE = {
  theme: "classic",
  brandName: "求人ボックス",
  honorific: "御中",
  footerText: "(c) Kakaku.com, Inc. All Rights Reserved.",
  filenameSuffix: "ご提案資料",
  titleSize: 32,
  subtitleSize: 14,
  bodySize: 12,
  captionSize: 11,
  footerSize: 9,
  paddingX: 56,
  paddingTop: 40,
  paddingBottom: 44,
  sectionGap: 18,
  cardGap: 12,
  lineHeight: 1.6,
  titleLineWidth: 180,
  titleLineHeight: 4,
  heroLogoSize: 48,
  heroGap: 50,
  previewScale: 45,
  pageNumberStart: 1,
  showFooter: true,
  showPageNumber: true,
  accent: THEME_PRESETS.classic.accent,
  accentDark: THEME_PRESETS.classic.accentDark,
  accentSoft: THEME_PRESETS.classic.accentSoft,
  surfaceSoft: THEME_PRESETS.classic.surfaceSoft,
  gold: THEME_PRESETS.classic.gold,
  calloutBg: THEME_PRESETS.classic.calloutBg,
  calloutText: THEME_PRESETS.classic.calloutText
};

const DEFAULT_DEAL = {
  proposalStatus: "提案準備中",
  proposalName: "",
  ownerName: "",
  targetRole: "",
  hiringGoal: "",
  currentChannel: "",
  mainIssue: "",
  proposalPoint: "",
  nextAction: "",
  nextMeetingDate: "",
  internalMemo: "",
  mailCompanyName: "",
  mailRecipientName: "",
  mailRecipientSuffix: "様",
  mailSenderCompany: "株式会社カカクコム",
  mailSenderService: "求人ボックス",
  mailSenderName: "",
  mailServiceUrl: "",
  mailProposalUrl: "",
  mailSubjectTemplate: "【求人ボックス】お打ち合わせのお礼／資料送付",
  mailBodyTemplate: `{{companyName}}
{{recipientName}}{{recipientSuffix}}

お世話になっております。
{{senderCompany}} {{senderService}}の{{senderName}}でございます。

本日はお忙しい中、お打ち合わせのお時間をいただき、誠にありがとうございました。

お話を伺い、現在の採用手法に加えて、今後の採用手段の拡充や、
応募獲得の選択肢を広げていくうえで、{{senderService}}もご活用いただける余地があるのではないかと感じております。

{{senderService}}では、求人票の作成から掲載、応募獲得、改善まで一貫して運用できるため、
採用状況に応じて柔軟に活用いただけるサービスとなっております。

本日お話しした内容に関する資料は、下記URLよりご確認いただけますと幸いです。

【サービス資料】
{{serviceUrl}}

【提案資料】
{{proposalUrl}}

ご不明点や、ご検討にあたって確認されたい点などございましたら、
お気軽にご連絡ください。

引き続き、よろしくお願いいたします。`
};

const SLIDE_DEFS = [
  { id: "cover", title: "表紙", on: true, fields: [
    { k: "clientName", l: "会社名", t: "text", d: "株式会社〇〇" },
    { k: "subtitle", l: "サブタイトル", t: "text", d: "採用強化に向けたご提案" },
    { k: "planDesc", l: "提案説明", t: "text", d: "応募数の拡大と採用効率の改善に向けたご提案です" },
    { k: "tagline", l: "キャッチコピー", t: "text", d: "応募を集めるだけでなく、採用につながる母集団形成へ" }
  ]},
  { id: "issues", title: "課題整理", on: true, fields: [
    { k: "pageTitle", l: "ページ見出し", t: "text", d: "現状課題の整理" },
    { k: "pageSubtitle", l: "補足見出し", t: "text", d: "採用コストと手法の限界" },
    { k: "issue1Title", l: "課題1タイトル", t: "text", d: "採用コストが重くなりやすい" },
    { k: "issue1Desc", l: "課題1内容", t: "ta", d: "人材紹介や単発施策への依存が高いと、採用人数の増加にあわせて負担が膨らみやすくなります。\n自社でコントロールできる応募導線を整える必要があります。" },
    { k: "issue2Title", l: "課題2タイトル", t: "text", d: "母集団の量が安定しない" },
    { k: "issue2Desc", l: "課題2内容", t: "ta", d: "時期によって応募数にばらつきがあり、必要人数を計画的に確保しづらい状況です。\n媒体選定や配信設計の見直しが必要です。" },
    { k: "issue3Title", l: "課題3タイトル", t: "text", d: "選考前の見極めが弱い" },
    { k: "issue3Desc", l: "課題3内容", t: "ta", d: "応募後の見極めが後ろ倒しになり、面接や調整工数が増えています。\n初期段階での選考条件設計が必要です。" },
    { k: "bottomMsg", l: "下部メッセージ", t: "text", d: "事前選考の仕組みを入れることで、採用につながる応募の割合を高められます。" }
  ]},
  { id: "strategy", title: "戦略目標", on: true, fields: [
    { k: "pageTitle", l: "ページ見出し", t: "text", d: "今後の戦略目標" },
    { k: "pageSubtitle", l: "補足見出し", t: "text", d: "" },
    { k: "leftHeader", l: "左ブロック見出し", t: "text", d: "コスト構造の見直し" },
    { k: "rightHeader", l: "右ブロック見出し", t: "text", d: "採用プロセスの仕組み化" },
    { k: "goal1", l: "目標1タイトル", t: "text", d: "自社採用比率を高める" },
    { k: "goal1D", l: "目標1内容", t: "ta", d: "人材紹介への依存度を下げ、広告運用で継続的に母集団を作る体制へ移行します。" },
    { k: "goal2", l: "目標2タイトル", t: "text", d: "採用効率を安定させる" },
    { k: "goal2D", l: "目標2内容", t: "ta", d: "予算配分と配信設計を最適化し、再現性のある応募獲得へ整えます。" },
    { k: "goal3", l: "目標3タイトル", t: "text", d: "応募の質を高める" },
    { k: "goal3D", l: "目標3内容", t: "ta", d: "訴求内容とターゲット条件を整理し、採用条件に合う応募を増やします。" },
    { k: "goal4", l: "目標4タイトル", t: "text", d: "初期選考を前倒しする" },
    { k: "goal4D", l: "目標4内容", t: "ta", d: "応募時点で選考要素を組み込み、面接前の見極め精度を高めます。" },
    { k: "goal5", l: "目標5タイトル", t: "text", d: "" },
    { k: "goal5D", l: "目標5内容", t: "ta", d: "" },
    { k: "goal6", l: "目標6タイトル", t: "text", d: "" },
    { k: "goal6D", l: "目標6内容", t: "ta", d: "" },
    { k: "bottomLabel", l: "下部見出し", t: "text", d: "目指す姿" },
    { k: "bottomText", l: "下部説明", t: "text", d: "人材紹介に頼らない、自社主導の採用導線を確立する" },
    { k: "compare1Label", l: "比較項目1", t: "text", d: "人材紹介" },
    { k: "compare1Value", l: "比較1の説明", t: "text", d: "依存（高コスト） -> 補助的活用" },
    { k: "compare2Label", l: "比較項目2", t: "text", d: "自社広告" },
    { k: "compare2Value", l: "比較2の説明", t: "text", d: "未活用 -> メイン集客" },
    { k: "compare3Label", l: "比較項目3", t: "text", d: "採用効率" },
    { k: "compare3Value", l: "比較3の説明", t: "text", d: "高止まり -> 再現しやすい水準へ" }
  ]},
  { id: "triad", title: "3列比較", on: true, fields: [
    { k: "pageTitle", l: "ページ見出し", t: "text", d: "比較・役割整理" },
    { k: "pageSubtitle", l: "補足見出し", t: "text", d: "" },
    { k: "col1Header", l: "左列見出し", t: "text", d: "ハローワーク" },
    { k: "col1Body", l: "左列内容", t: "ta", d: "" },
    { k: "col2Header", l: "中央列見出し", t: "text", d: "インディード" },
    { k: "col2Body", l: "中央列内容", t: "ta", d: "" },
    { k: "col3Header", l: "右列見出し", t: "text", d: "求人ボックス" },
    { k: "col3Body", l: "右列内容", t: "ta", d: "" },
    { k: "bottomLabel", l: "下部見出し", t: "text", d: "" },
    { k: "bottomText", l: "下部説明", t: "ta", d: "" }
  ]},
  { id: "measures", title: "改善施策", on: true, fields: [
    { k: "pageTitle", l: "ページ見出し", t: "text", d: "具体的な改善施策" },
    { k: "pageSubtitle", l: "補足見出し", t: "text", d: "" },
    { k: "m1T", l: "施策1タイトル", t: "text", d: "訴求内容の整理" },
    { k: "m1D", l: "施策1内容", t: "ta", d: "募集背景や魅力を見直し、短時間でも伝わる求人原稿に整えます。\n応募につながる訴求を優先して構成します。" },
    { k: "m2T", l: "施策2タイトル", t: "text", d: "配信条件のチューニング" },
    { k: "m2D", l: "施策2内容", t: "ta", d: "勤務地、職種、雇用条件の設計を見直し、必要なターゲットに届く設定へ調整します。" },
    { k: "m3T", l: "施策3タイトル", t: "text", d: "事前選考導線の追加" },
    { k: "m3D", l: "施策3内容", t: "ta", d: "応募後の見極めではなく、応募前後の早い段階で条件確認ができる設計にします。" },
    { k: "m4T", l: "施策4タイトル", t: "text", d: "比較優位の見せ方を強化" },
    { k: "m4D", l: "施策4内容", t: "ta", d: "他社との差別化ポイントを明確にし、応募理由になる要素を前面に出します。" },
    { k: "bottomMsg", l: "下部メッセージ", t: "text", d: "" }
  ]},
  { id: "simulation", title: "配信試算", on: true, fields: [
    { k: "pageTitle", l: "ページ見出し", t: "text", d: "配信シミュレーション" },
    { k: "simRole", l: "職種", t: "text", d: "" },
    { k: "simEmployment", l: "雇用形態", t: "text", d: "" },
    { k: "simArea", l: "エリア", t: "text", d: "" },
    { k: "simTarget", l: "対象条件メモ", t: "text", d: "初回配信を想定した試算" },
    { k: "headerItemLabel", l: "項目見出し", t: "text", d: "項目" },
    { k: "headerValueLabel", l: "数値見出し", t: "text", d: "数値" },
    { k: "budgetLabel", l: "予算ラベル", t: "text", d: "予算" },
    { k: "deliveryBudgetLabel", l: "配信予算ラベル", t: "text", d: "配信予算（フリークリック込み）" },
    { k: "periodLabel", l: "日数ラベル", t: "text", d: "日数" },
    { k: "pointLabel", l: "強調見出し", t: "text", d: "ポイント" },
    { k: "budget", l: "予算（円）", t: "num", d: "800000" },
    { k: "deliveryBudget", l: "配信予算（フリークリック込み・円）", t: "num", d: "" },
    { k: "period", l: "日数", t: "sel", d: "30", options: [
      { value: "30", label: "30日" },
      { value: "60", label: "60日" },
      { value: "90", label: "90日" }
    ] },
    { k: "customRows", l: "詳細行（1行=項目||数値||補足）", t: "ta", d: "" },
    { k: "simNote", l: "補足メッセージ", t: "ta", d: "事前選考の設計により、応募総数だけでなく採用につながる応募の割合を高める想定です。\n採用条件に合う母集団形成を重視した試算です。" }
  ]},
  { id: "funnel", title: "歩留まり試算", on: true, fields: [
    { k: "pageTitle", l: "ページ見出し", t: "text", d: "採用歩留まりシミュレーション" },
    { k: "fTitle", l: "補足見出し", t: "text", d: "30日配信時の想定歩留まり" },
    { k: "headerPhaseLabel", l: "フェーズ見出し", t: "text", d: "フェーズ" },
    { k: "headerRateLabel", l: "通過率見出し", t: "text", d: "通過率" },
    { k: "headerCountLabel", l: "人数見出し", t: "text", d: "人数" },
    { k: "rowApplyLabel", l: "応募数ラベル", t: "text", d: "応募数" },
    { k: "rowSpiLabel", l: "書類通過数ラベル", t: "text", d: "書類通過数" },
    { k: "rowInterviewLabel", l: "面接実施数ラベル", t: "text", d: "面接実施数" },
    { k: "rowOfferLabel", l: "内定者数ラベル", t: "text", d: "内定者数" },
    { k: "resultTitle", l: "結果見出し", t: "text", d: "30日での想定採用数" },
    { k: "resultValueOverride", l: "結果数値の上書き", t: "text", d: "" },
    { k: "resultSubLabel", l: "補足指標の見出し", t: "text", d: "補足" },
    { k: "resultAbstract", l: "補足指標の要約", t: "text", d: "初期配信として現実的な採用到達ラインを狙える設計です。" },
    { k: "resultDisplayMode", l: "補足指標の表示方法", t: "sel", d: "abstract", options: [
      { value: "abstract", label: "ぼかして表示（推奨）" },
      { value: "hidden", label: "表示しない" },
      { value: "exact", label: "具体金額で表示" }
    ] },
    { k: "applyN", l: "応募数", t: "num", d: "60" },
    { k: "spiR", l: "書類通過率（%）", t: "num", d: "40" },
    { k: "ivR", l: "面接化率（%）", t: "num", d: "75" },
    { k: "offerR", l: "内定率（%）", t: "num", d: "20" },
    { k: "calcBudget", l: "参考計算に使う予算（円）", t: "num", d: "" },
    { k: "fNote", l: "補足メッセージ", t: "ta", d: "事前選考を入れることで、面接工数の圧縮と採用確度の向上を両立します。\n選考基準に合う応募へ寄せる設計です。" }
  ]},
  { id: "merit", title: "配信メリット", on: true, fields: [
    { k: "pageTitle", l: "ページ見出し", t: "text", d: "求人ボックスの配信メリット" },
    { k: "pageSubtitle", l: "補足見出し", t: "text", d: "" },
    { k: "me1T", l: "メリット1タイトル", t: "text", d: "複数の掲載面へ広く露出できる" },
    { k: "me1D", l: "メリット1内容", t: "ta", d: "求人ボックス内の複数枠に掲載され、幅広い求職者へ届けられます。" },
    { k: "me2T", l: "メリット2タイトル", t: "text", d: "配信調整で無駄なコストを抑えやすい" },
    { k: "me2D", l: "メリット2内容", t: "ta", d: "予算や対象条件を調整しながら、状況に合わせた運用がしやすい設計です。" },
    { k: "me3T", l: "メリット3タイトル", t: "text", d: "運用状況を見ながら改善しやすい" },
    { k: "me3D", l: "メリット3内容", t: "ta", d: "配信量や反応を見ながら、次にどこを調整すべきか判断しやすくなります。" },
    { k: "bottomMsg", l: "下部メッセージ", t: "text", d: "" }
  ]},
  { id: "cases", title: "他社実績", on: true, fields: [
    { k: "pageTitle", l: "ページ見出し", t: "text", d: "他社実績" },
    { k: "pageSubtitle", l: "補足見出し", t: "text", d: "" },
    { k: "headerItemLabel", l: "項目見出し", t: "text", d: "項目" },
    { k: "headerValueLabel", l: "数値見出し", t: "text", d: "数値" },
    { k: "customRows", l: "詳細行（1行=項目||内容）", t: "ta", d: "" },
    { k: "footerNote", l: "下部注記", t: "ta", d: "" },
    { k: "rowIndustryLabel", l: "業界ラベル", t: "text", d: "業界" },
    { k: "rowRoleLabel", l: "職種ラベル", t: "text", d: "職種" },
    { k: "rowEmploymentLabel", l: "雇用形態ラベル", t: "text", d: "雇用形態" },
    { k: "rowAreaLabel", l: "エリアラベル", t: "text", d: "エリア" },
    { k: "rowBudgetLabel", l: "月額予算ラベル", t: "text", d: "配信予算の目安" },
    { k: "rowApplyLabel", l: "応募数ラベル", t: "text", d: "応募数" },
    { k: "rowHireLabel", l: "採用数ラベル", t: "text", d: "採用数" },
    { k: "rowCpaLabel", l: "採用単価ラベル", t: "text", d: "参考: 採用コスト" },
    { k: "rowOutcomeLabel", l: "成果ラベル", t: "text", d: "成果の見立て" },
    { k: "caseMetricDisplayMode", l: "成果指標の表示方法", t: "sel", d: "abstract", options: [
      { value: "abstract", label: "ぼかして表示（推奨）" },
      { value: "hidden", label: "表示しない" },
      { value: "exact", label: "具体金額で表示" }
    ] },
    { k: "c1Co", l: "実績1会社名", t: "text", d: "株式会社A" },
    { k: "c1Ind", l: "実績1業界", t: "text", d: "飲食業" },
    { k: "c1Pos", l: "実績1職種", t: "text", d: "店舗スタッフ" },
    { k: "c1Emp", l: "実績1雇用形態", t: "text", d: "" },
    { k: "c1Area", l: "実績1エリア", t: "text", d: "" },
    { k: "c1Bud", l: "実績1月額予算", t: "text", d: "月額500,000円" },
    { k: "c1App", l: "実績1応募数", t: "text", d: "45件" },
    { k: "c1Hire", l: "実績1採用数", t: "text", d: "3名" },
    { k: "c1CPA", l: "実績1採用単価", t: "text", d: "約166,000円" },
    { k: "c1Outcome", l: "実績1成果の見立て", t: "text", d: "直接応募比率が高まり、採用計画が立てやすくなった" }
  ]},
  { id: "conclusion", title: "結論", on: true, fields: [
    { k: "pageTitle", l: "ページ見出し", t: "text", d: "本施策の結論" },
    { k: "co1T", l: "結論1タイトル", t: "text", d: "採用導線を前から整える" },
    { k: "co1D", l: "結論1内容", t: "ta", d: "応募後ではなく、応募前後の初期接点から見極めを設計することが重要です。" },
    { k: "co2T", l: "結論2タイトル", t: "text", d: "広告運用を継続改善する" },
    { k: "co2D", l: "結論2内容", t: "ta", d: "配信後の数値を見ながら、訴求と条件設定を継続的に改善します。" },
    { k: "co3T", l: "結論3タイトル", t: "text", d: "中長期で自社採用を育てる" },
    { k: "co3D", l: "結論3内容", t: "ta", d: "人材紹介だけに頼らず、自社で採用を回せる基盤を作ることが重要です。" },
    { k: "closingMsg", l: "締めメッセージ", t: "text", d: "貴社の採用課題に合わせて、最適な運用設計をご提案します。" }
  ]},
  { id: "closing", title: "裏表紙", on: true, fields: [
    { k: "company", l: "会社名", t: "text", d: "株式会社カカクコム" },
    { k: "division", l: "部署", t: "ta", d: "HRカンパニー\n営業本部\nクライアント営業1部" },
    { k: "repLabel", l: "担当者見出し", t: "text", d: "担当" },
    { k: "rep", l: "担当者名", t: "text", d: "山田 太郎" }
  ]}
];
