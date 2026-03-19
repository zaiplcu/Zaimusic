import { useState, useEffect, useRef, createContext, useContext } from "react";

/* ─────────────────────────────────────────
   DESIGN TOKENS
───────────────────────────────────────── */
const T = {
  bg:"#06060f", surface:"#0c0c1e", surface2:"#121228", surface3:"#191935",
  border:"rgba(255,255,255,0.07)", borderHi:"rgba(255,255,255,0.14)",
  accent:"#00f5a0", accent2:"#ff3cac", accent3:"#7b5ea7",
  text:"#eaeaf5", muted:"#636380", dim:"#2e2e50",
  error:"#ff4d6d", success:"#00f5a0", warn:"#f5c518",
};
const MONO = "'Space Mono', monospace";
const DISP = "'Syne', sans-serif";

/* ─────────────────────────────────────────
   CONTEXT
───────────────────────────────────────── */
const Ctx = createContext(null);
const useCtx = () => useContext(Ctx);

/* ─────────────────────────────────────────
   DEFAULT PLAN CONFIG
───────────────────────────────────────── */
const DEFAULT_PLANS = {
  free: {
    label:"Starter", price:"₦0", rawPrice:0,
    mins:1, secs:30, monthly:3,
    color:T.muted, featured:false,
    features:["3 songs/month","Basic AI vocals","MP3 export","ZAI watermark","Community support"],
    tagline:"Perfect to get started",
  },
  creator: {
    label:"Creator", price:"₦4,500", rawPrice:4500,
    mins:3, secs:0, monthly:30,
    color:T.accent, featured:true,
    features:["30 songs/month","Premium AI vocals","Auto-tune","MP3 + WAV","No watermark","Personal library","Priority support"],
    tagline:"Best for serious artists",
  },
  pro: {
    label:"Studio Pro", price:"₦12,000", rawPrice:12000,
    mins:5, secs:0, monthly:9999,
    color:T.accent2, featured:false,
    features:["Unlimited songs","Priority rendering","Voice cloning","Commercial licence","API access","Team collab","Dedicated support"],
    tagline:"For labels and studios",
  },
};

const MOCK_USERS = [
  { id:1, name:"Amaka Obi",    email:"amaka@test.com",  plan:"creator", joined:"Jan 2025", songs:14 },
  { id:2, name:"Tunde Bello",  email:"tunde@test.com",  plan:"free",    joined:"Feb 2025", songs:3  },
  { id:3, name:"Ngozi Eze",    email:"ngozi@test.com",  plan:"pro",     joined:"Mar 2025", songs:57 },
  { id:4, name:"Emeka Chukwu", email:"emeka@test.com",  plan:"free",    joined:"Mar 2025", songs:1  },
];

/* ─────────────────────────────────────────
   GLOBAL CSS
───────────────────────────────────────── */
const GS = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@400;600;700;800&display=swap');
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
    html{scroll-behavior:smooth}
    body{background:${T.bg};color:${T.text};font-family:${DISP};overflow-x:hidden}
    ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:${T.bg}}::-webkit-scrollbar-thumb{background:${T.dim};border-radius:3px}
    button,input,select,textarea{font-family:${DISP};outline:none}
    a{text-decoration:none}
    @keyframes fadeUp{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:translateY(0)}}
    @keyframes fadeIn{from{opacity:0}to{opacity:1}}
    @keyframes slideRight{from{opacity:0;transform:translateX(100%)}to{opacity:1;transform:translateX(0)}}
    @keyframes popIn{from{opacity:0;transform:scale(.95) translateY(10px)}to{opacity:1;transform:scale(1) translateY(0)}}
    @keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.3;transform:scale(.7)}}
    @keyframes drift{from{transform:translate(0,0)}to{transform:translate(40px,26px)}}
    @keyframes spin{to{transform:rotate(360deg)}}
    @keyframes megaDown{from{opacity:0;transform:translateX(-50%) translateY(-8px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}

    /* ── Responsive nav hiding ── */
    @media(max-width:900px){
      .nav-plain-links{ display:none !important; }
    }
    @media(max-width:780px){
      .nav-mega-triggers{ display:none !important; }
    }
    @media(max-width:540px){
      .nav-auth-login{ display:none !important; }
      .nav-auth-signup span.signup-text{ display:none; }
    }
    @keyframes wave{from{transform:scaleY(.1)}to{transform:scaleY(1)}}
  `}</style>
);

/* ─────────────────────────────────────────
   SHARED ATOMS
───────────────────────────────────────── */
function Btn({ children, variant="primary", size="md", onClick, disabled, full, style={} }) {
  const [h,setH] = useState(false);
  const pad = size==="sm"?"7px 16px":size==="lg"?"17px 44px":"11px 26px";
  const fz  = size==="sm"?12:size==="lg"?15:14;
  const base = { border:"none", borderRadius:8, fontFamily:DISP, fontWeight:700, cursor:disabled?"not-allowed":"pointer",
    transition:"all .18s", display:"inline-flex", alignItems:"center", justifyContent:"center", gap:7,
    opacity:disabled?.5:1, width:full?"100%":undefined, padding:pad, fontSize:fz, ...style };
  const variants = {
    primary:{ background:T.accent, color:"#000", boxShadow:h?`0 0 38px rgba(0,245,160,.44)`:`0 0 16px rgba(0,245,160,.17)`, transform:h?"translateY(-2px)":"none" },
    ghost:  { background:h?"rgba(255,255,255,.05)":"transparent", color:T.text, border:`1px solid ${h?T.borderHi:T.border}` },
    danger: { background:T.error, color:"#fff", transform:h?"translateY(-1px)":"none" },
    pink:   { background:T.accent2, color:"#fff", transform:h?"translateY(-2px)":"none", boxShadow:h?`0 0 28px rgba(255,60,172,.38)`:"none" },
    outline:{ background:"transparent", color:T.accent, border:`1px solid ${T.accent}`, transform:h?"translateY(-1px)":"none" },
  };
  return <button style={{...base,...(variants[variant]||variants.primary)}} onClick={disabled?undefined:onClick}
    onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}>{children}</button>;
}

function Field({ label, type="text", value, onChange, placeholder, error, prefix, hint }) {
  const [f,setF] = useState(false);
  return (
    <div style={{display:"flex",flexDirection:"column",gap:5}}>
      {label&&<label style={{fontSize:11,fontWeight:700,color:T.muted,textTransform:"uppercase",letterSpacing:1.2}}>{label}</label>}
      <div style={{position:"relative"}}>
        {prefix&&<span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",fontSize:14,pointerEvents:"none"}}>{prefix}</span>}
        <input type={type} value={value} onChange={e=>onChange(e.target.value)}
          placeholder={placeholder} onFocus={()=>setF(true)} onBlur={()=>setF(false)}
          style={{width:"100%",background:T.surface2,border:`1px solid ${error?T.error:f?T.accent:T.border}`,borderRadius:8,
            padding:prefix?"11px 13px 11px 38px":"11px 14px",fontSize:14,color:T.text,transition:"border-color .18s",
            boxShadow:f?`0 0 0 3px rgba(0,245,160,.08)`:"none"}} />
      </div>
      {error&&<span style={{fontSize:11,color:T.error}}>{error}</span>}
      {hint&&!error&&<span style={{fontSize:11,color:T.muted}}>{hint}</span>}
    </div>
  );
}

const Badge = ({children,color=T.accent})=>(
  <span style={{display:"inline-block",padding:"3px 10px",borderRadius:100,fontSize:10,fontWeight:700,
    fontFamily:MONO,letterSpacing:.8,background:`${color}18`,color,border:`1px solid ${color}35`,textTransform:"uppercase"}}>
    {children}
  </span>
);
const Tag = ({children})=>(
  <div style={{display:"flex",alignItems:"center",gap:10,fontFamily:MONO,fontSize:10,letterSpacing:2,textTransform:"uppercase",color:T.accent,marginBottom:13}}>
    <span style={{display:"block",width:26,height:1,background:T.accent}}/>{children}
  </div>
);
const Hr = ()=><div style={{height:1,background:T.border,margin:"20px 0"}}/>;
const Spin = ()=><div style={{width:15,height:15,border:`2px solid rgba(0,0,0,.2)`,borderTop:`2px solid #000`,borderRadius:"50%",animation:"spin .6s linear infinite"}}/>;

/* ─────────────────────────────────────────
   ORBS
───────────────────────────────────────── */
function Orbs() {
  return (
    <div style={{position:"fixed",inset:0,pointerEvents:"none",zIndex:0,overflow:"hidden"}}>
      {[
        {w:500,h:500,bg:"rgba(0,245,160,.05)",t:-110,l:-110,d:"13s",dl:"0s"},
        {w:380,h:380,bg:"rgba(255,60,172,.06)",t:"38%",r:-120,d:"9s",dl:"-3s"},
        {w:270,h:270,bg:"rgba(123,94,167,.07)",b:40,l:"33%",d:"17s",dl:"-8s"},
      ].map((o,i)=>(
        <div key={i} style={{position:"absolute",width:o.w,height:o.h,borderRadius:"50%",filter:"blur(88px)",background:o.bg,top:o.t,left:o.l,right:o.r,bottom:o.b,animation:`drift ${o.d} ${o.dl} ease-in-out infinite alternate`}}/>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────
   WAVEFORM
───────────────────────────────────────── */
function Waveform({count=70}) {
  const bars = useRef(Array.from({length:count},()=>({h:Math.random()*48+6,d:(Math.random()*.6+.7).toFixed(2),dl:(Math.random()*-2.5).toFixed(2)}))).current;
  return (
    <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:3,height:66,width:"100%",maxWidth:680}}>
      {bars.map((b,i)=><div key={i} style={{width:3,height:b.h,borderRadius:2,background:`linear-gradient(to top,${T.accent3},${T.accent})`,opacity:.65,transformOrigin:"bottom",animation:`wave ${b.d}s ${b.dl}s ease-in-out infinite alternate`}}/>)}
    </div>
  );
}

/* ═══════════════════════════════════════
   MEGA-MENU DATA
═══════════════════════════════════════ */
const MEGA_MENU = {
  Product: {
    cols: [
      { heading:"Create", items:[
        { label:"AI Lyrics",    desc:"Write songs with AI",      icon:"✍️", page:"studio"  },
        { label:"AI Melody",    desc:"Generate melodies",         icon:"🎵", page:"studio"  },
        { label:"AI Vocals",    desc:"Synthetic voice tracks",    icon:"🎤", page:"studio"  },
        { label:"Mix & Master", desc:"Pro-quality finishing",     icon:"🎚️", page:"studio"  },
      ]},
      { heading:"Export", items:[
        { label:"MP3 / WAV",    desc:"High-quality downloads",    icon:"⬇️", page:"pricing" },
        { label:"Social Share", desc:"One-click sharing",         icon:"📤", page:"pricing" },
        { label:"Song Library", desc:"Save all your tracks",      icon:"📚", page:"dashboard"},
      ]},
    ],
    promo:{ label:"Try the Studio", sub:"6 AI steps — free", page:"studio", color:T.accent },
  },
  Solutions: {
    cols: [
      { heading:"For Artists", items:[
        { label:"Solo Creator",  desc:"One artist, full toolkit", icon:"🎙️", page:"pricing" },
        { label:"Gospel Artists",desc:"Afro Gospel presets",      icon:"⛪", page:"studio"  },
        { label:"Afrobeats",     desc:"Lagos sound generator",    icon:"🥁", page:"studio"  },
      ]},
      { heading:"For Teams", items:[
        { label:"Record Labels", desc:"Unlimited seats & API",    icon:"🏢", page:"pricing" },
        { label:"Sync & Film",   desc:"Commercial licensing",     icon:"🎬", page:"pricing" },
        { label:"Education",     desc:"Schools & workshops",      icon:"🎓", page:"about"   },
      ]},
    ],
    promo:{ label:"See Pricing", sub:"Plans from ₦0/mo", page:"pricing", color:T.accent2 },
  },
  Resources: {
    cols: [
      { heading:"Learn", items:[
        { label:"How It Works",  desc:"The 6-step process",       icon:"📖", page:"how"    },
        { label:"Tech Stack",    desc:"AI models we use",         icon:"⚙️", page:"how"    },
        { label:"Blog",          desc:"Tips & tutorials",         icon:"✏️", page:"about"  },
      ]},
      { heading:"Connect", items:[
        { label:"Discord",       desc:"Join our community",       icon:"💬", page:"about"  },
        { label:"API Docs",      desc:"Build with ZAI",           icon:"📡", page:"about"  },
        { label:"Support",       desc:"Get help fast",            icon:"🛟", page:"about"  },
      ]},
    ],
    promo:{ label:"About ZAI", sub:"Our story & team", page:"about", color:T.accent3 },
  },
};

/* ═══════════════════════════════════════
   NAV WITH FLEXIBLE MEGA-MENU
═══════════════════════════════════════ */
function Nav() {
  const { page, setPage, user, setUser, openLogin, openSignup } = useCtx();
  const [menuOpen,  setMenuOpen]  = useState(false);
  const [megaOpen,  setMegaOpen]  = useState(null);
  const [scrolled,  setScrolled]  = useState(false);
  const timerRef = useRef(null);

  useEffect(()=>{
    const fn=()=>setScrolled(window.scrollY>30);
    window.addEventListener("scroll",fn);
    return ()=>window.removeEventListener("scroll",fn);
  },[]);

  const go = id => { setPage(id); setMenuOpen(false); setMegaOpen(null); };
  const openMega  = key => { clearTimeout(timerRef.current); setMegaOpen(key); };
  const closeMega = ()  => { timerRef.current = setTimeout(()=>setMegaOpen(null), 150); };

  return (
    <>
      {/* ─── NAV BAR ─── */}
      <nav style={{
        position:"fixed",top:0,left:0,right:0,zIndex:300,
        height:64,
        display:"flex",alignItems:"center",
        padding:"0 20px",
        gap:8,
        background:scrolled?"rgba(6,6,15,.93)":"rgba(6,6,15,.4)",
        backdropFilter:"blur(22px)",
        borderBottom:`1px solid ${scrolled?T.border:"transparent"}`,
        transition:"background .3s,border-color .3s",
      }}>

        {/* ── Logo (fixed left) ── */}
        <button onClick={()=>go("home")} style={{
          background:"none",border:"none",fontFamily:MONO,fontSize:18,fontWeight:700,
          color:T.accent,textShadow:`0 0 20px rgba(0,245,160,.5)`,
          cursor:"pointer",letterSpacing:-1,flexShrink:0,padding:"0 8px 0 0",
        }}>
          ZAI<span style={{color:T.accent2}}>.</span>music
        </button>

        {/* ── Centre: all nav links (flex-shrink, gap tightens under pressure) ── */}
        <div style={{
          flex:"1 1 0",
          display:"flex",alignItems:"center",justifyContent:"center",
          gap:2,
          minWidth:0,
          overflow:"hidden",
        }}>
          {/* Mega-menu triggers */}
          {Object.keys(MEGA_MENU).map(key=>(
            <div key={key}
              onMouseEnter={()=>openMega(key)}
              onMouseLeave={closeMega}
              style={{position:"relative",flexShrink:0}}>
              <button style={{
                background:"transparent",
                border:`1px solid ${megaOpen===key?"rgba(0,245,160,.2)":"transparent"}`,
                borderRadius:7,
                color:megaOpen===key?T.accent:T.muted,
                fontFamily:DISP,fontSize:13,fontWeight:600,
                padding:"6px 11px",cursor:"pointer",
                transition:"all .18s",
                display:"flex",alignItems:"center",gap:4,
                whiteSpace:"nowrap",
              }}>
                {key}
                <span style={{
                  fontSize:8,opacity:.6,
                  transition:"transform .2s",
                  transform:megaOpen===key?"rotate(180deg)":"rotate(0)",
                }}>▼</span>
              </button>

              {/* ── Mega panel ── */}
              {megaOpen===key&&(
                <div
                  onMouseEnter={()=>openMega(key)}
                  onMouseLeave={closeMega}
                  style={{
                    position:"absolute",
                    top:"calc(100% + 10px)",
                    left:"50%",transform:"translateX(-50%)",
                    width:520,
                    background:T.surface,
                    border:`1px solid ${T.border}`,
                    borderRadius:14,
                    boxShadow:"0 24px 64px rgba(0,0,0,.65)",
                    animation:"megaDown .18s ease",
                    zIndex:999,overflow:"hidden",
                  }}>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr"}}>
                    {MEGA_MENU[key].cols.map((col,ci)=>(
                      <div key={ci} style={{padding:"20px 18px",borderRight:ci===0?`1px solid ${T.border}`:"none"}}>
                        <div style={{fontSize:10,fontWeight:700,color:T.muted,textTransform:"uppercase",
                          letterSpacing:1.5,marginBottom:12,fontFamily:MONO}}>{col.heading}</div>
                        {col.items.map((item,ii)=>(
                          <button key={ii} onClick={()=>go(item.page)}
                            style={{display:"flex",alignItems:"flex-start",gap:10,width:"100%",
                              background:"transparent",border:"none",borderRadius:8,padding:"8px 10px",
                              textAlign:"left",cursor:"pointer",transition:"background .13s",marginBottom:2}}
                            onMouseEnter={e=>e.currentTarget.style.background=T.surface2}
                            onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                            <span style={{fontSize:15,marginTop:1,flexShrink:0}}>{item.icon}</span>
                            <div>
                              <div style={{fontSize:13,fontWeight:700,color:T.text,marginBottom:1}}>{item.label}</div>
                              <div style={{fontSize:11,color:T.muted,lineHeight:1.4}}>{item.desc}</div>
                            </div>
                          </button>
                        ))}
                      </div>
                    ))}
                  </div>
                  <div style={{borderTop:`1px solid ${T.border}`,padding:"12px 18px",
                    background:T.surface2,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                    <span style={{fontSize:12,color:T.muted}}>{MEGA_MENU[key].promo.sub}</span>
                    <button onClick={()=>go(MEGA_MENU[key].promo.page)}
                      style={{background:MEGA_MENU[key].promo.color,border:"none",borderRadius:7,
                        color:MEGA_MENU[key].promo.color===T.accent?"#000":"#fff",
                        fontSize:12,fontWeight:700,padding:"7px 14px",cursor:"pointer"}}>
                      {MEGA_MENU[key].promo.label} →
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* Plain links */}
          {[{id:"discover",l:"Discover 🌍"},{id:"pricing",l:"Pricing"},{id:"about",l:"About"}].map(l=>(
            <button key={l.id} onClick={()=>go(l.id)}
              style={{
                background:page===l.id?"rgba(0,245,160,.09)":"transparent",
                border:`1px solid ${page===l.id?"rgba(0,245,160,.2)":"transparent"}`,
                borderRadius:7,
                color:page===l.id?T.accent:T.muted,
                fontFamily:DISP,fontSize:13,fontWeight:600,
                padding:"6px 11px",cursor:"pointer",
                transition:"all .18s",flexShrink:0,
                whiteSpace:"nowrap",
              }}>
              {l.l}
            </button>
          ))}
        </div>

        {/* ── Right: auth + hamburger (fixed right, won't shrink) ── */}
        <div style={{display:"flex",gap:7,alignItems:"center",flexShrink:0}}>
          {user ? (
            <>
              {user.role==="admin"&&(
                <Btn size="sm" variant="pink" onClick={()=>go("admin")}>⚙ Admin</Btn>
              )}
              <button onClick={()=>go("dashboard")}
                style={{display:"flex",alignItems:"center",gap:7,
                  background:T.surface2,border:`1px solid ${T.border}`,
                  borderRadius:8,padding:"5px 12px 5px 6px",cursor:"pointer"}}>
                <div style={{width:26,height:26,borderRadius:"50%",
                  background:`linear-gradient(135deg,${T.accent},${T.accent3})`,
                  display:"flex",alignItems:"center",justifyContent:"center",
                  fontSize:12,fontWeight:700,color:"#000",flexShrink:0}}>
                  {user.name[0]}
                </div>
                <span style={{fontSize:13,fontWeight:600,color:T.text}}>{user.name.split(" ")[0]}</span>
              </button>
              <Btn size="sm" variant="ghost" onClick={()=>{setUser(null);go("home")}}>Sign Out</Btn>
            </>
          ):(
            <>
              <Btn size="sm" variant="ghost" onClick={openLogin}>Log In</Btn>
              <Btn size="sm" onClick={openSignup}>Sign Up Free</Btn>
            </>
          )}

          {/* Hamburger */}
          <button onClick={()=>setMenuOpen(true)}
            style={{
              background:"none",border:`1px solid ${T.border}`,borderRadius:7,
              padding:"7px 10px",color:T.text,fontSize:16,cursor:"pointer",marginLeft:2,
              flexShrink:0,lineHeight:1,
            }}>
            ☰
          </button>
        </div>
      </nav>

      {/* ─── FULL SITE MENU DRAWER ─── */}
      {menuOpen&&(
        <div style={{position:"fixed",inset:0,zIndex:600}}>
          <div onClick={()=>setMenuOpen(false)}
            style={{position:"absolute",inset:0,background:"rgba(0,0,0,.7)",
              backdropFilter:"blur(6px)",animation:"fadeIn .2s"}}/>

          <div style={{
            position:"absolute",top:0,right:0,bottom:0,width:340,
            background:T.surface,borderLeft:`1px solid ${T.border}`,
            animation:"slideRight .28s ease",display:"flex",flexDirection:"column",
            overflow:"hidden",
          }}>
            {/* Header */}
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",
              padding:"16px 22px",borderBottom:`1px solid ${T.border}`,background:T.surface2}}>
              <span style={{fontFamily:MONO,fontSize:16,color:T.accent}}>
                ZAI<span style={{color:T.accent2}}>.</span>music
              </span>
              <button onClick={()=>setMenuOpen(false)}
                style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:6,
                  padding:"4px 10px",color:T.muted,fontSize:16,cursor:"pointer"}}>✕</button>
            </div>

            <div style={{flex:1,overflowY:"auto",padding:"18px 14px"}}>
              {/* Mega sections */}
              {Object.entries(MEGA_MENU).map(([key,data])=>(
                <div key={key} style={{marginBottom:22}}>
                  <div style={{fontSize:10,fontFamily:MONO,letterSpacing:2,color:T.accent2,
                    marginBottom:10,paddingLeft:10,textTransform:"uppercase"}}>{key}</div>
                  {data.cols.map((col,ci)=>(
                    <div key={ci}>
                      <div style={{fontSize:10,fontFamily:MONO,color:T.dim,letterSpacing:1,
                        textTransform:"uppercase",paddingLeft:10,marginBottom:6,marginTop:ci>0?10:0}}>{col.heading}</div>
                      {col.items.map((item,ii)=>(
                        <button key={`${ci}-${ii}`} onClick={()=>{go(item.page);setMenuOpen(false)}}
                          style={{display:"flex",alignItems:"center",gap:10,width:"100%",
                            background:"transparent",border:"none",borderRadius:8,padding:"9px 12px",
                            color:T.text,fontSize:14,fontWeight:600,marginBottom:2,
                            cursor:"pointer",textAlign:"left",transition:"background .12s"}}
                          onMouseEnter={e=>e.currentTarget.style.background=T.surface2}
                          onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                          <span style={{fontSize:16,flexShrink:0}}>{item.icon}</span>
                          <div>
                            <div style={{fontSize:13,fontWeight:700}}>{item.label}</div>
                            <div style={{fontSize:11,color:T.muted}}>{item.desc}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              ))}

              <Hr/>

              {/* Quick links */}
              <div style={{fontSize:10,fontFamily:MONO,letterSpacing:2,color:T.muted,
                marginBottom:12,paddingLeft:10,textTransform:"uppercase"}}>Quick Links</div>
              {[
                {id:"home",     l:"🏠 Home"},
                {id:"discover", l:"🌍 Discover"},
                {id:"pricing",  l:"💲 Pricing"},
                {id:"studio",   l:"🎵 Studio"},
                {id:"about",    l:"ℹ️ About"},
              ].map(l=>(
                <button key={l.id} onClick={()=>{go(l.id);setMenuOpen(false)}}
                  style={{display:"flex",alignItems:"center",justifyContent:"space-between",
                    width:"100%",
                    background:page===l.id?"rgba(0,245,160,.08)":"transparent",
                    border:"none",borderRadius:8,padding:"11px 14px",
                    color:page===l.id?T.accent:T.text,
                    fontSize:14,fontWeight:600,marginBottom:3,
                    cursor:"pointer",textAlign:"left"}}>
                  {l.l}
                  {page===l.id&&<span style={{fontSize:8,color:T.accent}}>●</span>}
                </button>
              ))}

              {user?.role==="admin"&&(
                <>
                  <Hr/>
                  <button onClick={()=>{go("admin");setMenuOpen(false)}}
                    style={{display:"flex",alignItems:"center",gap:10,width:"100%",
                      background:"rgba(255,60,172,.08)",border:`1px solid rgba(255,60,172,.2)`,
                      borderRadius:8,padding:"12px 14px",color:T.accent2,
                      fontSize:14,fontWeight:700,cursor:"pointer",textAlign:"left"}}>
                    ⚙ Admin Panel
                  </button>
                </>
              )}
            </div>

            {/* Auth footer */}
            <div style={{padding:"18px 16px",borderTop:`1px solid ${T.border}`}}>
              {user ? (
                <div>
                  <div style={{display:"flex",alignItems:"center",gap:10,padding:11,
                    background:T.surface2,borderRadius:8,border:`1px solid ${T.border}`,marginBottom:12}}>
                    <div style={{width:34,height:34,borderRadius:"50%",
                      background:`linear-gradient(135deg,${T.accent},${T.accent3})`,
                      display:"flex",alignItems:"center",justifyContent:"center",
                      fontSize:14,fontWeight:700,color:"#000",flexShrink:0}}>
                      {user.name[0]}
                    </div>
                    <div style={{minWidth:0}}>
                      <div style={{fontSize:13,fontWeight:700,marginBottom:3}}>{user.name}</div>
                      <Badge color={T.accent}>{user.plan}</Badge>
                    </div>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                    <Btn full variant="ghost" onClick={()=>{go("dashboard");setMenuOpen(false)}}>Dashboard</Btn>
                    <Btn full variant="ghost" onClick={()=>{setUser(null);go("home");setMenuOpen(false)}}>Sign Out</Btn>
                  </div>
                </div>
              ):(
                <div style={{display:"flex",flexDirection:"column",gap:8}}>
                  <Btn full onClick={()=>{openSignup();setMenuOpen(false)}}>Sign Up Free</Btn>
                  <Btn full variant="ghost" onClick={()=>{openLogin();setMenuOpen(false)}}>Log In</Btn>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ═══════════════════════════════════════
   AUTH MODALS
═══════════════════════════════════════ */
function ModalShell({children,onClose,title,sub}) {
  return (
    <div style={{position:"fixed",inset:0,zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div onClick={onClose} style={{position:"absolute",inset:0,background:"rgba(0,0,0,.8)",backdropFilter:"blur(10px)",animation:"fadeIn .2s"}}/>
      <div style={{position:"relative",background:T.surface,border:`1px solid ${T.border}`,borderRadius:16,width:"100%",maxWidth:420,animation:"popIn .22s ease",overflow:"hidden"}}>
        <div style={{background:`linear-gradient(135deg,rgba(0,245,160,.07),rgba(255,60,172,.04))`,padding:"32px 32px 24px"}}>
          <div style={{fontFamily:MONO,fontSize:10,color:T.accent,letterSpacing:2,textTransform:"uppercase",marginBottom:8}}>ZAI · Music Studio</div>
          <h2 style={{fontSize:23,fontWeight:800,letterSpacing:-1,marginBottom:4}}>{title}</h2>
          <p style={{color:T.muted,fontSize:13}}>{sub}</p>
        </div>
        <div style={{padding:"24px 32px 32px"}}>{children}</div>
        <button onClick={onClose} style={{position:"absolute",top:13,right:13,background:T.surface2,border:`1px solid ${T.border}`,borderRadius:6,width:28,height:28,display:"flex",alignItems:"center",justifyContent:"center",color:T.muted,fontSize:15,cursor:"pointer"}}>✕</button>
      </div>
    </div>
  );
}

function LoginModal({onClose,switchToSignup}) {
  const {setUser,setPage} = useCtx();
  const [email,setEmail] = useState(""); const [pass,setPass] = useState("");
  const [loading,setL]   = useState(false); const [err,setErr] = useState("");
  const submit = () => {
    if(!email||!pass){setErr("Please fill all fields.");return;}
    setL(true);setErr("");
    setTimeout(()=>{
      setL(false);
      if(email==="admin@zai.music"&&pass==="admin123"){
        setUser({id:0,name:"ZAI Admin",email,plan:"pro",role:"admin",songs:0});onClose();setPage("admin");
      } else if(email.includes("@")&&pass.length>=6){
        const found=MOCK_USERS.find(u=>u.email===email);
        setUser(found?{...found,role:"user"}:{id:Date.now(),name:email.split("@")[0],email,plan:"free",role:"user",songs:0});
        onClose();setPage("dashboard");
      } else { setErr("Invalid email or password. Please try again."); }
    },1300);
  };
  return (
    <ModalShell onClose={onClose} title="Welcome back." sub="Log in to your ZAI Studio account.">
      <div style={{display:"flex",flexDirection:"column",gap:15}}>
        <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" prefix="✉️"/>
        <Field label="Password" type="password" value={pass} onChange={setPass} placeholder="••••••••" prefix="🔒" error={err}/>
        <Btn full onClick={submit} disabled={loading}>{loading?<Spin/>:"Log In →"}</Btn>
        <p style={{textAlign:"center",fontSize:13,color:T.muted}}>No account? <button onClick={switchToSignup} style={{background:"none",border:"none",color:T.accent,fontWeight:700,cursor:"pointer"}}>Sign up free</button></p>

      </div>
    </ModalShell>
  );
}

function SignupModal({onClose,switchToLogin}) {
  const {setUser,setPage} = useCtx();
  const [name,setName]=useState(""); const [email,setEmail]=useState(""); const [pass,setPass]=useState(""); const [plan,setPlan]=useState("free");
  const [loading,setL]=useState(false); const [errs,setErrs]=useState({});
  const submit = () => {
    const e={};
    if(!name.trim())e.name="Name required";
    if(!email.includes("@"))e.email="Valid email required";
    if(pass.length<6)e.pass="Min 6 characters";
    if(Object.keys(e).length){setErrs(e);return;}
    setL(true);setErrs({});
    setTimeout(()=>{setL(false);setUser({id:Date.now(),name,email,plan,role:"user",songs:0});onClose();setPage("dashboard");},1400);
  };
  const planOpts=[{id:"free",label:"Starter",price:"Free",color:T.muted},{id:"creator",label:"Creator",price:"₦4,500/mo",color:T.accent},{id:"pro",label:"Studio Pro",price:"₦12,000/mo",color:T.accent2}];
  return (
    <ModalShell onClose={onClose} title="Start making music." sub="Create your free ZAI Studio account.">
      <div style={{display:"flex",flexDirection:"column",gap:14}}>
        <Field label="Full Name" value={name} onChange={setName} placeholder="Your name" prefix="👤" error={errs.name}/>
        <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" prefix="✉️" error={errs.email}/>
        <Field label="Password" type="password" value={pass} onChange={setPass} placeholder="Min 6 chars" prefix="🔒" error={errs.pass}/>
        <div>
          <label style={{fontSize:11,fontWeight:700,color:T.muted,textTransform:"uppercase",letterSpacing:1.2,display:"block",marginBottom:9}}>Choose Plan</label>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:7}}>
            {planOpts.map(p=>(
              <button key={p.id} onClick={()=>setPlan(p.id)}
                style={{background:plan===p.id?`${p.color}14`:T.surface2,border:`1px solid ${plan===p.id?p.color:T.border}`,borderRadius:8,padding:"10px 6px",textAlign:"center",cursor:"pointer",transition:"all .14s"}}>
                <div style={{fontSize:11,fontWeight:700,color:plan===p.id?p.color:T.text,marginBottom:3}}>{p.label}</div>
                <div style={{fontSize:10,color:T.muted,fontFamily:MONO}}>{p.price}</div>
              </button>
            ))}
          </div>
        </div>
        <Btn full onClick={submit} disabled={loading}>{loading?<Spin/>:"Create Account →"}</Btn>
        <p style={{textAlign:"center",fontSize:13,color:T.muted}}>Already have an account? <button onClick={switchToLogin} style={{background:"none",border:"none",color:T.accent,fontWeight:700,cursor:"pointer"}}>Log in</button></p>
      </div>
    </ModalShell>
  );
}

/* ═══════════════════════════════════════
   STEP DATA
═══════════════════════════════════════ */
const STEPS = [
  {n:"01",icon:"✍️",title:"Idea & Lyrics",   desc:"AI writes your full song from a theme — verse, chorus, bridge.",      feats:["Edit lines manually","AI rhyme suggestions","EN · Pidgin · Mix"]},
  {n:"02",icon:"🎵",title:"Melody",           desc:"AI suggests melodies that fit your lyrics. Pick and tune.",            feats:["Multiple choices","Adjust tempo & key","Scale customisation"]},
  {n:"03",icon:"🥁",title:"Instrumentals",    desc:"Select genre — Afrobeats, Gospel, Hip-Hop. AI builds the beat.",       feats:["Drums, bass, synths","Simple mixer","Layer volumes"]},
  {n:"04",icon:"🎤",title:"AI Vocals",         desc:"AI sings your lyrics. Choose voice style and emotion.",                feats:["Male/Female/Robotic","Auto-tune effect","Happy · Sad · Hype"]},
  {n:"05",icon:"🎚️",title:"Mix & Master",     desc:"Merge vocals + beat. Reverb, panning, then auto-master.",             feats:["Volume & reverb","Stereo panning","Auto-mastering"]},
  {n:"06",icon:"🚀",title:"Export & Share",   desc:"Preview, download MP3/WAV, share on social, save to library.",         feats:["MP3 + WAV","Social sharing","Personal library"]},
];

/* ─── STEP CARD ─── */
function StepCard({s,i}) {
  const [h,setH]=useState(false);
  return (
    <div onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}
      style={{background:T.surface,border:`1px solid ${h?"rgba(0,245,160,.24)":T.border}`,padding:"34px 28px",position:"relative",overflow:"hidden",transform:h?"translateY(-4px)":"none",transition:"all .22s",animation:`fadeUp .5s ${i*.07}s both`}}>
      {h&&<div style={{position:"absolute",top:0,left:0,right:0,height:2,background:`linear-gradient(90deg,transparent,${T.accent},transparent)`}}/>}
      <div style={{fontFamily:MONO,fontSize:10,color:T.accent,letterSpacing:2,textTransform:"uppercase",marginBottom:12}}>Step {s.n}</div>
      <div style={{fontSize:30,marginBottom:12}}>{s.icon}</div>
      <div style={{fontSize:18,fontWeight:700,marginBottom:9,letterSpacing:-.5}}>{s.title}</div>
      <div style={{color:T.muted,fontSize:13,lineHeight:1.75,marginBottom:16}}>{s.desc}</div>
      {s.feats.map((f,j)=><div key={j} style={{display:"flex",alignItems:"center",gap:7,fontSize:12,color:T.muted,marginBottom:5}}><span style={{color:T.accent,fontFamily:MONO,fontSize:10}}>→</span>{f}</div>)}
    </div>
  );
}

/* ═══════════════════════════════════════
   PAGES
═══════════════════════════════════════ */

/* ── COMPOSE DEMO (home page) ── */
function ComposeSongDemo() {
  const {openSignup, openLogin, openSong} = useCtx();

  const [theme,    setTheme]    = useState("");
  const [genre,    setGenre]    = useState(0);
  const [mood,     setMood]     = useState(0);
  const [tempo,    setTempo]    = useState(1);
  const [voice,    setVoice]    = useState(0);
  const [step,     setStep]     = useState(0); // 0=idle 1=typing 2=generating 3=preview
  const [typedText,setTyped]    = useState("");
  const [locked,   setLocked]   = useState(false);
  const timerRef = useRef(null);

  const DEMO_GENRES  = ["Afrobeats","Gospel","Hip-Hop","Amapiano","R&B","Highlife"];
  const DEMO_MOODS   = ["Hype 🔥","Chill 😌","Romantic 💕","Spiritual 🙏","Sad 😢","Party 🎉"];
  const DEMO_TEMPOS  = ["Slow","Mid","Fast","Very Fast"];
  const DEMO_VOICES  = ["Male","Female","Robotic","Duet"];

  const SAMPLE_LYRICS = `[Verse 1]
Rising up from the streets of Lagos town
Every dream I carry, won't let me drown
The hustle never stops from dusk to dawn
I was born a winner, yeah I carry on

[Chorus]
This is my time, watch me shine
ZAI got the beat, feeling divine
Every bar I spit hits different tonight
Born a champion, stepping into the light

[Bridge]
No more waiting — the moment is now
I've been grinding — let me show you how`;

  const handleGenerate = () => {
    if (!theme.trim()) return;
    setStep(2);
    setTyped("");
    let i = 0;
    timerRef.current = setInterval(() => {
      i++;
      setTyped(SAMPLE_LYRICS.slice(0, i * 3));
      if (i * 3 >= SAMPLE_LYRICS.length) {
        clearInterval(timerRef.current);
        setTyped(SAMPLE_LYRICS);
        setStep(3);
      }
    }, 18);
  };

  const handleLockedAction = (action) => {
    setLocked(true);
    setTimeout(() => setLocked(false), 300);
    openSignup();
  };

  // waveform bars for the fake player
  const playerBars = useRef(Array.from({length:40},()=>({
    h: Math.random()*28+4,
    d: (Math.random()*.5+.5).toFixed(2),
    dl: (Math.random()*-1.5).toFixed(2),
  }))).current;

  return (
    <section style={{padding:"0 36px 100px",maxWidth:1100,margin:"0 auto"}}>
      {/* Section label */}
      <div style={{textAlign:"center",marginBottom:48}}>
        <Tag>Try It Now</Tag>
        <h2 style={{fontSize:"clamp(28px,4vw,52px)",fontWeight:800,letterSpacing:-2,marginBottom:12}}>
          Compose your first song.
        </h2>
        <p style={{color:T.muted,fontSize:15,maxWidth:460,margin:"0 auto"}}>
          Fill in the details below and watch AI write your track — then sign up to export it.
        </p>
      </div>

      {/* Main compose card */}
      <div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:16,overflow:"hidden",boxShadow:"0 32px 80px rgba(0,0,0,.5)"}}>

        {/* Studio title bar */}
        <div style={{background:T.bg,borderBottom:`1px solid ${T.border}`,padding:"12px 22px",display:"flex",alignItems:"center",gap:14}}>
          <div style={{display:"flex",gap:5}}>
            {["#ff5f57","#febc2e","#28c840"].map((c,i)=>(
              <div key={i} style={{width:10,height:10,borderRadius:"50%",background:c}}/>
            ))}
          </div>
          <span style={{fontFamily:MONO,fontSize:11,color:T.muted,flex:1}}>ZAI Studio — New Song</span>
          <div style={{display:"flex",alignItems:"center",gap:6,background:"rgba(0,245,160,.08)",border:"1px solid rgba(0,245,160,.2)",borderRadius:100,padding:"3px 10px"}}>
            <div style={{width:5,height:5,borderRadius:"50%",background:T.accent,animation:step===2?"pulse 1s infinite":"none"}}/>
            <span style={{fontFamily:MONO,fontSize:10,color:T.accent}}>{step===2?"GENERATING…":step===3?"READY":"IDLE"}</span>
          </div>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",minHeight:520}}>

          {/* LEFT: controls */}
          <div style={{padding:"28px 28px",borderRight:`1px solid ${T.border}`,display:"flex",flexDirection:"column",gap:20}}>

            {/* Song concept input */}
            <div>
              <label style={{fontSize:11,fontWeight:700,color:T.muted,textTransform:"uppercase",letterSpacing:1.3,display:"block",marginBottom:8}}>Song concept / theme</label>
              <div style={{position:"relative"}}>
                <textarea
                  value={theme}
                  onChange={e=>setTheme(e.target.value)}
                  placeholder="e.g. A love story set in Lagos during harmattan season, about letting go of someone who never valued you..."
                  rows={3}
                  style={{width:"100%",background:T.surface2,border:`1px solid ${theme?T.accent:T.border}`,borderRadius:9,padding:"12px 14px",fontSize:13,color:T.text,resize:"none",lineHeight:1.6,transition:"border-color .2s",boxShadow:theme?`0 0 0 3px rgba(0,245,160,.08)`:"none"}}
                />
                {theme&&<div style={{position:"absolute",bottom:10,right:10,fontSize:10,color:T.muted,fontFamily:MONO}}>{theme.length} chars</div>}
              </div>
            </div>

            {/* Genre */}
            <div>
              <label style={{fontSize:11,fontWeight:700,color:T.muted,textTransform:"uppercase",letterSpacing:1.3,display:"block",marginBottom:9}}>Genre</label>
              <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                {DEMO_GENRES.map((g,i)=>(
                  <button key={i} onClick={()=>setGenre(i)}
                    style={{padding:"6px 14px",borderRadius:100,fontSize:12,fontWeight:700,border:`1px solid ${genre===i?T.accent:T.border}`,background:genre===i?"rgba(0,245,160,.12)":"transparent",color:genre===i?T.accent:T.muted,cursor:"pointer",transition:"all .15s"}}>
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Mood */}
            <div>
              <label style={{fontSize:11,fontWeight:700,color:T.muted,textTransform:"uppercase",letterSpacing:1.3,display:"block",marginBottom:9}}>Mood</label>
              <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                {DEMO_MOODS.map((m,i)=>(
                  <button key={i} onClick={()=>setMood(i)}
                    style={{padding:"6px 14px",borderRadius:100,fontSize:12,fontWeight:700,border:`1px solid ${mood===i?T.accent2:T.border}`,background:mood===i?"rgba(255,60,172,.12)":"transparent",color:mood===i?T.accent2:T.muted,cursor:"pointer",transition:"all .15s"}}>
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Tempo + Voice row */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}}>
              <div>
                <label style={{fontSize:11,fontWeight:700,color:T.muted,textTransform:"uppercase",letterSpacing:1.3,display:"block",marginBottom:9}}>Tempo</label>
                <div style={{display:"flex",flexDirection:"column",gap:5}}>
                  {DEMO_TEMPOS.map((t,i)=>(
                    <button key={i} onClick={()=>setTempo(i)}
                      style={{display:"flex",alignItems:"center",gap:10,padding:"7px 12px",borderRadius:8,fontSize:12,fontWeight:700,border:`1px solid ${tempo===i?T.accent3:T.border}`,background:tempo===i?"rgba(123,94,167,.15)":"transparent",color:tempo===i?T.accent3:T.muted,cursor:"pointer",textAlign:"left",transition:"all .15s"}}>
                      <div style={{display:"flex",gap:2}}>
                        {[0,1,2,3].map(b=><div key={b} style={{width:3,height:b*3+4,background:b<=i?T.accent3:T.dim,borderRadius:1}}/>)}
                      </div>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label style={{fontSize:11,fontWeight:700,color:T.muted,textTransform:"uppercase",letterSpacing:1.3,display:"block",marginBottom:9}}>AI Voice</label>
                <div style={{display:"flex",flexDirection:"column",gap:5}}>
                  {DEMO_VOICES.map((v,i)=>(
                    <button key={i} onClick={()=>setVoice(i)}
                      style={{display:"flex",alignItems:"center",gap:10,padding:"7px 12px",borderRadius:8,fontSize:12,fontWeight:700,border:`1px solid ${voice===i?T.accent2:T.border}`,background:voice===i?"rgba(255,60,172,.12)":"transparent",color:voice===i?T.accent2:T.muted,cursor:"pointer",textAlign:"left",transition:"all .15s"}}>
                      <span style={{fontSize:14}}>{["🎙️","🎤","🤖","🎭"][i]}</span>
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Generate button */}
            <div style={{marginTop:"auto"}}>
              <button
                onClick={handleGenerate}
                disabled={!theme.trim() || step===2}
                style={{width:"100%",background:theme.trim()&&step!==2?T.accent:"rgba(0,245,160,.2)",border:"none",borderRadius:9,color:theme.trim()&&step!==2?"#000":"rgba(0,245,160,.4)",fontWeight:800,fontSize:15,padding:"15px",cursor:theme.trim()&&step!==2?"pointer":"not-allowed",transition:"all .2s",display:"flex",alignItems:"center",justifyContent:"center",gap:10,boxShadow:theme.trim()&&step!==2?"0 0 32px rgba(0,245,160,.3)":"none"}}>
                {step===2
                  ? <><div style={{width:16,height:16,border:"2px solid rgba(0,0,0,.2)",borderTop:"2px solid #000",borderRadius:"50%",animation:"spin .7s linear infinite"}}/> Composing…</>
                  : "✦ Generate Song"
                }
              </button>
              {!theme.trim()&&<p style={{textAlign:"center",fontSize:11,color:T.muted,marginTop:8,fontFamily:MONO}}>Enter a theme above to unlock</p>}
            </div>
          </div>

          {/* RIGHT: output panel */}
          <div style={{padding:"28px 28px",display:"flex",flexDirection:"column",gap:0,position:"relative"}}>

            {/* Song meta header */}
            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:18,paddingBottom:16,borderBottom:`1px solid ${T.border}`}}>
              <div style={{width:46,height:46,borderRadius:10,background:`linear-gradient(135deg,${T.accent3},${T.accent2})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0}}>
                🎵
              </div>
              <div style={{flex:1}}>
                <div style={{fontSize:14,fontWeight:700,marginBottom:2}}>{theme.slice(0,28)||(step===0?"Untitled Track":theme)||"Untitled Track"}{theme.length>28?"…":""}</div>
                <div style={{fontSize:11,color:T.muted,fontFamily:MONO}}>{DEMO_GENRES[genre]} · {DEMO_MOODS[mood].split(" ")[0]} · {DEMO_TEMPOS[tempo]} BPM · {DEMO_VOICES[voice]} voice</div>
              </div>
              {step===3&&<div style={{background:"rgba(0,245,160,.12)",border:"1px solid rgba(0,245,160,.25)",borderRadius:100,padding:"3px 10px",fontSize:10,fontWeight:700,color:T.accent,fontFamily:MONO,whiteSpace:"nowrap"}}>✓ COMPLETE</div>}
            </div>

            {/* Lyrics output */}
            <div style={{flex:1,background:T.bg,border:`1px solid ${T.border}`,borderRadius:10,padding:"16px 18px",minHeight:220,fontFamily:MONO,fontSize:12,lineHeight:2,color:T.muted,whiteSpace:"pre-wrap",overflowY:"auto",position:"relative"}}>
              {step===0&&(
                <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:"100%",gap:12,opacity:.5}}>
                  <div style={{fontSize:36}}>✍️</div>
                  <div style={{fontSize:13,textAlign:"center",lineHeight:1.6}}>Your AI-generated lyrics<br/>will appear here</div>
                </div>
              )}
              {step===2&&typedText===""&&(
                <div style={{display:"flex",alignItems:"center",gap:10,color:T.accent}}>
                  <div style={{width:10,height:10,borderRadius:"50%",border:`2px solid ${T.accent}`,borderTop:"2px solid transparent",animation:"spin .6s linear infinite"}}/>
                  Analysing theme and composing…
                </div>
              )}
              {(step===2||step===3)&&typedText&&(
                <>
                  {typedText.split("\n").map((line,i)=>(
                    <span key={i} style={{color:line.startsWith("[")?T.accent:line.trim()===""?T.muted:T.text}}>
                      {line}<br/>
                    </span>
                  ))}
                  {step===2&&<span style={{display:"inline-block",width:2,height:14,background:T.accent,marginLeft:2,animation:"pulse .8s infinite",verticalAlign:"middle"}}/>}
                </>
              )}
            </div>

            {/* Fake audio player */}
            {step===3&&(
              <div style={{marginTop:14,background:T.surface2,border:`1px solid ${T.border}`,borderRadius:9,padding:"12px 16px"}}>
                <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:10}}>
                  <button onClick={handleLockedAction} style={{width:32,height:32,borderRadius:"50%",background:T.accent,border:"none",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,cursor:"pointer",flexShrink:0}}>▶</button>
                  <div style={{display:"flex",alignItems:"center",gap:2,flex:1,height:28}}>
                    {playerBars.map((b,i)=>(
                      <div key={i} style={{width:3,height:b.h,borderRadius:2,background:`linear-gradient(to top,${T.accent3},${T.accent})`,opacity:.7,transformOrigin:"center",animation:step===3?`wave ${b.d}s ${b.dl}s ease-in-out infinite alternate`:"none"}}/>
                    ))}
                  </div>
                  <span style={{fontFamily:MONO,fontSize:10,color:T.muted,flexShrink:0}}>3:24</span>
                </div>
                <div style={{height:3,background:T.border,borderRadius:2}}>
                  <div style={{width:"0%",height:"100%",background:`linear-gradient(90deg,${T.accent},${T.accent2})`,borderRadius:2}}/>
                </div>
              </div>
            )}

            {/* Action row — locked behind auth */}
            {step===3&&(
              <div style={{marginTop:14,display:"flex",gap:8,flexWrap:"wrap"}}>
                {[
                  {label:"⬇ Download MP3",    primary:true  },
                  {label:"🎤 Add Vocals",       primary:false },
                  {label:"🎚 Mix & Master",     primary:false },
                  {label:"📤 Share",            primary:false },
                ].map((btn,i)=>(
                  <button key={i} onClick={handleLockedAction}
                    style={{background:btn.primary?T.accent:"transparent",border:`1px solid ${btn.primary?"none":T.border}`,borderRadius:8,color:btn.primary?"#000":T.muted,fontSize:12,fontWeight:700,padding:"9px 16px",cursor:"pointer",display:"flex",alignItems:"center",gap:6,transition:"all .15s"}}>
                    🔒 {btn.label}
                  </button>
                ))}
              </div>
            )}

            {/* Lock overlay — shows on step 3 */}
            {step===3&&(
              <div style={{position:"absolute",inset:0,borderRadius:0,display:"flex",alignItems:"flex-end",justifyContent:"center",paddingBottom:24,background:"linear-gradient(to top,rgba(6,6,15,.97) 0%,rgba(6,6,15,.7) 40%,transparent 70%)",pointerEvents:"none"}}>
                <div style={{textAlign:"center",pointerEvents:"all",padding:"0 24px"}}>
                  <div style={{fontSize:13,color:T.muted,marginBottom:8}}>
                    🎉 Your song is ready — <strong style={{color:T.text}}>sign up free</strong> to export, add vocals & share
                  </div>
                  {/* Social share teaser */}
                  <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:6,marginBottom:12,flexWrap:"wrap"}}>
                    <span style={{fontSize:11,color:T.muted,fontFamily:"'Space Mono',monospace"}}>Share on:</span>
                    {[
                      {icon:"💬",color:"#25d366",label:"WhatsApp"},
                      {icon:"𝕏", color:"#1da1f2",label:"Twitter"},
                      {icon:"📘",color:"#1877f2",label:"Facebook"},
                      {icon:"✈️",color:"#0088cc",label:"Telegram"},
                      {icon:"🎵",color:"#ff0050",label:"TikTok"},
                    ].map(p=>(
                      <div key={p.id||p.label} onClick={openSignup}
                        title={p.label}
                        style={{width:28,height:28,borderRadius:"50%",background:`${p.color}20`,border:`1px solid ${p.color}40`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,cursor:"pointer",transition:"transform .15s"}}
                        onMouseEnter={e=>e.currentTarget.style.transform="scale(1.15)"}
                        onMouseLeave={e=>e.currentTarget.style.transform="scale(1)"}>
                        {p.icon}
                      </div>
                    ))}
                    <span style={{fontSize:10,color:T.muted,fontFamily:"'Space Mono',monospace",marginLeft:2}}>→ sign up to share</span>
                  </div>
                  <div style={{display:"flex",gap:10,justifyContent:"center",flexWrap:"wrap"}}>
                    <button onClick={openSignup}
                      style={{background:T.accent,border:"none",borderRadius:8,color:"#000",fontSize:14,fontWeight:800,padding:"13px 32px",cursor:"pointer",boxShadow:`0 0 28px rgba(0,245,160,.4)`}}>
                      Sign Up Free — Unlock Song →
                    </button>
                    <button onClick={openLogin}
                      style={{background:"rgba(255,255,255,.06)",border:`1px solid ${T.border}`,borderRadius:8,color:T.text,fontSize:13,fontWeight:700,padding:"13px 20px",cursor:"pointer"}}>
                      Log In
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Nudge below */}
      <div style={{textAlign:"center",marginTop:18,display:"flex",alignItems:"center",justifyContent:"center",gap:16,flexWrap:"wrap"}}>
        <p style={{fontSize:12,color:T.muted,fontFamily:"'Space Mono',monospace"}}>
          Free to try · No credit card required · Export unlocked after sign-up
        </p>
        {step===3&&(
          <button onClick={()=>openSong("s8")}
            style={{background:"none",border:"none",color:T.accent,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"'Space Mono',monospace",textDecoration:"underline"}}>
            👂 Listen to a real song →
          </button>
        )}
      </div>
    </section>
  );
}

/* ── HOME ── */
function HomePage() {
  const {openSignup,setPage,plans}=useCtx();
  return (
    <div style={{position:"relative",zIndex:1}}>
      <section style={{minHeight:"calc(100vh - 64px)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",textAlign:"center",padding:"100px 24px 72px"}}>
        <div style={{display:"inline-flex",alignItems:"center",gap:8,background:"rgba(0,245,160,.08)",border:"1px solid rgba(0,245,160,.2)",borderRadius:100,padding:"5px 16px",fontFamily:MONO,fontSize:10,letterSpacing:1.5,textTransform:"uppercase",color:T.accent,marginBottom:30,animation:"fadeUp .5s both"}}>
          <div style={{width:5,height:5,background:T.accent,borderRadius:"50%",animation:"pulse 2s infinite"}}/>
          AI Music Creation · Made in Lagos
        </div>
        <h1 style={{fontSize:"clamp(46px,8.5vw,110px)",fontWeight:800,lineHeight:.9,letterSpacing:-3,maxWidth:920,animation:"fadeUp .5s .1s both"}}>
          Make <span style={{background:`linear-gradient(135deg,${T.accent},${T.accent2})`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text"}}>hit songs</span><br/>in minutes.
        </h1>
        <p style={{maxWidth:500,margin:"26px auto 0",color:T.muted,fontSize:16,lineHeight:1.75,animation:"fadeUp .5s .2s both"}}>Six-step AI wizard — lyrics, melody, beat, vocals, mix, export. No studio. No instruments.</p>
        <div style={{display:"flex",gap:12,justifyContent:"center",marginTop:42,flexWrap:"wrap",animation:"fadeUp .5s .3s both"}}>
          <Btn size="lg" onClick={openSignup}>Start Creating Free</Btn>
          <Btn size="lg" variant="ghost" onClick={()=>setPage("how")}>See How It Works</Btn>
        </div>
        <div style={{marginTop:56,width:"100%",animation:"fadeUp .5s .4s both"}}><Waveform/></div>
      </section>

      <div style={{display:"flex",justifyContent:"center",flexWrap:"wrap",borderTop:`1px solid ${T.border}`,borderBottom:`1px solid ${T.border}`,background:"rgba(12,12,30,.7)",backdropFilter:"blur(12px)"}}>
        {[["6","Simple Steps"],["∞","Genre Styles"],["3","Languages"],["MP3","+ WAV Export"]].map(([n,l],i)=>(
          <div key={i} style={{flex:1,minWidth:130,textAlign:"center",padding:"30px 14px",borderRight:i<3?`1px solid ${T.border}`:"none"}}>
            <span style={{display:"block",fontFamily:MONO,fontSize:34,fontWeight:700,color:T.accent}}>{n}</span>
            <div style={{fontSize:11,color:T.muted,marginTop:4,textTransform:"uppercase",letterSpacing:1}}>{l}</div>
          </div>
        ))}
      </div>

      {/* ── COMPOSE DEMO ── */}
      <ComposeSongDemo/>

      <section style={{padding:"80px 36px 64px",maxWidth:1160,margin:"0 auto"}}>
        <Tag>The Process</Tag>
        <h2 style={{fontSize:"clamp(30px,4vw,54px)",fontWeight:800,letterSpacing:-2,marginBottom:50}}>Six steps.<br/>One hit song.</h2>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:2}}>
          {STEPS.map((s,i)=><StepCard key={i} s={s} i={i}/>)}
        </div>
      </section>

      {/* Pricing preview → links to pricing page */}
      <section style={{position:"relative",zIndex:1,background:T.surface,borderTop:`1px solid ${T.border}`,padding:"80px 36px"}}>
        <div style={{maxWidth:1060,margin:"0 auto"}}>
          <Tag>Pricing</Tag>
          <div style={{display:"flex",alignItems:"flex-end",justifyContent:"space-between",marginBottom:48,flexWrap:"wrap",gap:16}}>
            <h2 style={{fontSize:"clamp(30px,4vw,54px)",fontWeight:800,letterSpacing:-2}}>Simple plans.</h2>
            <Btn variant="ghost" onClick={()=>setPage("pricing")}>View full pricing →</Btn>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:2}}>
            {Object.entries(plans).map(([key,plan])=>{
              const featured=key==="creator";
              return (
                <div key={key} style={{background:featured?`linear-gradient(160deg,rgba(0,245,160,.05),${T.bg})`:T.bg,border:`1px solid ${featured?T.accent:T.border}`,padding:"34px 28px",position:"relative"}}>
                  {featured&&<div style={{position:"absolute",top:-12,left:"50%",transform:"translateX(-50%)",background:T.accent,color:"#000",fontFamily:MONO,fontSize:10,fontWeight:700,letterSpacing:1.5,padding:"3px 12px",borderRadius:100,whiteSpace:"nowrap"}}>MOST POPULAR</div>}
                  <div style={{fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:1.5,color:T.muted,marginBottom:12}}>{plan.label}</div>
                  <div style={{fontFamily:MONO,fontSize:36,fontWeight:700,letterSpacing:-2,lineHeight:1}}>{plan.price}</div>
                  <div style={{background:"rgba(0,245,160,.07)",border:"1px solid rgba(0,245,160,.15)",borderRadius:7,padding:"7px 12px",fontSize:12,color:T.accent,fontFamily:MONO,margin:"14px 0 17px"}}>⏱ {plan.mins}m {plan.secs}s / song</div>
                  <Btn full variant={featured?"primary":"ghost"} onClick={openSignup}>{key==="free"?"Get Started Free":key==="pro"?"Contact Sales":"Start Creating"}</Btn>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── COMMUNITY PREVIEW ── */}
      <section style={{padding:"80px 36px",maxWidth:1160,margin:"0 auto"}}>
        <Tag>Community</Tag>
        <div style={{display:"flex",alignItems:"flex-end",justifyContent:"space-between",marginBottom:44,flexWrap:"wrap",gap:14}}>
          <div>
            <h2 style={{fontSize:"clamp(28px,4vw,52px)",fontWeight:800,letterSpacing:-2,marginBottom:8}}>
              Songs people are making.
            </h2>
            <p style={{color:T.muted,fontSize:14,maxWidth:460}}>
              Free plan songs are always public. Paid artists choose what to share.
            </p>
          </div>
          <Btn variant="ghost" onClick={()=>setPage("discover")}>Browse all tracks →</Btn>
        </div>

        {/* Mini song cards preview — 3 featured */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14,marginBottom:28}}>
          {[
            {title:"Amapiano Sunset",  artist:"Kemi A.",    genre:"Amapiano",plays:"1.2k",likes:211,color:"#f5c518",av:"K",plan:"pro"},
            {title:"Afro Love Story",  artist:"Ngozi E.",   genre:"Afrobeats",plays:"1.9k",likes:302,color:"#ff3cac",av:"N",plan:"pro"},
            {title:"Lagos Hustle",     artist:"Tunde B.",   genre:"Afrobeats",plays:"891", likes:142,color:"#00f5a0",av:"T",plan:"free"},
          ].map((s,i)=>(
            <div key={i} onClick={()=>setPage("discover")}
              style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:12,overflow:"hidden",cursor:"pointer",transition:"all .2s"}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(0,245,160,.25)";e.currentTarget.style.transform="translateY(-3px)"}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor=T.border;e.currentTarget.style.transform="translateY(0)"}}>
              <div style={{height:64,background:`linear-gradient(135deg,${s.color}22,rgba(123,94,167,.25))`,display:"flex",alignItems:"center",justifyContent:"center",borderBottom:`1px solid ${T.border}`,position:"relative"}}>
                <span style={{fontSize:26}}>🎵</span>
                <div style={{position:"absolute",top:7,right:8,background:`${s.color}20`,border:`1px solid ${s.color}35`,borderRadius:100,padding:"2px 8px",fontSize:9,fontWeight:700,color:s.color,fontFamily:MONO,textTransform:"uppercase"}}>
                  {s.plan==="free"?"Free":s.plan==="pro"?"Pro":"Creator"}
                </div>
              </div>
              <div style={{padding:"13px 15px"}}>
                <div style={{fontSize:13,fontWeight:700,marginBottom:3}}>{s.title}</div>
                <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:10}}>
                  <div style={{width:16,height:16,borderRadius:"50%",background:`${s.color}30`,border:`1px solid ${s.color}50`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:8,fontWeight:700,color:s.color}}>{s.av}</div>
                  <span style={{fontSize:11,color:T.muted}}>{s.artist}</span>
                  <span style={{marginLeft:"auto",fontSize:10,background:`${s.color}12`,color:s.color,border:`1px solid ${s.color}28`,borderRadius:100,padding:"2px 8px",fontWeight:700}}>{s.genre}</span>
                </div>
                <div style={{display:"flex",gap:12,paddingTop:9,borderTop:`1px solid ${T.border}`}}>
                  <span style={{fontSize:11,color:T.muted,display:"flex",alignItems:"center",gap:4}}>▶ {s.plays}</span>
                  <span style={{fontSize:11,color:T.muted,display:"flex",alignItems:"center",gap:4}}>♥ {s.likes}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:11,padding:"16px 22px",display:"flex",alignItems:"center",gap:16,flexWrap:"wrap"}}>
          <div style={{display:"flex",gap:18,flex:1,flexWrap:"wrap"}}>
            <div style={{display:"flex",alignItems:"center",gap:7}}>
              <div style={{width:7,height:7,borderRadius:"50%",background:T.muted}}/>
              <span style={{fontSize:12,color:T.muted}}><strong style={{color:T.text}}>Free plan</strong> — songs always public</span>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:7}}>
              <div style={{width:7,height:7,borderRadius:"50%",background:T.accent}}/>
              <span style={{fontSize:12,color:T.muted}}><strong style={{color:T.text}}>Creator / Pro</strong> — artists choose public or private</span>
            </div>
          </div>
          <Btn size="sm" variant="ghost" onClick={()=>setPage("discover")}>See all songs →</Btn>
        </div>
      </section>

      <section style={{padding:"100px 36px",textAlign:"center",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:520,height:360,background:`radial-gradient(ellipse,rgba(0,245,160,.07) 0%,transparent 70%)`,pointerEvents:"none"}}/>
        <h2 style={{fontSize:"clamp(34px,5.5vw,72px)",fontWeight:800,letterSpacing:-2,lineHeight:.93,maxWidth:660,margin:"0 auto 16px"}}>
          Your next hit starts <span style={{background:`linear-gradient(135deg,${T.accent},${T.accent2})`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text"}}>right now.</span>
        </h2>
        <p style={{color:T.muted,fontSize:15,maxWidth:420,margin:"0 auto 36px"}}>Thousands of artists across Nigeria and Africa already creating with ZAI.</p>
        <Btn size="lg" onClick={openSignup}>Open ZAI Studio Free →</Btn>
      </section>
    </div>
  );
}

/* ── HOW PAGE ── */
function HowPage() {
  const {openSignup}=useCtx();
  const FLOW=[{i:"✍️",l:"Lyrics",a:true},{i:"🎵",l:"Melody",a:true},{i:"🥁",l:"Beat",a:true},{i:"🎤",l:"Vocals",a:true},{i:"⚙️",l:"FFmpeg",a:false},{i:"🗃️",l:"Storage",a:false},{i:"⬇️",l:"Export",a:false}];
  const STACK=[["01","Lyrics","OpenAI GPT-4 · Suno AI"],["02","Melody","Suno AI · Udio"],["03","Beat","Pre-trained Beat Gen"],["04","Vocals","ElevenLabs · Suno AI"],["AUD","Processing","FFmpeg"],["STG","Storage","Firebase · AWS S3"],["PAY","Payments","Paystack · Flutterwave"],["WEB","Frontend","React · Next.js"]];
  return (
    <div style={{paddingTop:0,position:"relative",zIndex:1}}>
      <section style={{padding:"70px 36px 48px",maxWidth:840,margin:"0 auto",textAlign:"center"}}>
        <Tag>Process</Tag>
        <h1 style={{fontSize:"clamp(36px,6vw,78px)",fontWeight:800,letterSpacing:-2,lineHeight:.92,marginBottom:16,animation:"fadeUp .5s both"}}>How ZAI <span style={{background:`linear-gradient(135deg,${T.accent},${T.accent2})`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text"}}>works.</span></h1>
        <p style={{color:T.muted,fontSize:15,maxWidth:480,margin:"0 auto",animation:"fadeUp .5s .1s both"}}>Six guided steps powered by AI. From blank page to mastered track — entirely in your browser.</p>
      </section>
      <section style={{padding:"0 36px 72px",maxWidth:1160,margin:"0 auto"}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:2}}>{STEPS.map((s,i)=><StepCard key={i} s={s} i={i}/>)}</div>
      </section>
      <section style={{background:T.surface,borderTop:`1px solid ${T.border}`,borderBottom:`1px solid ${T.border}`,padding:"72px 36px"}}>
        <div style={{maxWidth:960,margin:"0 auto"}}>
          <Tag>Architecture</Tag>
          <h2 style={{fontSize:"clamp(26px,4vw,48px)",fontWeight:800,letterSpacing:-2,marginBottom:44}}>Backend Flow</h2>
          <div style={{display:"flex",alignItems:"center",overflowX:"auto",paddingBottom:12}}>
            {FLOW.map((f,i)=>(
              <div key={i} style={{display:"contents"}}>
                <div style={{display:"flex",flexDirection:"column",alignItems:"center",minWidth:90,textAlign:"center"}}>
                  <div style={{width:50,height:50,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,border:`2px solid ${f.a?T.accent:T.border}`,background:T.bg,boxShadow:f.a?`0 0 16px rgba(0,245,160,.2)`:"none"}}>{f.i}</div>
                  <div style={{fontSize:9,fontWeight:600,marginTop:8,color:T.muted,textTransform:"uppercase",letterSpacing:.5}}>{f.l}</div>
                </div>
                {i<FLOW.length-1&&<div style={{flex:1,height:1,background:`linear-gradient(90deg,${T.accent},${T.accent2})`,opacity:.3,minWidth:12,position:"relative",top:-12}}/>}
              </div>
            ))}
          </div>
        </div>
      </section>
      <section style={{padding:"72px 36px",maxWidth:1160,margin:"0 auto"}}>
        <Tag>Technology</Tag>
        <h2 style={{fontSize:"clamp(26px,4vw,48px)",fontWeight:800,letterSpacing:-2,marginBottom:40}}>The Tech Stack</h2>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:2}}>
          {STACK.map(([step,name,tech],i)=>(
            <div key={i} style={{background:T.surface,border:`1px solid ${T.border}`,padding:"20px 17px",transition:"background .18s"}} onMouseEnter={e=>e.currentTarget.style.background=T.surface2} onMouseLeave={e=>e.currentTarget.style.background=T.surface}>
              <div style={{fontFamily:MONO,fontSize:10,color:T.accent2,letterSpacing:1.5,textTransform:"uppercase",marginBottom:7}}>{step}</div>
              <div style={{fontSize:14,fontWeight:700,marginBottom:4}}>{name}</div>
              <div style={{fontSize:11,color:T.muted,fontFamily:MONO}}>{tech}</div>
            </div>
          ))}
        </div>
      </section>
      <div style={{textAlign:"center",padding:"0 36px 90px"}}><Btn size="lg" onClick={openSignup}>Start Making Music →</Btn></div>
    </div>
  );
}

/* ── STUDIO PAGE ── */
const SIDEBAR=[{icon:"✍️",label:"Lyrics"},{icon:"🎵",label:"Melody"},{icon:"🥁",label:"Instrumentals"},{icon:"🎤",label:"AI Vocals"},{icon:"🎚️",label:"Mix & Master"},{icon:"🚀",label:"Export"}];
const MOODS=["Hype","Romantic","Sad","Spiritual","Party","Angry"];
const GENRES=["Afrobeats","Hip-Hop","Gospel","Amapiano","R&B","Fuji","Highlife"];
const VOICES=["Male 🎙️","Female 🎤","Robotic 🤖"];
const EMOTIONS=["Happy 😊","Sad 😢","Hype 🔥","Chill 😌"];

function StudioPage() {
  const {user,openLogin,openSignup,plans}=useCtx();
  const [step,setStep]=useState(0);const [mood,setMood]=useState(0);const [genre,setGenre]=useState(0);
  const [voice,setVoice]=useState(0);const [emotion,setEmotion]=useState(0);
  const [theme,setTheme]=useState("");const [generating,setGen]=useState(false);const [lyrics,setLyrics]=useState(null);
  const planKey=user?.plan||"free"; const plan=plans[planKey]; const tl=`${plan.mins}m ${plan.secs}s`;
  const genLyrics=()=>{
    if(!user){openLogin();return;}
    setGen(true);setLyrics(null);
    setTimeout(()=>{setGen(false);setLyrics(`[Verse 1]\nRolling through ${theme||"Lagos"}, feeling alive\nHustling every day, watching my dreams thrive\nThe city never sleeps, neither do I\nAfrobeats in my soul, touching the sky\n\n[Chorus]\nThis is my time, let the music play\nZAI got the vibe, nothing in my way\nEvery beat I drop, the crowd goes wild\nBorn a champion since I was a child`);},2000);
  };
  return (
    <div style={{paddingTop:0,minHeight:"100vh",position:"relative",zIndex:1}}>
      <div style={{padding:"34px 36px 56px",maxWidth:1280,margin:"0 auto"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:22,flexWrap:"wrap",gap:12}}>
          <div><Tag>ZAI Studio</Tag><h1 style={{fontSize:"clamp(24px,3vw,40px)",fontWeight:800,letterSpacing:-1.5}}>Music Studio</h1></div>
          {user&&<div style={{display:"flex",alignItems:"center",gap:10,background:T.surface2,border:`1px solid ${T.border}`,borderRadius:9,padding:"9px 15px"}}>
            <span style={{fontSize:12,color:T.muted}}>Plan:</span><Badge color={plan.color}>{plan.label}</Badge>
            <span style={{fontFamily:MONO,fontSize:11,color:T.accent}}>⏱ {tl}/song</span>
          </div>}
        </div>
        {!user&&<div style={{background:"rgba(0,245,160,.06)",border:"1px solid rgba(0,245,160,.2)",borderRadius:11,padding:"16px 20px",marginBottom:20,display:"flex",alignItems:"center",justifyContent:"space-between",gap:14,flexWrap:"wrap"}}>
          <div><div style={{fontSize:14,fontWeight:700,marginBottom:3}}>Sign in to save work & export songs</div><div style={{fontSize:13,color:T.muted}}>Preview the studio freely — exports require an account.</div></div>
          <div style={{display:"flex",gap:8,flexShrink:0}}><Btn size="sm" variant="ghost" onClick={openLogin}>Log In</Btn><Btn size="sm" onClick={openSignup}>Sign Up Free</Btn></div>
        </div>}
        <div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:13,overflow:"hidden",boxShadow:"0 24px 70px rgba(0,0,0,.5)"}}>
          <div style={{background:T.bg,borderBottom:`1px solid ${T.border}`,padding:"11px 20px",display:"flex",alignItems:"center",gap:12}}>
            <div style={{display:"flex",gap:5}}>{["#ff5f57","#febc2e","#28c840"].map((c,i)=><div key={i} style={{width:9,height:9,borderRadius:"50%",background:c}}/>)}</div>
            <span style={{fontFamily:MONO,fontSize:11,color:T.muted}}>ZAI Studio — New Track</span>
            {user&&<span style={{marginLeft:"auto",fontFamily:MONO,fontSize:11,color:T.accent}}>⏱ Limit: {tl}</span>}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"185px 1fr 180px",minHeight:440}}>
            <div style={{borderRight:`1px solid ${T.border}`,padding:"16px 0"}}>
              {SIDEBAR.map((s,i)=>(
                <div key={i} onClick={()=>setStep(i)} style={{display:"flex",alignItems:"center",gap:9,padding:"11px 14px",fontSize:13,cursor:"pointer",borderLeft:`2px solid ${step===i?T.accent:"transparent"}`,background:step===i?"rgba(0,245,160,.05)":"transparent",color:step===i?T.accent:T.text,transition:"all .13s"}}>
                  <span style={{fontSize:14}}>{s.icon}</span><span style={{fontWeight:600}}>{s.label}</span><span style={{fontFamily:MONO,fontSize:8,color:T.muted,marginLeft:"auto"}}>0{i+1}</span>
                </div>
              ))}
            </div>
            <div style={{padding:"24px 28px",animation:"fadeIn .3s"}}>
              {step===0&&<div>
                <div style={{fontSize:16,fontWeight:700,marginBottom:4}}>Generate Lyrics</div>
                <div style={{fontSize:13,color:T.muted,marginBottom:18}}>Enter a theme — AI writes the full song</div>
                <div style={{marginBottom:12}}><Field label="Song Theme / Idea" value={theme} onChange={setTheme} placeholder="e.g. Lagos hustle, heartbreak, faith…"/></div>
                <div style={{background:T.bg,border:`1px solid ${T.border}`,borderRadius:9,padding:16,fontSize:12,lineHeight:1.9,color:T.muted,fontFamily:MONO,minHeight:148,whiteSpace:"pre-wrap"}}>
                  {generating?<span style={{color:T.accent}}>Generating your lyrics…</span>:lyrics?lyrics.split("\n").map((l,i)=><span key={i} style={{color:l.startsWith("[")?T.accent:l.includes("ZAI")?T.text:T.muted}}>{l}<br/></span>):<span style={{color:T.dim}}>Your lyrics will appear here…</span>}
                </div>
                <div style={{marginTop:12,display:"flex",gap:7,flexWrap:"wrap"}}>
                  <Btn size="sm" onClick={genLyrics} disabled={generating}>✨ {lyrics?"Regenerate":"Generate Lyrics"}</Btn>
                  {lyrics&&<Btn size="sm" variant="ghost">✏️ Edit Manually</Btn>}
                  <Btn size="sm" variant="ghost">🌍 Switch Language</Btn>
                </div>
              </div>}
              {step===1&&<div>
                <div style={{fontSize:16,fontWeight:700,marginBottom:4}}>Choose Melody</div>
                <div style={{fontSize:13,color:T.muted,marginBottom:18}}>AI suggests melodies based on your lyrics</div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:16}}>
                  {["Upbeat Flow","Smooth Groove","Dark Trap","Gospel Rise","Afro Bounce","Chill Wave"].map((m,i)=>(
                    <button key={i} style={{background:i===0?"rgba(0,245,160,.1)":T.bg,border:`1px solid ${i===0?T.accent:T.border}`,borderRadius:8,padding:"13px 8px",textAlign:"center",cursor:"pointer"}}>
                      <div style={{fontSize:17,marginBottom:4}}>🎵</div>
                      <div style={{fontSize:11,fontWeight:700,color:i===0?T.accent:T.text}}>{m}</div>
                    </button>
                  ))}
                </div>
              </div>}
              {step===2&&<div>
                <div style={{fontSize:16,fontWeight:700,marginBottom:4}}>Build Instrumentals</div>
                <div style={{fontSize:13,color:T.muted,marginBottom:18}}>Adjust layers and volume levels</div>
                {["Drums","Bass","Synth Lead","Pad / Chords","Melody Hook"].map((t,i)=>(
                  <div key={t} style={{display:"flex",alignItems:"center",gap:11,padding:"10px 0",borderBottom:`1px solid ${T.border}`}}>
                    <span style={{width:86,fontSize:12,fontWeight:600}}>{t}</span>
                    <div style={{flex:1,height:4,background:T.surface2,borderRadius:2,overflow:"hidden"}}>
                      <div style={{height:"100%",width:`${[80,65,50,40,70][i]}%`,background:`linear-gradient(90deg,${T.accent3},${T.accent})`,borderRadius:2}}/>
                    </div>
                    <span style={{fontFamily:MONO,fontSize:11,color:T.muted,width:26}}>{[80,65,50,40,70][i]}%</span>
                  </div>
                ))}
              </div>}
              {step===3&&<div>
                <div style={{fontSize:16,fontWeight:700,marginBottom:4}}>AI Vocals</div>
                <div style={{fontSize:13,color:T.muted,marginBottom:18}}>Choose voice style and emotion</div>
                <div style={{marginBottom:16}}>
                  <div style={{fontSize:11,fontWeight:700,color:T.muted,textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>Voice Style</div>
                  <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>{VOICES.map((v,i)=><button key={i} onClick={()=>setVoice(i)} style={{padding:"8px 13px",borderRadius:8,fontSize:13,fontWeight:700,border:`1px solid ${voice===i?T.accent:T.border}`,background:voice===i?"rgba(0,245,160,.1)":"transparent",color:voice===i?T.accent:T.muted,cursor:"pointer"}}>{v}</button>)}</div>
                </div>
                <div>
                  <div style={{fontSize:11,fontWeight:700,color:T.muted,textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>Emotion</div>
                  <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>{EMOTIONS.map((e,i)=><button key={i} onClick={()=>setEmotion(i)} style={{padding:"8px 13px",borderRadius:8,fontSize:13,fontWeight:700,border:`1px solid ${emotion===i?T.accent2:T.border}`,background:emotion===i?"rgba(255,60,172,.1)":"transparent",color:emotion===i?T.accent2:T.muted,cursor:"pointer"}}>{e}</button>)}</div>
                </div>
              </div>}
              {step===4&&<div>
                <div style={{fontSize:16,fontWeight:700,marginBottom:4}}>Mix & Master</div>
                <div style={{fontSize:13,color:T.muted,marginBottom:18}}>Final adjustments before export</div>
                {["Volume","Reverb","Panning","Compression","EQ High"].map((ctrl,i)=>(
                  <div key={ctrl} style={{display:"flex",alignItems:"center",gap:11,padding:"10px 0",borderBottom:`1px solid ${T.border}`}}>
                    <span style={{width:98,fontSize:12,fontWeight:600}}>{ctrl}</span>
                    <div style={{flex:1,height:4,background:T.surface2,borderRadius:2,overflow:"hidden"}}>
                      <div style={{height:"100%",width:`${[90,35,50,60,45][i]}%`,background:`linear-gradient(90deg,${T.accent2},${T.accent})`,borderRadius:2}}/>
                    </div>
                    <span style={{fontFamily:MONO,fontSize:11,color:T.muted,width:26}}>{[90,35,50,60,45][i]}%</span>
                  </div>
                ))}
                <div style={{marginTop:16}}><Btn size="sm">🪄 Auto Master</Btn></div>
              </div>}
              {step===5&&<div>
                <div style={{fontSize:16,fontWeight:700,marginBottom:4}}>Export Your Track</div>
                <div style={{fontSize:13,color:T.muted,marginBottom:18}}>Preview, download, and share</div>
                <div style={{background:T.bg,border:`1px solid ${T.border}`,borderRadius:11,padding:18,marginBottom:16}}>
                  <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:15}}>
                    <div style={{width:46,height:46,borderRadius:9,background:`linear-gradient(135deg,${T.accent3},${T.accent2})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>🎵</div>
                    <div><div style={{fontSize:14,fontWeight:700}}>Untitled Track</div><div style={{fontSize:12,color:T.muted,fontFamily:MONO}}>AI Generated · {GENRES[genre]} · {tl}</div></div>
                  </div>
                  <div style={{height:36,background:T.surface2,borderRadius:6,display:"flex",alignItems:"center",padding:"0 12px",gap:9}}>
                    <span style={{color:T.accent}}>▶</span>
                    <div style={{flex:1,height:3,background:T.border,borderRadius:2}}><div style={{width:"38%",height:"100%",background:`linear-gradient(90deg,${T.accent},${T.accent2})`,borderRadius:2}}/></div>
                    <span style={{fontFamily:MONO,fontSize:11,color:T.muted}}>0:44 / {tl}</span>
                  </div>
                </div>
                {user?<div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                  <Btn>⬇ Download MP3</Btn>
                  {planKey!=="free"&&<Btn variant="ghost">⬇ Download WAV</Btn>}
                  <Btn variant="ghost">📤 Share</Btn>
                  <Btn variant="ghost">📚 Library</Btn>
                </div>:<div style={{background:"rgba(255,60,172,.07)",border:"1px solid rgba(255,60,172,.2)",borderRadius:9,padding:"13px 16px"}}>
                  <div style={{fontSize:14,fontWeight:700,marginBottom:4}}>Sign in to download</div>
                  <div style={{fontSize:13,color:T.muted,marginBottom:11}}>Create a free account to export MP3 files.</div>
                  <Btn size="sm" onClick={openSignup}>Sign Up Free →</Btn>
                </div>}
              </div>}
            </div>
            <div style={{borderLeft:`1px solid ${T.border}`,padding:"16px 13px"}}>
              <div style={{fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:1.5,color:T.muted,marginBottom:11}}>Mood</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:4,marginBottom:15}}>
                {MOODS.map((m,i)=><button key={i} onClick={()=>setMood(i)} style={{padding:"4px 10px",borderRadius:100,fontSize:11,fontWeight:700,border:`1px solid ${mood===i?T.accent:T.border}`,background:mood===i?"rgba(0,245,160,.1)":"transparent",color:mood===i?T.accent:T.muted,cursor:"pointer"}}>{m}</button>)}
              </div>
              <div style={{fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:1.5,color:T.muted,marginBottom:9}}>Genre</div>
              {GENRES.map((g,i)=><div key={i} onClick={()=>setGenre(i)} style={{display:"flex",alignItems:"center",gap:7,padding:"7px 0",borderBottom:`1px solid ${T.border}`,fontSize:12,cursor:"pointer",color:genre===i?T.accent:T.muted}}>
                <div style={{width:4,height:4,borderRadius:"50%",background:genre===i?T.accent:T.dim,flexShrink:0}}/>{g}
              </div>)}
            </div>
          </div>
          <div style={{borderTop:`1px solid ${T.border}`,padding:"11px 20px",display:"flex",alignItems:"center",gap:15,background:T.bg}}>
            <span style={{fontFamily:MONO,fontSize:11,color:T.muted,whiteSpace:"nowrap"}}>Step {step+1} / 6</span>
            <div style={{flex:1,height:3,background:T.border,borderRadius:2,overflow:"hidden"}}>
              <div style={{height:"100%",width:`${((step+1)/6)*100}%`,background:`linear-gradient(90deg,${T.accent},${T.accent2})`,transition:"width .4s",borderRadius:2}}/>
            </div>
            <div style={{display:"flex",gap:7}}>
              {step>0&&<Btn size="sm" variant="ghost" onClick={()=>setStep(s=>s-1)}>← Back</Btn>}
              <Btn size="sm" onClick={()=>{if(!user&&step===4){openLogin();return;}setStep(s=>Math.min(s+1,5))}}>{step<5?`Next: ${SIDEBAR[step+1]?.label} →`:"🎉 Finish"}</Btn>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════
   EDITABLE PRICING PAGE
═══════════════════════════════════════ */
function PricingPage() {
  const { plans, setPlans, openSignup, user } = useCtx();
  const isAdmin = user?.role === "admin";

  // Local editable state (admin only)
  const [editing, setEditing]   = useState(false);
  const [local,   setLocal]     = useState(null);
  const [saved,   setSaved]     = useState(false);
  const [newFeat, setNewFeat]   = useState({ free:"", creator:"", pro:"" });

  const startEdit = () => { setLocal(JSON.parse(JSON.stringify(plans))); setEditing(true); };
  const cancelEdit = () => { setLocal(null); setEditing(false); setSaved(false); };
  const saveEdit = () => {
    setPlans({ ...local });
    setSaved(true);
    setTimeout(() => { setEditing(false); setLocal(null); setSaved(false); }, 1600);
  };

  const upd = (key, field, val) =>
    setLocal(p => ({ ...p, [key]: { ...p[key], [field]: val } }));

  const addFeat = key => {
    const v = newFeat[key].trim();
    if (!v) return;
    setLocal(p => ({ ...p, [key]: { ...p[key], features: [...(p[key].features||[]), v] } }));
    setNewFeat(f => ({ ...f, [key]: "" }));
  };

  const removeFeat = (key, idx) =>
    setLocal(p => ({ ...p, [key]: { ...p[key], features: p[key].features.filter((_,i)=>i!==idx) } }));

  const display = editing ? local : plans;

  return (
    <div style={{paddingTop:0,minHeight:"100vh",position:"relative",zIndex:1}}>
      <div style={{padding:"72px 36px 110px",maxWidth:1100,margin:"0 auto"}}>

        {/* Header */}
        <div style={{textAlign:"center",marginBottom:56}}>
          <Tag>Pricing</Tag>
          <h1 style={{fontSize:"clamp(36px,6vw,74px)",fontWeight:800,letterSpacing:-2,lineHeight:.93,marginBottom:13}}>
            Simple plans.<br/>Powerful music.
          </h1>
          <p style={{color:T.muted,fontSize:15,maxWidth:420,margin:"0 auto"}}>
            Song duration per plan is admin-controlled. Current limits are shown on each card.
          </p>
        </div>

        {/* Admin edit toolbar */}
        {isAdmin && (
          <div style={{background:editing?"rgba(0,245,160,.06)":"rgba(255,60,172,.06)",border:`1px solid ${editing?"rgba(0,245,160,.25)":"rgba(255,60,172,.25)"}`,borderRadius:12,padding:"16px 22px",marginBottom:36,display:"flex",alignItems:"center",justifyContent:"space-between",gap:14,flexWrap:"wrap"}}>
            <div>
              <div style={{fontSize:14,fontWeight:700,marginBottom:3}}>{editing?"📝 Editing Pricing — changes are live on save":"✏️ Admin: You can edit this pricing page"}</div>
              <div style={{fontSize:13,color:T.muted}}>{editing?"Modify prices, durations, features and plan names below.":"Click Edit Pricing to update plan details."}</div>
            </div>
            <div style={{display:"flex",gap:9,flexShrink:0}}>
              {!editing
                ? <Btn size="sm" variant="pink" onClick={startEdit}>✏️ Edit Pricing</Btn>
                : <>
                    <Btn size="sm" variant="ghost" onClick={cancelEdit}>Cancel</Btn>
                    <Btn size="sm" onClick={saveEdit}>{saved?"✅ Saved!":"💾 Save Changes"}</Btn>
                  </>
              }
            </div>
          </div>
        )}

        {/* Duration info banner */}
        <div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:11,padding:"15px 22px",marginBottom:40,display:"flex",alignItems:"center",gap:16,flexWrap:"wrap"}}>
          <span style={{fontSize:19}}>⏱</span>
          <div style={{flex:1}}>
            <div style={{fontSize:13,fontWeight:700,marginBottom:2}}>Admin-Controlled Song Duration</div>
            <div style={{fontSize:12,color:T.muted}}>Limits are set by admins per plan and apply immediately.</div>
          </div>
          <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
            {Object.entries(display).map(([key,p])=>(
              <div key={key} style={{background:T.surface2,border:`1px solid ${T.border}`,borderRadius:7,padding:"7px 13px",textAlign:"center"}}>
                <div style={{fontFamily:MONO,fontSize:13,fontWeight:700,color:p.color}}>{p.mins}m {p.secs}s</div>
                <div style={{fontSize:10,color:T.muted,marginTop:1}}>{p.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── EDIT MODE: stacked full-width cards ── */}
        {editing && (
          <div style={{display:"flex",flexDirection:"column",gap:20}}>
            {Object.entries(display).map(([key,plan])=>(
              <div key={key} style={{background:T.surface,border:`2px solid ${plan.color}`,borderRadius:14,overflow:"hidden"}}>
                {/* Card header strip */}
                <div style={{background:`${plan.color}14`,borderBottom:`1px solid ${plan.color}30`,padding:"14px 24px",display:"flex",alignItems:"center",gap:14}}>
                  <div style={{width:10,height:10,borderRadius:"50%",background:plan.color}}/>
                  <span style={{fontSize:14,fontWeight:800,color:plan.color,letterSpacing:.5}}>{plan.label}</span>
                  <span style={{fontFamily:MONO,fontSize:12,color:T.muted,marginLeft:4}}>{plan.price}</span>
                  {plan.featured&&<span style={{marginLeft:"auto",background:T.accent,color:"#000",fontFamily:MONO,fontSize:10,fontWeight:700,letterSpacing:1,padding:"2px 10px",borderRadius:100}}>MOST POPULAR</span>}
                </div>
                {/* Edit body — two-column grid */}
                <div style={{padding:"22px 24px",display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
                  {/* Left col: identity + timing */}
                  <div style={{display:"flex",flexDirection:"column",gap:13}}>
                    <Field label="Plan Name" value={plan.label} onChange={v=>upd(key,"label",v)}/>
                    <Field label="Price (display)" value={plan.price} onChange={v=>upd(key,"price",v)} hint="e.g. ₦4,500/mo or Free"/>
                    <Field label="Tagline" value={plan.tagline||""} onChange={v=>upd(key,"tagline",v)} hint="Short description shown under price"/>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
                      <Field label="Mins"       type="number" value={plan.mins}    onChange={v=>upd(key,"mins",Number(v))}/>
                      <Field label="Secs (0–59)"type="number" value={plan.secs}    onChange={v=>upd(key,"secs",Number(v))}/>
                      <Field label="Songs/mo"   type="number" value={plan.monthly} onChange={v=>upd(key,"monthly",Number(v))}/>
                    </div>
                    {/* Featured toggle */}
                    <div style={{display:"flex",alignItems:"center",gap:12,padding:"12px 14px",background:T.surface2,borderRadius:9,border:`1px solid ${T.border}`}}>
                      <div onClick={()=>upd(key,"featured",!plan.featured)}
                        style={{width:38,height:21,borderRadius:100,background:plan.featured?T.accent:T.dim,position:"relative",transition:"background .2s",cursor:"pointer",flexShrink:0}}>
                        <div style={{width:15,height:15,borderRadius:"50%",background:"#fff",position:"absolute",top:3,left:plan.featured?20:3,transition:"left .2s"}}/>
                      </div>
                      <div>
                        <div style={{fontSize:13,fontWeight:700}}>Featured / Most Popular</div>
                        <div style={{fontSize:11,color:T.muted}}>Shows the "Most Popular" badge on this plan</div>
                      </div>
                    </div>
                  </div>

                  {/* Right col: features */}
                  <div style={{display:"flex",flexDirection:"column",gap:10}}>
                    <div style={{fontSize:11,fontWeight:700,color:T.muted,textTransform:"uppercase",letterSpacing:1.2}}>Features List</div>
                    <div style={{maxHeight:260,overflowY:"auto",display:"flex",flexDirection:"column",gap:6}}>
                      {(plan.features||[]).map((f,fi)=>(
                        <div key={fi} style={{display:"flex",alignItems:"center",gap:8}}>
                          <span style={{color:T.accent,fontSize:11,flexShrink:0}}>✓</span>
                          <div style={{flex:1,background:T.surface2,border:`1px solid ${T.border}`,borderRadius:6,padding:"7px 11px",fontSize:13,color:T.text}}>{f}</div>
                          <button onClick={()=>removeFeat(key,fi)}
                            style={{background:"rgba(255,77,109,.14)",border:"1px solid rgba(255,77,109,.28)",borderRadius:6,color:T.error,fontSize:13,padding:"5px 10px",cursor:"pointer",flexShrink:0}}>✕</button>
                        </div>
                      ))}
                    </div>
                    <div style={{display:"flex",gap:7}}>
                      <input value={newFeat[key]}
                        onChange={e=>setNewFeat(f=>({...f,[key]:e.target.value}))}
                        onKeyDown={e=>e.key==="Enter"&&addFeat(key)}
                        placeholder="Type a feature and press Enter…"
                        style={{flex:1,background:T.surface2,border:`1px solid ${T.border}`,borderRadius:7,padding:"9px 12px",fontSize:13,color:T.text}}/>
                      <button onClick={()=>addFeat(key)}
                        style={{background:T.accent,border:"none",borderRadius:7,color:"#000",fontSize:14,fontWeight:800,padding:"9px 16px",cursor:"pointer"}}>+</button>
                    </div>
                    <div style={{fontSize:11,color:T.muted}}>{(plan.features||[]).length} features · press Enter or click + to add</div>
                  </div>
                </div>
              </div>
            ))}

            <div style={{display:"flex",justifyContent:"center",gap:12,paddingTop:8}}>
              <Btn variant="ghost" onClick={cancelEdit}>Cancel</Btn>
              <Btn onClick={saveEdit} style={{minWidth:180}}>{saved?"✅ Saved!":"💾 Save All Changes"}</Btn>
            </div>
          </div>
        )}

        {/* ── DISPLAY MODE: 3-col grid ── */}
        {!editing && (
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:2}}>
            {Object.entries(display).map(([key,plan])=>{
              const featured = !!plan.featured;
              return (
                <div key={key} style={{background:featured?`linear-gradient(160deg,rgba(0,245,160,.05),${T.bg})`:T.bg,border:`1px solid ${featured?T.accent:T.border}`,padding:"40px 30px",position:"relative"}}>
                  {featured&&<div style={{position:"absolute",top:-12,left:"50%",transform:"translateX(-50%)",background:T.accent,color:"#000",fontFamily:MONO,fontSize:10,fontWeight:700,letterSpacing:1.5,padding:"3px 12px",borderRadius:100,whiteSpace:"nowrap"}}>MOST POPULAR</div>}
                  <div style={{fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:1.5,color:T.muted,marginBottom:13}}>{plan.label}</div>
                  <div style={{fontFamily:MONO,fontSize:42,fontWeight:700,letterSpacing:-2,lineHeight:1}}>{plan.price}</div>
                  <div style={{fontSize:12,color:T.muted,marginTop:5}}>{key==="free"?"Free forever":"/mo"}</div>
                  {plan.tagline&&<div style={{fontSize:13,color:T.muted,marginTop:4,fontStyle:"italic"}}>{plan.tagline}</div>}
                  <div style={{background:"rgba(0,245,160,.07)",border:"1px solid rgba(0,245,160,.15)",borderRadius:8,padding:"7px 12px",fontSize:12,color:T.accent,fontFamily:MONO,margin:"15px 0 17px"}}>
                    ⏱ {plan.mins}m {plan.secs}s per song
                  </div>
                  <Hr/>
                  <ul style={{listStyle:"none",display:"flex",flexDirection:"column",gap:9,marginBottom:26}}>
                    {(plan.features||[]).map((f,j)=>(
                      <li key={j} style={{display:"flex",alignItems:"flex-start",gap:8,fontSize:13,color:T.muted}}>
                        <span style={{color:T.accent,fontSize:11,marginTop:1}}>✓</span>{f}
                      </li>
                    ))}
                  </ul>
                  <Btn full variant={featured?"primary":"ghost"} onClick={openSignup}>
                    {key==="free"?"Get Started Free":key==="pro"?"Contact Sales":"Start Creating"}
                  </Btn>
                </div>
              );
            })}
          </div>
        )}

        <p style={{textAlign:"center",marginTop:50,fontSize:13,color:T.muted}}>All plans: Paystack &amp; Flutterwave · Prices in Naira</p>
      </div>
    </div>
  );
}

/* ── ABOUT PAGE ── */
function AboutPage() {
  const {openSignup}=useCtx();
  return (
    <div style={{paddingTop:0,minHeight:"100vh",position:"relative",zIndex:1}}>
      <section style={{padding:"70px 36px 52px",maxWidth:800,margin:"0 auto"}}>
        <Tag>Our Story</Tag>
        <h1 style={{fontSize:"clamp(34px,5.5vw,68px)",fontWeight:800,letterSpacing:-2,lineHeight:.93,marginBottom:22,animation:"fadeUp .5s both"}}>Music for<br/><span style={{background:`linear-gradient(135deg,${T.accent},${T.accent2})`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text"}}>everyone.</span></h1>
        <p style={{color:T.muted,fontSize:16,lineHeight:1.8,maxWidth:600,animation:"fadeUp .5s .1s both"}}>ZAI was born in Lagos with one mission: to make professional music creation accessible to every African artist — regardless of budget, equipment, or technical skill.</p>
      </section>
      <section style={{background:T.surface,borderTop:`1px solid ${T.border}`,borderBottom:`1px solid ${T.border}`,padding:"64px 36px"}}>
        <div style={{maxWidth:1060,margin:"0 auto",display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:2}}>
          {[["🌍","Made in Lagos","Built by African engineers, musicians, and designers who understand the culture."],
            ["🤖","AI-First","Every step powered by Suno, ElevenLabs, OpenAI — tailored for Afrocentric sounds."],
            ["💳","Local Payments","Pay with Paystack or Flutterwave. No dollar cards — Naira payments welcome."]].map(([i,t,d],idx)=>(
            <div key={idx} style={{padding:"32px 28px",animation:`fadeUp .5s ${idx*.1}s both`}}>
              <div style={{fontSize:32,marginBottom:12}}>{i}</div>
              <div style={{fontSize:18,fontWeight:700,marginBottom:9}}>{t}</div>
              <div style={{fontSize:13,color:T.muted,lineHeight:1.75}}>{d}</div>
            </div>
          ))}
        </div>
      </section>
      <section style={{padding:"70px 36px",maxWidth:1060,margin:"0 auto"}}>
        <Tag>The Team</Tag>
        <h2 style={{fontSize:"clamp(26px,4vw,48px)",fontWeight:800,letterSpacing:-1.5,marginBottom:40}}>Built by music lovers.</h2>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:2}}>
          {[["K","Kemi Adeyemi","CEO & Founder"],["T","Tunde Ojo","CTO"],["N","Ngozi Eze","Head of AI"],["E","Emeka Nwosu","Sound Engineer"]].map(([init,name,role],i)=>(
            <div key={i} style={{background:T.surface,border:`1px solid ${T.border}`,padding:"24px 20px",textAlign:"center"}}>
              <div style={{width:54,height:54,borderRadius:"50%",background:`linear-gradient(135deg,${T.accent3},${T.accent2})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,fontWeight:800,color:"#fff",margin:"0 auto 13px"}}>{init}</div>
              <div style={{fontSize:14,fontWeight:700,marginBottom:3}}>{name}</div>
              <div style={{fontSize:12,color:T.muted}}>{role}</div>
            </div>
          ))}
        </div>
      </section>
      <div style={{textAlign:"center",padding:"0 36px 90px"}}><Btn size="lg" onClick={openSignup}>Start Free Today →</Btn></div>
    </div>
  );
}

/* ═══════════════════════════════════════
   SOCIAL SHARE PANEL (reusable)
═══════════════════════════════════════ */
const SOCIAL_PLATFORMS = [
  {
    id:"whatsapp",  label:"WhatsApp",
    icon:"💬",       bg:"rgba(37,211,102,.13)",  color:"#25d366", border:"rgba(37,211,102,.3)",
    getUrl:(url,title)=>`https://wa.me/?text=${encodeURIComponent(title+" "+url)}`,
  },
  {
    id:"twitter",   label:"Twitter / X",
    icon:"𝕏",        bg:"rgba(29,161,242,.12)",  color:"#1da1f2", border:"rgba(29,161,242,.3)",
    getUrl:(url,title)=>`https://twitter.com/intent/tweet?text=${encodeURIComponent(title+" — listen on ZAI Music:")}&url=${encodeURIComponent(url)}`,
  },
  {
    id:"facebook",  label:"Facebook",
    icon:"📘",       bg:"rgba(24,119,242,.12)",   color:"#1877f2", border:"rgba(24,119,242,.3)",
    getUrl:(url,title)=>`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
  },
  {
    id:"telegram",  label:"Telegram",
    icon:"✈️",       bg:"rgba(0,136,204,.12)",    color:"#0088cc", border:"rgba(0,136,204,.3)",
    getUrl:(url,title)=>`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title+" — AI music on ZAI")}`,
  },
  {
    id:"tiktok",    label:"TikTok",
    icon:"🎵",       bg:"rgba(255,0,80,.1)",      color:"#ff0050", border:"rgba(255,0,80,.28)",
    getUrl:(url,title)=>`https://www.tiktok.com/share?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`,
  },
  {
    id:"instagram", label:"Instagram",
    icon:"📸",       bg:"rgba(228,64,95,.1)",     color:"#e4405f", border:"rgba(228,64,95,.28)",
    getUrl:(url,title)=>`https://www.instagram.com/`,  // Instagram doesn't support direct URL sharing; open profile
  },
];

function SocialSharePanel({ songTitle, songId, compact=false, onClose }) {
  const [copied, setCopied] = useState(false);
  const shareUrl  = `https://zai.music/s/${songId}`;
  const shareText = `🎵 "${songTitle}" — made with ZAI AI Music`;

  const copyLink = () => {
    try { navigator.clipboard.writeText(shareUrl); } catch(e) {}
    setCopied(true);
    setTimeout(()=>setCopied(false), 2200);
  };

  const openPlatform = (platform) => {
    const url = platform.getUrl(shareUrl, songTitle);
    window.open(url, "_blank", "noopener,noreferrer,width=600,height=480");
  };

  return (
    <div style={{
      background:T.surface,
      border:`1px solid ${T.border}`,
      borderRadius:14,
      padding: compact?"16px":"22px",
      boxShadow:"0 20px 60px rgba(0,0,0,.65)",
    }}>
      {/* Header */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
        <div>
          <div style={{fontSize:13,fontWeight:700,marginBottom:3}}>Share this song</div>
          <div style={{fontSize:11,color:T.muted}}>Anyone can listen — no login needed</div>
        </div>
        {onClose&&<button onClick={onClose} style={{background:"none",border:"none",color:T.muted,fontSize:16,cursor:"pointer",padding:4}}>✕</button>}
      </div>

      {/* URL + Copy */}
      <div style={{display:"flex",gap:7,marginBottom:14}}>
        <div style={{flex:1,background:T.surface2,border:`1px solid ${T.border}`,borderRadius:8,padding:"9px 12px",fontSize:11,color:T.muted,fontFamily:MONO,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
          {shareUrl}
        </div>
        <button onClick={copyLink}
          style={{background:copied?T.accent:T.surface2,border:`1px solid ${copied?T.accent:T.border}`,borderRadius:8,padding:"9px 14px",cursor:"pointer",fontSize:12,fontWeight:700,color:copied?"#000":T.text,transition:"all .18s",whiteSpace:"nowrap",flexShrink:0}}>
          {copied?"✓ Copied!":"📋 Copy"}
        </button>
      </div>

      {/* Social grid */}
      <div style={{fontSize:10,fontWeight:700,color:T.muted,textTransform:"uppercase",letterSpacing:1.5,marginBottom:10,fontFamily:MONO}}>Share on</div>
      <div style={{display:"grid",gridTemplateColumns:`repeat(${compact?3:6},1fr)`,gap:8}}>
        {SOCIAL_PLATFORMS.map(p=>(
          <button key={p.id} onClick={()=>openPlatform(p)}
            title={`Share on ${p.label}`}
            style={{
              background:p.bg,
              border:`1px solid ${p.border}`,
              borderRadius:10,
              padding:compact?"10px 6px":"12px 8px",
              cursor:"pointer",
              display:"flex",flexDirection:"column",alignItems:"center",gap:5,
              transition:"transform .15s, box-shadow .15s",
            }}
            onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow=`0 6px 20px ${p.border}`;}}
            onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="none";}}>
            <span style={{fontSize:compact?16:18}}>{p.icon}</span>
            <span style={{fontSize:9,fontWeight:700,color:p.color,textAlign:"center",lineHeight:1.2}}>{compact?p.label.split("/")[0].trim():p.label}</span>
          </button>
        ))}
      </div>

      {/* Native share (mobile) */}
      {typeof navigator!=="undefined"&&navigator.share&&(
        <button
          onClick={()=>navigator.share({title:songTitle,text:shareText,url:shareUrl}).catch(()=>{})}
          style={{width:"100%",marginTop:12,background:"rgba(255,255,255,.04)",border:`1px solid ${T.border}`,borderRadius:9,padding:"10px",cursor:"pointer",fontSize:13,fontWeight:700,color:T.text,display:"flex",alignItems:"center",justifyContent:"center",gap:8,transition:"background .15s"}}
          onMouseEnter={e=>e.currentTarget.style.background="rgba(255,255,255,.08)"}
          onMouseLeave={e=>e.currentTarget.style.background="rgba(255,255,255,.04)"}>
          📲 Share via device
        </button>
      )}

      <div style={{marginTop:12,fontSize:10,color:T.dim,textAlign:"center",fontFamily:MONO}}>
        🔗 Link opens the song — no account required
      </div>
    </div>
  );
}

/* ── SHARE LINK CELL ── */
function ShareLinkCell({ songId, songTitle="Track", isPublic, onOpen, compact=true }) {
  const [copied,    setCopied]    = useState(false);
  const [showPanel, setShowPanel] = useState(false);
  const shareUrl = `zai.music/s/${songId}`;

  const doCopy = (e) => {
    e&&e.stopPropagation();
    try { navigator.clipboard.writeText("https://"+shareUrl); } catch(er) {}
    setCopied(true);
    setTimeout(()=>setCopied(false), 2000);
  };

  if (!isPublic) {
    return (
      <div style={{display:"flex",alignItems:"center",gap:5}}>
        <span style={{fontSize:11,color:T.dim,fontFamily:MONO}}>🔒 Private</span>
      </div>
    );
  }

  return (
    <div style={{display:"flex",alignItems:"center",gap:5,position:"relative"}}>
      {/* URL pill */}
      <div style={{flex:1,background:T.surface2,border:`1px solid ${T.border}`,borderRadius:6,padding:"5px 9px",fontSize:10,color:T.muted,fontFamily:MONO,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",maxWidth:compact?100:200}}>
        {shareUrl}
      </div>
      {/* Copy */}
      <button onClick={doCopy}
        title="Copy link"
        style={{background:copied?"rgba(0,245,160,.15)":"transparent",border:`1px solid ${copied?T.accent:T.border}`,borderRadius:6,padding:"5px 9px",cursor:"pointer",fontSize:11,color:copied?T.accent:T.muted,transition:"all .18s",whiteSpace:"nowrap",flexShrink:0}}>
        {copied?"✓":"🔗"}
      </button>
      {/* Social share */}
      <button onClick={e=>{e.stopPropagation();setShowPanel(p=>!p);}}
        title="Share on social media"
        style={{background:showPanel?"rgba(0,245,160,.12)":"transparent",border:`1px solid ${showPanel?T.accent:T.border}`,borderRadius:6,padding:"5px 9px",cursor:"pointer",fontSize:13,color:showPanel?T.accent:T.muted,transition:"all .18s",flexShrink:0}}>
        📤
      </button>
      {/* Open player */}
      {onOpen&&<button onClick={e=>{e.stopPropagation();onOpen(songId);}}
        style={{background:"rgba(0,245,160,.1)",border:"1px solid rgba(0,245,160,.28)",borderRadius:6,padding:"5px 9px",cursor:"pointer",fontSize:11,fontWeight:700,color:T.accent,whiteSpace:"nowrap",flexShrink:0}}>
        →
      </button>}

      {/* Social share dropdown */}
      {showPanel&&(
        <div style={{position:"absolute",bottom:"calc(100% + 8px)",right:0,width:360,zIndex:400}}
          onClick={e=>e.stopPropagation()}>
          <SocialSharePanel
            songTitle={songTitle}
            songId={songId}
            compact={true}
            onClose={()=>setShowPanel(false)}
          />
        </div>
      )}
    </div>
  );
}

/* ── PRIVACY TOGGLE COMPONENT ── */
function PrivacyToggle({ isPublic, onChange, locked }) {
  const [hov, setHov] = useState(false);
  return (
    <div style={{position:"relative",display:"inline-block"}}>
      <button
        onClick={locked ? undefined : onChange}
        onMouseEnter={()=>setHov(true)}
        onMouseLeave={()=>setHov(false)}
        style={{display:"flex",alignItems:"center",gap:7,padding:"5px 12px 5px 8px",borderRadius:100,
          border:`1px solid ${isPublic?"rgba(0,245,160,.35)":"rgba(255,255,255,.1)"}`,
          background:isPublic?"rgba(0,245,160,.1)":"rgba(255,255,255,.04)",
          cursor:locked?"not-allowed":"pointer",transition:"all .18s",opacity:locked?.55:1}}>
        <div style={{width:28,height:16,borderRadius:100,background:isPublic?T.accent:T.dim,position:"relative",transition:"background .2s",flexShrink:0}}>
          <div style={{width:11,height:11,borderRadius:"50%",background:"#fff",position:"absolute",top:"50%",transform:"translateY(-50%)",left:isPublic?14:3,transition:"left .2s"}}/>
        </div>
        <span style={{fontSize:11,fontWeight:700,color:isPublic?T.accent:T.muted,letterSpacing:.5,whiteSpace:"nowrap"}}>
          {isPublic?"🌍 Public":"🔒 Private"}
        </span>
      </button>
      {locked&&hov&&(
        <div style={{position:"absolute",bottom:"calc(100% + 8px)",left:"50%",transform:"translateX(-50%)",
          background:T.surface,border:`1px solid ${T.border}`,borderRadius:8,padding:"8px 12px",
          fontSize:11,color:T.muted,whiteSpace:"nowrap",zIndex:100,boxShadow:"0 8px 24px rgba(0,0,0,.4)"}}>
          Free plan songs are always public
        </div>
      )}
    </div>
  );
}

/* ── DASHBOARD PAGE ── */
function DashboardPage() {
  const {user,setPage,plans,openSong}=useCtx();
  const plan    = plans[user?.plan||"free"];
  const tl      = `${plan.mins}m ${plan.secs}s`;
  const isPaid  = user?.plan==="creator" || user?.plan==="pro";

  const [songs,setSongs] = useState([
    {id:1,songId:"s1",title:"Lagos Hustle Vol.1",genre:"Afrobeats",date:"Mar 2025",dur:tl,done:true, isPublic:true},
    {id:2,songId:"s2",title:"Grace & Glory",     genre:"Gospel",   date:"Mar 2025",dur:tl,done:true, isPublic:isPaid?false:true},
    {id:3,songId:"s3",title:"Midnight Vibe",     genre:"R&B",      date:"Feb 2025",dur:tl,done:false,isPublic:false},
  ]);

  const togglePrivacy = (id) => {
    if(!isPaid) return;
    setSongs(prev=>prev.map(s=>s.id===id?{...s,isPublic:!s.isPublic}:s));
  };

  const left         = plan.monthly===9999?"∞":Math.max(0,plan.monthly-songs.length);
  const publicCount  = songs.filter(s=>s.isPublic).length;
  const privateCount = songs.filter(s=>!s.isPublic).length;

  return (
    <div style={{paddingTop:0,minHeight:"100vh",position:"relative",zIndex:1}}>
      <div style={{padding:"42px 36px 72px",maxWidth:1200,margin:"0 auto"}}>

        {/* Header */}
        <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:30,flexWrap:"wrap",gap:12}}>
          <div>
            <div style={{fontSize:13,color:T.muted,marginBottom:4}}>Welcome back,</div>
            <h1 style={{fontSize:"clamp(24px,3vw,40px)",fontWeight:800,letterSpacing:-1.5}}>{user.name} 👋</h1>
          </div>
          <div style={{display:"flex",gap:9}}>
            <Btn variant="ghost" onClick={()=>setPage("discover")}>🌍 Discover</Btn>
            <Btn onClick={()=>setPage("studio")}>+ New Track</Btn>
          </div>
        </div>

        {/* Stats — 5 columns */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:2,marginBottom:26}}>
          {[
            ["🎟","Plan",       plan.label,    T.accent ],
            ["🎵","Songs Made", songs.length,  T.accent2],
            ["⏱","Time/Song",  tl,            T.warn   ],
            ["🌍","Public",     publicCount,   T.accent ],
            ["🔒","Private",    privateCount,  T.muted  ],
          ].map(([icon,label,val,color],i)=>(
            <div key={i} style={{background:T.surface,border:`1px solid ${T.border}`,padding:"18px 15px"}}>
              <div style={{fontSize:18,marginBottom:7}}>{icon}</div>
              <div style={{fontFamily:MONO,fontSize:19,fontWeight:700,color,marginBottom:2}}>{val}</div>
              <div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:.7}}>{label}</div>
            </div>
          ))}
        </div>

        {/* Privacy info banner */}
        {isPaid ? (
          <div style={{background:"rgba(0,245,160,.05)",border:"1px solid rgba(0,245,160,.18)",borderRadius:11,padding:"14px 20px",marginBottom:20,display:"flex",alignItems:"center",gap:14,flexWrap:"wrap"}}>
            <span style={{fontSize:20}}>🔐</span>
            <div style={{flex:1}}>
              <div style={{fontSize:14,fontWeight:700,marginBottom:2}}>You control who hears your music</div>
              <div style={{fontSize:13,color:T.muted}}>
                As a <strong style={{color:plan.color}}>{plan.label}</strong> member, toggle each song between{" "}
                <strong style={{color:T.accent}}>Public</strong> (visible in Discover) and{" "}
                <strong style={{color:T.muted}}>Private</strong> (only you can see it).
              </div>
            </div>
          </div>
        ) : (
          <div style={{background:"rgba(99,99,128,.06)",border:`1px solid ${T.border}`,borderRadius:11,padding:"14px 20px",marginBottom:20,display:"flex",alignItems:"center",justifyContent:"space-between",gap:14,flexWrap:"wrap"}}>
            <div style={{display:"flex",alignItems:"flex-start",gap:13}}>
              <span style={{fontSize:20}}>🌍</span>
              <div>
                <div style={{fontSize:14,fontWeight:700,marginBottom:2}}>Free plan: all songs are public</div>
                <div style={{fontSize:13,color:T.muted}}>Your songs are automatically in the Discover feed. <strong style={{color:T.text}}>Upgrade</strong> to Creator or Studio Pro to make songs private.</div>
              </div>
            </div>
            <Btn size="sm" variant="pink" onClick={()=>setPage("pricing")}>🔒 Unlock Privacy →</Btn>
          </div>
        )}

        {/* Upgrade banner for free users */}
        {!isPaid&&(
          <div style={{background:`linear-gradient(135deg,rgba(0,245,160,.08),rgba(255,60,172,.06))`,border:"1px solid rgba(0,245,160,.2)",borderRadius:11,padding:"14px 20px",marginBottom:22,display:"flex",alignItems:"center",justifyContent:"space-between",gap:14,flexWrap:"wrap"}}>
            <div>
              <div style={{fontSize:14,fontWeight:700,marginBottom:3}}>🚀 Upgrade to Creator or Studio Pro</div>
              <div style={{fontSize:13,color:T.muted}}>Get longer songs, private tracks & premium AI vocals. Current limit: {tl}/song.</div>
            </div>
            <Btn size="sm" onClick={()=>setPage("pricing")}>Upgrade Now</Btn>
          </div>
        )}

        {/* Songs table */}
        <div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:11,overflow:"hidden"}}>
          {/* Table header */}
          <div style={{padding:"15px 20px",borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:10}}>
            <h3 style={{fontSize:15,fontWeight:700}}>My Songs</h3>
            <div style={{display:"flex",alignItems:"center",gap:12}}>
              {isPaid&&<div style={{fontSize:12,color:T.muted}}>
                <span style={{color:T.accent,fontWeight:700}}>{publicCount} public</span>
                {" · "}
                <span>{privateCount} private</span>
              </div>}
              <Badge color={T.muted}>{songs.length} tracks</Badge>
            </div>
          </div>

          {/* Column labels */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 80px 80px 110px 120px 150px 80px",padding:"8px 20px",background:T.surface2,borderBottom:`1px solid ${T.border}`}}>
            {["Track","Genre","Duration","Status","Visibility","Share Link","Actions"].map(h=>(
              <div key={h} style={{fontSize:10,fontWeight:700,color:T.muted,textTransform:"uppercase",letterSpacing:1}}>{h}</div>
            ))}
          </div>

          {songs.map((s,i)=>(
            <div key={s.id} style={{display:"grid",gridTemplateColumns:"1fr 80px 80px 110px 120px 150px 80px",alignItems:"center",padding:"14px 20px",borderBottom:i<songs.length-1?`1px solid ${T.border}`:"none",transition:"background .14s"}}
              onMouseEnter={e=>e.currentTarget.style.background=T.surface2}
              onMouseLeave={e=>e.currentTarget.style.background="transparent"}>

              {/* Track */}
              <div style={{display:"flex",alignItems:"center",gap:11}}>
                <div style={{width:36,height:36,borderRadius:7,background:`linear-gradient(135deg,${T.accent3},${T.accent2})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,flexShrink:0}}>🎵</div>
                <div>
                  <div style={{fontSize:13,fontWeight:700,marginBottom:1}}>{s.title}</div>
                  <div style={{fontSize:11,color:T.muted}}>{s.date}</div>
                </div>
              </div>

              {/* Genre */}
              <div style={{fontSize:12,color:T.muted}}>{s.genre}</div>

              {/* Duration */}
              <div style={{fontFamily:MONO,fontSize:11,color:T.muted}}>{s.dur}</div>

              {/* Status */}
              <Badge color={s.done?T.accent:T.warn}>{s.done?"complete":"draft"}</Badge>

              {/* Visibility */}
              <PrivacyToggle isPublic={s.isPublic} onChange={()=>togglePrivacy(s.id)} locked={!isPaid}/>

              {/* Share Link */}
              <ShareLinkCell songId={s.songId} songTitle={s.title} isPublic={s.isPublic} onOpen={openSong}/>

              {/* Actions */}
              <div style={{display:"flex",gap:5}}>
                <Btn size="sm" variant="ghost" onClick={()=>openSong(s.songId)}>▶</Btn>
                <Btn size="sm" variant="ghost">⬇</Btn>
              </div>
            </div>
          ))}

          {/* Footer note */}
          <div style={{padding:"11px 20px",background:T.surface2,borderTop:`1px solid ${T.border}`,display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:8}}>
            <div style={{fontSize:12,color:T.muted}}>
              {isPaid
                ?"🔐 Toggle visibility anytime — changes are instant"
                :"🌍 Free plan: all songs appear in the public Discover feed"}
            </div>
            {!isPaid&&<button onClick={()=>setPage("pricing")} style={{background:"none",border:"none",color:T.accent,fontSize:12,fontWeight:700,cursor:"pointer"}}>Upgrade for privacy →</button>}
          </div>
        </div>
      </div>
    </div>
  );
}


/* ═══════════════════════════════════════
   ALL SONGS DATA (shared source of truth)
═══════════════════════════════════════ */
const ALL_SONGS = [
  {id:"s1",  title:"Lagos Hustle Vol.1",  artist:"Tunde Bello",   genre:"Afrobeats", dur:"1:30", likes:142, plays:891,  plan:"free",    avatar:"T", color:"#00f5a0",
   lyrics:`[Verse 1]\nRising up from the streets of Lagos town\nEvery dream I carry, won't let me drown\nThe hustle never stops from dusk to dawn\nI was born a winner, yeah I carry on\n\n[Chorus]\nThis is my time, watch me shine\nZAI got the beat, feeling divine\nEvery bar I spit hits different tonight\nBorn a champion, stepping into the light\n\n[Bridge]\nNo more waiting — the moment is now\nI've been grinding — let me show you how`},
  {id:"s2",  title:"Grace & Glory",        artist:"Ngozi Eze",     genre:"Gospel",    dur:"3:00", likes:88,  plays:433,  plan:"creator", avatar:"N", color:"#ff3cac",
   lyrics:`[Verse 1]\nIn the valley, You were with me\nIn the fire, You held me close\nEvery morning, Your mercy finds me\nYou're the One I need the most\n\n[Chorus]\nGrace and glory, filling my soul\nYour love is making me whole\nEvery breath is a song I bring\nTo You, my Lord, my everything\n\n[Outro]\nHallelujah, forever and always`},
  {id:"s3",  title:"Midnight Vibe",         artist:"Emeka Chukwu",  genre:"R&B",       dur:"1:30", likes:64,  plays:290,  plan:"free",    avatar:"E", color:"#7b5ea7",
   lyrics:`[Verse 1]\nCity lights and late-night feelings\nYour voice echoing through the silence\nWe been dancing on the edge of something\nThat I never want to lose\n\n[Chorus]\nMidnight vibe, just me and you\nStars above and oceans blue\nEvery second feels like gold tonight\nHold me close, let's make it right`},
  {id:"s4",  title:"Amapiano Sunset",       artist:"Kemi Adeyemi",  genre:"Amapiano",  dur:"5:00", likes:211, plays:1203, plan:"pro",     avatar:"K", color:"#f5c518",
   lyrics:`[Intro]\nLog drums rolling, feel the vibration\nThis is our sound, African nation\n\n[Verse 1]\nSunset painting gold across the sky\nAmapiano moving, spirits running high\nFeet on the ground but my soul in flight\nThis rhythm takes me through the night\n\n[Chorus]\nSunset, sunset, feel the music flow\nClose your eyes and let your body go\nEvery beat a blessing, every note a prayer\nZAI music floating through the air`},
  {id:"s5",  title:"Street Gospel",         artist:"Tunde Bello",   genre:"Gospel",    dur:"1:30", likes:37,  plays:178,  plan:"free",    avatar:"T", color:"#00f5a0",
   lyrics:`[Verse 1]\nOn the corner, in the struggle\nGod still hears me when I call\nEvery prayer that I have whispered\nHe was catching every fall\n\n[Chorus]\nThis is street gospel, raw and real\nEvery testimony, every deal\nGod of the gutters, God of grace\nHe knows my name, He knows my face`},
  {id:"s6",  title:"Highlife Reborn",       artist:"Amaka Obi",     genre:"Highlife",  dur:"3:00", likes:99,  plays:544,  plan:"creator", avatar:"A", color:"#ff3cac",
   lyrics:`[Verse 1]\nGrandfather's guitar, grandmother's song\nHighlife echoing where we belong\nThe rivers remember, the soil knows the beat\nWe bring it back, this rhythm complete\n\n[Chorus]\nHighlife reborn in our generation\nCarrying forward the whole nation\nFrom Accra to Lagos, the music flows\nWhere our ancestors planted, the spirit grows`},
  {id:"s7",  title:"Naija Drill Vol.2",     artist:"Emeka Chukwu",  genre:"Hip-Hop",   dur:"1:30", likes:175, plays:920,  plan:"free",    avatar:"E", color:"#7b5ea7",
   lyrics:`[Intro]\nZAI on the beat, Naija in the streets\n\n[Verse 1]\nFrom the go I knew I had it\nDouble time flow, never panic\nThey said slow down, I said have it\nNow my pockets looking lavish\n\n[Chorus]\nNaija drill, this is real\nEvery second, every feel\nTop of my game, watch the reveal\nZAI music, this is the deal`},
  {id:"s8",  title:"Afro Love Story",       artist:"Ngozi Eze",     genre:"Afrobeats", dur:"5:00", likes:302, plays:1876, plan:"pro",     avatar:"N", color:"#ff3cac",
   lyrics:`[Verse 1]\nI saw you at the market, Lagos afternoon\nYour smile outshining everything beneath the moon\nI followed the rhythm of your laughter through the crowd\nSomehow I knew your name was calling out loud\n\n[Chorus]\nAfro love story, written in the stars\nFrom Lagos to London, crossing every scar\nYour heartbeat is my favourite Afrobeats song\nWith you is exactly where I belong`},
  {id:"s9",  title:"Church Bells",          artist:"Kemi Adeyemi",  genre:"Gospel",    dur:"3:00", likes:56,  plays:310,  plan:"creator", avatar:"K", color:"#f5c518",
   lyrics:`[Verse 1]\nSunday morning, bells are ringing\nPraise rising, hearts are singing\nThrough the storm You never left me\nEvery promise You have kept me\n\n[Chorus]\nLet the church bells ring tonight\nFill the darkness, bring the light\nEvery nation, every tongue\nJoin the chorus, join the song`},
  {id:"s10", title:"R&B Nights",            artist:"Amaka Obi",     genre:"R&B",       dur:"1:30", likes:43,  plays:198,  plan:"free",    avatar:"A", color:"#ff3cac",
   lyrics:`[Verse 1]\nCandles low and music playing\nSomething in the air tonight\nEvery word you say is swaying\nMaking every wrong feel right\n\n[Chorus]\nR&B nights with you\nNothing else I'd rather do\nEvery melody we create\nIs a love that can't be replaced`},
  {id:"s11", title:"Lagos at 3am",          artist:"Tunde Bello",   genre:"Afrobeats", dur:"3:00", likes:128, plays:703,  plan:"creator", avatar:"T", color:"#00f5a0",
   lyrics:`[Verse 1]\nCity never sleeping, I never sleep\nDanfo honking, promises to keep\n3am and Lagos still alive\nThis is where I learned how to survive\n\n[Chorus]\nLagos at 3am, beautiful and wild\nEvery light a story, every scar a smile\nI'll never trade this city for the world\nThis is where my story first unfurled`},
  {id:"s12", title:"Fuji Fusion",           artist:"Emeka Chukwu",  genre:"Highlife",  dur:"1:30", likes:19,  plays:88,   plan:"free",    avatar:"E", color:"#7b5ea7",
   lyrics:`[Verse 1]\nFuji from the east, highlife from the west\nPut them both together, God bless\nThe talking drum is calling every tribe\nCome together now, feel the vibe\n\n[Chorus]\nFuji fusion, a sound so new\nAncient rhythms breaking through\nFrom Yoruba to Igbo, one beat\nZAI music making history`},
];

/* ═══════════════════════════════════════
   SONG PLAYER PAGE (no login required)
═══════════════════════════════════════ */
function SongPlayerPage() {
  const { songId, setPage, openSignup, openLogin, user, openSong } = useCtx();
  const song = ALL_SONGS.find(s => s.id === songId) || ALL_SONGS[0];

  const [playing,    setPlaying]    = useState(false);
  const [progress,   setProgress]   = useState(0);
  const [liked,      setLiked]      = useState(false);
  const [likeCount,  setLikeCount]  = useState(song.likes);
  const [copied,     setCopied]     = useState(false);
  const [showShare,  setShowShare]  = useState(false);
  const [related,    setRelated]    = useState(ALL_SONGS.filter(s=>s.id!==song.id&&s.genre===song.genre).slice(0,3));

  const shareUrl = `zai.music/s/${song.id}`;
  const shareUrlFull = `https://${shareUrl}`;

  // Fake progress tick
  const intervalRef = useRef(null);
  useEffect(() => {
    if (playing) {
      intervalRef.current = setInterval(() => {
        setProgress(p => { if(p >= 100){ setPlaying(false); return 0; } return p + 0.4; });
      }, 80);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [playing]);

  const copyLink = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const PLAN_COLOR = { free: T.muted, creator: T.accent, pro: T.accent2 };
  const PLAN_LABEL = { free: "Free", creator: "Creator", pro: "Studio Pro" };

  const waveBars = useRef(Array.from({length:60}, () => ({
    h: Math.random() * 44 + 8,
    d: (Math.random() * .6 + .5).toFixed(2),
    dl: (Math.random() * -1.8).toFixed(2),
  }))).current;

  return (
    <div style={{minHeight:"100vh", position:"relative", zIndex:1}}>
      <div style={{maxWidth:860, margin:"0 auto", padding:"48px 32px 80px"}}>

        {/* Back breadcrumb */}
        <button onClick={()=>setPage("discover")}
          style={{background:"none",border:"none",color:T.muted,fontSize:13,cursor:"pointer",display:"flex",alignItems:"center",gap:7,marginBottom:36,padding:0,fontFamily:DISP}}>
          ← Back to Discover
        </button>

        {/* ── MAIN PLAYER CARD ── */}
        <div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:20,overflow:"hidden",marginBottom:24,boxShadow:"0 32px 80px rgba(0,0,0,.55)"}}>

          {/* Gradient header */}
          <div style={{height:200,background:`linear-gradient(135deg,${song.color}28,${T.accent3}30,rgba(6,6,15,.8))`,display:"flex",alignItems:"flex-end",padding:"28px 36px",position:"relative"}}>
            {/* Big album art */}
            <div style={{width:110,height:110,borderRadius:14,background:`linear-gradient(135deg,${song.color}55,${T.accent3}88)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:44,boxShadow:`0 16px 40px rgba(0,0,0,.5)`,flexShrink:0,border:`2px solid ${song.color}40`}}>
              🎵
            </div>
            <div style={{marginLeft:24,flex:1}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                <span style={{background:`${PLAN_COLOR[song.plan]}22`,border:`1px solid ${PLAN_COLOR[song.plan]}44`,borderRadius:100,padding:"3px 10px",fontSize:10,fontWeight:700,color:PLAN_COLOR[song.plan],fontFamily:MONO,textTransform:"uppercase"}}>{PLAN_LABEL[song.plan]}</span>
                <span style={{background:`rgba(0,245,160,.1)`,border:"1px solid rgba(0,245,160,.25)",borderRadius:100,padding:"3px 10px",fontSize:10,fontWeight:700,color:T.accent,fontFamily:MONO}}>{song.genre}</span>
              </div>
              <h1 style={{fontSize:"clamp(20px,3vw,34px)",fontWeight:800,letterSpacing:-1,lineHeight:1.1,marginBottom:8,textShadow:"0 2px 12px rgba(0,0,0,.5)"}}>{song.title}</h1>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <div style={{width:26,height:26,borderRadius:"50%",background:`${song.color}35`,border:`1px solid ${song.color}55`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:song.color}}>{song.avatar}</div>
                <span style={{fontSize:14,fontWeight:600,color:T.text}}>{song.artist}</span>
                <span style={{fontSize:12,color:T.muted}}>· {song.dur}</span>
              </div>
            </div>
          </div>

          {/* ── PLAYER CONTROLS ── */}
          <div style={{padding:"28px 36px 0"}}>

            {/* Waveform visualizer */}
            <div style={{display:"flex",alignItems:"center",gap:2,height:56,marginBottom:16,cursor:"pointer"}}
              onClick={()=>setPlaying(p=>!p)}>
              {waveBars.map((b,i)=>{
                const pct = i / waveBars.length * 100;
                const isPast = pct <= progress;
                return (
                  <div key={i} style={{width:3,flexShrink:0,height:b.h,borderRadius:2,
                    background: isPast ? song.color : T.dim,
                    opacity: isPast ? .85 : .35,
                    transformOrigin:"center",
                    animation: playing ? `wave ${b.d}s ${b.dl}s ease-in-out infinite alternate` : "none",
                    transition:"background .1s"}}/>
                );
              })}
            </div>

            {/* Progress bar + time */}
            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:22}}>
              <span style={{fontFamily:MONO,fontSize:11,color:T.muted,minWidth:32}}>
                {Math.floor(progress/100*parseInt(song.dur)*60/60)}:{String(Math.floor(progress/100*parseInt(song.dur)*60%60)).padStart(2,"0")}
              </span>
              <div style={{flex:1,height:4,background:T.surface2,borderRadius:2,overflow:"hidden",cursor:"pointer"}}
                onClick={e=>{const r=e.currentTarget.getBoundingClientRect();setProgress(((e.clientX-r.left)/r.width)*100);}}>
                <div style={{height:"100%",width:`${progress}%`,background:`linear-gradient(90deg,${song.color},${T.accent2})`,borderRadius:2,transition:"width .08s linear"}}/>
              </div>
              <span style={{fontFamily:MONO,fontSize:11,color:T.muted,minWidth:32}}>{song.dur}</span>
            </div>

            {/* Control buttons */}
            <div style={{display:"flex",alignItems:"center",gap:14,paddingBottom:28}}>
              {/* Prev */}
              <button style={{background:"none",border:"none",color:T.muted,fontSize:18,cursor:"pointer",padding:4}}>⏮</button>
              {/* Play/Pause */}
              <button onClick={()=>setPlaying(p=>!p)}
                style={{width:52,height:52,borderRadius:"50%",background:song.color,border:"none",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,cursor:"pointer",boxShadow:`0 0 28px ${song.color}50`,flexShrink:0,color:"#000"}}>
                {playing ? "⏸" : "▶"}
              </button>
              {/* Next */}
              <button style={{background:"none",border:"none",color:T.muted,fontSize:18,cursor:"pointer",padding:4}}>⏭</button>
              {/* Spacer */}
              <div style={{flex:1}}/>
              {/* Like */}
              <button onClick={()=>{ setLiked(l=>!l); setLikeCount(c=>liked?c-1:c+1); }}
                style={{background:liked?"rgba(255,60,172,.12)":"transparent",border:`1px solid ${liked?"rgba(255,60,172,.35)":T.border}`,borderRadius:9,padding:"8px 14px",cursor:"pointer",display:"flex",alignItems:"center",gap:6,color:liked?T.accent2:T.muted,fontSize:13,fontWeight:700,transition:"all .18s"}}>
                {liked?"♥":"♡"} {likeCount}
              </button>
              {/* Stats pill */}
              <div style={{background:T.surface2,border:`1px solid ${T.border}`,borderRadius:9,padding:"8px 14px",fontSize:12,color:T.muted,fontFamily:MONO,display:"flex",alignItems:"center",gap:6}}>
                ▶ {song.plays.toLocaleString()} plays
              </div>
              {/* Share button */}
              <div style={{position:"relative"}}>
                <button onClick={()=>setShowShare(s=>!s)}
                  style={{background:T.surface2,border:`1px solid ${showShare?T.accent:T.border}`,borderRadius:9,padding:"8px 14px",cursor:"pointer",color:showShare?T.accent:T.muted,fontSize:13,fontWeight:700,display:"flex",alignItems:"center",gap:6,transition:"all .18s"}}>
                  📤 Share
                </button>
                {showShare&&(
                  <div style={{position:"absolute",bottom:"calc(100% + 10px)",right:0,width:360,zIndex:200,animation:"popIn .2s ease"}}>
                    <SocialSharePanel
                      songTitle={song.title}
                      songId={song.id}
                      compact={false}
                      onClose={()=>setShowShare(false)}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── TWO-COLUMN: Lyrics + Sidebar ── */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 300px",gap:16,marginBottom:24}}>

          {/* Lyrics */}
          <div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:14,overflow:"hidden"}}>
            <div style={{padding:"16px 22px",borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <h3 style={{fontSize:14,fontWeight:700}}>Lyrics</h3>
              <span style={{fontFamily:MONO,fontSize:10,color:T.muted,background:T.surface2,border:`1px solid ${T.border}`,borderRadius:100,padding:"3px 10px"}}>AI Generated</span>
            </div>
            <div style={{padding:"22px",fontFamily:MONO,fontSize:13,lineHeight:2.1,color:T.muted,maxHeight:360,overflowY:"auto"}}>
              {song.lyrics.split("\n").map((line,i)=>(
                <span key={i} style={{display:"block",color:line.startsWith("[")? song.color : line.trim()===""? "transparent" : T.text,fontWeight:line.startsWith("[")?"700":"400",marginBottom:line.startsWith("[")?"4px":"0",fontSize:line.startsWith("[")?"11px":"13px",letterSpacing:line.startsWith("[")?"1px":"0",textTransform:line.startsWith("[")?"uppercase":"none"}}>
                  {line||"\u00a0"}
                </span>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            {/* Song details card */}
            <div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:14,padding:"18px 20px"}}>
              <div style={{fontSize:12,fontWeight:700,color:T.muted,textTransform:"uppercase",letterSpacing:1,marginBottom:14}}>Song Details</div>
              {[
                ["Genre",   song.genre],
                ["Artist",  song.artist],
                ["Duration",song.dur],
                ["Plays",   song.plays.toLocaleString()],
                ["Likes",   likeCount],
                ["Plan",    PLAN_LABEL[song.plan]],
              ].map(([k,v])=>(
                <div key={k} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:`1px solid ${T.border}`}}>
                  <span style={{fontSize:12,color:T.muted}}>{k}</span>
                  <span style={{fontSize:12,fontWeight:700,color:T.text}}>{v}</span>
                </div>
              ))}
            </div>

            {/* Auth CTA */}
            {!user&&(
              <div style={{background:`linear-gradient(135deg,rgba(0,245,160,.07),rgba(255,60,172,.06))`,border:"1px solid rgba(0,245,160,.2)",borderRadius:14,padding:"20px"}}>
                <div style={{fontSize:16,fontWeight:800,letterSpacing:-.5,marginBottom:7}}>Make music like this 🎵</div>
                <div style={{fontSize:12,color:T.muted,marginBottom:16,lineHeight:1.6}}>Create your own AI songs for free. Lyrics, melody, vocals — all in minutes.</div>
                <Btn full onClick={openSignup} style={{marginBottom:8}}>Sign Up Free →</Btn>
                <Btn full variant="ghost" size="sm" onClick={openLogin}>Log In</Btn>
              </div>
            )}

            {/* Share card */}
            <SocialSharePanel
              songTitle={song.title}
              songId={song.id}
              compact={true}
            />
          </div>
        </div>

        {/* ── MORE FROM ARTIST + RELATED ── */}
        {related.length>0&&(
          <div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:14,overflow:"hidden"}}>
            <div style={{padding:"16px 22px",borderBottom:`1px solid ${T.border}`}}>
              <h3 style={{fontSize:14,fontWeight:700}}>More {song.genre} songs</h3>
            </div>
            <div>
              {related.map((r,i)=>(
                <div key={r.id} onClick={()=>openSong(r.id)}
                  style={{display:"flex",alignItems:"center",gap:14,padding:"14px 22px",borderBottom:i<related.length-1?`1px solid ${T.border}`:"none",cursor:"pointer",transition:"background .14s"}}
                  onMouseEnter={e=>e.currentTarget.style.background=T.surface2}
                  onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                  <div style={{width:38,height:38,borderRadius:8,background:`linear-gradient(135deg,${r.color}40,${T.accent3}50)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}>🎵</div>
                  <div style={{flex:1}}>
                    <div style={{fontSize:13,fontWeight:700,marginBottom:2}}>{r.title}</div>
                    <div style={{fontSize:11,color:T.muted}}>{r.artist} · {r.genre}</div>
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:12}}>
                    <span style={{fontSize:11,color:T.muted,fontFamily:MONO}}>▶ {r.plays.toLocaleString()}</span>
                    <span style={{fontSize:11,color:T.muted,fontFamily:MONO}}>{r.dur}</span>
                    <button style={{background:"none",border:"none",color:T.accent,fontSize:18,cursor:"pointer",padding:4}}>▶</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── DISCOVER PAGE ── */
function DiscoverPage() {
  const {openSignup,user,setPage,openSong}=useCtx();
  const [filter,setFilter]   = useState("all");
  const [playing,setPlaying] = useState(null);

  const GENRES_F = ["all","Afrobeats","Gospel","Hip-Hop","Amapiano","R&B","Highlife"];

  const PUBLIC_SONGS = ALL_SONGS;

  const PLAN_LABEL = {free:"Free",creator:"Creator",pro:"Pro"};
  const PLAN_COLOR = {free:T.muted,creator:T.accent,pro:T.accent2};

  const filtered = filter==="all" ? PUBLIC_SONGS : PUBLIC_SONGS.filter(s=>s.genre===filter);
  const waveBars = useRef(Array.from({length:24},()=>({h:Math.random()*18+4,d:(Math.random()*.5+.4).toFixed(2),dl:(Math.random()*-1.2).toFixed(2)}))).current;

  return (
    <div style={{paddingTop:0,minHeight:"100vh",position:"relative",zIndex:1}}>
      <div style={{padding:"42px 36px 80px",maxWidth:1200,margin:"0 auto"}}>

        {/* Header */}
        <div style={{marginBottom:32}}>
          <Tag>Community</Tag>
          <div style={{display:"flex",alignItems:"flex-end",justifyContent:"space-between",flexWrap:"wrap",gap:14}}>
            <div>
              <h1 style={{fontSize:"clamp(26px,3.5vw,46px)",fontWeight:800,letterSpacing:-1.5,marginBottom:6}}>Discover Songs 🌍</h1>
              <p style={{color:T.muted,fontSize:14}}>Public tracks from ZAI artists · free songs always here · paid artists choose to share</p>
            </div>
            {user&&<Btn onClick={()=>setPage("studio")}>+ Create Track</Btn>}
          </div>
        </div>

        {/* Privacy legend */}
        <div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:11,padding:"13px 20px",marginBottom:24,display:"flex",alignItems:"center",gap:20,flexWrap:"wrap"}}>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:T.muted}}/>
            <span style={{fontSize:12,color:T.muted}}><strong style={{color:T.text}}>Free plan</strong> — songs always public</span>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:T.accent}}/>
            <span style={{fontSize:12,color:T.muted}}><strong style={{color:T.text}}>Creator / Pro</strong> — artist chose to make public</span>
          </div>
          {!user&&<button onClick={openSignup} style={{marginLeft:"auto",background:"none",border:"none",color:T.accent,fontSize:13,fontWeight:700,cursor:"pointer"}}>Join to create & share →</button>}
        </div>

        {/* Genre filter */}
        <div style={{display:"flex",gap:6,marginBottom:26,flexWrap:"wrap",alignItems:"center"}}>
          {GENRES_F.map(g=>(
            <button key={g} onClick={()=>setFilter(g)}
              style={{padding:"7px 18px",borderRadius:100,fontSize:12,fontWeight:700,border:`1px solid ${filter===g?T.accent:T.border}`,background:filter===g?"rgba(0,245,160,.1)":"transparent",color:filter===g?T.accent:T.muted,cursor:"pointer",transition:"all .15s"}}>
              {g==="all"?"ALL":g}
            </button>
          ))}
          <span style={{marginLeft:"auto",fontSize:12,color:T.muted}}>{filtered.length} tracks</span>
        </div>

        {/* Songs grid */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14}}>
          {filtered.map(song=>(
            <div key={song.id}
              style={{background:T.surface,border:`1px solid ${playing===song.id?"rgba(0,245,160,.3)":T.border}`,borderRadius:12,overflow:"hidden",transition:"all .2s",cursor:"pointer"}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(0,245,160,.2)";e.currentTarget.style.transform="translateY(-2px)"}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor=playing===song.id?"rgba(0,245,160,.3)":T.border;e.currentTarget.style.transform="translateY(0)"}}>

              {/* Artwork / waveform area */}
              <div style={{height:78,background:`linear-gradient(135deg,${song.color}22,${T.accent3}33)`,display:"flex",alignItems:"center",justifyContent:"center",position:"relative",borderBottom:`1px solid ${T.border}`}}>
                <div style={{display:"flex",alignItems:"center",gap:2}}>
                  {waveBars.map((b,i)=>(
                    <div key={i} style={{width:2,height:b.h,borderRadius:1,background:song.color,opacity:.55,transformOrigin:"center",animation:playing===song.id?`wave ${b.d}s ${b.dl}s ease-in-out infinite alternate`:"none"}}/>
                  ))}
                </div>
                <button onClick={()=>setPlaying(playing===song.id?null:song.id)}
                  style={{position:"absolute",width:34,height:34,borderRadius:"50%",background:playing===song.id?T.accent:"rgba(0,0,0,.55)",border:`2px solid ${playing===song.id?"transparent":"rgba(255,255,255,.2)"}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,cursor:"pointer",color:playing===song.id?"#000":"#fff",transition:"all .2s"}}>
                  {playing===song.id?"⏸":"▶"}
                </button>
                {/* Plan badge */}
                <div style={{position:"absolute",top:7,right:8,background:`${PLAN_COLOR[song.plan]}20`,border:`1px solid ${PLAN_COLOR[song.plan]}40`,borderRadius:100,padding:"2px 8px",fontSize:9,fontWeight:700,color:PLAN_COLOR[song.plan],fontFamily:MONO,textTransform:"uppercase",letterSpacing:.8}}>
                  {PLAN_LABEL[song.plan]}
                </div>
              </div>

              {/* Info */}
              <div style={{padding:"13px 15px"}}>
                <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:8,marginBottom:9}}>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:13,fontWeight:700,marginBottom:2,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{song.title}</div>
                    <div style={{display:"flex",alignItems:"center",gap:7}}>
                      <div style={{width:17,height:17,borderRadius:"50%",background:`${song.color}30`,border:`1px solid ${song.color}50`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:8,fontWeight:700,color:song.color,flexShrink:0}}>{song.avatar}</div>
                      <span style={{fontSize:11,color:T.muted}}>{song.artist}</span>
                    </div>
                  </div>
                  <div style={{background:`${song.color}12`,border:`1px solid ${song.color}28`,borderRadius:100,padding:"3px 9px",flexShrink:0}}>
                    <span style={{fontSize:10,color:song.color,fontWeight:700}}>{song.genre}</span>
                  </div>
                </div>

                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",paddingTop:9,borderTop:`1px solid ${T.border}`}}>
                  <div style={{display:"flex",gap:12}}>
                    <div style={{display:"flex",alignItems:"center",gap:4,fontSize:11,color:T.muted}}>
                      <span>▶</span><span style={{fontFamily:MONO}}>{song.plays.toLocaleString()}</span>
                    </div>
                    <div style={{display:"flex",alignItems:"center",gap:4,fontSize:11,color:T.muted}}>
                      <span>♥</span><span style={{fontFamily:MONO}}>{song.likes}</span>
                    </div>
                  </div>
                  <div style={{display:"flex",gap:5,marginLeft:"auto",alignItems:"center"}}>
                    <ShareLinkCell songId={song.id} songTitle={song.title} isPublic={true} compact={true}/>
                    <button onClick={e=>{e.stopPropagation();openSong(song.id);}}
                      style={{background:`rgba(0,245,160,.1)`,border:`1px solid rgba(0,245,160,.3)`,borderRadius:7,padding:"5px 11px",cursor:"pointer",fontSize:11,fontWeight:700,color:T.accent,whiteSpace:"nowrap"}}>
                      Open →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA for visitors */}
        {!user&&(
          <div style={{marginTop:44,textAlign:"center",background:T.surface,border:`1px solid ${T.border}`,borderRadius:14,padding:"36px 32px"}}>
            <div style={{fontSize:30,marginBottom:12}}>🎵</div>
            <h3 style={{fontSize:20,fontWeight:800,letterSpacing:-1,marginBottom:8}}>Add your music to Discover</h3>
            <p style={{color:T.muted,fontSize:14,maxWidth:400,margin:"0 auto 20px",lineHeight:1.7}}>
              Sign up free — songs are public by default. Upgrade anytime for private tracks.
            </p>
            <div style={{display:"flex",gap:10,justifyContent:"center",flexWrap:"wrap"}}>
              <Btn onClick={openSignup}>Sign Up Free →</Btn>
              <Btn variant="ghost" onClick={()=>setPage("pricing")}>See Plans</Btn>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── ADMIN PAGE ── */
function AdminPage() {
  const {user,plans,setPlans,setPage}=useCtx();
  const [tab,setTab]=useState("plans");
  const [local,setLocal]=useState(JSON.parse(JSON.stringify(plans)));
  const [saved,setSaved]=useState(false);

  if(!user||user.role!=="admin") return (
    <div style={{paddingTop:0,minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",position:"relative",zIndex:1}}>
      <div style={{textAlign:"center"}}><div style={{fontSize:52,marginBottom:16}}>🔒</div><h2 style={{fontSize:24,fontWeight:800,marginBottom:9}}>Admin Access Only</h2><p style={{color:T.muted}}>Administrator access required. Please contact your system administrator.</p></div>
    </div>
  );

  const update=(k,field,val)=>setLocal(p=>({...p,[k]:{...p[k],[field]:Number(val)}}));
  const save=()=>{setPlans({...local});setSaved(true);setTimeout(()=>setSaved(false),2800);};

  const TABS=[{id:"plans",label:"⚙ Plan Settings"},{id:"users",label:"👥 Users"},{id:"visibility",label:"🌍 Song Visibility"},{id:"pricing",label:"💲 Pricing Page"},{id:"stats",label:"📊 Overview"}];

  return (
    <div style={{paddingTop:0,minHeight:"100vh",position:"relative",zIndex:1}}>
      <div style={{padding:"42px 36px 72px",maxWidth:1160,margin:"0 auto"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:30,flexWrap:"wrap",gap:12}}>
          <div><Tag>Admin Panel</Tag><h1 style={{fontSize:"clamp(24px,3vw,40px)",fontWeight:800,letterSpacing:-1.5}}>ZAI Dashboard</h1></div>
          <Badge color={T.accent2}>⚙ Admin Access</Badge>
        </div>

        <div style={{display:"flex",gap:3,marginBottom:26,background:T.surface,border:`1px solid ${T.border}`,borderRadius:9,padding:4,width:"fit-content"}}>
          {TABS.map(t=><button key={t.id} onClick={()=>setTab(t.id)} style={{padding:"7px 18px",borderRadius:7,fontSize:13,fontWeight:700,border:"none",background:tab===t.id?T.surface2:"transparent",color:tab===t.id?T.text:T.muted,cursor:"pointer"}}>{t.label}</button>)}
        </div>

        {tab==="plans"&&<div style={{animation:"fadeIn .3s"}}>
          <div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:11,overflow:"hidden"}}>
            <div style={{padding:"16px 21px",borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:10}}>
              <h3 style={{fontSize:15,fontWeight:700}}>Song Duration Limits</h3>
              <span style={{fontSize:13,color:T.muted}}>Changes apply immediately to all users</span>
            </div>
            <div style={{padding:22,display:"flex",flexDirection:"column",gap:16}}>
              {Object.entries(local).map(([key,plan])=>(
                <div key={key} style={{background:T.bg,border:`1px solid ${T.border}`,borderRadius:9,padding:"18px 20px"}}>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16,flexWrap:"wrap",gap:9}}>
                    <div style={{display:"flex",alignItems:"center",gap:10}}><Badge color={plan.color}>{plan.label}</Badge><span style={{fontFamily:MONO,fontSize:11,color:T.muted}}>{plan.price}</span></div>
                    <span style={{fontFamily:MONO,fontSize:12,color:T.accent}}>Current: {plan.mins}m {plan.secs}s · {plan.monthly===9999?"Unlimited":plan.monthly} songs/mo</span>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:13}}>
                    <Field label="Minutes"        type="number" value={local[key].mins}    onChange={v=>update(key,"mins",v)}/>
                    <Field label="Seconds (0–59)" type="number" value={local[key].secs}    onChange={v=>update(key,"secs",v)}/>
                    <Field label="Songs / Month"  type="number" value={local[key].monthly} onChange={v=>update(key,"monthly",v)}/>
                  </div>
                </div>
              ))}
              <div style={{display:"flex",alignItems:"center",gap:13}}>
                <Btn onClick={save}>{saved?"✅ Saved!":"💾 Save All Changes"}</Btn>
                {saved&&<span style={{fontSize:13,color:T.accent}}>Changes live for all users</span>}
              </div>
            </div>
          </div>
        </div>}

        {tab==="visibility"&&<div style={{animation:"fadeIn .3s"}}>
          <div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:11,overflow:"hidden",marginBottom:20}}>
            <div style={{padding:"16px 21px",borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:10}}>
              <div>
                <h3 style={{fontSize:15,fontWeight:700,marginBottom:3}}>Song Visibility Rules</h3>
                <p style={{fontSize:12,color:T.muted}}>Free plan songs are always public. Paid plan users control their own visibility.</p>
              </div>
            </div>
            <div style={{padding:"20px 22px",display:"flex",flexDirection:"column",gap:12}}>
              {Object.entries(plans).map(([key,plan])=>(
                <div key={key} style={{background:T.bg,border:`1px solid ${T.border}`,borderRadius:9,padding:"16px 20px",display:"flex",alignItems:"center",gap:16,flexWrap:"wrap"}}>
                  <Badge color={plan.color}>{plan.label}</Badge>
                  <div style={{flex:1}}>
                    {key==="free"
                      ? <div style={{fontSize:13,color:T.muted}}>Songs are <strong style={{color:T.accent}}>always public</strong> — cannot be made private. Automatically appear in Discover feed.</div>
                      : <div style={{fontSize:13,color:T.muted}}>Users <strong style={{color:plan.color}}>choose per song</strong> — toggle between Public 🌍 and Private 🔒 in their dashboard.</div>
                    }
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:8,background:key==="free"?"rgba(0,245,160,.08)":"rgba(255,255,255,.04)",border:`1px solid ${key==="free"?"rgba(0,245,160,.25)":T.border}`,borderRadius:100,padding:"5px 14px"}}>
                    <div style={{width:7,height:7,borderRadius:"50%",background:key==="free"?T.accent:T.muted}}/>
                    <span style={{fontSize:11,fontWeight:700,color:key==="free"?T.accent:T.muted}}>{key==="free"?"Always Public":"User-Controlled"}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:11,overflow:"hidden"}}>
            <div style={{padding:"16px 21px",borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <h3 style={{fontSize:15,fontWeight:700}}>All Public Songs (Mock Feed)</h3>
              <Badge color={T.accent}>12 public tracks</Badge>
            </div>
            <div style={{padding:"16px 22px",display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:10}}>
              {[
                {title:"Lagos Hustle Vol.1", artist:"Tunde Bello",  plan:"free",   genre:"Afrobeats",visibility:"public"},
                {title:"Amapiano Sunset",    artist:"Kemi Adeyemi", plan:"pro",    genre:"Amapiano", visibility:"public"},
                {title:"Grace & Glory",      artist:"Ngozi Eze",    plan:"creator",genre:"Gospel",   visibility:"public"},
                {title:"Afro Love Story",    artist:"Ngozi Eze",    plan:"pro",    genre:"Afrobeats",visibility:"public"},
                {title:"Midnight Vibe",      artist:"Emeka Chukwu", plan:"free",   genre:"R&B",      visibility:"public"},
                {title:"Highlife Reborn",    artist:"Amaka Obi",    plan:"creator",genre:"Highlife", visibility:"public"},
              ].map((s,i)=>(
                <div key={i} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 16px",background:T.bg,border:`1px solid ${T.border}`,borderRadius:9}}>
                  <div style={{width:34,height:34,borderRadius:7,background:`linear-gradient(135deg,${T.accent3},${T.accent2})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,flexShrink:0}}>🎵</div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:13,fontWeight:700,marginBottom:2,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{s.title}</div>
                    <div style={{fontSize:11,color:T.muted}}>{s.artist} · {s.genre}</div>
                  </div>
                  <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:5}}>
                    <Badge color={plans[s.plan]?.color||T.muted}>{plans[s.plan]?.label||s.plan}</Badge>
                    <span style={{fontSize:9,background:"rgba(0,245,160,.1)",color:T.accent,border:"1px solid rgba(0,245,160,.25)",borderRadius:100,padding:"1px 7px",fontFamily:MONO,fontWeight:700,textTransform:"uppercase"}}>{s.visibility}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>}

        {tab==="pricing"&&<div style={{animation:"fadeIn .3s"}}>
          <div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:11,padding:"20px 22px",marginBottom:20,display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:14}}>
            <div>
              <h3 style={{fontSize:15,fontWeight:700,marginBottom:4}}>Edit Public Pricing Page</h3>
              <p style={{fontSize:13,color:T.muted}}>Go to the Pricing page to edit plan names, prices, features, and taglines live.</p>
            </div>
            <Btn onClick={()=>setPage("pricing")}>Open Pricing Page →</Btn>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:2}}>
            {Object.entries(plans).map(([key,plan])=>(
              <div key={key} style={{background:T.bg,border:`1px solid ${T.border}`,padding:"20px"}}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12}}><Badge color={plan.color}>{plan.label}</Badge></div>
                <div style={{fontFamily:MONO,fontSize:22,fontWeight:700,color:T.text,marginBottom:6}}>{plan.price}</div>
                <div style={{fontSize:12,color:T.accent,fontFamily:MONO,marginBottom:10}}>⏱ {plan.mins}m {plan.secs}s</div>
                <div style={{fontSize:11,color:T.muted,marginBottom:6}}>{(plan.features||[]).length} features listed</div>
                {plan.tagline&&<div style={{fontSize:12,color:T.muted,fontStyle:"italic"}}>"{plan.tagline}"</div>}
              </div>
            ))}
          </div>
        </div>}

        {tab==="users"&&<div style={{animation:"fadeIn .3s"}}>
          <div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:11,overflow:"hidden"}}>
            <div style={{padding:"16px 21px",borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <h3 style={{fontSize:15,fontWeight:700}}>All Users</h3><Badge color={T.muted}>{MOCK_USERS.length} users</Badge>
            </div>
            <div style={{overflowX:"auto"}}>
              <table style={{width:"100%",borderCollapse:"collapse"}}>
                <thead><tr style={{background:T.surface2}}>
                  {["User","Email","Plan","Duration","Songs","Joined","Actions"].map(h=><th key={h} style={{padding:"11px 17px",textAlign:"left",fontSize:10,fontWeight:700,color:T.muted,textTransform:"uppercase",letterSpacing:1,borderBottom:`1px solid ${T.border}`,whiteSpace:"nowrap"}}>{h}</th>)}
                </tr></thead>
                <tbody>
                  {MOCK_USERS.map((u,i)=>{
                    const p=plans[u.plan];
                    return <tr key={i} style={{borderBottom:`1px solid ${T.border}`}} onMouseEnter={e=>e.currentTarget.style.background=T.surface2} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                      <td style={{padding:"12px 17px"}}><div style={{display:"flex",alignItems:"center",gap:8}}><div style={{width:28,height:28,borderRadius:"50%",background:`linear-gradient(135deg,${T.accent},${T.accent3})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,color:"#000"}}>{u.name[0]}</div><span style={{fontSize:13,fontWeight:600}}>{u.name}</span></div></td>
                      <td style={{padding:"12px 17px",fontSize:12,color:T.muted,fontFamily:MONO}}>{u.email}</td>
                      <td style={{padding:"12px 17px"}}><Badge color={p?.color||T.muted}>{p?.label}</Badge></td>
                      <td style={{padding:"12px 17px",fontFamily:MONO,fontSize:12,color:T.accent}}>{p?.mins}m {p?.secs}s</td>
                      <td style={{padding:"12px 17px",fontFamily:MONO,fontSize:13}}>{u.songs}</td>
                      <td style={{padding:"12px 17px",fontSize:12,color:T.muted}}>{u.joined}</td>
                      <td style={{padding:"12px 17px"}}><div style={{display:"flex",gap:6}}><Btn size="sm" variant="ghost">Edit</Btn><Btn size="sm" variant="danger">Ban</Btn></div></td>
                    </tr>;
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>}

        {tab==="stats"&&<div style={{animation:"fadeIn .3s"}}>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:2,marginBottom:24}}>
            {[["👥","Total Users","1,247",T.accent],["🎵","Songs Generated","8,932",T.accent2],["💰","Revenue (Mar)","₦2.1M",T.warn],["🟢","Active Now","34",T.success]].map(([icon,label,val,color],i)=>(
              <div key={i} style={{background:T.surface,border:`1px solid ${T.border}`,padding:"20px 16px"}}>
                <div style={{fontSize:20,marginBottom:8}}>{icon}</div>
                <div style={{fontFamily:MONO,fontSize:24,fontWeight:700,color,marginBottom:3}}>{val}</div>
                <div style={{fontSize:11,color:T.muted,textTransform:"uppercase",letterSpacing:.8}}>{label}</div>
              </div>
            ))}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:2}}>
            {[{label:"Plan Split",items:[["Starter (Free)","47%",T.muted],["Creator","35%",T.accent],["Studio Pro","18%",T.accent2]]},{label:"Top Genres",items:[["Afrobeats","38%",T.accent],["Gospel","22%",T.accent2],["Hip-Hop","19%",T.accent3],["Amapiano","14%",T.warn]]}].map((card,ci)=>(
              <div key={ci} style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:11,padding:"20px"}}>
                <h4 style={{fontSize:12,fontWeight:700,marginBottom:16,color:T.muted,textTransform:"uppercase",letterSpacing:.8}}>{card.label}</h4>
                {card.items.map(([name,pct,color],j)=>(
                  <div key={j} style={{marginBottom:12}}>
                    <div style={{display:"flex",justifyContent:"space-between",fontSize:13,marginBottom:4}}><span style={{fontWeight:600}}>{name}</span><span style={{fontFamily:MONO,color}}>{pct}</span></div>
                    <div style={{height:4,background:T.surface2,borderRadius:2,overflow:"hidden"}}><div style={{height:"100%",width:pct,background:color,borderRadius:2,opacity:.8}}/></div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>}
      </div>
    </div>
  );
}

/* ── FOOTER ── */
function Footer() {
  const {setPage}=useCtx();
  return (
    <footer style={{position:"relative",zIndex:1,borderTop:`1px solid ${T.border}`,background:T.surface}}>
      <div style={{maxWidth:1160,margin:"0 auto",padding:"52px 36px 32px"}}>
        <div style={{display:"grid",gridTemplateColumns:"2fr 1fr 1fr 1fr",gap:32,marginBottom:40}}>
          <div>
            <div style={{fontFamily:MONO,fontSize:18,fontWeight:700,color:T.accent,marginBottom:13}}>ZAI<span style={{color:T.accent2}}>.</span>music</div>
            <p style={{color:T.muted,fontSize:13,lineHeight:1.7,maxWidth:250}}>AI-powered music creation for African artists. Professional hits in minutes — no studio needed.</p>
          </div>
          {[["Product",["Studio","Pricing","API","Changelog"]],["Company",["About","Blog","Careers","Press"]],["Support",["Help Center","Discord","Contact","Status"]]].map(([title,links])=>(
            <div key={title}>
              <div style={{fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:1.5,color:T.muted,marginBottom:13}}>{title}</div>
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {links.map(l=><button key={l} onClick={()=>setPage(l.toLowerCase())} style={{background:"none",border:"none",textAlign:"left",color:T.muted,fontSize:13,cursor:"pointer",fontFamily:DISP,padding:0,transition:"color .15s"}} onMouseEnter={e=>e.currentTarget.style.color=T.text} onMouseLeave={e=>e.currentTarget.style.color=T.muted}>{l}</button>)}
              </div>
            </div>
          ))}
        </div>
        <div style={{borderTop:`1px solid ${T.border}`,paddingTop:20,display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:9}}>
          <div style={{fontFamily:MONO,fontSize:10,color:T.muted}}>© 2025 ZAI AI Music · Made with ❤️ in Lagos 🇳🇬</div>
          <div style={{display:"flex",gap:18}}>{["Privacy","Terms","Cookies"].map(l=><button key={l} style={{background:"none",border:"none",color:T.muted,fontSize:11,cursor:"pointer",fontFamily:DISP}}>{l}</button>)}</div>
        </div>
      </div>
    </footer>
  );
}

/* ═══════════════════════════════════════
   ROOT APP
═══════════════════════════════════════ */
export default function App() {
  const [page,     setPage]     = useState("home");
  const [songId,   setSongId]   = useState(null);
  const [user,     setUser]     = useState(null);
  const [plans,    setPlans]    = useState(DEFAULT_PLANS);
  const [showL,    setShowL]    = useState(false);
  const [showS,    setShowS]    = useState(false);

  const openLogin  = () => { setShowS(false); setShowL(true);  };
  const openSignup = () => { setShowL(false); setShowS(true);  };
  const openSong   = (id) => { setSongId(id); setPage("song"); };
  const ctx = { page, setPage, songId, setSongId, openSong, user, setUser, plans, setPlans, openLogin, openSignup };

  const renderPage = () => {
    if (!user && (page==="dashboard"||page==="admin")) return <HomePage/>;
    switch(page) {
      case "home":      return <HomePage/>;
      case "how":       return <HowPage/>;
      case "studio":    return <StudioPage/>;
      case "pricing":   return <PricingPage/>;
      case "about":     return <AboutPage/>;
      case "dashboard": return <DashboardPage/>;
      case "discover":  return <DiscoverPage/>;
      case "song":      return <SongPlayerPage/>;
      case "admin":     return <AdminPage/>;
      default:          return <HomePage/>;
    }
  };

  return (
    <Ctx.Provider value={ctx}>
      <GS/>
      <div style={{minHeight:"100vh",background:T.bg}}>
        <Orbs/>
        <Nav/>
        <main style={{position:"relative",zIndex:1}}>{renderPage()}</main>
        {page!=="admin"&&<Footer/>}
        {showL&&!showS&&<LoginModal onClose={()=>setShowL(false)} switchToSignup={()=>{setShowL(false);setShowS(true)}}/>}
        {showS&&!showL&&<SignupModal onClose={()=>setShowS(false)} switchToLogin={()=>{setShowS(false);setShowL(true)}}/>}
      </div>
    </Ctx.Provider>
  );
}
