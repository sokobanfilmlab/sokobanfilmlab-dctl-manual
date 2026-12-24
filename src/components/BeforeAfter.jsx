import { useRef, useState } from "react";

/* 前後對比滑桿：兩張同尺寸的圖疊放，拖動分割線決定上層（BEFORE）露出多少。
   滑鼠、觸控都可拖；鍵盤用左右鍵。直向滑動仍可捲動頁面。 */
export default function BeforeAfter({ before, after, altBefore, altAfter, ratio = "16 / 9", start = 50, note, accent = "#5B9CF5" }) {
  const box = useRef(null);
  const drag = useRef(false);
  const [pos, setPos] = useState(start);

  const clamp = v => Math.min(100, Math.max(0, v));
  const move = e => {
    const r = box.current.getBoundingClientRect();
    setPos(clamp(((e.clientX - r.left) / r.width) * 100));
  };
  const down = e => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); move(e); };
  const up = () => { drag.current = false; };
  const key = e => {
    const step = e.shiftKey ? 10 : 2;
    const next = { ArrowLeft: pos - step, ArrowRight: pos + step, Home: 0, End: 100 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setPos(clamp(next));
  };

  const img = { position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover", display:"block", pointerEvents:"none" };
  const tag = { position:"absolute", top:12, padding:"6px 12px", borderRadius:4,
    color:"#0A0E14", fontFamily:"'Rubik',sans-serif", fontSize:14, fontWeight:900, letterSpacing:"0.04em", pointerEvents:"none" };

  return (
    <div ref={box} onPointerDown={down} onPointerMove={e => drag.current && move(e)} onPointerUp={up} onPointerCancel={up}
      style={{ position:"relative", width:"100%", aspectRatio:ratio, borderRadius:6, overflow:"hidden",
        border:"1px solid #2a2a2a", cursor:"ew-resize", touchAction:"pan-y", userSelect:"none", background:"#0d0d0d" }}>
      <img src={after} alt={altAfter} draggable={false} style={img} />
      <img src={before} alt={altBefore} draggable={false} style={{ ...img, clipPath:`inset(0 ${100 - pos}% 0 0)` }} />
      <span style={{ ...tag, left:12, background:"#00B2A9", opacity: pos > 16 ? 1 : 0 }}>BEFORE</span>
      <span style={{ ...tag, right:12, background:"#8B6FD4", opacity: pos < 84 ? 1 : 0 }}>AFTER</span>
      {note && <span style={{ position:"absolute", left:12, bottom:10, color:"#FFFFFF", fontFamily:"'DM Mono',monospace", fontSize:11, lineHeight:1.45, whiteSpace:"pre-line",
        textShadow:"0 0 4px rgba(0,0,0,0.95), 0 1px 2px rgba(0,0,0,0.9)", pointerEvents:"none" }}>{note}</span>}
      <div style={{ position:"absolute", top:0, bottom:0, left:`${pos}%`, width:2, marginLeft:-1, background:"#FFFFFF", pointerEvents:"none" }} />
      <div role="slider" tabIndex={0} aria-label="Before / After 前後對比" aria-valuemin={0} aria-valuemax={100}
        aria-valuenow={Math.round(pos)} onKeyDown={key} className="ba-knob"
        style={{ position:"absolute", top:"50%", left:`${pos}%`, width:44, height:44, margin:"-22px 0 0 -22px", borderRadius:"50%",
          background:"#FFFFFF", border:`3px solid ${accent}`, display:"flex", alignItems:"center", justifyContent:"center" }}>
        <svg width="20" height="12" viewBox="0 0 20 12" fill="none" stroke="#000" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 1 1 6l5 5M14 1l5 5-5 5" />
        </svg>
      </div>
    </div>
  );
}
