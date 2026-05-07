import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { storage } from "./storage";

const F = n => Math.round(n).toLocaleString("ko-KR");
const M = n => {
  if (n >= 100000000) return (n / 100000000).toFixed(1) + "억";
  if (n >= 10000000) return (n / 10000).toFixed(0) + "만";
  return F(n);
};

const INCOME_TYPES = [
  { key: "dividend", label: "배당금", icon: "📊", color: "#10b981" },
  { key: "interest", label: "이자", icon: "🏦", color: "#6366f1" },
  { key: "side", label: "부업", icon: "💼", color: "#f59e0b" },
  { key: "online", label: "온라인", icon: "🌐", color: "#ec4899" },
  { key: "rental", label: "임대/리츠", icon: "🏠", color: "#8b5cf6" },
  { key: "other", label: "기타", icon: "💎", color: "#06b6d4" },
];

const PHASES = [
  { id: "p1", title: "시드머니 구축", period: "1~12개월", color: "#6366f1", targetIncome: 300000, targetAssets: 20000000,
    desc: "투자 기반을 다지고 지출을 최적화하여 매월 투자 가능 금액을 극대화합니다.",
    missions: [
      { id: "m1", text: "비상금 500만 원 확보", cat: "안전망", done: false },
      { id: "m2", text: "고정비 월 30만 원 이상 절감", cat: "절감", done: false },
      { id: "m3", text: "교육비 필수/선택 분리, 20% 절감", cat: "절감", done: false },
      { id: "m4", text: "잔여금 자동이체 → 투자계좌", cat: "시스템", done: false },
      { id: "m5", text: "ISA 연 2,000만 원 한도 채우기", cat: "절세", done: false },
      { id: "m6", text: "연금저축 연 600만 원 한도 채우기", cat: "절세", done: false },
      { id: "m7", text: "배당 ETF 포트폴리오 설계", cat: "투자", done: false },
      { id: "m8", text: "금융 공부 루틴: 주 3회 이상", cat: "역량", done: false },
    ]},
  { id: "p2", title: "수입원 다각화", period: "12~24개월", color: "#10b981", targetIncome: 1500000, targetAssets: 50000000,
    desc: "투자 수익을 키우면서 부업·온라인 수입 등 추가 현금흐름을 만듭니다.",
    missions: [
      { id: "m9", text: "부업 수입원 1개 확보 → 월 100만+", cat: "부업", done: false },
      { id: "m10", text: "온라인 수익 채널 개설", cat: "온라인", done: false },
      { id: "m11", text: "월 배당 20만 원+ 달성", cat: "투자", done: false },
      { id: "m12", text: "미국주식 27년 만기 후 재투자", cat: "투자", done: false },
      { id: "m13", text: "연금DC 배당주 비중 35%+", cat: "투자", done: false },
      { id: "m14", text: "본업 연봉 인상 or 이직", cat: "본업", done: false },
      { id: "m15", text: "리츠/부동산 소액 투자 시작", cat: "투자", done: false },
    ]},
  { id: "p3", title: "현금흐름 가속", period: "24~36개월", color: "#f59e0b", targetIncome: 3000000, targetAssets: 100000000,
    desc: "복리 효과와 다중 수입원으로 현금흐름을 급격히 끌어올립니다.",
    missions: [
      { id: "m16", text: "금융자산 1억 원 돌파", cat: "자산", done: false },
      { id: "m17", text: "배당+이자 월 40만 원+ 달성", cat: "투자", done: false },
      { id: "m18", text: "부업 수입 월 200만 원+ 안정화", cat: "부업", done: false },
      { id: "m19", text: "온라인 수입 월 50만 원+", cat: "온라인", done: false },
      { id: "m20", text: "리츠/임대 월 10만 원+", cat: "투자", done: false },
      { id: "m21", text: "전체 지출 월 600만 원 이하", cat: "절감", done: false },
    ]},
  { id: "p4", title: "재정 자유 달성", period: "36~60개월", color: "#ef4444", targetIncome: 5000000, targetAssets: 200000000,
    desc: "월급 없이도 생활이 가능한 수준의 금융소득을 완성합니다.",
    missions: [
      { id: "m22", text: "금융자산 2억 원+ 달성", cat: "자산", done: false },
      { id: "m23", text: "배당+이자 월 80만 원+", cat: "투자", done: false },
      { id: "m24", text: "부업+온라인 월 300만 원+ 안정화", cat: "부업", done: false },
      { id: "m25", text: "리츠/부동산 월 50만 원+", cat: "투자", done: false },
      { id: "m26", text: "금융소득 합산 월 500만 원 달성 🎉", cat: "목표", done: false },
      { id: "m27", text: "수입원 5개 이상 다각화 완료", cat: "안정성", done: false },
    ]},
];

const MONTHLY_TASKS = [
  "이번 달 금융소득 합산 기록",
  "투자 포트폴리오 평가액 업데이트",
  "배당금/이자 입금 확인 및 재투자",
  "잔여금 → 투자 계좌 이체",
  "부업/온라인 수입 확인",
  "지출 항목별 예산 대비 점검",
  "다음 달 투자·미션 계획 수립",
  "목표 대비 진행률 → 전략 수정",
];

const DEFAULT = {
  goal: 5000000,
  financialIncome: { dividend: 50000, interest: 57399, side: 0, online: 0, rental: 0, other: 0 },
  salary: 8705310,
  expenses: { fixed: 2327721, donation: 835855, education: 2735726, card: 524997, living: 1035136 },
  accounts: [
    { name: "미래 연금DC", value: 3319000 },
    { name: "미국주식 (쏙/키움)", value: 2023000, note: "~27년4월 유지" },
    { name: "키움 연금저축", value: 536000 },
    { name: "키움 ISA", value: 445000 },
  ],
  phases: PHASES,
  monthlyTasks: MONTHLY_TASKS.map((t, i) => ({ id: i, text: t, done: false })),
  lastChecklistMonth: "",
  logs: [],
  currentLogMonth: new Date().toISOString().slice(0, 7),
};

/* ═══ COMPONENTS ═══ */

function Ring({ pct, size = 72, sw = 6, color = "#6366f1" }) {
  const r = (size - sw) / 2, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={sw} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={sw}
        strokeDasharray={c} strokeDashoffset={c - (Math.min(pct,100)/100)*c}
        strokeLinecap="round" style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(.4,0,.2,1)" }} />
    </svg>
  );
}

function Bar({ pct, color, h = 6 }) {
  return (
    <div style={{ height: h, background: "rgba(255,255,255,0.07)", borderRadius: 99, overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${Math.min(pct,100)}%`, background: color, borderRadius: 99, transition: "width 0.5s ease" }} />
    </div>
  );
}

function Card({ children, accent, bg, style: s, onClick }) {
  return (
    <div onClick={onClick} style={{
      background: bg || "rgba(255,255,255,0.03)",
      border: `1px solid ${accent || "rgba(255,255,255,0.07)"}`,
      borderRadius: 18, padding: "18px 20px", marginBottom: 14,
      cursor: onClick ? "pointer" : "default",
      WebkitTapHighlightColor: "transparent",
      ...s,
    }}>{children}</div>
  );
}

function CheckItem({ done, color, text, sub, onToggle }) {
  return (
    <div onClick={onToggle} style={{
      display: "flex", alignItems: "flex-start", gap: 14,
      padding: "16px 18px", borderRadius: 14, marginBottom: 8,
      background: done ? `${color}0c` : "rgba(255,255,255,0.02)",
      border: `1px solid ${done ? `${color}28` : "rgba(255,255,255,0.05)"}`,
      cursor: "pointer", minHeight: 48,
      WebkitTapHighlightColor: "transparent",
      transition: "background 0.15s, border-color 0.15s",
    }}>
      <div style={{
        width: 26, height: 26, borderRadius: 8, flexShrink: 0, marginTop: 1,
        background: done ? color : "transparent",
        border: `2.5px solid ${done ? color : "#4b5563"}`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 14, color: "#fff", fontWeight: 700,
        transition: "all 0.15s",
      }}>{done && "✓"}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 15, fontWeight: 600, lineHeight: 1.5,
          color: done ? color : "#e5e7eb",
          textDecoration: done ? "line-through" : "none",
          opacity: done ? 0.65 : 1,
        }}>{text}</div>
        {sub && (
          <span style={{
            fontSize: 11, fontWeight: 600, marginTop: 5, display: "inline-block",
            padding: "3px 10px", borderRadius: 99,
            background: `${color}12`, color: `${color}cc`,
          }}>{sub}</span>
        )}
      </div>
    </div>
  );
}

/* ═══ MAIN APP ═══ */
export default function App() {
  const [data, setData] = useState(DEFAULT);
  const [tab, setTab] = useState("home");
  const [ready, setReady] = useState(false);
  const [editIncome, setEditIncome] = useState(null);
  const [editVal, setEditVal] = useState("");
  const [showSim, setShowSim] = useState(false);
  const [logFields, setLogFields] = useState({ dividend: "", interest: "", side: "", online: "", rental: "", other: "", assets: "", note: "" });
  const scrollRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const r = await storage.get("ff-v2");
        if (r?.value) setData(JSON.parse(r.value));
      } catch {}
      setReady(true);
    })();
  }, []);

  const save = useCallback(async d => {
    setData(d);
    try { await storage.set("ff-v2", JSON.stringify(d)); } catch {}
  }, []);

  // Tab change → scroll to top
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [tab]);

  const totalFin = useMemo(() => Object.values(data.financialIncome).reduce((s, v) => s + v, 0), [data.financialIncome]);
  const totalAssets = useMemo(() => data.accounts.reduce((s, a) => s + a.value, 0), [data.accounts]);
  const totalExp = useMemo(() => Object.values(data.expenses).reduce((s, v) => s + v, 0), [data.expenses]);
  const goalPct = (totalFin / data.goal) * 100;
  const savings = data.salary + totalFin - totalExp;

  const curPhase = useMemo(() => {
    for (let i = data.phases.length - 1; i >= 0; i--) {
      if (totalFin >= data.phases[i].targetIncome) return i;
    }
    return 0;
  }, [totalFin, data.phases]);

  const simData = useMemo(() => {
    let assets = totalAssets, side = data.financialIncome.side + data.financialIncome.online;
    const invest = Math.max(savings, 0);
    const proj = [];
    for (let m = 0; m <= 60; m++) {
      const div = Math.round(assets * 0.04 / 12);
      proj.push({ month: m, assets: Math.round(assets), fin: div + data.financialIncome.interest + side + data.financialIncome.rental });
      assets = assets * (1 + 0.07/12) + invest;
      if (m > 0 && m % 6 === 0 && side < 3000000) side += 50000;
    }
    return proj;
  }, [totalAssets, savings, data.financialIncome]);

  const goalMonth = useMemo(() => simData.findIndex(d => d.fin >= data.goal), [simData, data.goal]);

  useEffect(() => {
    const mo = new Date().toISOString().slice(0, 7);
    if (data.lastChecklistMonth && data.lastChecklistMonth !== mo) {
      save({ ...data, monthlyTasks: data.monthlyTasks.map(t => ({ ...t, done: false })), lastChecklistMonth: mo });
    } else if (!data.lastChecklistMonth) save({ ...data, lastChecklistMonth: mo });
  }, []);

  const updateFin = (key, val) => {
    const n = parseInt(String(val).replace(/,/g, "")) || 0;
    save({ ...data, financialIncome: { ...data.financialIncome, [key]: n } });
    setEditIncome(null);
  };

  const togMission = (pid, mid) => save({
    ...data,
    phases: data.phases.map(p => p.id === pid ? { ...p, missions: p.missions.map(m => m.id === mid ? { ...m, done: !m.done } : m) } : p),
  });

  const togTask = id => save({ ...data, monthlyTasks: data.monthlyTasks.map(t => t.id === id ? { ...t, done: !t.done } : t) });

  const addLog = () => {
    const entry = {};
    INCOME_TYPES.forEach(t => { entry[t.key] = parseInt((logFields[t.key]||"0").replace(/,/g,""))||0; });
    const tot = Object.values(entry).reduce((s,v)=>s+v,0);
    const ast = parseInt((logFields.assets||"0").replace(/,/g,""))||totalAssets;
    save({
      ...data,
      logs: [...data.logs, { month: data.currentLogMonth, ...entry, totalFinIncome: tot, assets: ast, note: logFields.note, date: new Date().toISOString() }],
      financialIncome: entry,
      accounts: data.accounts.map((a,i)=>i===0?{...a,value:ast}:a),
    });
    setLogFields({ dividend:"",interest:"",side:"",online:"",rental:"",other:"",assets:"",note:"" });
  };

  if (!ready) return <div style={{ display:"flex", justifyContent:"center", alignItems:"center", minHeight:"100vh", background:"#080a11", color:"#6b7280", fontFamily:"sans-serif", fontSize: 16 }}>불러오는 중...</div>;

  const chkDone = data.monthlyTasks.filter(t=>t.done).length;
  const allM = data.phases.reduce((s,p)=>s+p.missions.length,0);
  const doneM = data.phases.reduce((s,p)=>s+p.missions.filter(m=>m.done).length,0);

  const tabs = [
    { key:"home", label:"홈", icon:"◉" },
    { key:"income", label:"수입원", icon:"◈" },
    { key:"plan", label:"로드맵", icon:"◆" },
    { key:"check", label:"점검", icon:"◇" },
    { key:"log", label:"기록", icon:"▣" },
  ];

  const inputStyle = {
    width:"100%", padding:"14px 16px", fontSize:16, boxSizing:"border-box",
    background:"rgba(0,0,0,0.4)", border:"1px solid rgba(255,255,255,0.1)",
    borderRadius:12, color:"#e5e7eb", outline:"none",
    WebkitAppearance:"none",
  };

  return (
    <div ref={scrollRef} style={{
      fontFamily:"'Pretendard','Noto Sans KR',-apple-system,system-ui,sans-serif",
      maxWidth: 480, margin:"0 auto",
      background:"#080a11",
      minHeight:"100vh", minHeight:"100dvh",
      color:"#e5e7eb",
      overflowY:"auto",
      WebkitOverflowScrolling:"touch",
    }}>
      <style>{`
        @import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css');
        *{-webkit-tap-highlight-color:transparent;box-sizing:border-box}
        ::-webkit-scrollbar{display:none}
        html{-webkit-text-size-adjust:100%}
        input{font-family:inherit}
        @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
        .fu{animation:fadeUp .4s ease both}
      `}</style>

      {/* ═══ HEADER ═══ */}
      <div style={{
        padding:"env(safe-area-inset-top, 20px) 24px 24px",
        paddingTop:`calc(env(safe-area-inset-top, 20px) + 16px)`,
        background:"linear-gradient(165deg, rgba(79,70,229,0.14) 0%, rgba(16,185,129,0.07) 50%, transparent 100%)",
        borderBottom:"1px solid rgba(255,255,255,0.05)",
      }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
          <div>
            <div style={{ fontSize:11, letterSpacing:4, color:"#818cf8", textTransform:"uppercase", fontWeight:700, marginBottom:8 }}>
              FINANCIAL FREEDOM
            </div>
            <h1 style={{ fontSize:22, fontWeight:900, margin:0, color:"#f9fafb", lineHeight:1.35 }}>
              금융소득으로<br/>
              <span style={{ color:"#a78bfa" }}>월 500만원</span> 만들기
            </h1>
          </div>
          <div style={{ position:"relative", display:"flex", alignItems:"center", justifyContent:"center" }}>
            <Ring pct={goalPct} color={goalPct>=100?"#10b981":"#818cf8"} />
            <div style={{ position:"absolute", textAlign:"center" }}>
              <div style={{ fontSize:16, fontWeight:900, color: goalPct>=100?"#34d399":"#c4b5fd" }}>{goalPct.toFixed(0)}%</div>
              <div style={{ fontSize:10, color:"#6b7280", fontWeight:500 }}>달성률</div>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginTop:20 }}>
          <div style={{ background:"rgba(16,185,129,0.08)", border:"1px solid rgba(16,185,129,0.18)", borderRadius:14, padding:"14px 16px" }}>
            <div style={{ fontSize:12, color:"#6ee7b7", fontWeight:600, marginBottom:4 }}>현재 금융소득</div>
            <div style={{ fontSize:22, fontWeight:900, color:"#34d399", letterSpacing:-0.5 }}>
              {F(totalFin)}<span style={{ fontSize:13, fontWeight:500, color:"#6ee7b7" }}>원</span>
            </div>
          </div>
          <div style={{ background:"rgba(239,68,68,0.08)", border:"1px solid rgba(239,68,68,0.18)", borderRadius:14, padding:"14px 16px" }}>
            <div style={{ fontSize:12, color:"#fca5a5", fontWeight:600, marginBottom:4 }}>남은 갭</div>
            <div style={{ fontSize:22, fontWeight:900, color:"#f87171", letterSpacing:-0.5 }}>
              {F(data.goal - totalFin)}<span style={{ fontSize:13, fontWeight:500, color:"#fca5a5" }}>원</span>
            </div>
          </div>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, marginTop:12 }}>
          {[
            { l:"총 금융자산", v:F(totalAssets)+"원", c:"#94a3b8" },
            { l:"월 저축가능", v:F(savings)+"원", c:"#fbbf24" },
            { l:"예상 달성", v: goalMonth>0?`${goalMonth}개월 후`:goalMonth===0?"달성!":"60개월+", c:"#a78bfa" },
          ].map((d,i)=>(
            <div key={i} style={{ textAlign:"center", padding:"10px 0" }}>
              <div style={{ fontSize:11, color:"#4b5563", fontWeight:500 }}>{d.l}</div>
              <div style={{ fontSize:14, fontWeight:800, color:d.c, marginTop:3 }}>{d.v}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ═══ CONTENT ═══ */}
      <div style={{ padding:"20px 20px 100px" }} className="fu" key={tab}>

        {/* HOME */}
        {tab==="home" && <>
          {/* Income Composition */}
          <Card>
            <div style={{ fontSize:16, fontWeight:800, marginBottom:16, color:"#d1d5db" }}>금융소득 구성</div>
            {INCOME_TYPES.map(t => {
              const v = data.financialIncome[t.key];
              const p = totalFin>0?(v/totalFin)*100:0;
              return (
                <div key={t.key} style={{ marginBottom:14 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", fontSize:14, marginBottom:5 }}>
                    <span style={{ color:"#9ca3af", fontWeight:500 }}>{t.icon} {t.label}</span>
                    <span style={{ color: v>0?"#e5e7eb":"#374151", fontWeight:700 }}>
                      {v>0?F(v)+"원":"—"}
                      {v>0 && <span style={{ color:"#6b7280", fontSize:12, fontWeight:500 }}> ({p.toFixed(0)}%)</span>}
                    </span>
                  </div>
                  <Bar pct={(v/data.goal)*100} color={t.color} />
                </div>
              );
            })}
          </Card>

          {/* Current Phase */}
          {(()=>{
            const ph = data.phases[curPhase];
            const d = ph.missions.filter(m=>m.done).length;
            return (
              <Card accent={`${ph.color}30`} bg={`${ph.color}08`}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                  <div style={{ fontSize:16, fontWeight:800, color:ph.color }}>{ph.title}</div>
                  <div style={{ fontSize:13, color:"#6b7280", fontWeight:500 }}>{ph.period}</div>
                </div>
                <div style={{ fontSize:14, color:"#9ca3af", lineHeight:1.65, marginBottom:12 }}>{ph.desc}</div>
                <Bar pct={(d/ph.missions.length)*100} color={ph.color} h={7} />
                <div style={{ fontSize:13, color:"#6b7280", marginTop:6, textAlign:"right" }}>
                  미션 {d}/{ph.missions.length} · 목표 월 {F(ph.targetIncome)}원
                </div>
              </Card>
            );
          })()}

          {/* Simulation */}
          <Card onClick={()=>setShowSim(!showSim)} style={{ cursor:"pointer" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div style={{ fontSize:16, fontWeight:800, color:"#d1d5db" }}>📈 성장 시뮬레이션</div>
              <span style={{ fontSize:13, color:"#6b7280", fontWeight:600 }}>{showSim?"접기 ▲":"펼치기 ▼"}</span>
            </div>
            {showSim && (
              <div style={{ marginTop:16 }}>
                <div style={{ fontSize:13, color:"#6b7280", marginBottom:14 }}>연 수익률 7%, 배당률 4% 기준</div>
                {[12,24,36,48,60].map(m => {
                  const d = simData[m];
                  if (!d) return null;
                  const p = (d.fin/data.goal)*100;
                  return (
                    <div key={m} style={{ marginBottom:14 }}>
                      <div style={{ display:"flex", justifyContent:"space-between", fontSize:14, marginBottom:5 }}>
                        <span style={{ color:"#9ca3af", fontWeight:600 }}>{m}개월 후</span>
                        <span style={{ display:"flex", gap:8, alignItems:"center" }}>
                          <span style={{ color:"#d1d5db", fontWeight:600 }}>자산 {M(d.assets)}</span>
                          <span style={{ color: d.fin>=data.goal?"#34d399":"#fbbf24", fontWeight:800 }}>{F(d.fin)}원</span>
                        </span>
                      </div>
                      <Bar pct={p} color={d.fin>=data.goal?"#10b981":"#6366f1"} />
                    </div>
                  );
                })}
                <div style={{
                  marginTop:16, padding:"14px 16px", borderRadius:12,
                  background: goalMonth>0&&goalMonth<=60?"rgba(16,185,129,0.1)":"rgba(245,158,11,0.1)",
                  border:`1px solid ${goalMonth>0&&goalMonth<=60?"rgba(16,185,129,0.2)":"rgba(245,158,11,0.2)"}`,
                }}>
                  <div style={{ fontSize:14, fontWeight:700, lineHeight:1.5, color: goalMonth>0&&goalMonth<=60?"#34d399":"#fbbf24" }}>
                    {goalMonth>0&&goalMonth<=60
                      ?`🎯 약 ${goalMonth}개월 후 (${Math.floor(goalMonth/12)}년 ${goalMonth%12}개월) 달성 예상`
                      :"⏳ 부업 수입 확보 시 달성 시점이 크게 앞당겨집니다"}
                  </div>
                </div>
              </div>
            )}
          </Card>

          {/* Monthly status */}
          <Card onClick={()=>setTab("check")} style={{ cursor:"pointer" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
              <div style={{ fontSize:16, fontWeight:800, color:"#d1d5db" }}>이달의 점검</div>
              <div style={{ fontSize:14, fontWeight:800, color:"#818cf8" }}>{chkDone}/{data.monthlyTasks.length}</div>
            </div>
            <Bar pct={(chkDone/data.monthlyTasks.length)*100} color="#818cf8" />
          </Card>
        </>}

        {/* INCOME */}
        {tab==="income" && <>
          <div style={{ fontSize:18, fontWeight:900, color:"#f3f4f6", marginBottom:4 }}>수입원 관리</div>
          <div style={{ fontSize:14, color:"#6b7280", marginBottom:20 }}>각 항목을 탭하면 금액을 수정할 수 있어요</div>

          {INCOME_TYPES.map(t => {
            const v = data.financialIncome[t.key];
            const isEdit = editIncome===t.key;
            return (
              <Card key={t.key} accent={v>0?`${t.color}28`:undefined}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:14 }}>
                    <div style={{
                      width:44, height:44, borderRadius:12,
                      background:`${t.color}15`, display:"flex", alignItems:"center", justifyContent:"center",
                      fontSize:20,
                    }}>{t.icon}</div>
                    <div>
                      <div style={{ fontSize:15, fontWeight:700, color:"#e5e7eb" }}>{t.label}</div>
                      <div style={{ fontSize:12, color:"#4b5563", marginTop:2 }}>목표의 {((v/data.goal)*100).toFixed(1)}%</div>
                    </div>
                  </div>
                  {isEdit ? (
                    <input autoFocus value={editVal}
                      onChange={e=>setEditVal(e.target.value)}
                      onBlur={()=>updateFin(t.key,editVal)}
                      onKeyDown={e=>e.key==="Enter"&&updateFin(t.key,editVal)}
                      style={{
                        width:130, padding:"10px 14px", fontSize:18, fontWeight:800, textAlign:"right",
                        background:"rgba(0,0,0,0.5)", border:`2px solid ${t.color}`,
                        borderRadius:10, color:t.color, outline:"none",
                      }}
                    />
                  ) : (
                    <div onClick={()=>{setEditIncome(t.key);setEditVal(String(v))}}
                      style={{ fontSize:20, fontWeight:900, color:v>0?t.color:"#374151", cursor:"pointer", padding:"6px 0" }}>
                      {v>0?F(v):"0"}<span style={{ fontSize:13, fontWeight:500, color:"#6b7280" }}>원</span>
                    </div>
                  )}
                </div>
                <div style={{ marginTop:12 }}><Bar pct={(v/data.goal)*100} color={t.color} h={5} /></div>
              </Card>
            );
          })}

          {/* Total */}
          <Card bg="rgba(79,70,229,0.08)" accent="rgba(79,70,229,0.25)">
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <span style={{ fontSize:16, fontWeight:800, color:"#c4b5fd" }}>금융소득 합계</span>
              <span style={{ fontSize:24, fontWeight:900, color:"#a78bfa" }}>{F(totalFin)}<span style={{ fontSize:14, color:"#7c3aed" }}>원</span></span>
            </div>
            <div style={{ marginTop:10 }}>
              <Bar pct={goalPct} color="#7c3aed" h={7} />
              <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, color:"#6b7280", marginTop:5 }}>
                <span>현재</span><span>목표 {F(data.goal)}원</span>
              </div>
            </div>
          </Card>

          {/* Accounts */}
          <div style={{ fontSize:16, fontWeight:800, color:"#d1d5db", marginTop:24, marginBottom:12 }}>투자 계좌</div>
          {data.accounts.map((a,i)=>(
            <Card key={i}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div>
                  <div style={{ fontSize:15, fontWeight:700, color:"#e5e7eb" }}>{a.name}</div>
                  {a.note && <div style={{ fontSize:12, color:"#f59e0b", marginTop:3 }}>{a.note}</div>}
                </div>
                <div style={{ fontSize:18, fontWeight:900, color:"#34d399" }}>{F(a.value)}<span style={{ fontSize:12, color:"#6b7280" }}>원</span></div>
              </div>
            </Card>
          ))}
          <Card bg="rgba(16,185,129,0.06)" accent="rgba(16,185,129,0.18)">
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <span style={{ fontSize:15, fontWeight:800, color:"#6ee7b7" }}>총 금융자산</span>
              <span style={{ fontSize:20, fontWeight:900, color:"#34d399" }}>{F(totalAssets)}원</span>
            </div>
          </Card>
        </>}

        {/* PLAN */}
        {tab==="plan" && <>
          <div style={{ fontSize:18, fontWeight:900, color:"#f3f4f6", marginBottom:4 }}>4단계 로드맵</div>
          <div style={{ fontSize:14, color:"#6b7280", marginBottom:8 }}>미션 {doneM}/{allM} 완료</div>
          <Bar pct={(doneM/allM)*100} color="#7c3aed" h={5} />

          {data.phases.map((ph,pi)=>{
            const d = ph.missions.filter(m=>m.done).length;
            const isCur = pi===curPhase;
            return (
              <div key={ph.id} style={{ marginTop:28 }}>
                <div style={{
                  display:"flex", justifyContent:"space-between", alignItems:"center",
                  marginBottom:14, paddingBottom:12,
                  borderBottom:`2.5px solid ${ph.color}${isCur?"55":"20"}`,
                }}>
                  <div>
                    <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                      <span style={{ fontSize:17, fontWeight:900, color:ph.color }}>{ph.title}</span>
                      {isCur && <span style={{
                        fontSize:10, fontWeight:700, padding:"3px 10px", borderRadius:99,
                        background:`${ph.color}20`, color:ph.color, animation:"pulse 2s infinite",
                      }}>현재</span>}
                    </div>
                    <div style={{ fontSize:13, color:"#6b7280", marginTop:4 }}>
                      {ph.period} · 소득 월 {F(ph.targetIncome)}원
                    </div>
                  </div>
                  <div style={{
                    padding:"6px 14px", borderRadius:99, fontSize:14, fontWeight:800,
                    background:`${ph.color}15`, color:ph.color,
                  }}>{d}/{ph.missions.length}</div>
                </div>

                {ph.missions.map(m=>(
                  <CheckItem key={m.id} done={m.done} color={ph.color}
                    text={m.text} sub={m.cat}
                    onToggle={()=>togMission(ph.id,m.id)} />
                ))}
              </div>
            );
          })}
        </>}

        {/* CHECK */}
        {tab==="check" && <>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
            <div>
              <div style={{ fontSize:18, fontWeight:900, color:"#f3f4f6" }}>월간 점검</div>
              <div style={{ fontSize:14, color:"#6b7280", marginTop:2 }}>매월 아래 항목을 체크하세요</div>
            </div>
            <button onClick={()=>save({...data,monthlyTasks:data.monthlyTasks.map(t=>({...t,done:false}))})}
              style={{
                padding:"10px 18px", fontSize:13, fontWeight:700, cursor:"pointer",
                background:"rgba(99,102,241,0.15)", color:"#a5b4fc",
                border:"1px solid rgba(99,102,241,0.3)", borderRadius:10,
              }}>리셋</button>
          </div>

          <div style={{ marginBottom:20, marginTop:12 }}>
            <Bar pct={(chkDone/data.monthlyTasks.length)*100} color="#818cf8" h={7} />
            <div style={{ fontSize:13, color:"#6b7280", marginTop:6, textAlign:"right", fontWeight:600 }}>{chkDone}/{data.monthlyTasks.length} 완료</div>
          </div>

          {data.monthlyTasks.map(t=>(
            <CheckItem key={t.id} done={t.done} color="#6366f1" text={t.text} onToggle={()=>togTask(t.id)} />
          ))}

          <Card bg="rgba(245,158,11,0.06)" accent="rgba(245,158,11,0.18)" style={{ marginTop:24 }}>
            <div style={{ fontSize:14, fontWeight:800, color:"#fbbf24", marginBottom:10 }}>💡 이달의 포커스</div>
            <div style={{ fontSize:14, color:"#d1d5db", lineHeight:1.75 }}>
              {totalFin<300000
                ?"현재 금융소득이 월 30만 원 미만입니다. 잔여금을 배당 ETF에 꾸준히 투자하고, 부업 수입원 1개를 확보하는 것이 가장 시급합니다."
                :totalFin<1500000
                ?"좋은 흐름입니다! 부업 수입을 안정화하고, 배당 포트폴리오를 꾸준히 키워가세요."
                :totalFin<3000000
                ?"절반을 넘었습니다! 기존 수입원을 안정화하면서 리츠/부동산 수입을 추가하세요."
                :"목표가 눈앞입니다! 수입원 다각화와 자산 확대에 집중하세요."}
            </div>
          </Card>
        </>}

        {/* LOG */}
        {tab==="log" && <>
          <div style={{ fontSize:18, fontWeight:900, color:"#f3f4f6", marginBottom:4 }}>실적 기록</div>
          <div style={{ fontSize:14, color:"#6b7280", marginBottom:20 }}>매월 금융소득을 기록하세요</div>

          <Card>
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:13, color:"#6b7280", display:"block", marginBottom:6, fontWeight:600 }}>기록 월</label>
              <input type="month" value={data.currentLogMonth}
                onChange={e=>save({...data,currentLogMonth:e.target.value})}
                style={inputStyle} />
            </div>

            <div style={{ fontSize:14, fontWeight:700, color:"#d1d5db", marginBottom:12 }}>금융소득 입력</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              {INCOME_TYPES.map(t=>(
                <div key={t.key} style={{ marginBottom:6 }}>
                  <label style={{ fontSize:12, color:"#6b7280", display:"block", marginBottom:5, fontWeight:600 }}>{t.icon} {t.label}</label>
                  <input placeholder="0" value={logFields[t.key]}
                    onChange={e=>setLogFields(f=>({...f,[t.key]:e.target.value}))}
                    style={{...inputStyle, color:t.color}} />
                </div>
              ))}
            </div>

            <div style={{ marginTop:8, marginBottom:6 }}>
              <label style={{ fontSize:13, color:"#6b7280", display:"block", marginBottom:6, fontWeight:600 }}>금융자산 총액</label>
              <input placeholder={F(totalAssets)} value={logFields.assets}
                onChange={e=>setLogFields(f=>({...f,assets:e.target.value}))}
                style={{...inputStyle, color:"#818cf8"}} />
            </div>
            <div style={{ marginTop:8, marginBottom:14 }}>
              <label style={{ fontSize:13, color:"#6b7280", display:"block", marginBottom:6, fontWeight:600 }}>메모</label>
              <input placeholder="이달 특이사항..." value={logFields.note}
                onChange={e=>setLogFields(f=>({...f,note:e.target.value}))}
                style={inputStyle} />
            </div>

            <button onClick={addLog} style={{
              width:"100%", padding:"16px", fontSize:16, fontWeight:800, cursor:"pointer",
              background:"linear-gradient(135deg,#4f46e5,#7c3aed)",
              color:"#fff", border:"none", borderRadius:14,
            }}>기록 저장</button>
          </Card>

          {data.logs.length===0 ? (
            <div style={{ textAlign:"center", padding:48, color:"#374151", fontSize:15 }}>아직 기록이 없습니다.</div>
          ) : <>
            <div style={{ fontSize:16, fontWeight:800, color:"#d1d5db", marginTop:24, marginBottom:12 }}>기록 히스토리</div>
            {[...data.logs].reverse().map((log,i)=>{
              const p = (log.totalFinIncome/data.goal)*100;
              return (
                <Card key={i}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                    <span style={{ fontSize:15, fontWeight:800, color:"#d1d5db" }}>{log.month}</span>
                    <span style={{ fontSize:18, fontWeight:900, color: log.totalFinIncome>=data.goal?"#34d399":"#a78bfa" }}>
                      {F(log.totalFinIncome)}원
                    </span>
                  </div>
                  <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom:10 }}>
                    {INCOME_TYPES.map(t=>log[t.key]>0&&(
                      <span key={t.key} style={{ fontSize:12, padding:"4px 10px", borderRadius:99, background:`${t.color}14`, color:t.color, fontWeight:600 }}>
                        {t.label} {F(log[t.key])}
                      </span>
                    ))}
                  </div>
                  {log.assets>0 && <div style={{ fontSize:13, color:"#6b7280" }}>자산 {F(log.assets)}원</div>}
                  {log.note && <div style={{ fontSize:13, color:"#9ca3af", marginTop:4 }}>{log.note}</div>}
                  <div style={{ marginTop:10 }}>
                    <Bar pct={p} color={log.totalFinIncome>=data.goal?"#10b981":"#6366f1"} />
                    <div style={{ fontSize:12, color:"#4b5563", marginTop:4, textAlign:"right" }}>목표 대비 {p.toFixed(1)}%</div>
                  </div>
                </Card>
              );
            })}
          </>}
        </>}
      </div>

      {/* ═══ BOTTOM NAV ═══ */}
      <div style={{
        position:"fixed", bottom:0, left:"50%", transform:"translateX(-50%)",
        width:"100%", maxWidth:480,
        background:"rgba(8,10,17,0.96)", backdropFilter:"blur(24px)", WebkitBackdropFilter:"blur(24px)",
        borderTop:"1px solid rgba(255,255,255,0.07)",
        display:"flex", justifyContent:"space-around",
        padding:"10px 0", paddingBottom:"calc(10px + env(safe-area-inset-bottom, 8px))",
        zIndex:100,
      }}>
        {tabs.map(t=>(
          <button key={t.key} onClick={()=>setTab(t.key)} style={{
            background:"none", border:"none", cursor:"pointer",
            display:"flex", flexDirection:"column", alignItems:"center", gap:4,
            padding:"6px 14px", minWidth:48,
            color: tab===t.key?"#a5b4fc":"#4b5563",
            transition:"color 0.15s",
          }}>
            <span style={{ fontSize:20, fontWeight:900, lineHeight:1, opacity: tab===t.key?1:0.5 }}>{t.icon}</span>
            <span style={{ fontSize:11, fontWeight: tab===t.key?700:500 }}>{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
