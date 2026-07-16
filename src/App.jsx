import { useState, useEffect, useRef, useReducer } from "react";
import Fun_Edu_logo from "./assets/Fund_Edu_logo.png";

/* ─── FUENTE ─── */
const fontLink = document.createElement("link");
fontLink.href = "https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap";
fontLink.rel = "stylesheet";
document.head.appendChild(fontLink);

/* ─── PALETA ─── */
const C = {
  bgPage:      "#EBF9F5",
  bgCard:      "#FFFFFF",
  bgCardAlt:   "#F4FDF9",
  primary:     "#1ABC9C",
  primaryDark: "#0E9E82",
  primaryLight:"#A8EDD9",
  accent:      "#2ECC71",
  textMain:    "#1A2E2A",
  textSub:     "#4A6F68",
  textMuted:   "#8AADA6",
  correct:     "#1ABC9C",
  correctBg:   "#E0F8F1",
  wrong:       "#E74C3C",
  wrongBg:     "#FDEDEB",
  passed:      "#F39C12",
  passedBg:    "#FEF6E4",
  pending:     "#CBD8D5",
  border:      "#D0EDE6",
  white:       "#FFFFFF",
  gold:        "#F1C40F",
  silver:      "#BDC3C7",
  bronze:      "#CD7F32",
};

/* ─── ESTILOS GLOBALES ─── */
const gs = document.createElement("style");
gs.textContent = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body, #root { height: 100%; background: ${C.bgPage}; font-family: 'Montserrat', sans-serif; color: ${C.textMain}; -webkit-font-smoothing: antialiased; }
  button { font-family: 'Montserrat', sans-serif; cursor: pointer; border: none; }
  input  { font-family: 'Montserrat', sans-serif; }
  .gs-scroll::-webkit-scrollbar { width: 4px; }
  .gs-scroll::-webkit-scrollbar-track { background: ${C.bgCardAlt}; border-radius: 4px; }
  .gs-scroll::-webkit-scrollbar-thumb { background: ${C.primaryLight}; border-radius: 4px; }
  @keyframes popIn    { 0%{transform:scale(0.85);opacity:0} 70%{transform:scale(1.05)} 100%{transform:scale(1);opacity:1} }
  @keyframes fadeSlide{ from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  @keyframes timerPulse { 0%,100%{opacity:1} 50%{opacity:0.45} }
  @keyframes podiumRise { from{transform:scaleY(0);opacity:0} to{transform:scaleY(1);opacity:1} }
  @keyframes confettiFall { 0%{transform:translateY(-20px) rotate(0deg);opacity:1} 100%{transform:translateY(80px) rotate(360deg);opacity:0} }
  .anim-pop   { animation: popIn 0.35s ease forwards; }
  .anim-fade  { animation: fadeSlide 0.3s ease forwards; }
  .timer-urgent { animation: timerPulse 0.8s ease infinite; }
  .mode-card { outline: none; -webkit-tap-highlight-color: transparent; }
  .mode-card:hover { transform: translateY(-3px);
    background: linear-gradient(135deg,#0E9E82,#2ECC7122) !important;
    box-shadow: 0 12px 28px rgba(26,188,156,0.25);
}
`;

document.head.appendChild(gs);





/* ─── DATOS ─── */
const PALABRAS_BASE = [
  { letra:"A", definicion:"Conjunto de bienes y derechos que posee una persona o empresa.",                                              respuesta:"activo",       opciones:["Activo","Pasivo","Capital","Ingreso"] },
  { letra:"B", definicion:"Documento que resume la situación económica de una empresa en un momento dado.",                              respuesta:"balance",      opciones:["Balance","Factura","Contrato","Nómina"] },
  { letra:"C", definicion:"Dinero o bienes que se invierten para obtener ganancias en el futuro.",                                       respuesta:"capital",      opciones:["Capital","Crédito","Costo","Cuota"] },
  { letra:"D", definicion:"Cantidad de dinero que una persona o empresa debe pagar a otra.",                                             respuesta:"deuda",        opciones:["Deuda","Dividendo","Depósito","Demanda"] },
  { letra:"E", definicion:"Persona que crea un negocio asumiendo riesgos para generar valor.",                                           respuesta:"emprendedor",  opciones:["Emprendedor","Empleado","Exportador","Economista"] },
  { letra:"F", definicion:"Institución que capta dinero del público y otorga préstamos.",                                                respuesta:"financiera",   opciones:["Financiera","Fondo","Factura","Fianza"] },
  { letra:"G", definicion:"Diferencia positiva entre los ingresos y los costos de un negocio.",                                          respuesta:"ganancia",     opciones:["Ganancia","Gasto","Gestión","Gravamen"] },
  { letra:"I", definicion:"Dinero que recibe una persona o empresa como resultado de su actividad.",                                     respuesta:"ingreso",      opciones:["Ingreso","Inversión","Impuesto","Interés"] },
  { letra:"L", definicion:"Capacidad de convertir un activo en efectivo rápidamente y sin pérdida.",                                    respuesta:"liquidez",     opciones:["Liquidez","Lucro","Límite","Licitación"] },
  { letra:"M", definicion:"Lugar donde se intercambian bienes, servicios o activos financieros.",                                        respuesta:"mercado",      opciones:["Mercado","Moneda","Margen","Mora"] },
  { letra:"N", definicion:"Beneficio que queda tras descontar todos los gastos e impuestos.",                                            respuesta:"neto",         opciones:["Neto","Nominal","Negocio","Nómina"] },
  { letra:"O", definicion:"Cantidad de bienes o servicios que los productores están dispuestos a vender a un precio dado.",              respuesta:"oferta",       opciones:["Oferta","Obligación","Orden","Operación"] },
  { letra:"P", definicion:"Plan detallado que estima ingresos y gastos futuros de una persona o empresa.",                               respuesta:"presupuesto",  opciones:["Presupuesto","Préstamo","Prima","Plazo"] },
  { letra:"R", definicion:"Ganancia o pérdida generada por una inversión respecto al capital invertido.",                                respuesta:"rentabilidad", opciones:["Rentabilidad","Riesgo","Reserva","Recurso"] },
  { letra:"S", definicion:"Dinero guardado del ingreso actual para usarlo en el futuro.",                                                respuesta:"ahorro",       opciones:["Ahorro","Salario","Subsidio","Superávit"] },
  { letra:"T", definicion:"Porcentaje que se cobra sobre una deuda como costo del dinero prestado.",                                     respuesta:"tasa",         opciones:["Tasa","Tributo","Título","Tarifa"] },
  { letra:"U", definicion:"Beneficio económico que obtiene una empresa después de cubrir todos sus costos.",                             respuesta:"utilidad",     opciones:["Utilidad","Umbral","Unidad","Usura"] },
  { letra:"V", definicion:"Precio al que se acuerda comprar o vender un bien o activo en el mercado.",                                   respuesta:"valor",        opciones:["Valor","Venta","Volatilidad","Vencimiento"] },
];

/* Barajar array (Fisher-Yates) */
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* Construir palabras con opciones barajadas */
function buildPalabras() {
  return PALABRAS_BASE.map(p => ({ ...p, opciones: shuffle(p.opciones), estado: "pendiente" }));
}

/* Divisores de 18 (grupos posibles) */
const DIVISORES_18 = [1, 2, 3, 6, 9, 18];

/* Timers */
const TIMER_IND  = 120;
const TIMER_GRP  = 300;

/* ─── ESTADO INICIAL ─── */
function buildInitialState() {
  return {
    screen: "modeSelect",   // modeSelect | groupSetup | game | groupValidate | result
    modo: null,             // "individual" | "grupal"
    numGrupos: 2,
    grupos: [],             // [{ nombre, puntos }]
    palabras: buildPalabras(),
    indiceActual: 0,
    racha: 0,
    maxRacha: 0,
    correctas: 0,
    incorrectas: 0,
    timerSeg: TIMER_IND,
    respondida: false,
    opcionSeleccionada: null,
    feedbackCorrecta: null,
    gruposQueAcertaron: [],  // modo grupal: ids de grupos que acertaron esta pregunta
  };
}

/* ─── HELPERS SVG ─── */
function getPos(i, total, cx, cy, r) {
  const angle = (i / total) * 2 * Math.PI - Math.PI / 2;
  return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
}
function letraFill(estado, isActive) {
  if (isActive && estado === "pendiente") return C.primary;
  if (estado === "correcta")  return C.correct;
  if (estado === "incorrecta") return C.wrong;
  if (estado === "pasada")    return C.passed;
  return C.pending;
}
function letraTextColor(estado, isActive) {
  if (isActive && estado === "pendiente") return C.white;
  if (estado === "pendiente") return C.textSub;
  return C.white;
}

/* ════════════════════════════════════════════
   COMPONENTE: HEADER
════════════════════════════════════════════ */
function Header() {
  return (
    <header style={{ background: C.white, borderBottom: `1px solid ${C.border}`,
        padding: "10px 24px", display: "flex", alignItems: "center", gap: 10,}}
    >
      <div style={{ width: 36, height: 36,
          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,}}
      >
        <img src={Fun_Edu_logo}
          alt="FundEdu"
          style={{ width: "100%", height: "100%", objectFit: "contain",}}/>
      </div>

      <div>
        <div style={{fontSize: 16,fontWeight: 700, color: C.primary}}>
          FundEdu
        </div>

        <div
          style={{ fontSize: 11, color: C.textMuted,marginTop: -1}}
        >
          Forma tu futuro con fuerza financiera
        </div>
      </div>
    </header>
  );
}

/* ════════════════════════════════════════════
   PANTALLA 1: SELECCIÓN DE MODO
════════════════════════════════════════════ */
function ModeSelectScreen({ onSelect }) {
  const [selected, setSelected] = useState(null); // "individual" | "grupal" | null

  function handleSelect(modo) {
    setSelected(modo);
    // pequeño delay para que se vea el highlight antes de navegar
    setTimeout(() => onSelect(modo), 180);
  }

  // Estilos dinámicos por tarjeta
  function cardStyle(modo) {
    const isSelected = selected === modo;
    return {
      borderRadius: 16,
      padding: "1.75rem 2rem",
      cursor: "pointer",
      flex: "1",
      minWidth: 200,
      maxWidth: 240,
      transition: "all .2s",
      // Fondo: blanco normal, degradado suave al seleccionar
      background: isSelected
        ? `linear-gradient(135deg, ${C.primary}22, ${C.accent}18)`
        : C.bgCard,
      // Borde: SIEMPRE verde primary en ambas tarjetas
      // outline en lugar de border para evitar conflictos con CSS reset
      border: `2px solid ${C.primary}`,
      outline: isSelected ? `2px solid ${C.primary}` : "none",
      outlineOffset: "2px",
      // Sombra exterior tipo "glow" al seleccionar
      boxShadow: isSelected
        ? `0 0 0 3px ${C.primaryLight}, 0 12px 28px rgba(26,188,156,0.2)`
        : "none",
      transform: isSelected ? "translateY(-3px) scale(1.02)" : "none",
    };
  }

  return (
    <div style={{ minHeight:"calc(100vh - 57px)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"2rem 1rem", gap:24, textAlign:"center" }}>
      <div style={{ fontSize:52 }}>🏦</div>
      <div>
        <h1 style={{ fontSize:26, fontWeight:800, color:C.textMain }}>Pasapalabra <span style={{ color:C.primary }}>Financiero</span></h1>
        <p style={{ fontSize:13, color:C.textSub, marginTop:6, maxWidth:340, margin:"6px auto 0" }}>Selecciona cómo quieres jugar</p>
      </div>

      <div style={{ display:"flex", gap:16, flexWrap:"wrap", justifyContent:"center", maxWidth:560 }}>
        {/* INDIVIDUAL */}
        <div className="mode-card" onClick={() => handleSelect("individual")} style={cardStyle("individual")}>
          <div style={{ fontSize:40, marginBottom:10 }}>🧑‍💻</div>
          <div style={{ fontSize:17, fontWeight:700, color: selected==="individual" ? C.primaryDark : C.textMain, marginBottom:6 }}>Individual</div>
          <div style={{ fontSize:12, color:C.textSub, lineHeight:1.5 }}>Un solo jugador.<br/>Tiempo: <b style={{color:C.primary}}>2 minutos</b>.</div>
          {selected === "individual" && (
            <div style={{ marginTop:10, fontSize:11, fontWeight:700, color:C.primary, letterSpacing:"0.5px" }}>
              ✓ Seleccionado
            </div>
          )}
        </div>

        {/* GRUPAL */}
        <div className="mode-card" onClick={() => handleSelect("grupal")} style={cardStyle("grupal")}>
          <div style={{ fontSize:40, marginBottom:10 }}>👥</div>
          <div style={{ fontSize:17, fontWeight:700, color:C.primaryDark, marginBottom:6 }}>Grupal</div>
          <div style={{ fontSize:12, color:C.textSub, lineHeight:1.5 }}>Hasta 18 personas en grupos.<br/>Tiempo: <b style={{color:C.primaryDark}}>5 minutos</b>.</div>
          {selected === "grupal" && (
            <div style={{ marginTop:10, fontSize:11, fontWeight:700, color:C.primary, letterSpacing:"0.5px" }}>
              ✓ Seleccionado
            </div>
          )}
        </div>
      </div>

      {/* leyenda colores */}
      <div style={{ display:"flex", gap:12, flexWrap:"wrap", justifyContent:"center", fontSize:11, color:C.textMuted }}>
        {[{col:C.correct,lbl:"Correcta"},{col:C.wrong,lbl:"Incorrecta"},{col:C.passed,lbl:"Pasada"},{col:C.pending,lbl:"Pendiente"}].map(({col,lbl})=>(
          <div key={lbl} style={{ display:"flex", alignItems:"center", gap:4 }}>
            <div style={{ width:10, height:10, borderRadius:"50%", background:col }}/>
            {lbl}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════
   PANTALLA 2: CONFIGURACIÓN DE GRUPOS
════════════════════════════════════════════ */
function GroupSetupScreen({ onStart, onBack }) {
  const [numGrupos, setNumGrupos] = useState(2);
  const [nombres, setNombres] = useState(["Grupo 1","Grupo 2"]);

  function handleNumChange(n) {
    setNumGrupos(n);
    setNombres(prev => {
      const arr = [...prev];
      while (arr.length < n) arr.push(`Grupo ${arr.length + 1}`);
      return arr.slice(0, n);
    });
  }

  function handleNombre(i, val) {
    setNombres(prev => prev.map((n, idx) => idx === i ? val : n));
  }

  return (
    <div style={{ minHeight:"calc(100vh - 57px)", display:"flex", flexDirection:"column", alignItems:"center", padding:"2rem 1rem", gap:20 }}>
      <div style={{ maxWidth:480, width:"100%" }}>
        <button onClick={onBack} style={{ background:"none", color:C.textMuted, fontSize:13, fontWeight:600, marginBottom:16, padding:0 }}>← Volver</button>

        <h2 style={{ fontSize:20, fontWeight:800, color:C.textMain, marginBottom:4 }}>Configurar grupos</h2>
        <p style={{ fontSize:12, color:C.textSub, marginBottom:20 }}>Máximo 18 participantes. Elige un número de grupos que sea divisor de 18.</p>

        {/* Selector de número de grupos */}
        <div style={{ marginBottom:20 }}>
          <div style={{ fontSize:11, fontWeight:700, color:C.textMuted, textTransform:"uppercase", letterSpacing:"0.8px", marginBottom:8 }}>
            Número de grupos
          </div>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
            {DIVISORES_18.filter(d => d > 1).map(d => (
              <button key={d} onClick={() => handleNumChange(d)} style={{
                width:44, height:44, borderRadius:10, fontSize:15, fontWeight:700,
                background: numGrupos === d ? `linear-gradient(135deg,${C.primary},${C.accent})` : C.bgCard,
                color: numGrupos === d ? C.white : C.textSub,
                border: `1.5px solid ${numGrupos === d ? C.primary : C.border}`,
              }}>
                {d}
              </button>
            ))}
          </div>
          <div style={{ fontSize:11, color:C.textMuted, marginTop:6 }}>
            {numGrupos} grupos × {Math.round(18/numGrupos)} personas c/u = 18 participantes
          </div>
        </div>

        {/* Nombres de grupos */}
        <div style={{ marginBottom:24 }}>
          <div style={{ fontSize:11, fontWeight:700, color:C.textMuted, textTransform:"uppercase", letterSpacing:"0.8px", marginBottom:10 }}>
            Nombres de grupos
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
            {nombres.map((n, i) => (
              <div key={i} style={{ display:"flex", alignItems:"center", gap:6 }}>
                <div style={{ width:24, height:24, borderRadius:6, background:`linear-gradient(135deg,${C.primary},${C.accent})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700, color:C.white, flexShrink:0 }}>
                  {i+1}
                </div>
                <input
                  value={n}
                  onChange={e => handleNombre(i, e.target.value)}
                  maxLength={20}
                  style={{
                    flex:1, padding:"8px 10px", borderRadius:8, fontSize:13, fontWeight:600,
                    border:`1.5px solid ${C.border}`, background:C.bgCard, color:C.textMain,
                    outline:"none",
                  }}
                  onFocus={e => e.target.style.borderColor = C.primary}
                  onBlur={e => e.target.style.borderColor = C.border}
                />
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={() => onStart(numGrupos, nombres)}
          style={{
            width:"100%", padding:"14px", borderRadius:12, fontSize:15, fontWeight:700,
            background:`linear-gradient(135deg,${C.primary},${C.accent})`, color:C.white,
            boxShadow:`0 4px 16px ${C.primaryLight}`,
          }}
        >
          Comenzar juego →
        </button>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════
   PANTALLA 3: JUEGO
════════════════════════════════════════════ */
function GameScreen({ state, dispatch }) {
  const { palabras, indiceActual, racha, maxRacha, correctas, incorrectas, timerSeg, respondida, opcionSeleccionada, feedbackCorrecta, modo } = state;
  const p = palabras[indiceActual];
  const total = palabras.length;
  const cx = 150, cy = 150, r = 118;

  const timerUrgent = timerSeg <= 30;
  const timerMin = Math.floor(timerSeg / 60);
  const timerSecStr = String(timerSeg % 60).padStart(2, "0");
  const rachaFlames = racha >= 5 ? "🔥🔥🔥" : racha >= 3 ? "🔥🔥" : racha >= 1 ? "🔥" : "";

  return (
    <div style={{ minHeight:"calc(100vh - 57px)", background:C.bgPage, padding:"1.25rem" }}>
      <div style={{ maxWidth:860, margin:"0 auto", display:"grid", gridTemplateColumns:"310px 1fr", gap:"1.25rem", alignItems:"start" }}>

        {/* ── IZQUIERDA: Rosco + scores ── */}
        <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:10 }}>

          {/* Timer */}
          <div style={{
            background: timerUrgent ? C.wrongBg : C.bgCard,
            border:`1.5px solid ${timerUrgent ? C.wrong : C.border}`,
            borderRadius:10, padding:"8px 20px",
            display:"flex", alignItems:"center", gap:8, width:"100%", justifyContent:"center",
          }}>
            <span style={{fontSize:16}}>⏱</span>
            <span className={timerUrgent ? "timer-urgent" : ""} style={{
              fontSize:22, fontWeight:700,
              color: timerUrgent ? C.wrong : C.primary,
              fontVariantNumeric:"tabular-nums",
            }}>
              {timerMin}:{timerSecStr}
            </span>
            <span style={{ fontSize:10, color:C.textMuted, marginLeft:4 }}>
              {modo === "grupal" ? "Grupal" : "Individual"}
            </span>
          </div>

          {/* Rosco SVG */}
          <svg width={300} height={300} viewBox="0 0 300 300" style={{ overflow:"visible" }}>
            <circle cx={cx} cy={cy} r={r+14} fill={C.bgCard} stroke={C.border} strokeWidth={1}/>
            {palabras.map((pw, i) => {
              const {x,y} = getPos(i, total, cx, cy, r);
              const isActive = i === indiceActual;
              const rad = isActive ? 19 : 15;
              return (
                <g key={pw.letra} style={{ cursor: pw.estado==="correcta"||pw.estado==="incorrecta" ? "default":"pointer" }}
                   onClick={() => { if(respondida) return; if(pw.estado==="correcta"||pw.estado==="incorrecta") return; dispatch({type:"GO_TO",index:i}); }}>
                  <circle cx={x} cy={y} r={rad} fill={letraFill(pw.estado,isActive)} stroke={isActive?C.primaryDark:"#B0C4BF"} strokeWidth={isActive?2.5:1.5}/>
                  <text x={x} y={y+1} textAnchor="middle" dominantBaseline="middle"
                    fill={letraTextColor(pw.estado,isActive)}
                    fontSize={isActive?13:11} fontWeight={isActive?"700":"600"} fontFamily="Montserrat,sans-serif">
                    {pw.letra}
                  </text>
                </g>
              );
            })}
            <text x={cx} y={cy-6}  textAnchor="middle" fill={C.primary}   fontSize={11} fontWeight={700} fontFamily="Montserrat,sans-serif">FundEdu</text>
            <text x={cx} y={cy+10} textAnchor="middle" fill={C.textMuted} fontSize={9}  fontFamily="Montserrat,sans-serif">Pasapalabra</text>
          </svg>

          {/* Scores */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, width:"100%" }}>
            {[
              {num:correctas, label:"Correctas",   color:C.correct, bg:C.correctBg},
              {num:incorrectas,label:"Incorrectas", color:C.wrong,   bg:C.wrongBg},
              {num:palabras.filter(x=>x.estado==="pasada").length,  label:"Pasadas",    color:C.passed, bg:C.passedBg},
              {num:palabras.filter(x=>x.estado==="pendiente").length,label:"Pendientes", color:C.textSub,bg:C.bgCardAlt},
            ].map(({num,label,color,bg})=>(
              <div key={label} style={{ background:bg, borderRadius:8, padding:"8px 10px", textAlign:"center", border:`1px solid ${color}22` }}>
                <div style={{ fontSize:20, fontWeight:700, color }}>{num}</div>
                <div style={{ fontSize:10, color:C.textMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.5px" }}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── DERECHA: Pregunta + Opciones ── */}
        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>

          {/* Racha (solo individual) */}
          {modo === "individual" && (
            <div style={{
              background: racha>=1 ? C.passedBg : C.bgCard,
              border:`1.5px solid ${racha>=1 ? C.passed : C.border}`,
              borderRadius:10, padding:"10px 14px", display:"flex", alignItems:"center", gap:10,
            }}>
              <div>
                <div style={{ fontSize:10, fontWeight:600, color:C.textMuted, textTransform:"uppercase", letterSpacing:"0.8px" }}>Racha actual</div>
                <div style={{ fontSize:24, fontWeight:700, color:C.passed, lineHeight:1, marginTop:2 }}>
                  {racha} <span style={{fontSize:18}}>{rachaFlames}</span>
                </div>
              </div>
              <div style={{ marginLeft:"auto", textAlign:"right" }}>
                <div style={{ fontSize:10, color:C.textMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.8px" }}>Mejor</div>
                <div style={{ fontSize:18, fontWeight:700, color:C.primary }}>{maxRacha}</div>
              </div>
            </div>
          )}

          {/* Modo grupal: mini ranking */}
          {modo === "grupal" && (
            <div style={{ background:C.bgCard, border:`1.5px solid ${C.border}`, borderRadius:10, padding:"10px 14px" }}>
              <div style={{ fontSize:10, fontWeight:700, color:C.textMuted, textTransform:"uppercase", letterSpacing:"0.8px", marginBottom:6 }}>Puntaje grupos</div>
              <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                {[...state.grupos].sort((a,b)=>b.puntos-a.puntos).slice(0,6).map((g,i)=>(
                  <div key={g.nombre} style={{
                    background: i===0 ? C.passedBg : C.bgCardAlt,
                    border:`1px solid ${i===0 ? C.passed : C.border}`,
                    borderRadius:6, padding:"4px 8px", fontSize:11, fontWeight:600, color: i===0 ? C.passed : C.textSub,
                    display:"flex", gap:4, alignItems:"center",
                  }}>
                    {i===0 && "🥇"}{g.nombre}: <b>{g.puntos}</b>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tarjeta pregunta */}
          <div className="anim-fade" key={p.letra} style={{ background:C.bgCard, border:`1.5px solid ${C.border}`, borderRadius:14, padding:"1.25rem" }}>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
              <div style={{
                width:44, height:44, borderRadius:10,
                background:`linear-gradient(135deg,${C.primary},${C.accent})`,
                display:"flex", alignItems:"center", justifyContent:"center",
                fontSize:22, fontWeight:700, color:C.white,
              }}>{p.letra}</div>
              <div>
                <div style={{ fontSize:10, fontWeight:600, color:C.textMuted, textTransform:"uppercase", letterSpacing:"0.8px" }}>Definición</div>
                <div style={{ fontSize:11, color:C.primary, fontWeight:600 }}>Empieza por la {p.letra}</div>
              </div>
            </div>

            <p style={{ fontSize:14, color:C.textMain, lineHeight:1.65, fontWeight:500, marginBottom:14, minHeight:52 }}>
              {p.definicion}
            </p>

            {/* 4 opciones barajadas */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
              {p.opciones.map((opt, i) => {
                const isCorrectOpt = opt.toLowerCase() === p.respuesta;
                const isSelected   = i === opcionSeleccionada;
                let bg = C.bgCardAlt, border = C.border, color = C.textMain;
                if (respondida) {
                  if (isCorrectOpt)                    { bg=C.correctBg; border=C.correct;  color=C.primaryDark; }
                  else if (isSelected && !isCorrectOpt){ bg=C.wrongBg;   border=C.wrong;    color=C.wrong; }
                }
                return (
                  <button key={`${opt}-${i}`}
                    disabled={respondida}
                    className={!respondida ? "opt-btn-hover" : ""}
                    onClick={() => dispatch({type:"ANSWER", idx:i, opt})}
                    style={{
                      background:bg, border:`1.5px solid ${border}`, borderRadius:8,
                      padding:"10px 8px", fontSize:13, fontWeight:600, color,
                      transition:"all .15s", textAlign:"center",
                      cursor: respondida ? "default":"pointer",
                    }}>
                    {opt}
                  </button>
                );
              })}
            </div>

            {/* Feedback */}
            {respondida && feedbackCorrecta !== null && (
              <div className="anim-pop" style={{
                marginTop:12, padding:"10px 14px", borderRadius:8,
                background: feedbackCorrecta ? C.correctBg : C.wrongBg,
                border:`1px solid ${feedbackCorrecta ? C.correct : C.wrong}`,
                fontSize:13, fontWeight:600,
                color: feedbackCorrecta ? C.primaryDark : C.wrong,
                display:"flex", alignItems:"center", gap:6,
              }}>
                <span style={{fontSize:16}}>{feedbackCorrecta ? "✅":"❌"}</span>
                {feedbackCorrecta
                  ? `¡Correcto! La respuesta es ${p.respuesta.toUpperCase()}.`
                  : `Incorrecto. La respuesta correcta es ${p.respuesta.toUpperCase()}.`}
              </div>
            )}

            {/* Panel validación grupal */}
            {modo === "grupal" && respondida && (
              <div style={{ marginTop:12 }}>
                <div style={{ fontSize:11, fontWeight:700, color:C.textMuted, textTransform:"uppercase", letterSpacing:"0.8px", marginBottom:8 }}>
                  ¿Qué grupos acertaron?
                </div>
                <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                  {state.grupos.map((g,gi) => {
                    const selected = state.gruposQueAcertaron.includes(gi);
                    return (
                      <button key={gi} className="group-chip"
                        onClick={() => dispatch({type:"TOGGLE_GRUPO", gi})}
                        style={{
                          padding:"6px 12px", borderRadius:20, fontSize:12, fontWeight:600,
                          background: selected ? `linear-gradient(135deg,${C.primary},${C.accent})` : C.bgCardAlt,
                          color: selected ? C.white : C.textSub,
                          border:`1.5px solid ${selected ? C.primary : C.border}`,
                        }}>
                        {selected ? "✓ " : ""}{g.nombre}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Botones acción */}
          <div style={{ display:"flex", gap:8 }}>
            <button onClick={() => dispatch({type:"PASS"})} disabled={respondida} style={{
              flex:1, background:C.bgCard, border:`1.5px solid ${C.border}`,
              borderRadius:8, padding:"11px", fontSize:13, fontWeight:600,
              color:C.textSub, opacity:respondida?0.5:1,
            }}>Pasar →</button>
            {respondida && (
              <button className="anim-pop" onClick={() => dispatch({type:"NEXT"})} style={{
                flex:2, background:`linear-gradient(135deg,${C.primary},${C.accent})`,
                borderRadius:8, padding:"11px", fontSize:13, fontWeight:700, color:C.white,
              }}>Siguiente ›</button>
            )}
          </div>

          <button onClick={() => dispatch({type:"END"})} style={{
            background:"transparent", border:`1px solid ${C.border}`,
            borderRadius:8, padding:"8px", fontSize:12, fontWeight:500, color:C.textMuted,
          }}>Ver resultados ahora</button>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════
   PANTALLA 4: RESULTADO
════════════════════════════════════════════ */
function ResultScreen({ state, onRestart }) {
  const { palabras, correctas, incorrectas, maxRacha, modo, grupos } = state;
  const total  = palabras.length;
  const pasadas = palabras.filter(x=>x.estado==="pasada").length;
  const pct    = Math.round((correctas/total)*100);
  const emoji  = pct>=80?"🏆":pct>=50?"👍":"💪";
  const msg    = pct>=80?"¡Excelente dominio financiero!":pct>=50?"¡Buen trabajo, sigue practicando!":"¡Cada intento te hace más fuerte!";

  /* Podio grupal ordenado por puntos */
  const ranking = modo==="grupal" ? [...grupos].sort((a,b)=>b.puntos-a.puntos) : [];
  const medalColors = [C.gold, C.silver, C.bronze];
  const medalEmoji  = ["🥇","🥈","🥉"];

  const handlePrint = () => {
    const lines = palabras.map(p=>`${p.letra} — ${p.respuesta.toUpperCase()}\n${p.definicion}`).join("\n\n");
    const w = window.open("","_blank");
    if(w){
      w.document.write(`<html><head><title>Glosario FundEdu</title>
        <style>body{font-family:'Montserrat',sans-serif;padding:2rem;font-size:14px;line-height:1.7;color:#1A2E2A}
        h1{color:#1ABC9C;margin-bottom:4px}.sub{color:#8AADA6;font-size:12px;margin-bottom:2rem}
        .item{margin-bottom:1.2rem;border-bottom:1px solid #D0EDE6;padding-bottom:1rem}
        .word{font-weight:700;color:#1ABC9C}.def{color:#4A6F68;margin-top:2px}</style>
        <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;700&display=swap" rel="stylesheet">
        </head><body>
        <h1>Glosario Financiero — FundEdu</h1>
        <p class="sub">Forma tu futuro con fuerza financiera</p>
        ${palabras.map(p=>`<div class="item"><div class="word">${p.letra} — ${p.respuesta.toUpperCase()}</div><div class="def">${p.definicion}</div></div>`).join("")}
        </body></html>`);
      w.print();
    }
  };

  return (
    <div style={{ minHeight:"calc(100vh - 57px)", background:C.bgPage, padding:"2rem 1rem" }}>
      <div style={{ maxWidth:600, margin:"0 auto", textAlign:"center" }}>
        <div style={{ fontSize:52, marginBottom:8 }}>{emoji}</div>
        <h2 style={{ fontSize:26, fontWeight:800, color:C.textMain }}>
          {modo==="grupal" ? "¡Partida finalizada!" : `${pct}% de aciertos`}
        </h2>
        <p style={{ fontSize:14, color:C.textSub, marginTop:4, marginBottom:20 }}>{msg}</p>

        {/* ── PODIO GRUPAL ── */}
        {modo === "grupal" && ranking.length > 0 && (
          <div style={{ marginBottom:24 }}>
            <div style={{ fontSize:13, fontWeight:700, color:C.textMuted, textTransform:"uppercase", letterSpacing:"0.8px", marginBottom:16 }}>
              🏆 Podio final
            </div>

            {/* Top 3 visual */}
            <div style={{ display:"flex", alignItems:"flex-end", justifyContent:"center", gap:8, marginBottom:16, height:130 }}>
              {[ranking[1], ranking[0], ranking[2]].map((g, vi) => {
                if (!g) return <div key={vi} style={{width:90}}/>;
                const heights   = [90, 130, 70];
                const realRanks = [1, 0, 2];
                const rank = realRanks[vi];
                const h = heights[vi];
                return (
                  <div key={g.nombre} style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"flex-end", width:100 }}>
                    <div style={{ fontSize:rank===0?20:15, marginBottom:4 }}>{medalEmoji[rank]}</div>
                    <div style={{ fontSize:11, fontWeight:700, color:C.textMain, marginBottom:4, maxWidth:90, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                      {g.nombre}
                    </div>
                    <div style={{ fontSize:15, fontWeight:800, color:medalColors[rank], marginBottom:4 }}>{g.puntos} pts</div>
                    <div style={{
                      width:"100%", height:h, borderRadius:"8px 8px 0 0",
                      background: rank===0 ? `linear-gradient(180deg,${C.gold}88,${C.gold}44)`
                                : rank===1 ? `linear-gradient(180deg,${C.silver}88,${C.silver}44)`
                                : `linear-gradient(180deg,${C.bronze}88,${C.bronze}44)`,
                      border:`2px solid ${medalColors[rank]}66`,
                      transformOrigin:"bottom",
                      animation:"podiumRise 0.6s ease forwards",
                      animationDelay: rank===0?"0.1s":rank===1?"0.3s":"0.5s",
                    }}/>
                  </div>
                );
              })}
            </div>

            {/* Tabla completa ranking */}
            <div style={{ background:C.bgCard, border:`1px solid ${C.border}`, borderRadius:12, overflow:"hidden" }}>
              {ranking.map((g, i) => (
                <div key={g.nombre} style={{
                  display:"flex", alignItems:"center", gap:10, padding:"10px 14px",
                  borderBottom: i<ranking.length-1 ? `1px solid ${C.border}` : "none",
                  background: i===0 ? "#FFFBEA" : i%2===0 ? C.bgCardAlt : C.bgCard,
                }}>
                  <div style={{ fontSize:16, width:28, textAlign:"center" }}>{medalEmoji[i] || `#${i+1}`}</div>
                  <div style={{ flex:1, fontSize:13, fontWeight:700, color:C.textMain }}>{g.nombre}</div>
                  <div style={{ fontSize:15, fontWeight:800, color: i<3 ? medalColors[i] : C.textSub }}>{g.puntos} pts</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── STATS INDIVIDUALES ── */}
        {modo === "individual" && (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10, marginBottom:20 }}>
            {[
              {num:correctas,  label:"Correctas",   color:C.correct, bg:C.correctBg},
              {num:incorrectas,label:"Incorrectas",  color:C.wrong,   bg:C.wrongBg},
              {num:pasadas,    label:"Pasadas",      color:C.passed,  bg:C.passedBg},
              {num:maxRacha,   label:"Mejor racha",  color:C.primary, bg:"#E8F8F5"},
            ].map(({num,label,color,bg})=>(
              <div key={label} style={{ background:bg, borderRadius:10, padding:"12px 8px", border:`1px solid ${color}33` }}>
                <div style={{ fontSize:24, fontWeight:700, color }}>{num}</div>
                <div style={{ fontSize:10, color:C.textMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.5px", marginTop:2 }}>{label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Glosario */}
        <div style={{ background:C.bgCard, border:`1px solid ${C.border}`, borderRadius:14, padding:"1rem", textAlign:"left", marginBottom:16 }}>
          <div style={{ fontSize:11, fontWeight:700, color:C.textMuted, textTransform:"uppercase", letterSpacing:"0.8px", marginBottom:10 }}>
            Glosario completo — Recurso de repaso
          </div>
          <div className="gs-scroll" style={{ maxHeight:260, overflowY:"auto" }}>
            {palabras.map(p=>(
              <div key={p.letra} style={{ padding:"8px 0", borderBottom:`1px solid ${C.border}`, display:"flex", gap:10, alignItems:"flex-start" }}>
                <div style={{ minWidth:26, height:26, borderRadius:6, background:letraFill(p.estado,false), display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700, color:C.white, flexShrink:0 }}>
                  {p.letra}
                </div>
                <div>
                  <div style={{ fontSize:13, fontWeight:700, color:C.primary }}>{p.respuesta.toUpperCase()}</div>
                  <div style={{ fontSize:12, color:C.textSub, marginTop:1, lineHeight:1.4 }}>{p.definicion}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display:"flex", gap:10, justifyContent:"center" }}>
          <button onClick={handlePrint} style={{ background:C.bgCard, border:`1.5px solid ${C.border}`, borderRadius:10, padding:"11px 20px", fontSize:13, fontWeight:600, color:C.textSub }}>
            🖨️ Imprimir glosario
          </button>
          <button onClick={onRestart} style={{ background:`linear-gradient(135deg,${C.primary},${C.accent})`, borderRadius:10, padding:"11px 24px", fontSize:13, fontWeight:700, color:C.white }}>
            Jugar de nuevo →
          </button>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════
   REDUCER
════════════════════════════════════════════ */
function reducer(state, action) {
  switch (action.type) {

    case "SELECT_MODE":
      if (action.modo === "individual") {
        return { ...state, screen:"game", modo:"individual", timerSeg:TIMER_IND, palabras:buildPalabras() };
      }
      return { ...state, screen:"groupSetup", modo:"grupal" };

    case "START_GRUPAL": {
      const grupos = action.nombres.map(n => ({ nombre:n, puntos:0 }));
      return { ...state, screen:"game", numGrupos:action.numGrupos, grupos, timerSeg:TIMER_GRP, palabras:buildPalabras() };
    }

    case "TICK":
      if (state.timerSeg <= 1) return { ...state, timerSeg:0, screen:"result" };
      return { ...state, timerSeg: state.timerSeg - 1 };

    case "ANSWER": {
      const { idx, opt } = action;
      const ok = opt.toLowerCase() === state.palabras[state.indiceActual].respuesta;
      const nuevas = state.palabras.map((p,i) => i!==state.indiceActual ? p : {...p, estado: ok?"correcta":"incorrecta"});
      const nuevaRacha = ok ? state.racha+1 : 0;
      return {
        ...state, palabras:nuevas, respondida:true, opcionSeleccionada:idx,
        feedbackCorrecta:ok, gruposQueAcertaron:[],
        correctas: ok ? state.correctas+1 : state.correctas,
        incorrectas: ok ? state.incorrectas : state.incorrectas+1,
        racha: nuevaRacha, maxRacha: Math.max(nuevaRacha, state.maxRacha),
      };
    }

    case "TOGGLE_GRUPO": {
      const gi = action.gi;
      const ya = state.gruposQueAcertaron.includes(gi);
      return { ...state, gruposQueAcertaron: ya ? state.gruposQueAcertaron.filter(x=>x!==gi) : [...state.gruposQueAcertaron, gi] };
    }

    case "PASS": {
      if (state.respondida) return state;
      const nuevas = state.palabras.map((p,i) => i===state.indiceActual&&p.estado==="pendiente" ? {...p,estado:"pasada"} : p);
      const base = { ...state, palabras:nuevas, racha:0 };
      return goNext(base);
    }

    case "NEXT": {
      /* Sumar puntos a grupos que acertaron */
      let grupos = state.grupos;
      if (state.modo==="grupal" && state.gruposQueAcertaron.length>0) {
        grupos = state.grupos.map((g,gi) => state.gruposQueAcertaron.includes(gi) ? {...g, puntos:g.puntos+1} : g);
      }
      return goNext({ ...state, grupos, gruposQueAcertaron:[] });
    }

    case "GO_TO":
      return { ...state, indiceActual:action.index, respondida:false, opcionSeleccionada:null, feedbackCorrecta:null, gruposQueAcertaron:[] };

    case "END":
      return { ...state, screen:"result" };

    case "RESTART":
      return buildInitialState();

    default:
      return state;
  }
}

function goNext(state) {
  const disponibles = state.palabras.map((p,i)=>({p,i})).filter(({p})=>p.estado==="pendiente"||p.estado==="pasada");
  if (disponibles.length===0) return { ...state, screen:"result" };
  const next = disponibles.find(({i})=>i>state.indiceActual) || disponibles[0];
  return { ...state, indiceActual:next.i, respondida:false, opcionSeleccionada:null, feedbackCorrecta:null };
}

/* ════════════════════════════════════════════
   APP PRINCIPAL
════════════════════════════════════════════ */
export default function App() {
  const [state, dispatch] = useReducer(reducer, buildInitialState());
  const timerRef = useRef(null);

  useEffect(() => {
    if (state.screen === "game") {
      timerRef.current = setInterval(() => dispatch({type:"TICK"}), 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [state.screen]);

  useEffect(() => {
    if (state.screen !== "game") return;
    const quedan = state.palabras.filter(p=>p.estado==="pendiente"||p.estado==="pasada");
    if (quedan.length === 0) {
      const t = setTimeout(() => dispatch({type:"END"}), 900);
      return () => clearTimeout(t);
    }
  }, [state.palabras, state.screen]);

  return (
    <>
      <Header />
      {state.screen === "modeSelect"  && <ModeSelectScreen  onSelect={modo => dispatch({type:"SELECT_MODE", modo})} />}
      {state.screen === "groupSetup"  && <GroupSetupScreen  onStart={(n,nombres) => dispatch({type:"START_GRUPAL",numGrupos:n,nombres})} onBack={()=>dispatch({type:"RESTART"})} />}
      {state.screen === "game"        && <GameScreen        state={state} dispatch={dispatch} />}
      {state.screen === "result"      && <ResultScreen      state={state} onRestart={()=>dispatch({type:"RESTART"})} />}
    </>
  );
}