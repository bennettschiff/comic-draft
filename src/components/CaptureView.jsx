import { useEffect, useRef, useState } from "react";
import { T } from "../theme";
import { CATS, CAT_IDS } from "../lib/categories";
import { create, push, useStoreState } from "../lib/store";
import { tagsOf } from "../lib/util";

// Full-screen quick capture, opened by the Home Screen widget at
// /?capture=<character|scene|joke|general>. Type, save, keep going.
// What you type is saved exactly as written (only outer whitespace trimmed).

const SYNC_LABEL = {
  saved: "Synced", saving: "Syncing…", pending: "Syncing…",
  offline: "Offline: saved on this device", error: "Will retry sync", idle: "Connecting…",
};

export default function CaptureView({ initial, spark, onDone }) {
  const [cat, setCat] = useState(initial);
  const [text, setText] = useState("");
  const [saved, setSaved] = useState([]); // this session, newest first
  const [flash, setFlash] = useState(0);
  const { sync } = useStoreState();
  const box = useRef(null);
  const c = CATS[cat];

  useEffect(() => { box.current?.focus(); }, [cat]);
  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(0), 1400);
    return () => clearTimeout(t);
  }, [flash]);

  const save = () => {
    const body = text.trim();
    if (!body) return;
    const idea = create("idea", { text: body, category: cat, tags: tagsOf(body), pinned: false, via: "widget" });
    setSaved(s => [{ id: idea.id, text: body, cat }, ...s]);
    setText("");
    setFlash(f => f + 1);
    push();
    box.current?.focus();
  };

  return (
    <div style={{minHeight:"100dvh",background:T.bg,fontFamily:T.sans,color:T.text,display:"flex",flexDirection:"column"}}>
      <div style={{background:c.color,color:c.ink,padding:"max(14px, env(safe-area-inset-top)) 16px 16px",transition:"background 0.2s"}}>
        <div style={{display:"flex",alignItems:"center",gap:"10px",marginBottom:"14px"}}>
          <span style={{fontFamily:T.mono,fontWeight:700,fontSize:"13px",letterSpacing:"0.08em"}}>✍ BRAIN DUMP</span>
          <button onClick={onDone}
            style={{marginLeft:"auto",background:"rgba(0,0,0,0.14)",border:"none",color:c.ink,fontWeight:700,fontSize:"14px",padding:"8px 14px",borderRadius:"999px",cursor:"pointer"}}>
            Done
          </button>
        </div>
        <div role="radiogroup" aria-label="Category" style={{display:"grid",gridTemplateColumns:"repeat(4, 1fr)",gap:"6px"}}>
          {CAT_IDS.map(id => {
            const k = CATS[id], on = id === cat;
            return (
              <button key={id} role="radio" aria-checked={on} onClick={() => setCat(id)}
                style={{background:on?"#fff":"rgba(255,255,255,0.35)",color:k.ink,border:on?`2px solid ${c.ink}`:"2px solid transparent",
                  borderRadius:"14px",padding:"8px 2px",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:"2px",fontWeight:on?800:600,fontSize:"12px"}}>
                <span style={{fontSize:"22px",lineHeight:1}}>{k.emoji}</span>{k.label}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{flex:1,display:"flex",flexDirection:"column",padding:"16px",maxWidth:"680px",width:"100%",margin:"0 auto"}}>
        <textarea ref={box} value={text} onChange={e => setText(e.target.value)} autoFocus rows={6}
          onKeyDown={e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); save(); } }}
          placeholder={spark && cat === initial && saved.length === 0 ? `✨ ${spark}` : c.hint} aria-label={`New ${c.label.toLowerCase()} idea`}
          style={{width:"100%",background:T.card,border:`2px solid ${c.color}`,borderRadius:"16px",outline:"none",resize:"vertical",
            color:T.text,fontSize:"17px",lineHeight:1.5,padding:"14px 16px",caretColor:c.color,fontFamily:T.mono,minHeight:"160px"}} />

        <div style={{display:"flex",alignItems:"center",gap:"12px",marginTop:"12px"}}>
          <span aria-live="polite" style={{fontSize:"13px",color:flash?c.color:T.textMuted,fontWeight:flash?700:400}}>
            {flash ? `${c.emoji} Saved!` : SYNC_LABEL[sync] || ""}
          </span>
          <button onClick={save} disabled={!text.trim()}
            style={{marginLeft:"auto",background:c.color,color:c.ink,border:"none",borderRadius:"14px",padding:"14px 26px",
              fontSize:"16px",fontWeight:800,cursor:"pointer",opacity:text.trim()?1:0.45}}>
            Save {c.label.toLowerCase()}
          </button>
        </div>

        {saved.length > 0 && (
          <div style={{marginTop:"22px"}}>
            <div style={{fontSize:"11px",fontWeight:700,letterSpacing:"0.1em",color:T.textMuted,textTransform:"uppercase",marginBottom:"8px"}}>
              Dumped this session · {saved.length}
            </div>
            {saved.map(s => (
              <div key={s.id} style={{display:"flex",gap:"10px",alignItems:"flex-start",background:T.card,borderLeft:`4px solid ${CATS[s.cat].color}`,
                borderRadius:"8px",padding:"9px 12px",marginBottom:"6px"}}>
                <span aria-label={CATS[s.cat].label}>{CATS[s.cat].emoji}</span>
                <span style={{fontSize:"13.5px",lineHeight:1.5,whiteSpace:"pre-wrap",wordBreak:"break-word",fontFamily:T.mono}}>{s.text}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
