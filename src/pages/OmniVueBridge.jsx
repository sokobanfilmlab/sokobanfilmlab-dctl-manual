import { useState, useEffect } from "react";
import Navbar from "../components/Navbar.jsx";
import TrademarkNote from "../components/TrademarkNote.jsx";
import BeforeAfter from "../components/BeforeAfter.jsx";

/* ── OMNI VUE BRIDGE 手冊（文字稿 v3，261218；面板 9 支滑桿、無切換開關）
   ENGINE 與 BRIDGE 文件互不指涉：本頁不提 ENGINE。 */

const MANUAL_MONTH = "December 2026";
/* 免費體驗版連結（Gumroad）：設為 null 就不顯示按鈕 */
/* 效果示範影片（YouTube）：手冊網頁與 PDF 都連這支，換片時只改這裡 */
const DEMO_URL = "https://youtu.be/PDWyTlPj28I";
const TRIAL_URL = "https://haefilmcube.gumroad.com/l/omnivuebridge-trial";

/* 前後對比素材（public/bridge/）：同一格、同尺寸 16:9 */
const BA = {
  before: "/bridge/before.jpg",
  after:  "/bridge/after.jpg",
  paradeBefore: "/bridge/parade-before.jpg",
  paradeAfter:  "/bridge/parade-after.jpg",
};

const C = {
  bg:      "#000000",
  surf:    "#0d0d0d",
  surf2:   "#111111",
  border:  "#1e1e1e",
  border2: "#2a2a2a",
  accent:  "#5B9CF5",   /* BRIDGE 藍（對齊首頁 BRIDGE 卡）：結構／導覽／卡片 */
  inline:  "#5B9CF5",   /* 內文強調：同 BRIDGE 藍 */
  cyan:    "#4DBFBF",
  purple:  "#8B6FD4",
  green:   "#5EC28A",
  teal:    "#00B2A9",
  pink:    "#EF426F",
  blue:    "#5B9CF5",
  textHi:  "#FFFFFF",
  textMed: "#E8E8E8",
  textZh:  "#DEDEDE",
  muted:   "#DEDEDE",
};


const NAV = [
  { id:"intro", tag:"",       en:"Overview",        zh:"總覽" },
  ...(TRIAL_URL ? [{ id:"trial", tag:"", en:"Free Trial", zh:"免費體驗版" }] : []), /* 只在網頁版；PDF 重出時由 make.py 拿掉 */
  { id:"part1", tag:"PART 1", en:"Technical Setup", zh:"技術設定與需求" },
  { id:"part2", tag:"PART 2", en:"Installation",    zh:"安裝指南" },
  { id:"part3", tag:"PART 3", en:"Parameters",      zh:"介面工具說明" },
  { id:"part4", tag:"PART 4", en:"Workflow",        zh:"建議調色工作流程" },
];

/* 參數卡配色（Ariel 261221）：曝光類一組橘黃漸層、色調類一組桃紅漸層 */
const TONE  = ["#FF8200", "#FF9F33", "#FFBC5C", "#E8C77A"];            /* 曝光、對比、高光延展、暗部曲線 */
const COLOR = ["#EF426F", "#F25A82", "#F47295", "#F78BA9", "#F9A3BC"]; /* 色溫、色調、飽和度、自然飽和度、色域邊界保護（桃紅漸層） */

/* 依面板由上而下 */
const PARAMS = [
  { icon:"●", label:"EXPOSURE STOPS", zh:"曝光", range:"Default 0.00 · −2.0 to +2.0", accentL:TONE[0],
    en:"Adjusts exposure in stops, in the same spirit as exposure compensation on a camera. Negative values settle the highlights, so detail in the brights is easier to work with; positive values lift the whole image. Useful for bringing clips to a matching brightness before the grade.",
    zh_desc:"以格（stop）為單位調整曝光，概念與相機的曝光補償相同。往負值收，高光沉下來，亮部細節更容易調整；往正值推，畫面整體提亮。適合在調光前，先把每顆素材的亮度調到一致。" },
  { icon:"◑", label:"CONTRAST", zh:"對比", range:"Default 1.00 · 0.5 to 1.5", accentL:TONE[1],
    en:"Sets overall contrast. Higher values increase contrast; lower values soften it.",
    zh_desc:"調整整體反差。數值越高反差越大，數值越低反差越柔和。" },
  { icon:"△", label:"HIGHLIGHT EXPAND", zh:"高光延展", range:"Default 1.00 · 0.0 to 1.5", accentL:TONE[2],
    en:"Sets how far the range above mid-grey is extended. Raise it to open up separation in the brights, with a softer rolloff; lower it and the brights settle back towards the look of the source.",
    zh_desc:"決定中灰以上亮部延展的幅度。往上推，亮部層次拉得更開，高光滾降更柔順；往下拉，亮部逐漸收斂，更接近素材原本的樣子。" },
  { icon:"▽", label:"SHADOW TOE", zh:"暗部曲線", range:"Default 0.00 · −0.5 to +0.5", accentL:TONE[3],
    en:"Shapes the shadows through to the midtones. Negative values firm up a greyish black and deepen shadow contrast and colour, while the deepest blacks ease in smoothly rather than clipping. Positive values open up crushed shadow detail, while the deepest black stays black rather than turning grey.",
    zh_desc:"調整從暗部延伸到中間調的層次。往負值推，壓實發灰的黑位，陰影反差與暗部色彩跟著加深，最深處平滑收斂、不硬切死黑；往正值推，柔開被壓死的暗部細節，最深的黑位維持純黑、不整片泛灰。" },
  { icon:"◆", label:"TEMPERATURE", zh:"色溫", range:"Default 0.00 · −1.0 to +1.0", accentL:COLOR[0],
    en:"Shifts the white balance between cool and warm. Positive values warm the image; negative values cool it.",
    zh_desc:"調整白平衡的冷暖。往正值偏暖，往負值偏冷。" },
  { icon:"◇", label:"TINT", zh:"色調", range:"Default 0.00 · −1.0 to +1.0", accentL:COLOR[1],
    en:"Corrects the green–magenta axis, such as the cast from fluorescent or LED lighting. Positive values shift towards magenta; negative values towards green.",
    zh_desc:"校正綠／洋紅軸，例如日光燈、LED 造成的偏色。往正值偏洋紅，往負值偏綠。" },
  { icon:"⊕", label:"SATURATION", zh:"飽和度", range:"Default 1.00 · 0.0 to 1.5", accentL:COLOR[2],
    en:"Scales overall colour intensity. At 0.00 the image is black and white.",
    zh_desc:"調整整體色彩濃度。數值為 0.00 時畫面為黑白。" },
  { icon:"⊙", label:"COLOR BOOST", zh:"自然飽和度", range:"Default 0.00 · −1.0 to +1.0", accentL:COLOR[3],
    en:"Adds colour where it is weakest first: muted areas gain more, already saturated areas gain less. Negative values reduce colour across the frame.",
    zh_desc:"依原始畫面的飽和程度給予不同增量：偏淡處增幅較大，已飽和處增幅較小。往負值推則整體降低色彩。" },
  { icon:"⬡", label:"GAMUT PROTECT", zh:"色域邊界保護", range:"Default 0.25 · 0.0 to 1.0", accentL:COLOR[4],
    en:"Eases extremely saturated artificial light, such as stage LEDs, neon tubes and tail lights, so it does not break into blocks or bleed in later grading. Higher values soften intense pure reds and blues towards lighter tones; lower values keep more of their punch. Set to 0.00 to turn it off.",
    zh_desc:"收斂極高飽和的人工光源（例如舞台 LED、霓虹燈管、車尾燈），避免在後續調光時出現色塊斷層或溢色。數值越高，強烈的純紅、純藍會往較柔和的色調過渡；數值越低，越能保留原本的衝擊感。設為 0.00 即關閉。" },
];

const UPDATE_LOG = [
  { ver:"1.0", c:C.accent, en_title:"First Release", zh_title:"首次發佈",
    en:["Controls: Exposure Stops, Contrast, Highlight Expand, Shadow Toe, Temperature, Tint, Saturation, Color Boost, Gamut Protect."],
    zh:["滑桿：Exposure Stops、Contrast、Highlight Expand、Shadow Toe、Temperature、Tint、Saturation、Color Boost、Gamut Protect。"] },
];

/* 購買入口（不放價格）。 */
const BUY_LINKS = [
  { en:"Taiwan", zh:"台灣用戶", store:"Portaly", href:"https://portaly.cc/sokobanfilmlab/product/prVg6fMwnnhhYFA9J7gN" },
  { en:"International", zh:"國際用戶", store:"Gumroad", href:"https://haefilmcube.gumroad.com/l/omnivuebridge" },
];

/* ── Primitives ─────────────────────────────────────────── */
function Rule() {
  return <div style={{ borderTop:`1px solid #2a2a2a`, margin:"40px 0" }} />;
}
function PartTag({ children }) {
  return (
    <span style={{ display:"inline-block", border:"1px solid #2a2a2a", color:"#A8A8A8", fontSize:12,
      fontFamily:"'DM Mono',monospace", letterSpacing:"0.14em", padding:"2px 10px", borderRadius:3, marginBottom:14 }}>
      {children}
    </span>
  );
}
function SectionHeading({ en, zh }) {
  return (
    <div style={{ marginBottom:32 }}>
      <h2 style={{ fontFamily:"'Rubik',sans-serif", fontSize:"clamp(28px,4.5vw,42px)",
        fontWeight:900, color:C.teal, textTransform:"uppercase", letterSpacing:"0.03em", lineHeight:1.05, margin:0 }}>
        {en}
      </h2>
      <div style={{ fontFamily:"'Rubik','Noto Sans TC',sans-serif", fontSize:17, color:C.textZh, marginTop:6 }}>{zh}</div>
    </div>
  );
}
function SubLabel({ en, zh, big }) {
  return (
    <div style={{ fontFamily:"'Rubik',sans-serif", fontSize:big?20:16, fontWeight:700,
      color:C.textHi, textTransform:"uppercase", letterSpacing:"0.1em",
      borderBottom:"1px solid #2a2a2a", paddingBottom:big?10:8, marginBottom:20,
      display:"flex", gap:14, alignItems:"baseline" }}>
      <span>{en}</span>
      {zh && <span style={{ fontFamily:"'Rubik','Noto Sans TC',sans-serif", fontWeight:400, fontSize:big?15:14,
        color:C.textZh, letterSpacing:0, textTransform:"none" }}>{zh}</span>}
    </div>
  );
}
function Card({ children, accentLeft, style={} }) {
  return (
    <div style={{ background:C.surf, border:`1px solid ${C.border}`,
      borderLeft: accentLeft ? `3px solid ${accentLeft}` : `1px solid ${C.border}`,
      borderRadius:6, padding:"22px 24px", marginBottom:14, position:"relative", ...style }}>
      {children}
    </div>
  );
}
function StepCircle({ n, color=C.accent }) {
  return (
    <div style={{ minWidth:34, height:34, borderRadius:"50%", background:"transparent",
      border:`2px solid ${color}`, display:"flex", alignItems:"center", justifyContent:"center",
      color, fontSize:15, fontWeight:700, fontFamily:"'DM Mono',monospace", flexShrink:0 }}>
      {n}
    </div>
  );
}
function StepRow({ num, en, zh, accentColor }) {
  return (
    <div style={{ display:"flex", gap:16, alignItems:"flex-start", padding:"14px 0", borderBottom:"1px solid #1e1e1e" }}>
      <StepCircle n={num} color={accentColor||C.accent} />
      <div>
        <div style={{ fontSize:16, color:C.textMed, lineHeight:1.65 }}>{en}</div>
        <div style={{ fontSize:15, color:C.textZh, marginTop:5, fontFamily:"'Rubik','Noto Sans TC',sans-serif", lineHeight:1.65 }}>{zh}</div>
      </div>
    </div>
  );
}
function CodeBox({ children }) {
  return (
    <div style={{ background:C.surf2, border:"1px solid #2a2a2a", borderRadius:5,
      padding:"13px 18px", fontFamily:"'DM Mono',monospace", fontSize:13,
      color:C.textMed, lineHeight:1.7, margin:"12px 0" }}>
      {children}
    </div>
  );
}

/* ── Main ──────────────────────────────────────────────── */
export default function OmniVueBridge() {
  const [active, setActive] = useState("intro");
  const [mob, setMob] = useState(false);

  useEffect(() => {
    document.title = "OMNI VUE BRIDGE 使用手冊｜DaVinci Resolve DCTL";
    document.querySelector('meta[name="description"]')?.setAttribute("content", "OMNI VUE BRIDGE 使用手冊。專為 sRGB／Rec.709 素材設計的 DaVinci Resolve DCTL，涵蓋安裝、參數說明與工作流程。");
  }, []);

  useEffect(() => {
    const fn = () => {
      const hit = NAV.map(n => {
        const el = document.getElementById(n.id);
        return el ? { id:n.id, d:Math.abs(el.getBoundingClientRect().top - 100) } : { id:n.id, d:Infinity };
      }).reduce((a,b) => a.d < b.d ? a : b);
      setActive(hit.id);
    };
    window.addEventListener("scroll", fn, { passive:true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const go = id => { document.getElementById(id)?.scrollIntoView({ behavior:"smooth" }); setMob(false); };
  const zh = { fontFamily:"'Rubik','Noto Sans TC',sans-serif" };
  const P_EN = { fontSize:16, color:C.textMed, lineHeight:1.75, marginBottom:8 };
  const P_ZH = { fontSize:14, color:C.textZh, lineHeight:1.85, ...zh };

  return (
    <div style={{ background:C.bg, minHeight:"100vh", color:C.textMed, fontFamily:"'Rubik','Noto Sans TC',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;700;800;900&family=DM+Mono:wght@400;500&family=Noto+Sans+TC:wght@400;500&display=swap');
        *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
        html { scroll-behavior:smooth; }
        /* Force Latin characters inside zh elements to use Rubik */
        [lang="zh"], .zh-text, p[class*="zh"], div[class*="zh"] {
          font-family: 'Rubik', 'Noto Sans TC', sans-serif;
        }
        /* Global: any element using Noto Sans TC still renders Latin via Rubik */
        * { font-family: inherit; }
        body { font-family: 'Rubik', 'Noto Sans TC', sans-serif; }
        html { scroll-behavior:smooth; }
        ::-webkit-scrollbar { width:5px; }
        ::-webkit-scrollbar-track { background:#000; }
        ::-webkit-scrollbar-thumb { background:#2a2a2a; border-radius:3px; }
        section { scroll-margin-top:64px; margin-bottom:64px; }
        .nbtn { display:flex; gap:12px; align-items:center; width:100%; padding:10px 14px; border-radius:5px; cursor:pointer; background:transparent; border:none; text-align:left; transition:background 0.15s; }
        .nbtn:hover { background:#0d0d0d; }
        .nbtn.act { background:#0a1220; }
        .ba-knob:focus-visible { outline:3px solid #FFFFFF; outline-offset:3px; }
        .hcard { transition:border-color 0.2s; }
        .hcard:hover { border-color:#333 !important; }
        .trial-btn { transition:background 0.2s, color 0.2s; }
        .trial-btn:hover, .trial-btn:focus-visible { background:#5B9CF5; color:#000 !important; }
        .buy-link { transition:border-color 0.2s, transform 0.2s, background 0.2s; text-decoration:none; }
        .buy-link:hover { transform:translateY(-3px); border-color:#5B9CF5 !important; background:#101010 !important; }
        .buy-link .buy-arrow { transition:transform 0.2s, background 0.2s, color 0.2s; }
        .buy-link:hover .buy-arrow { transform:translateX(5px); background:#00B2A9; color:#000 !important; }
        @media(max-width:860px){.sbar{display:none!important;}.mbb{display:flex!important;}}
        @media(min-width:861px){.mbb{display:none!important;}}
      `}</style>

      <Navbar manualLabel="OMNI VUE BRIDGE · 2026" />

      {mob && (
        <div style={{ position:"fixed", top:60, left:0, right:0, background:"#050505",
          borderBottom:"1px solid #2a2a2a", zIndex:99, padding:12 }}>
          {NAV.map(n => (
            <button key={n.id} data-nav={n.id} className={`nbtn${active===n.id?" act":""}`} onClick={()=>go(n.id)}>
              <div style={{ fontFamily:"'Rubik','Noto Sans TC',sans-serif" }}>
                {n.tag && <div style={{ fontSize:11, fontWeight:500, color:"#8A8A8A",
                  letterSpacing:"0.14em", marginBottom:3 }}>{n.tag}</div>}
                <div style={{ fontSize:15, fontWeight:700,
                  color:active===n.id?C.accent:C.textMed }}>{n.en}</div>
                <div style={{ fontSize:14, color:active===n.id?C.textHi:"#BDBDBD", marginTop:2 }}>{n.zh}</div>
              </div>
            </button>
          ))}
        </div>
      )}

      <div style={{ display:"flex", maxWidth:1240, margin:"0 auto" }}>

        {/* SIDEBAR */}
        <aside className="sbar" style={{ width:220, flexShrink:0, position:"sticky", top:60,
          height:"calc(100vh - 60px)", overflowY:"auto", padding:"28px 12px",
          borderRight:"1px solid #1e1e1e" }}>
          <div style={{ fontFamily:"'Rubik',sans-serif", fontSize:12, fontWeight:500, color:"#9A9A9A",
            letterSpacing:"0.16em", textTransform:"uppercase", padding:"0 14px 14px" }}>Navigation</div>
          {NAV.map(n => (
            <button key={n.id} data-nav={n.id} className={`nbtn${active===n.id?" act":""}`} onClick={()=>go(n.id)}>
              <div style={{ width:2, alignSelf:"stretch", minHeight:30, borderRadius:2,
                background:active===n.id?C.accent:"transparent", flexShrink:0, transition:"background 0.2s" }} />
              <div style={{ fontFamily:"'Rubik','Noto Sans TC',sans-serif" }}>
                {n.tag && <div style={{ fontSize:11, fontWeight:500, color:"#8A8A8A",
                  letterSpacing:"0.14em", marginBottom:3 }}>{n.tag}</div>}
                <div style={{ fontSize:15, fontWeight:700,
                  color:active===n.id?C.accent:C.textMed }}>{n.en}</div>
                <div style={{ fontSize:14, color:active===n.id?C.textHi:"#BDBDBD", marginTop:2 }}>{n.zh}</div>
              </div>
            </button>
          ))}
        </aside>

        {/* MAIN CONTENT */}
        <main style={{ flex:1, padding:"48px clamp(20px,4vw,56px) 80px", minWidth:0 }}>

          {/* ══ INTRO ══ */}
          <section id="intro">
            <div style={{ border:"1px solid #16233a", borderRadius:8,
              padding:"clamp(28px,5vw,48px)", marginBottom:24, textAlign:"center", background:"#00040a" }}>
              <div style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:C.accent,
                letterSpacing:"0.22em", textTransform:"uppercase", marginBottom:20,
                display:"flex", alignItems:"center", justifyContent:"center", gap:10 }}>
                <span style={{ display:"inline-block", width:24, height:1, background:C.accent }} />
                <span>Latitude for <span style={{ textTransform:"none" }}>s</span>RGB / Rec.709 Footage</span>
                <span style={{ display:"inline-block", width:24, height:1, background:C.accent }} />
              </div>
              <h1 style={{ fontFamily:"'Rubik',sans-serif",
                fontSize:"clamp(36px,7vw,68px)", fontWeight:900, color:C.textHi,
                textTransform:"uppercase", letterSpacing:"0.02em", lineHeight:1.0, marginBottom:6 }}>
                OMNI VUE BRIDGE
              </h1>
              <div style={{ fontFamily:"'Rubik',sans-serif",
                fontSize:"clamp(14px,2vw,18px)", fontWeight:400, color:C.accent,
                textTransform:"uppercase", letterSpacing:"0.3em", marginBottom:28 }}>
                HAE FILM CUBE
              </div>
              <p style={{ fontSize:17, color:C.textMed, lineHeight:1.75, maxWidth:640, margin:"0 auto 12px" }}>
                With RAW footage, exposure, white balance and other settings can be adjusted in the RAW panel before the grade. The RAW panel is not available for sRGB / Rec.709 footage such as phone, drone or AI-generated clips, and <strong style={{color:C.inline, whiteSpace:"nowrap"}}>OMNI VUE BRIDGE</strong> is designed to solve exactly that.</p>
              <p style={{ fontSize:17, color:C.textMed, lineHeight:1.75, maxWidth:640, margin:"0 auto 12px" }}>
                The <strong style={{color:C.inline}}>BRIDGE</strong> remaps the image for more latitude. Its sliders then adjust exposure, contrast and colour, giving the grading nodes that follow more room to work. Put it on the first node, then grade as usual.</p>
              <p style={{ fontSize:17, color:C.textMed, lineHeight:1.75, maxWidth:640, margin:"0 auto 24px" }}>
                ⚠️ How far the image can be adjusted depends on the information held in the source footage. Areas blown out to white have no detail left to show.</p>
              <p style={{ fontSize:15, color:C.textZh, lineHeight:1.85, maxWidth:600, margin:"0 auto 12px", ...zh,
                wordBreak:"keep-all", overflowWrap:"anywhere" }}>
                RAW 素材在調光前，可以先透過 RAW 面板調整曝光、白平衡等設定。但手機、空拍機、<span style={{ whiteSpace:"nowrap" }}>AI 生成</span>這類 sRGB／Rec.709 素材，無法使用 RAW 面板，<strong style={{color:C.inline, whiteSpace:"nowrap"}}>OMNI VUE BRIDGE</strong> 就是為了解決這件事而設計。</p>
              <p style={{ fontSize:15, color:C.textZh, lineHeight:1.85, maxWidth:600, margin:"0 auto 12px", ...zh,
                wordBreak:"keep-all", overflowWrap:"anywhere" }}>
                <strong style={{color:C.inline}}>BRIDGE</strong> 會重新映射畫面，打開更多寬容度，再透過滑桿調整曝光、對比和色彩層次，讓後面的調光節點有更大的發揮空間。放在第一顆節點，接著開始創意調光。</p>
              <p style={{ fontSize:15, color:C.textZh, lineHeight:1.85, maxWidth:600, margin:"0 auto", ...zh,
                wordBreak:"keep-all", overflowWrap:"anywhere" }}>
                ⚠️ 能調整的範圍，取決於原始素材保留的影像資訊。過曝成死白的區域，沒有細節可以呈現。</p>
            </div>

          {/* Free Trial */}
          <div id="trial" style={{ scrollMarginTop:64, margin:"32px 0" }}>
            <span style={{ display:"inline-block", border:"1px solid #2a2a2a", color:"#A8A8A8", fontSize:12,
              fontFamily:"'DM Mono',monospace", letterSpacing:"0.13em", padding:"2px 8px", borderRadius:3, marginBottom:11 }}>FREE TRIAL</span>
            <Card accentLeft={C.accent}>
              <p style={P_EN}>The trial includes every control of the full version, with an OMNI VUE BRIDGE TRIAL watermark on the image.</p>
              <p style={P_ZH}>體驗版包含正式版所有功能，畫面帶有 OMNI VUE BRIDGE TRIAL 浮水印。</p>
              {TRIAL_URL && (
                <a href={TRIAL_URL} target="_blank" rel="noopener noreferrer" className="trial-btn"
                  style={{ display:"inline-block", marginTop:14, fontSize:14, lineHeight:1.5, fontWeight:500,
                    color:C.accent, border:`1px solid ${C.accent}`, padding:"5px 14px", borderRadius:4, textDecoration:"none" }}>
                  <span style={{ whiteSpace:"nowrap" }}>Download the Free Trial</span>｜<span style={{ whiteSpace:"nowrap" }}>下載免費體驗版 →</span></a>
              )}
            </Card>
          </div>

            <Card>
              <SubLabel en="Before / After" zh="前後對比" />
              <p style={P_EN}>
                Drag the line to compare. <strong style={{color:C.textHi}}>Before</strong> is the original sRGB / Rec.709 clip.
                {" "}<strong style={{color:C.textHi}}>After</strong> is the same frame with only the BRIDGE applied, all controls at default: no LUT, no further grading.</p>
              <p style={{ ...P_ZH, marginBottom:16 }}>
                左右拖動分割線比較。<strong style={{color:C.textHi}}>Before</strong> 是原始 sRGB／Rec.709 素材；<strong style={{color:C.textHi}}>After</strong> 是同一格畫面只套用 BRIDGE，所有滑桿皆為預設值，沒有套 LUT，也沒有其他調色。</p>

              <BeforeAfter before={BA.before} after={BA.after} accent={C.accent} start={41} note={"Source clip: AI-generated\nProcessed with OVB 1.0 in Resolve"}
                altBefore="Before: original sRGB / Rec.709 frame 原始 sRGB／Rec.709 畫面" altAfter="After: BRIDGE applied 套用 BRIDGE 後的畫面" />

              <div style={{ display:"grid", gridTemplateColumns:"repeat(2, minmax(0, 1fr))", gap:12, marginTop:12 }}>
                {[["Before", BA.paradeBefore], ["After", BA.paradeAfter]].map(([t, src]) => (
                  <figure key={t} style={{ background:"#000", border:"1px solid #2a2a2a", borderRadius:6, overflow:"hidden" }}>
                    <figcaption style={{ padding:"8px 12px", fontSize:13, fontWeight:700, color:C.textHi }}>{t} · Parade</figcaption>
                    <img src={src} alt={`${t}: RGB parade scope`} loading="lazy" style={{ width:"100%", display:"block" }} />
                  </figure>
                ))}
              </div>

              <p style={{ ...P_EN, marginTop:18 }}>
                <strong style={{color:C.inline}}>The BRIDGE remaps the image for more latitude.</strong> On the scope, the brightest areas have come down from the top
                and the blacks have lifted slightly, which leaves room for the grade that follows.</p>
              <p style={P_ZH}>
                <strong style={{color:C.inline}}>BRIDGE 重新映射畫面，打開寬容度。</strong>從示波器可以看到，最亮的區域從頂端降了下來，黑位也略為抬起，留出後續調光的空間。</p>
              <p style={{ fontSize:13, color:"#9A9A9A", lineHeight:1.7, marginTop:14, ...zh }}>
                Sample footage is AI-generated; the processing shown is the actual output of the BRIDGE.<br />
                示範素材為 AI 生成；畫面處理為 BRIDGE 的實際結果。</p>
              <p style={{ fontSize:18, marginTop:14, ...zh }}>
                <a href={DEMO_URL} target="_blank" rel="noopener noreferrer" style={{ color:C.accent, fontWeight:700, textDecoration:"none" }}>
                  ▶ Watch the demo｜<span style={{ whiteSpace:"nowrap" }}>觀看效果示範</span></a></p>
            </Card>
          </section>

          {/* ══ PART 1 ══ */}
          <section id="part1">
            <PartTag>PART 1</PartTag>
            <SectionHeading en="Technical Setup & Requirements" zh="技術設定與需求" />

            <div className="hcard" style={{ background:C.surf, border:"1px solid #1d2d48",
              borderLeft:`3px solid ${C.accent}`, borderRadius:6, padding:"20px 22px",
              display:"flex", gap:16, alignItems:"flex-start", marginBottom:14 }}>
              <span style={{ fontSize:22, color:C.pink, flexShrink:0, lineHeight:1.2, marginTop:1 }}>▲</span>
              <div>
                <div style={{ fontFamily:"'Rubik',sans-serif", fontSize:17, fontWeight:700,
                  color:C.pink, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:8 }}>
                  DaVinci Resolve Studio Required</div>
                <p style={{ ...P_EN, marginBottom:6 }}>
                  This tool utilises DCTL technology, which is exclusive to the Studio (Paid) version of DaVinci Resolve on Windows, macOS and iPadOS.</p>
                <p style={P_ZH}>本工具採 DCTL 技術開發，僅支援 Windows、macOS 及 iPadOS 上的 DaVinci Resolve Studio（付費版）。</p>
              </div>
            </div>

            <Card>
              <SubLabel en="PROJECT SETTINGS" zh="專案設定" />
              <p style={P_EN}>
                This tool is optimised for an <strong style={{color:C.inline}}>unmanaged</strong> colour workflow. Please ensure your
                project is set to <strong style={{color:C.inline}}>DaVinci YRGB</strong> and avoid using DaVinci YRGB Color Managed (RCM) or ACES.
                Since the BRIDGE handles the remapping of its input itself, enabling additional colour management will result in image distortion.</p>
              <p style={{ ...P_ZH, marginBottom:20 }}>
                本工具專為非色彩管理 <strong style={{color:C.inline}}>unmanaged</strong> 工作流程設計。請確保專案設定為 <strong style={{color:C.inline}}>DaVinci YRGB</strong>，並避免使用 RCM 或 ACES。因 BRIDGE 已自行處理輸入的重新映射，開啟其他色彩管理會導致畫面失真。</p>
              <div style={{ borderTop:"1px solid #2a2a2a", paddingTop:6 }}>
                <StepRow num="1" en={<>Click the <strong style={{color:C.inline}}>Project Settings</strong> gear in the bottom right corner.</>} zh="點擊右下角的專案設定齒輪" />
                <StepRow num="2" en={<>Go to the <strong style={{color:C.inline}}>Color Management</strong> tab.</>} zh="進入 Color Management 標籤" />
                <StepRow num="3" en={<>Set <strong style={{color:C.inline}}>Color science</strong> to <strong style={{color:C.inline}}>DaVinci YRGB</strong>.</>} zh="將色彩科學設為 DaVinci YRGB" />
                <StepRow num="4" en={<>Ensure <strong style={{color:C.inline}}>Timeline Color Space</strong> remains at <strong style={{color:C.inline}}>Rec.709 (Scene)</strong>.</>} zh="請確保時間軸色彩空間保持系統預設的 Rec.709 Scene" />
              </div>
            </Card>

            <Card>
              <SubLabel en="PERFORMANCE" zh="效能" />
              <p style={P_EN}>
                When you first apply the BRIDGE, your GPU may take a few seconds to compile the shader. Opening a project that uses it
                requires recompiling — <strong style={{color:C.textHi}}>a longer initial load is expected behaviour, not a stall.</strong></p>
              <p style={P_ZH}>
                首次套用 BRIDGE 時，顯卡 GPU 可能需要數秒進行著色器編譯。開啟含有本工具的專案時，系統需重新編譯，<strong style={{color:C.textHi}}>載入時間較長屬正常現象，並非當機</strong>。</p>
            </Card>
          </section>

          <Rule />

          {/* ══ PART 2 ══ */}
          <section id="part2">
            <PartTag>PART 2</PartTag>
            <SectionHeading en="Installation Guide" zh="安裝指南" />
            {[
              { platform:"WINDOWS", path:"C:\\ProgramData\\Blackmagic Design\\DaVinci Resolve\\Support\\LUT\\MyDCTL\\" },
              { platform:"MACOS",   path:"/Library/Application Support/Blackmagic Design/DaVinci Resolve/LUT/MyDCTL/" },
              { platform:"iPAD OS", path:null },
            ].map(item => (
              <Card key={item.platform} style={{ marginBottom:16 }}>
                <SubLabel en={`| ${item.platform}`} />
                {item.path && (
                  <div style={{ background:C.surf2, border:"1px solid #2a2a2a", borderRadius:4, padding:"10px 14px", marginBottom:16 }}>
                    <div style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:C.muted,
                      letterSpacing:"0.12em", textTransform:"uppercase", marginBottom:5 }}>Install Path</div>
                    <code style={{ fontFamily:"'DM Mono',monospace", fontSize:12, color:C.accent, wordBreak:"break-all", lineHeight:1.6 }}>{item.path}</code>
                  </div>
                )}
                <div style={{ borderTop:"1px solid #2a2a2a", paddingTop:6 }}>
                  {item.path ? (<>
                    <StepRow num={1} en={<>Create the <strong style={{color:C.inline}}>MyDCTL</strong> folder at the path above.</>} zh={<>在以上路徑建立 <strong style={{color:C.inline}}>MyDCTL</strong> 資料夾</>} />
                    <StepRow num={2} en={<>Copy the <strong style={{color:C.inline}}>.dctle</strong> file into it.</>} zh={<>將 <strong style={{color:C.inline}}>.dctle</strong> 檔案複製進去</>} />
                    <StepRow num={3} en={<>Restart <strong style={{color:C.textHi}}>DaVinci Resolve.</strong></>} zh={<>重新啟動 <strong style={{color:C.textHi}}>DaVinci Resolve</strong></>} />
                  </>) : (<>
                    <StepRow num={1} en={<>Open the <strong style={{color:C.inline}}>Files</strong> app.</>} zh={<>開啟「<strong style={{color:C.inline}}>檔案</strong>」App</>} />
                    <StepRow num={2} en={<>Navigate to: <strong style={{color:C.cyan}}>On My iPad › DaVinci Resolve › LUT</strong></>} zh={<>前往：<strong style={{color:C.cyan}}>我的 iPad › DaVinci Resolve › LUT</strong></>} />
                    <StepRow num={3} en={<>Create the <strong style={{color:C.inline}}>MyDCTL</strong> folder and paste the <strong style={{color:C.inline}}>.dctle</strong> file.</>} zh={<>建立 <strong style={{color:C.inline}}>MyDCTL</strong> 資料夾，並貼上 <strong style={{color:C.inline}}>.dctle</strong> 檔案</>} />
                  </>)}
                </div>
              </Card>
            ))}
          </section>

          <Rule />

          {/* ══ PART 3 ══ */}
          <section id="part3">
            <PartTag>PART 3</PartTag>
            <SectionHeading en="Parameter Reference" zh="介面工具說明" />
            <div style={{ display:"flex", flexDirection:"column", gap:12, marginBottom:28 }}>
              {PARAMS.map(p => (
                <Card key={p.label} accentLeft={p.accentL} style={{ marginBottom:0 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:10, marginBottom:12 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                      <span style={{ fontSize:18, color:p.accentL, lineHeight:1, flexShrink:0 }}>{p.icon}</span>
                      <div>
                        <div style={{ fontFamily:"'Rubik',sans-serif", fontSize:18, fontWeight:700,
                          color:C.textHi, textTransform:"uppercase", letterSpacing:"0.06em", lineHeight:1.2 }}>{p.label}</div>
                        <div style={{ fontSize:14, color:C.textZh, ...zh }}>｜{p.zh}</div>
                      </div>
                    </div>
                    <span style={{ fontFamily:"'DM Mono',monospace", fontSize:12, color:p.accentL,
                      border:`1px solid ${p.accentL}44`, background:`${p.accentL}11`,
                      padding:"4px 12px", borderRadius:3, letterSpacing:"0.06em", whiteSpace:"nowrap" }}>{p.range}</span>
                  </div>
                  <p style={{ fontSize:16, color:C.textMed, lineHeight:1.72, marginBottom:7 }}>{p.en}</p>
                  <p style={{ fontSize:14, color:C.textZh, lineHeight:1.8, ...zh }}>{p.zh_desc}</p>
                </Card>
              ))}
            </div>
          </section>

          <Rule />

          {/* ══ PART 4 ══ */}
          <section id="part4">
            <PartTag>PART 4</PartTag>
            <SectionHeading en="Recommended Grading Workflow" zh="建議調色工作流程" />
            {[
              { num:"01", title:"APPLY THE BRIDGE", zh_title:"套用 BRIDGE", color:C.accent,
                en:<>Apply <strong style={{color:C.textHi}}>OMNI VUE BRIDGE</strong> to each sRGB / Rec.709 clip at clip level, as the first node. Set the controls so the clip's exposure, white balance, highlights and shadows sit with the rest of your timeline. Log footage does not need the BRIDGE.</>,
                zh:<>在每顆 sRGB／Rec.709 素材的 Clip 層級，將 <strong style={{color:C.textHi}}>OMNI VUE BRIDGE</strong> 套用為第一個節點，調整滑桿，讓素材的曝光、白平衡、高光與暗部跟時間軸上其他素材對得上。Log 素材不需要套用 BRIDGE。</> },
              { num:"02", title:"GRADE AFTER THE BRIDGE", zh_title:"在 BRIDGE 之後調光", color:C.green,
                en:<>Build your grade in the nodes that follow, with your own adjustments or the tools of your choice.</>,
                zh:<>在後方節點進行調光，使用自己的調整或慣用的工具。</> },
            ].map(s => (
              <Card key={s.num} accentLeft={s.color} style={{ marginBottom:14 }}>
                <div style={{ display:"flex", gap:18, alignItems:"flex-start" }}>
                  <div style={{ fontFamily:"'Rubik',sans-serif", fontSize:44, fontWeight:800,
                    color:s.color, lineHeight:1, minWidth:52, flexShrink:0, opacity:0.9 }}>{s.num}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ display:"flex", alignItems:"baseline", flexWrap:"wrap", gap:10, marginBottom:12 }}>
                      <span style={{ fontFamily:"'Rubik',sans-serif", fontSize:17, fontWeight:700,
                        color:s.color, textTransform:"uppercase", letterSpacing:"0.07em" }}>{s.title}</span>
                      <span style={{ fontSize:14, color:C.textZh, ...zh }}>｜{s.zh_title}</span>
                    </div>
                    <p style={{ fontSize:16, color:C.textMed, lineHeight:1.75, marginBottom:9 }}>{s.en}</p>
                    <p style={{ fontSize:14, color:C.textZh, lineHeight:1.85, ...zh }}>{s.zh}</p>
                  </div>
                </div>
              </Card>
            ))}

            <div className="hcard" style={{ background:C.surf, border:"1px solid #1d2d48",
              borderLeft:`3px solid ${C.pink}`, borderRadius:6, padding:"20px 22px",
              display:"flex", gap:16, alignItems:"flex-start", marginBottom:14 }}>
              <span style={{ fontSize:20, color:C.pink, flexShrink:0, lineHeight:1.2 }}>⚠</span>
              <div>
                <p style={{ ...P_EN, marginBottom:6 }}>Do not apply any further sRGB / Rec.709 input conversion in the nodes after the BRIDGE. Converting twice leaves the image washed out and overexposed.</p>
                <p style={P_ZH}>BRIDGE 之後的節點，請勿再開啟任何 sRGB／Rec.709 輸入轉換。重複轉換會讓畫面過亮發灰。</p>
              </div>
            </div>

            <Card style={{ marginTop:8 }}>
              <div style={{ fontFamily:"'DM Mono',monospace", fontSize:14, fontWeight:500, color:C.muted,
                letterSpacing:"0.14em", textTransform:"uppercase", marginBottom:16 }}>Node Chain Reference</div>
              <div style={{ display:"flex", alignItems:"center", flexWrap:"wrap", gap:4, rowGap:10 }}>
                {[
                  { label:"Source",          sub:"原始素材（sRGB／Rec.709）", hi:false },
                  null,
                  { label:"OMNI VUE BRIDGE", sub:"第一個節點",               hi:true  },
                  null,
                  { label:"Grade",           sub:"調光",                     hi:false },
                ].map((n,i) => n === null ? (
                  <div key={i} style={{ color:"#BBBBBB", fontFamily:"'Rubik',sans-serif", fontWeight:700, fontSize:20, padding:"0 6px" }}>→</div>
                ) : (
                  <div key={i} style={{ background:n.hi?"#0a1426":C.surf2, border:`1.5px solid ${n.hi?C.accent:"#444444"}`,
                    borderRadius:5, padding:"14px 16px", textAlign:"center" }}>
                    <div style={{ fontFamily:"'Rubik',sans-serif", fontWeight:700, fontSize:17, color:n.hi?C.accent:C.textHi, whiteSpace:"nowrap" }}>{n.label}</div>
                    <div style={{ ...zh, fontSize:17, fontWeight:700, color:n.hi?"#A9CBFF":C.textMed, whiteSpace:"nowrap", marginTop:6 }}>{n.sub}</div>
                  </div>
                ))}
              </div>
            </Card>
          </section>

          {/* Update Log */}
          <section style={{ marginBottom:56 }}>
            <span style={{ display:"inline-block", border:"1px solid #2a2a2a", color:"#A8A8A8", fontSize:12,
              fontFamily:"'DM Mono',monospace", letterSpacing:"0.13em", padding:"2px 8px", borderRadius:3, marginBottom:11 }}>CHANGELOG</span>
            <div style={{ fontFamily:"'Rubik',sans-serif", fontSize:"clamp(22px,3.5vw,38px)", fontWeight:900, color:"#00B2A9",
              textTransform:"uppercase", letterSpacing:"0.03em", lineHeight:1.05, marginBottom:4 }}>Update Log</div>
            <div style={{ fontSize:15, color:"#DEDEDE", marginBottom:22, ...zh }}>更新日誌</div>
            {UPDATE_LOG.map(u => (
              <Card key={u.ver} accentLeft={u.c}>
                <div style={{ display:"flex", alignItems:"center", flexWrap:"wrap", gap:10, marginBottom:12 }}>
                  <span style={{ fontFamily:"'DM Mono',monospace", fontSize:12, color:u.c, border:`1px solid ${u.c}44`,
                    background:`${u.c}11`, padding:"4px 12px", borderRadius:3, letterSpacing:"0.1em", whiteSpace:"nowrap" }}>{u.ver}</span>
                  <span style={{ fontFamily:"'Rubik',sans-serif", fontSize:17, fontWeight:700, color:C.textHi, letterSpacing:"0.02em" }}>{u.en_title}</span>
                  <span style={{ fontSize:14, color:C.textZh, ...zh }}>｜{u.zh_title}</span>
                </div>
                {u.en.map((t,i) => (
                  <div key={"en"+i} style={{ display:"flex", gap:8, fontSize:15, color:C.textMed, lineHeight:1.75, marginBottom:4 }}>
                    <span style={{ color:u.c, flexShrink:0 }}>•</span><span>{t}</span></div>
                ))}
                <div style={{ height:8 }} />
                {u.zh.map((t,i) => (
                  <div key={"zh"+i} style={{ display:"flex", gap:8, fontSize:14, color:C.textZh, lineHeight:1.85, marginBottom:2, ...zh }}>
                    <span style={{ color:u.c, flexShrink:0 }}>•</span><span>{t}</span></div>
                ))}
              </Card>
            ))}
          </section>

          {/* Get the BRIDGE */}
          <section style={{ marginBottom:56 }}>
            <span style={{ display:"inline-block", border:"1px solid #2a2a2a", color:"#A8A8A8", fontSize:12,
              fontFamily:"'DM Mono',monospace", letterSpacing:"0.13em", padding:"2px 8px", borderRadius:3, marginBottom:14 }}>GET THE BRIDGE</span>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))", gap:14 }}>
              {BUY_LINKS.map(b => (
                <a key={b.store} href={b.href} target="_blank" rel="noopener noreferrer" className="buy-link"
                  style={{ display:"flex", alignItems:"center", gap:16, background:C.surf,
                    border:"1px solid #5B9CF544", borderLeft:"3px solid #5B9CF5", borderRadius:6, padding:"20px 24px" }}>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:"flex", alignItems:"baseline", flexWrap:"wrap", gap:2, marginBottom:6 }}>
                      <span style={{ fontFamily:"'Rubik',sans-serif", fontSize:17, fontWeight:700, color:C.textHi, letterSpacing:"0.02em" }}>{b.en}</span>
                      <span style={{ fontSize:14, color:C.textZh, ...zh }}>｜{b.zh}</span>
                    </div>
                    <div style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:C.accent, letterSpacing:"0.1em" }}>{b.store}</div>
                  </div>
                  <div className="buy-arrow" aria-hidden="true" style={{ width:44, height:44, borderRadius:"50%", border:"2px solid #00B2A9",
                    display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'DM Mono',monospace", fontSize:20,
                    fontWeight:500, color:"#00B2A9", flexShrink:0, lineHeight:1 }}>→</div>
                </a>
              ))}
            </div>
          </section>

          <footer style={{ borderTop:"1px solid #1e1e1e", paddingTop:28 }}>
            <div style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:"#333" }}>User Manual · {MANUAL_MONTH}</div>
            <TrademarkNote />
          </footer>

        </main>
      </div>
    </div>
  );
}
