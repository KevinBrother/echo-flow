import { useState, useEffect, useRef } from "react";
import {
  Mic, Play, RotateCcw, ChevronLeft, ChevronRight,
  Settings as SettingsIcon, BookOpen, Award, TrendingUp,
  Check, Sliders, Zap,
} from "lucide-react";

// ==================== TYPES ====================

type ThemeKey = "zhusha" | "light";

interface Theme {
  name: string;
  bg: string; bgDim: string;
  fg: string; fgMuted: string; fgSubtle: string;
  card: string; cardBorder: string;
  primary: string; primaryFg: string;
  secondary: string; secondaryFg: string;
  pass: string; passLight: string;
  warn: string; warnLight: string;
  fail: string; failLight: string;
  divider: string;
  font: string;
}

// ==================== THEMES ====================

const THEMES: Record<ThemeKey, Theme> = {
  zhusha: {
    name: "朱砂文化",
    bg: "#F5EFE6", bgDim: "#EDE5D8",
    fg: "#2C1810", fgMuted: "#7A5C4E", fgSubtle: "#A0887C",
    card: "#EDE5D8", cardBorder: "rgba(44,24,16,0.12)",
    primary: "#C8321E", primaryFg: "#F5EFE6",
    secondary: "#E5D9CC", secondaryFg: "#5A3C2E",
    pass: "#4A7C3F", passLight: "rgba(74,124,63,0.13)",
    warn: "#A07020", warnLight: "rgba(160,112,32,0.13)",
    fail: "#C8321E", failLight: "rgba(200,50,30,0.13)",
    divider: "rgba(44,24,16,0.08)",
    font: "'Noto Serif SC', serif",
  },
  light: {
    name: "亮色专注",
    bg: "#F8FAFC", bgDim: "#EEF2FF",
    fg: "#0F172A", fgMuted: "#64748B", fgSubtle: "#94A3B8",
    card: "#FFFFFF", cardBorder: "rgba(15,23,42,0.07)",
    primary: "#6366F1", primaryFg: "#FFFFFF",
    secondary: "#EEF2FF", secondaryFg: "#3730A3",
    pass: "#10B981", passLight: "rgba(16,185,129,0.10)",
    warn: "#F59E0B", warnLight: "rgba(245,158,11,0.10)",
    fail: "#EF4444", failLight: "rgba(239,68,68,0.10)",
    divider: "rgba(15,23,42,0.06)",
    font: "'Noto Sans SC', sans-serif",
  },
};

// ==================== DATA ====================

interface Lesson {
  id: number; title: string; poet: string; dynasty: string;
  level: "初级" | "中级" | "高级"; bestScore: number | null; attempts: number; text: string;
}

interface CharResult {
  char: string; pinyin: string; tone: 1 | 2 | 3 | 4;
  score: number; timeStart: number; timeEnd: number;
}

const LESSONS: Lesson[] = [
  {
    id: 1, title: "春晓", poet: "孟浩然", dynasty: "唐", level: "初级",
    bestScore: 78, attempts: 3,
    text: "春眠不觉晓，处处闻啼鸟。夜来风雨声，花落知多少。",
  },
  {
    id: 2, title: "静夜思", poet: "李白", dynasty: "唐", level: "初级",
    bestScore: null, attempts: 0,
    text: "床前明月光，疑是地上霜。举头望明月，低头思故乡。",
  },
  {
    id: 3, title: "登鹳雀楼", poet: "王之涣", dynasty: "唐", level: "中级",
    bestScore: null, attempts: 0,
    text: "白日依山尽，黄河入海流。欲穷千里目，更上一层楼。",
  },
  {
    id: 4, title: "相思", poet: "王维", dynasty: "唐", level: "中级",
    bestScore: null, attempts: 0,
    text: "红豆生南国，春来发几枝。愿君多采撷，此物最相思。",
  },
];

const RESULTS: CharResult[] = [
  { char: "春", pinyin: "chūn",  tone: 1, score: 92, timeStart: 0.00, timeEnd: 0.45 },
  { char: "眠", pinyin: "mián",  tone: 2, score: 78, timeStart: 0.45, timeEnd: 0.90 },
  { char: "不", pinyin: "bù",    tone: 4, score: 85, timeStart: 0.90, timeEnd: 1.30 },
  { char: "觉", pinyin: "jué",   tone: 2, score: 63, timeStart: 1.30, timeEnd: 1.75 },
  { char: "晓", pinyin: "xiǎo",  tone: 3, score: 44, timeStart: 1.75, timeEnd: 2.20 },
  { char: "处", pinyin: "chù",   tone: 4, score: 70, timeStart: 2.50, timeEnd: 2.90 },
  { char: "处", pinyin: "chù",   tone: 4, score: 88, timeStart: 2.90, timeEnd: 3.30 },
  { char: "闻", pinyin: "wén",   tone: 2, score: 91, timeStart: 3.30, timeEnd: 3.75 },
  { char: "啼", pinyin: "tí",    tone: 2, score: 38, timeStart: 3.75, timeEnd: 4.10 },
  { char: "鸟", pinyin: "niǎo",  tone: 3, score: 55, timeStart: 4.10, timeEnd: 4.60 },
  { char: "夜", pinyin: "yè",    tone: 4, score: 82, timeStart: 5.00, timeEnd: 5.40 },
  { char: "来", pinyin: "lái",   tone: 2, score: 79, timeStart: 5.40, timeEnd: 5.80 },
  { char: "风", pinyin: "fēng",  tone: 1, score: 95, timeStart: 5.80, timeEnd: 6.20 },
  { char: "雨", pinyin: "yǔ",    tone: 3, score: 67, timeStart: 6.20, timeEnd: 6.60 },
  { char: "声", pinyin: "shēng", tone: 1, score: 88, timeStart: 6.60, timeEnd: 7.10 },
  { char: "花", pinyin: "huā",   tone: 1, score: 90, timeStart: 7.50, timeEnd: 7.90 },
  { char: "落", pinyin: "luò",   tone: 4, score: 72, timeStart: 7.90, timeEnd: 8.30 },
  { char: "知", pinyin: "zhī",   tone: 1, score: 85, timeStart: 8.30, timeEnd: 8.70 },
  { char: "多", pinyin: "duō",   tone: 1, score: 93, timeStart: 8.70, timeEnd: 9.10 },
  { char: "少", pinyin: "shǎo",  tone: 3, score: 48, timeStart: 9.10, timeEnd: 9.60 },
];

// Tone pitch curves (44×24 viewport)
const TONE_PATH: Record<number, string> = {
  1: "M3,8 L41,8",
  2: "M3,18 L41,4",
  3: "M3,10 Q12,22 21,19 Q30,17 41,7",
  4: "M3,4 L41,18",
};

const TONE_LABEL: Record<number, string> = {
  1: "阴平 ā", 2: "阳平 á", 3: "上声 ǎ", 4: "去声 à",
};

const TONE_TIP: Record<number, string> = {
  1: "保持高平调，音调不变",
  2: "从中调升至高调",
  3: "先降后扬，呈低凹形",
  4: "从高调迅速降至低调",
};

// ==================== SUB-COMPONENTS ====================

function ToneCurve({ tone, color }: { tone: 1 | 2 | 3 | 4; color: string }) {
  return (
    <svg width={44} height={24} viewBox="0 0 44 24" fill="none">
      <path d={TONE_PATH[tone]} stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function AnimatedWave({ color, count = 28, height = 48 }: { color: string; count?: number; height?: number }) {
  const [bars, setBars] = useState(() =>
    Array.from({ length: count }, (_, i) => 0.15 + Math.abs(Math.sin(i * 0.7)) * 0.65)
  );
  useEffect(() => {
    const id = setInterval(() => {
      const now = Date.now() / 200;
      setBars(Array.from({ length: count }, (_, i) =>
        Math.min(1, 0.1 + Math.abs(Math.sin(now + i * 0.6)) * 0.8 + Math.random() * 0.15)
      ));
    }, 85);
    return () => clearInterval(id);
  }, [count]);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 2.5, height }}>
      {bars.map((h, i) => (
        <div key={i} style={{
          flex: "0 0 3px", height: `${h * 100}%`, borderRadius: 2,
          backgroundColor: color, opacity: 0.4 + h * 0.6,
          transition: "height 0.085s ease",
        }} />
      ))}
    </div>
  );
}

function FlexWave({ color, count = 28, height = 40, active = false }: {
  color: string; count?: number; height?: number; active?: boolean;
}) {
  const seed = useRef(Array.from({ length: count }, (_, i) => 0.15 + Math.abs(Math.sin(i * 0.8 + 1)) * 0.65));
  const [bars, setBars] = useState(seed.current);
  useEffect(() => {
    if (!active) { setBars(seed.current); return; }
    const id = setInterval(() => {
      const now = Date.now() / 200;
      setBars(Array.from({ length: count }, (_, i) =>
        Math.min(1, 0.1 + Math.abs(Math.sin(now + i * 0.6)) * 0.8 + Math.random() * 0.15)
      ));
    }, 85);
    return () => clearInterval(id);
  }, [active, count]);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 2.5, height }}>
      {bars.map((h, i) => (
        <div key={i} style={{
          flex: "0 0 3px", height: `${h * 100}%`, borderRadius: 2,
          backgroundColor: color, opacity: 0.35 + h * 0.65,
          transition: active ? "height 0.085s ease" : "none",
        }} />
      ))}
    </div>
  );
}

function ScoreRing({ score, size = 80, color, trackColor }: {
  score: number; size?: number; color: string; trackColor: string;
}) {
  const r = (size - 10) / 2;
  const circ = 2 * Math.PI * r;
  const arc = (score / 100) * circ;
  return (
    <div style={{ position: "relative", width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      <svg width={size} height={size} style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={trackColor} strokeWidth={6} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={6}
          strokeDasharray={`${arc} ${circ - arc}`} strokeLinecap="round"
          style={{ transition: "stroke-dasharray 0.8s ease" }} />
      </svg>
      <div style={{ textAlign: "center", lineHeight: 1 }}>
        <div style={{ fontSize: size >= 80 ? 20 : size >= 60 ? 15 : 11, fontWeight: 700 }}>{score}</div>
        <div style={{ fontSize: size >= 60 ? 10 : 8, opacity: 0.5, marginTop: 1 }}>分</div>
      </div>
    </div>
  );
}

// ==================== MAIN APP ====================

type Screen = "home" | "practice" | "recording" | "results" | "history" | "settings";

const HISTORY_DATA = [
  { lesson: "春晓", date: "2024-01-15", score: 78, duration: "9.6s", passed: 16, total: 20 },
  { lesson: "春晓", date: "2024-01-13", score: 71, duration: "10.2s", passed: 14, total: 20 },
  { lesson: "春晓", date: "2024-01-10", score: 65, duration: "11.8s", passed: 13, total: 20 },
];

export default function App() {
  const [themeKey, setThemeKey] = useState<ThemeKey>("zhusha");
  const [screen, setScreen] = useState<Screen>("home");
  const [selectedLesson, setSelectedLesson] = useState<Lesson>(LESSONS[0]);
  const [selectedChar, setSelectedChar] = useState<CharResult | null>(null);
  const [recTime, setRecTime] = useState(0);
  const [isRec, setIsRec] = useState(false);
  const [threshold, setThreshold] = useState(60);
  const [playState, setPlayState] = useState<"none" | "mine" | "std">("none");

  const t = THEMES[themeKey];
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isRec) {
      timerRef.current = setInterval(() => setRecTime(s => s + 1), 1000);
    } else {
      if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isRec]);

  function startRec() { setRecTime(0); setIsRec(true); setScreen("recording"); }
  function stopRec() { setIsRec(false); setScreen("results"); }
  function cancelRec() { setIsRec(false); setRecTime(0); setScreen("practice"); }

  function tryPlay(type: "mine" | "std") {
    if (playState !== "none") return;
    setPlayState(type);
    setTimeout(() => setPlayState("none"), 2000);
  }

  const avgScore = Math.round(RESULTS.reduce((s, r) => s + r.score, 0) / RESULTS.length);
  const passCount = RESULTS.filter(r => r.score >= threshold).length;

  const scoreColor = (s: number) => s >= threshold ? t.pass : s >= threshold - 15 ? t.warn : t.fail;
  const scoreBg = (s: number) => s >= threshold ? t.passLight : s >= threshold - 15 ? t.warnLight : t.failLight;
  const levelColor = (l: string) => l === "初级" ? t.pass : l === "中级" ? t.warn : t.fail;

  const fmt = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const pinyinMap: Record<string, string> = {};
  if (selectedLesson.id === 1) RESULTS.forEach(r => { pinyinMap[r.char] = r.pinyin; });

  const pageBg = themeKey === "zhusha"
    ? "radial-gradient(ellipse at 20% 15%, #3D1A10 0%, #2C1810 45%, #180C06 100%)"
    : "radial-gradient(ellipse at 80% 15%, #1E1B4B 0%, #0F172A 50%, #020617 100%)";

  const isNavScreen = screen === "home" || screen === "history" || screen === "settings";

  // ─── HOME ───────────────────────────────────────────────────────────────────

  const HomeScreen = (
    <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", background: t.bg, fontFamily: t.font }}>
      <div style={{ padding: "16px 20px 12px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
              <div style={{ width: 5, height: 5, borderRadius: "50%", background: t.primary }} />
              <span style={{ fontSize: 10, color: t.fgMuted, letterSpacing: "0.12em", fontWeight: 500 }}>MANDARIN · 普通话</span>
            </div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: t.fg, margin: 0 }}>汉语练习</h1>
          </div>
          <button onClick={() => setScreen("settings")}
            style={{ width: 36, height: 36, borderRadius: 18, background: t.card, border: `1px solid ${t.cardBorder}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
            <SettingsIcon size={15} color={t.fgMuted} />
          </button>
        </div>
        <div style={{ padding: "11px 14px", borderRadius: 12, background: t.primary + "18", border: `1px solid ${t.primary}28`, display: "flex", alignItems: "center", gap: 10 }}>
          <Zap size={15} color={t.primary} />
          <div>
            <div style={{ fontSize: 11, color: t.primary, fontWeight: 600, marginBottom: 2 }}>今日建议</div>
            <div style={{ fontSize: 12, color: t.fg }}>继续练习「春晓」，距离80分目标仅差2分</div>
          </div>
        </div>
      </div>

      <div style={{ padding: "0 20px 16px", display: "flex", gap: 10 }}>
        {[
          { label: "练习天数", val: "12", unit: "天" },
          { label: "完成课程", val: "3", unit: "首" },
          { label: "最高分", val: "78", unit: "分" },
        ].map(stat => (
          <div key={stat.label} style={{ flex: 1, padding: "10px 8px", borderRadius: 12, background: t.card, border: `1px solid ${t.cardBorder}`, textAlign: "center" }}>
            <div style={{ fontSize: 17, fontWeight: 700, color: t.primary, lineHeight: 1 }}>
              {stat.val}<span style={{ fontSize: 10, color: t.fgMuted, fontWeight: 400 }}>{stat.unit}</span>
            </div>
            <div style={{ fontSize: 10, color: t.fgMuted, marginTop: 4 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      <div style={{ padding: "0 20px 10px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: t.fg }}>古诗词课程</span>
        <span style={{ fontSize: 12, color: t.primary, cursor: "pointer" }}>全部 →</span>
      </div>

      <div style={{ padding: "0 20px", display: "flex", flexDirection: "column", gap: 12, paddingBottom: 90 }}>
        {LESSONS.map(lesson => (
          <div key={lesson.id}
            onClick={() => { setSelectedLesson(lesson); setScreen("practice"); }}
            style={{ background: t.card, borderRadius: 16, border: `1px solid ${t.cardBorder}`, padding: "14px 16px", cursor: "pointer", boxShadow: "0 1px 6px rgba(0,0,0,0.05)" }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: 18, fontWeight: 700, color: t.fg }}>{lesson.title}</span>
                  <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 10, background: levelColor(lesson.level) + "20", color: levelColor(lesson.level), fontWeight: 600 }}>
                    {lesson.level}
                  </span>
                </div>
                <div style={{ fontSize: 11, color: t.fgMuted, marginBottom: 6 }}>{lesson.dynasty}·{lesson.poet}</div>
                <div style={{ fontSize: 12, color: t.fgSubtle, letterSpacing: "0.08em" }}>{lesson.text.substring(0, 10)}…</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                {lesson.bestScore !== null ? (
                  <ScoreRing score={lesson.bestScore} size={54} color={scoreColor(lesson.bestScore)} trackColor={t.divider} />
                ) : (
                  <div style={{ width: 54, height: 54, borderRadius: 27, background: t.bgDim, border: `2px dashed ${t.cardBorder}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <BookOpen size={18} color={t.fgSubtle} />
                  </div>
                )}
                <div style={{ fontSize: 10, color: t.fgSubtle }}>{lesson.attempts > 0 ? `${lesson.attempts}次` : "未练"}</div>
              </div>
            </div>
            {lesson.bestScore !== null && (
              <div style={{ marginTop: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 10, color: t.fgMuted }}>最佳成绩</span>
                  <span style={{ fontSize: 10, color: scoreColor(lesson.bestScore), fontWeight: 600 }}>
                    {lesson.bestScore >= threshold ? "✓ 已通过" : `差${threshold - lesson.bestScore}分通过`}
                  </span>
                </div>
                <div style={{ height: 4, borderRadius: 2, background: t.bgDim, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${lesson.bestScore}%`, background: scoreColor(lesson.bestScore), borderRadius: 2 }} />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  // ─── PRACTICE ───────────────────────────────────────────────────────────────

  const PracticeScreen = (
    <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", background: t.bg, fontFamily: t.font }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", borderBottom: `1px solid ${t.divider}`, flexShrink: 0 }}>
        <button onClick={() => setScreen("home")}
          style={{ width: 32, height: 32, borderRadius: 16, background: t.card, border: `1px solid ${t.cardBorder}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <ChevronLeft size={16} color={t.fg} />
        </button>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: t.fg }}>{selectedLesson.title}</div>
          <div style={{ fontSize: 11, color: t.fgMuted }}>{selectedLesson.dynasty}·{selectedLesson.poet}</div>
        </div>
        <span style={{ fontSize: 10, padding: "3px 10px", borderRadius: 10, background: levelColor(selectedLesson.level) + "20", color: levelColor(selectedLesson.level), fontWeight: 600 }}>
          {selectedLesson.level}
        </span>
      </div>

      <div style={{ padding: "14px 20px 10px", flexShrink: 0 }}>
        <div style={{ padding: "10px 14px", borderRadius: 10, background: t.secondary, fontSize: 12, color: t.secondaryFg, lineHeight: 1.65 }}>
          请大声朗读下方诗句，尽量读准每个字的声调与发音，准备好后点击录音按钮开始。
        </div>
      </div>

      <div style={{ padding: "0 20px", flex: 1 }}>
        <div style={{ background: t.card, borderRadius: 18, border: `1px solid ${t.cardBorder}`, padding: "24px 20px", boxShadow: "0 2px 14px rgba(0,0,0,0.04)" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 6px", justifyContent: "center" }}>
            {selectedLesson.text.split("").map((char, idx) => {
              if (/[，。、！？]/.test(char)) {
                return (
                  <div key={idx} style={{ display: "flex", alignItems: "flex-end", paddingBottom: 4 }}>
                    <span style={{ fontSize: 26, color: t.fgMuted, lineHeight: 1 }}>{char}</span>
                  </div>
                );
              }
              const py = pinyinMap[char] || "";
              return (
                <div key={idx} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                  <span style={{ fontSize: 10, color: t.fgMuted, height: 15, lineHeight: "15px" }}>{py}</span>
                  <span style={{ fontSize: 28, color: t.fg, lineHeight: 1, fontWeight: 500 }}>{char}</span>
                </div>
              );
            })}
          </div>
          {selectedLesson.bestScore !== null && (
            <div style={{ marginTop: 18, padding: "10px 12px", borderRadius: 10, background: scoreBg(selectedLesson.bestScore), display: "flex", alignItems: "center", gap: 8 }}>
              <Award size={14} color={scoreColor(selectedLesson.bestScore)} />
              <span style={{ fontSize: 12, color: scoreColor(selectedLesson.bestScore), fontWeight: 500 }}>
                上次成绩：{selectedLesson.bestScore}分 &nbsp;·&nbsp; 共{selectedLesson.attempts}次练习
              </span>
            </div>
          )}
        </div>
      </div>

      <div style={{ padding: "14px 20px 4px", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, flexShrink: 0 }}>
        <div style={{ width: 7, height: 7, borderRadius: "50%", background: t.pass }} />
        <span style={{ fontSize: 12, color: t.fgMuted }}>通过线：{threshold}分</span>
        <div style={{ width: 1, height: 12, background: t.divider }} />
        <span style={{ fontSize: 12, color: t.primary, cursor: "pointer" }} onClick={() => setScreen("settings")}>调整</span>
      </div>

      <div style={{ padding: "20px 20px 44px", display: "flex", justifyContent: "center", flexShrink: 0 }}>
        <button onClick={startRec} style={{
          width: 80, height: 80, borderRadius: 40, background: t.primary,
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", border: "none", boxShadow: `0 8px 32px ${t.primary}55`,
        }}>
          <Mic size={32} color={t.primaryFg} />
        </button>
      </div>
    </div>
  );

  // ─── RECORDING ──────────────────────────────────────────────────────────────

  const RecordingScreen = (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", background: t.bg, fontFamily: t.font }}>
      <div style={{ display: "flex", alignItems: "center", padding: "14px 20px", borderBottom: `1px solid ${t.divider}`, flexShrink: 0 }}>
        <div style={{ flex: 1, fontSize: 15, fontWeight: 700, color: t.fg }}>正在录音</div>
        <button onClick={cancelRec}
          style={{ padding: "5px 14px", borderRadius: 16, background: t.failLight, border: `1px solid ${t.fail}30`, color: t.fail, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
          取消
        </button>
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26, padding: "0 24px" }}>
        <div style={{ width: "100%", padding: "18px 14px", borderRadius: 16, background: t.card, border: `1px solid ${t.cardBorder}` }}>
          <AnimatedWave color={t.primary} height={60} />
        </div>

        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 54, fontWeight: 200, color: t.fg, letterSpacing: "0.04em", fontVariantNumeric: "tabular-nums" }}>
            {fmt(recTime)}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center", marginTop: 8 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: t.fail, boxShadow: `0 0 0 3px ${t.fail}30` }} />
            <span style={{ fontSize: 13, color: t.fgMuted }}>录音中...</span>
          </div>
        </div>

        <div style={{ padding: "14px 18px", borderRadius: 14, background: t.card, border: `1px solid ${t.cardBorder}`, textAlign: "center", width: "100%" }}>
          <div style={{ fontSize: 11, color: t.fgMuted, marginBottom: 8 }}>{selectedLesson.title} · {selectedLesson.dynasty}{selectedLesson.poet}</div>
          <div style={{ fontSize: 20, color: t.fg, letterSpacing: "0.18em", lineHeight: 1.7 }}>{selectedLesson.text}</div>
        </div>
      </div>

      <div style={{ padding: "0 20px 52px", display: "flex", justifyContent: "center", flexShrink: 0 }}>
        <button onClick={stopRec} style={{
          width: 70, height: 70, borderRadius: 35, background: t.fail,
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", border: `5px solid ${t.failLight}`, boxShadow: `0 8px 24px ${t.fail}45`,
        }}>
          <div style={{ width: 22, height: 22, borderRadius: 4, background: "white" }} />
        </button>
      </div>
    </div>
  );

  // ─── RESULTS ────────────────────────────────────────────────────────────────

  const ResultsScreen = (
    <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", background: t.bg, fontFamily: t.font }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", borderBottom: `1px solid ${t.divider}`, flexShrink: 0 }}>
        <button onClick={() => setScreen("practice")}
          style={{ width: 32, height: 32, borderRadius: 16, background: t.card, border: `1px solid ${t.cardBorder}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <ChevronLeft size={16} color={t.fg} />
        </button>
        <div style={{ flex: 1, fontSize: 15, fontWeight: 700, color: t.fg }}>分析结果</div>
        <button onClick={() => setScreen("practice")}
          style={{ padding: "5px 12px", borderRadius: 14, background: t.secondary, border: "none", color: t.secondaryFg, fontSize: 12, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}>
          <RotateCcw size={11} />重录
        </button>
      </div>

      {/* Score hero */}
      <div style={{ padding: "18px 20px", display: "flex", gap: 16, alignItems: "center", flexShrink: 0 }}>
        <ScoreRing score={avgScore} size={90} color={scoreColor(avgScore)} trackColor={t.divider} />
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <span style={{ fontSize: 18, fontWeight: 700, color: t.fg }}>春晓</span>
            <span style={{ padding: "3px 10px", borderRadius: 12, fontSize: 11, fontWeight: 700, background: avgScore >= threshold ? t.passLight : t.failLight, color: avgScore >= threshold ? t.pass : t.fail }}>
              {avgScore >= threshold ? "✓ 已通过" : "✗ 未通过"}
            </span>
          </div>
          <div style={{ display: "flex", gap: 18 }}>
            {[
              { label: "通过字数", val: `${passCount}/${RESULTS.length}` },
              { label: "通过率", val: `${Math.round(passCount / RESULTS.length * 100)}%` },
              { label: "时长", val: "9.6s" },
            ].map(stat => (
              <div key={stat.label}>
                <div style={{ fontSize: 14, fontWeight: 700, color: t.fg }}>{stat.val}</div>
                <div style={{ fontSize: 10, color: t.fgMuted }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Threshold selector */}
      <div style={{ padding: "0 20px 14px", flexShrink: 0 }}>
        <div style={{ background: t.card, borderRadius: 12, border: `1px solid ${t.cardBorder}`, padding: "10px 14px", display: "flex", alignItems: "center", gap: 10 }}>
          <Sliders size={13} color={t.fgMuted} />
          <span style={{ fontSize: 12, color: t.fgMuted, flex: 1 }}>通过线</span>
          <div style={{ display: "flex", gap: 6 }}>
            {[60, 70, 80, 90].map(v => (
              <button key={v} onClick={() => setThreshold(v)}
                style={{ width: 36, height: 26, borderRadius: 8, fontSize: 11, fontWeight: 600, cursor: "pointer", background: threshold === v ? t.primary : t.secondary, color: threshold === v ? t.primaryFg : t.secondaryFg, border: "none" }}>
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div style={{ padding: "0 20px 8px", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: t.fg }}>逐字分析 <span style={{ fontSize: 11, color: t.fgMuted, fontWeight: 400 }}>点击查看详情</span></span>
        <div style={{ display: "flex", gap: 10 }}>
          {[{ c: t.pass, l: "优秀" }, { c: t.warn, l: "偏低" }, { c: t.fail, l: "未过" }].map(item => (
            <div key={item.l} style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <div style={{ width: 6, height: 6, borderRadius: 3, background: item.c }} />
              <span style={{ fontSize: 10, color: t.fgMuted }}>{item.l}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Character grid */}
      <div style={{ padding: "0 20px", flexShrink: 0 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {RESULTS.map((r, idx) => (
            <div key={idx} onClick={() => setSelectedChar(r)}
              style={{
                width: 55, borderRadius: 12, padding: "8px 0 7px",
                background: scoreBg(r.score), border: `1.5px solid ${scoreColor(r.score)}38`,
                display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
                cursor: "pointer",
              }}>
              <span style={{ fontSize: 9, color: scoreColor(r.score), letterSpacing: "-0.02em" }}>{r.pinyin}</span>
              <span style={{ fontSize: 22, fontWeight: 600, color: t.fg, lineHeight: 1.1 }}>{r.char}</span>
              <span style={{ fontSize: 11, fontWeight: 700, color: scoreColor(r.score) }}>{r.score}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Waveform */}
      <div style={{ padding: "16px 20px", flexShrink: 0 }}>
        <div style={{ fontSize: 12, color: t.fgMuted, marginBottom: 8, fontWeight: 500 }}>录音波形</div>
        <div style={{ background: t.card, borderRadius: 12, border: `1px solid ${t.cardBorder}`, padding: "12px 14px" }}>
          <FlexWave color={t.primary} height={40} />
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
            <div style={{ flex: 1, height: 3, background: t.divider, borderRadius: 1.5, overflow: "hidden" }}>
              <div style={{ width: "62%", height: "100%", background: t.primary, borderRadius: 1.5 }} />
            </div>
            <span style={{ fontSize: 10, color: t.fgMuted }}>9.6s</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div style={{ padding: "0 20px 90px", display: "flex", gap: 12, flexShrink: 0 }}>
        <button onClick={() => setScreen("practice")}
          style={{ flex: 1, height: 48, borderRadius: 16, background: t.secondary, border: "none", color: t.secondaryFg, fontSize: 14, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <RotateCcw size={15} />重新录音
        </button>
        <button onClick={() => setScreen("home")}
          style={{ flex: 1, height: 48, borderRadius: 16, background: t.primary, border: "none", color: t.primaryFg, fontSize: 14, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          完成<ChevronRight size={15} />
        </button>
      </div>
    </div>
  );

  // ─── HISTORY ────────────────────────────────────────────────────────────────

  const HistoryScreen = (
    <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", background: t.bg, fontFamily: t.font }}>
      <div style={{ padding: "16px 20px 14px", borderBottom: `1px solid ${t.divider}` }}>
        <h1 style={{ fontSize: 18, fontWeight: 700, color: t.fg, margin: 0 }}>练习历史</h1>
        <div style={{ fontSize: 12, color: t.fgMuted, marginTop: 2 }}>全部练习记录</div>
      </div>

      <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 12, paddingBottom: 90 }}>
        {HISTORY_DATA.map((h, i) => (
          <div key={i} style={{ background: t.card, borderRadius: 14, border: `1px solid ${t.cardBorder}`, padding: "14px 16px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 600, color: t.fg }}>{h.lesson}</div>
                <div style={{ fontSize: 11, color: t.fgMuted, marginTop: 2 }}>{h.date} &nbsp;·&nbsp; {h.duration}</div>
              </div>
              <ScoreRing score={h.score} size={52} color={scoreColor(h.score)} trackColor={t.divider} />
            </div>
            <div style={{ height: 4, borderRadius: 2, background: t.bgDim, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${(h.passed / h.total) * 100}%`, background: scoreColor(h.score), borderRadius: 2 }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5 }}>
              <span style={{ fontSize: 10, color: t.fgMuted }}>字符通过率</span>
              <span style={{ fontSize: 10, color: scoreColor(h.score), fontWeight: 600 }}>{h.passed}/{h.total} 字通过</span>
            </div>
          </div>
        ))}

        {/* Empty state placeholder */}
        <div style={{ padding: "20px", borderRadius: 14, background: t.card, border: `1px dashed ${t.cardBorder}`, textAlign: "center" }}>
          <div style={{ fontSize: 28, marginBottom: 8 }}>📚</div>
          <div style={{ fontSize: 13, color: t.fgMuted }}>更多记录将在练习后显示</div>
        </div>
      </div>
    </div>
  );

  // ─── SETTINGS ───────────────────────────────────────────────────────────────

  const SettingsScreen = (
    <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", background: t.bg, fontFamily: t.font }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", borderBottom: `1px solid ${t.divider}` }}>
        <button onClick={() => setScreen("home")}
          style={{ width: 32, height: 32, borderRadius: 16, background: t.card, border: `1px solid ${t.cardBorder}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <ChevronLeft size={16} color={t.fg} />
        </button>
        <div style={{ flex: 1, fontSize: 15, fontWeight: 700, color: t.fg }}>设置</div>
      </div>

      <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: 22, paddingBottom: 90 }}>
        {/* Theme */}
        <div>
          <div style={{ fontSize: 11, color: t.fgMuted, fontWeight: 600, letterSpacing: "0.1em", marginBottom: 10, textTransform: "uppercase" }}>外观主题</div>
          <div style={{ display: "flex", gap: 12 }}>
            {(["zhusha", "light"] as ThemeKey[]).map(tk => {
              const th = THEMES[tk];
              const sel = themeKey === tk;
              return (
                <div key={tk} onClick={() => setThemeKey(tk)}
                  style={{ flex: 1, padding: "14px", borderRadius: 14, cursor: "pointer", background: th.bg, border: `2px solid ${sel ? th.primary : th.cardBorder}`, boxShadow: sel ? `0 0 0 3px ${th.primary}22` : "none", transition: "all 0.18s" }}>
                  <div style={{ width: 22, height: 22, borderRadius: 11, background: th.primary, marginBottom: 8 }} />
                  <div style={{ fontSize: 13, fontWeight: 700, color: th.fg, fontFamily: th.font }}>{th.name}</div>
                  <div style={{ fontSize: 10, color: th.fgMuted, marginTop: 3, fontFamily: th.font }}>
                    {tk === "zhusha" ? "传统·文化·温暖" : "清晰·轻盈·专注"}
                  </div>
                  {sel && (
                    <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 4 }}>
                      <Check size={11} color={th.primary} />
                      <span style={{ fontSize: 10, color: th.primary, fontWeight: 600, fontFamily: th.font }}>当前</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Pass threshold */}
        <div>
          <div style={{ fontSize: 11, color: t.fgMuted, fontWeight: 600, letterSpacing: "0.1em", marginBottom: 10, textTransform: "uppercase" }}>通过分数线</div>
          <div style={{ background: t.card, borderRadius: 14, border: `1px solid ${t.cardBorder}`, padding: "16px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <span style={{ fontSize: 14, color: t.fg, fontWeight: 500 }}>
                当前：<span style={{ color: t.primary, fontWeight: 700 }}>{threshold}分</span>
              </span>
              <span style={{ fontSize: 11, color: t.fgMuted }}>满分 100</span>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {[50, 60, 70, 80, 90].map(v => (
                <button key={v} onClick={() => setThreshold(v)}
                  style={{ flex: 1, height: 38, borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer", background: threshold === v ? t.primary : t.secondary, color: threshold === v ? t.primaryFg : t.secondaryFg, border: "none", transition: "all 0.15s" }}>
                  {v}
                </button>
              ))}
            </div>
            <div style={{ marginTop: 12, fontSize: 11, color: t.fgMuted, lineHeight: 1.7 }}>
              初学者建议60分，进阶练习建议80分。
            </div>
          </div>
        </div>

        {/* Language */}
        <div>
          <div style={{ fontSize: 11, color: t.fgMuted, fontWeight: 600, letterSpacing: "0.1em", marginBottom: 10, textTransform: "uppercase" }}>练习语言</div>
          <div style={{ background: t.card, borderRadius: 14, border: `1px solid ${t.cardBorder}`, overflow: "hidden" }}>
            {[
              { lang: "普通话", sub: "Mandarin Chinese", active: true },
              { lang: "粤语", sub: "Cantonese", active: false },
              { lang: "English", sub: "英语 · 即将上线", active: false },
              { lang: "Français", sub: "法语 · 即将上线", active: false },
            ].map((item, i, arr) => (
              <div key={item.lang} style={{
                padding: "13px 16px", display: "flex", alignItems: "center", gap: 12,
                borderBottom: i < arr.length - 1 ? `1px solid ${t.divider}` : "none",
                opacity: item.active ? 1 : 0.5,
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 500, color: t.fg }}>{item.lang}</div>
                  <div style={{ fontSize: 11, color: t.fgMuted }}>{item.sub}</div>
                </div>
                {item.active
                  ? <Check size={16} color={t.primary} />
                  : <span style={{ fontSize: 10, color: t.fgMuted, padding: "2px 8px", borderRadius: 10, background: t.bgDim }}>即将</span>}
              </div>
            ))}
          </div>
        </div>

        {/* About */}
        <div style={{ background: t.card, borderRadius: 14, border: `1px solid ${t.cardBorder}`, padding: "16px" }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: t.fg }}>汉语练习 v1.0</div>
          <div style={{ fontSize: 12, color: t.fgMuted, marginTop: 8, lineHeight: 1.8 }}>
            基于AI发音评测的普通话练习应用，支持声调识别与逐字评分，帮助你系统提升汉语口语发音水平。未来将支持英语、法语等更多语言。
          </div>
        </div>
      </div>
    </div>
  );

  // ─── CHAR DETAIL OVERLAY ────────────────────────────────────────────────────

  const CharDetail = selectedChar && (
    <div style={{ position: "absolute", inset: 0, zIndex: 50, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div
        style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.42)" }}
        onClick={() => { setSelectedChar(null); setPlayState("none"); }}
      />
      <div style={{
        position: "relative", background: t.bg, borderRadius: "24px 24px 0 0",
        zIndex: 1, maxHeight: "74%", overflowY: "auto", fontFamily: t.font,
      }}>
        <div style={{ display: "flex", justifyContent: "center", padding: "10px 0" }}>
          <div style={{ width: 32, height: 4, borderRadius: 2, background: t.divider }} />
        </div>

        {/* Header */}
        <div style={{ padding: "8px 20px 16px", display: "flex", alignItems: "flex-start", justifyContent: "space-between", borderBottom: `1px solid ${t.divider}` }}>
          <div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
              <span style={{ fontSize: 52, fontWeight: 700, color: t.fg, lineHeight: 1 }}>{selectedChar.char}</span>
              <div>
                <div style={{ fontSize: 20, color: t.fgMuted, letterSpacing: "0.02em" }}>{selectedChar.pinyin}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 5 }}>
                  <ToneCurve tone={selectedChar.tone} color={scoreColor(selectedChar.score)} />
                  <span style={{ fontSize: 11, color: t.fgMuted }}>{TONE_LABEL[selectedChar.tone]}</span>
                </div>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
            <ScoreRing score={selectedChar.score} size={64} color={scoreColor(selectedChar.score)} trackColor={t.divider} />
            <span style={{ fontSize: 11, fontWeight: 700, color: scoreColor(selectedChar.score) }}>
              {selectedChar.score >= threshold ? "已通过" : "未通过"}
            </span>
          </div>
        </div>

        <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Tone comparison */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: t.fgMuted, marginBottom: 10 }}>声调对比</div>
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ flex: 1, padding: "12px 10px", borderRadius: 12, background: t.card, border: `1px solid ${t.cardBorder}`, textAlign: "center" }}>
                <div style={{ fontSize: 10, color: t.fgMuted, marginBottom: 8 }}>我的声调</div>
                <ToneCurve
                  tone={selectedChar.score < 60
                    ? (selectedChar.tone === 1 ? 4 : selectedChar.tone === 4 ? 2 : 1)
                    : selectedChar.tone}
                  color={t.fail}
                />
                <div style={{ fontSize: 10, color: t.fail, marginTop: 5 }}>偏差较大</div>
              </div>
              <div style={{ flex: 1, padding: "12px 10px", borderRadius: 12, background: t.passLight, border: `1px solid ${t.pass}25`, textAlign: "center" }}>
                <div style={{ fontSize: 10, color: t.fgMuted, marginBottom: 8 }}>标准声调</div>
                <ToneCurve tone={selectedChar.tone} color={t.pass} />
                <div style={{ fontSize: 10, color: t.pass, marginTop: 5 }}>{selectedChar.pinyin}</div>
              </div>
            </div>
          </div>

          {/* Audio comparison */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: t.fgMuted, marginBottom: 10 }}>音频对比</div>

            <div style={{ padding: "12px 14px", borderRadius: 12, background: t.card, border: `1px solid ${t.cardBorder}`, marginBottom: 10 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 7, height: 7, borderRadius: "50%", background: t.primary }} />
                  <span style={{ fontSize: 12, fontWeight: 500, color: t.fg }}>我的发音</span>
                  <span style={{ fontSize: 10, color: t.fgMuted }}>{selectedChar.score}分</span>
                </div>
                <button onClick={() => tryPlay("mine")}
                  style={{ width: 30, height: 30, borderRadius: 15, background: playState === "mine" ? t.primary : t.secondary, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Play size={12} color={playState === "mine" ? t.primaryFg : t.secondaryFg} />
                </button>
              </div>
              <FlexWave color={t.primary} height={36} active={playState === "mine"} />
            </div>

            <div style={{ padding: "12px 14px", borderRadius: 12, background: t.passLight, border: `1px solid ${t.pass}25` }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 7, height: 7, borderRadius: "50%", background: t.pass }} />
                  <span style={{ fontSize: 12, fontWeight: 500, color: t.fg }}>标准发音</span>
                  <span style={{ fontSize: 10, color: t.pass }}>100分</span>
                </div>
                <button onClick={() => tryPlay("std")}
                  style={{ width: 30, height: 30, borderRadius: 15, background: playState === "std" ? t.pass : t.passLight, border: `1px solid ${t.pass}40`, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Play size={12} color={playState === "std" ? "white" : t.pass} />
                </button>
              </div>
              <FlexWave color={t.pass} height={36} active={playState === "std"} />
            </div>
          </div>

          {/* Tip */}
          <div style={{ padding: "11px 14px", borderRadius: 12, background: t.secondary, fontSize: 12, color: t.secondaryFg, lineHeight: 1.75 }}>
            <span style={{ fontWeight: 700 }}>💡 发音提示</span>&nbsp;&nbsp;
            "{selectedChar.char}"（{selectedChar.pinyin}）为第{selectedChar.tone}声，{TONE_TIP[selectedChar.tone]}。建议多听标准音并反复跟读练习。
          </div>
        </div>
      </div>
    </div>
  );

  // ─── BOTTOM NAV ─────────────────────────────────────────────────────────────

  const BottomNav = isNavScreen && (
    <div style={{
      position: "absolute", bottom: 0, left: 0, right: 0, height: 80,
      background: t.card, borderTop: `1px solid ${t.divider}`,
      display: "flex", alignItems: "flex-start", paddingTop: 10, zIndex: 10,
      boxShadow: "0 -4px 20px rgba(0,0,0,0.06)",
    }}>
      {[
        { icon: <BookOpen size={21} />, label: "练习", val: "home" as Screen },
        { icon: <TrendingUp size={21} />, label: "历史", val: "history" as Screen },
        { icon: <SettingsIcon size={21} />, label: "设置", val: "settings" as Screen },
      ].map(item => {
        const active = screen === item.val;
        return (
          <div key={item.val} onClick={() => setScreen(item.val)}
            style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, cursor: "pointer", padding: "2px 0" }}>
            <div style={{ color: active ? t.primary : t.fgSubtle, display: "flex" }}>{item.icon}</div>
            <span style={{ fontSize: 10, color: active ? t.primary : t.fgSubtle, fontWeight: active ? 700 : 400 }}>
              {item.label}
            </span>
            {active && <div style={{ width: 16, height: 2, borderRadius: 1, background: t.primary }} />}
          </div>
        );
      })}
    </div>
  );

  // ─── RENDER ─────────────────────────────────────────────────────────────────

  const phoneH = typeof window !== "undefined" ? Math.min(844, window.innerHeight - 40) : 844;

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex", alignItems: "center", justifyContent: "center",
      background: pageBg, padding: "20px",
    }}>
      {/* Theme toggle */}
      <button
        onClick={() => setThemeKey(k => k === "zhusha" ? "light" : "zhusha")}
        style={{
          position: "fixed", top: 20, right: 20, zIndex: 200,
          background: t.card, border: `1px solid ${t.cardBorder}`, borderRadius: 24,
          padding: "8px 16px", display: "flex", alignItems: "center", gap: 8,
          cursor: "pointer", fontFamily: t.font, color: t.fg, fontSize: 12, fontWeight: 500,
          boxShadow: "0 4px 24px rgba(0,0,0,0.35)",
        }}>
        <div style={{ width: 10, height: 10, borderRadius: "50%", background: t.primary, flexShrink: 0 }} />
        {t.name}
        <span style={{ color: t.fgMuted, fontSize: 10 }}>切换</span>
      </button>

      {/* Phone */}
      <div style={{
        width: 390, height: phoneH,
        borderRadius: 52, overflow: "hidden", position: "relative",
        background: t.bg, fontFamily: t.font,
        boxShadow: "0 50px 120px rgba(0,0,0,0.75), 0 0 0 1px rgba(255,255,255,0.07)",
        display: "flex", flexDirection: "column",
      }}>
        {/* Status bar */}
        <div style={{
          height: 50, flexShrink: 0, background: t.bg,
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "0 26px", paddingTop: 10, position: "relative",
        }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: t.fg }}>9:41</span>
          <div style={{
            position: "absolute", left: "50%", top: 8,
            transform: "translateX(-50%)",
            width: 120, height: 30, borderRadius: 20, background: "#000",
          }} />
          <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
            <svg width={17} height={12} viewBox="0 0 17 12" fill={t.fg} opacity={0.75}>
              <rect x={0} y={5} width={3} height={7} rx={0.5} />
              <rect x={4.5} y={3} width={3} height={9} rx={0.5} />
              <rect x={9} y={1} width={3} height={11} rx={0.5} />
              <rect x={13.5} y={0} width={3} height={12} rx={0.5} />
            </svg>
            <svg width={25} height={12} viewBox="0 0 25 12" fill="none" opacity={0.75}>
              <rect x={0.5} y={0.5} width={21} height={11} rx={3} stroke={t.fg} />
              <rect x={2} y={2} width={16} height={8} rx={2} fill={t.fg} />
              <path d="M23 4v4a2 2 0 000-4z" fill={t.fg} />
            </svg>
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column", position: "relative" }}>
          {screen === "home" && HomeScreen}
          {screen === "practice" && PracticeScreen}
          {screen === "recording" && RecordingScreen}
          {screen === "results" && ResultsScreen}
          {screen === "history" && HistoryScreen}
          {screen === "settings" && SettingsScreen}
          {BottomNav}
          {CharDetail}
        </div>
      </div>
    </div>
  );
}
