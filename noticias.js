// Datos y lógica de noticias de LEXIUM.

/* =========================================================
   CONFIG — pega aquí tu API key de Gemini (aistudio.google.com/apikey)
   ADVERTENCIA: dejar la key en el navegador es solo para pruebas.
   Antes de publicar LEXIUM, mueve esta llamada detrás de un backend
   propio para que nadie pueda copiarte la key desde el código fuente.
   ========================================================= */
let GEMINI_API_KEY = localStorage.getItem("lexium_gemini_key") || "";
const GEMINI_MODEL = "gemini-2.5-flash"; // cámbialo si tienes acceso a un modelo más nuevo

const FALLBACK_NEWS=[
{c:"Constitucional",t:"La Corte Constitucional devuelve al Congreso parte de la reforma pensional",d:"La Corte aprobó los aspectos fundamentales de la reforma pensional y devolvió diez de sus 95 artículos al Congreso para revisión por vicios de trámite. El fallo es uno de los asuntos jurídicos más relevantes de la semana.",s:"El País · 26 agosto 2026",u:"https://elpais.com/america-colombia/2026-08-26/la-corte-constitucional-devuelve-la-reforma-pensional-al-congreso-por-segunda-vez.html"},
{c:"Administrativo",t:"Consejo de Estado anula disposiciones del decreto que reguló el factoring",d:"La Sección Primera declaró la nulidad de varias disposiciones del Decreto 2669 de 2012 al considerar que el Ejecutivo excedió su potestad reglamentaria al regular aspectos esenciales de la actividad.",s:"Consejo de Estado · 18 agosto 2026",u:"https://consejodeestado.gov.co/noticias/"},
{c:"Legislativo",t:"Nueva discusión sobre el aborto llega nuevamente al Congreso",d:"Una iniciativa de acto legislativo reabre el debate constitucional sobre la interrupción voluntaria del embarazo y su relación con la jurisprudencia vigente.",s:"Vanguardia · 2 agosto 2026",u:"https://www.vanguardia.com/colombia/2026/08/02/asi-avanza-la-nueva-discusion-por-el-aborto-en-colombia-que-cambiaria/"},
{c:"Laboral",t:"La Corte Constitucional aborda obligaciones de pago vinculadas a derechos de los trabajadores",d:"Una decisión difundida en julio de 2026 fue presentada como relevante para trabajadores y empleadores en relación con un pago obligatorio y la protección de derechos fundamentales.",s:"RED+ Noticias · 21 julio 2026",u:"https://redmas.com.co/colombia/victoria-para-los-trabajadores-tras-sentencia-de-la-corte-constitucional-sobre-pago-obligatorio-por-respeto-a-los-derechos-20260718-0010.html"},
{c:"Jurisprudencia",t:"Sentencia T-205 de 2026: educación, autonomía universitaria y debido proceso",d:"La Corte Constitucional estudió un conflicto entre el derecho a la educación y obligaciones económicas, con referencias a autonomía universitaria, debido proceso y confianza legítima.",s:"Corte Constitucional · T-205/26",u:"https://www.corteconstitucional.gov.co/relatoria/2026/T-205-26.htm"},
{c:"Jurisprudencia",t:"Sentencia T-188 de 2026: acceso al agua potable y consumo mínimo",d:"La Sala Quinta de Revisión analizó el acceso al agua potable frente a la suspensión o negativa del servicio por una presunta conexión irregular.",s:"Corte Constitucional · T-188/26",u:"https://www.corteconstitucional.gov.co/relatoria/2026/T-188-26.htm"},
{c:"Jurisprudencia",t:"Sentencia T-077 de 2026: protección de derechos de población campesina desplazada",d:"La Sala Séptima de Revisión estudió una tutela relacionada con población campesina desplazada y varias entidades estatales.",s:"Corte Constitucional · T-077/26",u:"https://www.corteconstitucional.gov.co/relatoria/2026/T-077-26.htm"},
{c:"Constitucional",t:"C-273/25: medidas para proteger a niños y adolescentes en Catatumbo y Norte de Santander",d:"La Corte consideró constitucionales medidas de un decreto legislativo orientadas a atender efectos del desplazamiento, trata y reclutamiento forzado en zonas afectadas.",s:"Corte Constitucional · Boletín de Relatoría",u:"https://www.corteconstitucional.gov.co/relatoria/boletines/Boletin/Boletin-sentencias-de-tutela-y-constitucionalidad-marzo-2026.pdf"}
];
let news = FALLBACK_NEWS.slice();

/* ---------------- feed local (chips + filtro rápido) ---------------- */
let cat="Todos";const grid=document.getElementById("grid"),count=document.getElementById("count");
function render(){let q=document.getElementById("q").value.toLowerCase(),arr=news.filter(x=>(cat==="Todos"||x.c===cat)&&(x.t+" "+x.d+" "+x.c).toLowerCase().includes(q));if(document.getElementById("sort").value==="imp")arr=arr.sort((a,b)=>a.c==="Constitucional"?-1:1);count.textContent=arr.length+" resultados";grid.innerHTML=arr.length?arr.map((x,i)=>`<article class="card" onclick="openM(${news.indexOf(x)})"><div class="tag">${escapeHtml(x.c)}</div><h3>${escapeHtml(x.t)}</h3><p>${escapeHtml(x.d)}</p><div class="meta"><span>${escapeHtml(x.s)}</span><span class="badge">VERIFICAR FUENTE →</span></div></article>`).join(""):'<div class="empty">No hay resultados con estos filtros.</div>'}
document.querySelectorAll(".chip").forEach(b=>b.onclick=()=>{document.querySelectorAll(".chip").forEach(x=>x.classList.remove("active"));b.classList.add("active");cat=b.dataset.c;render()});
document.getElementById("q").addEventListener("input",render);
document.getElementById("sort").onchange=render;
function openM(i){let x=news[i];mc.textContent=x.c;mt.textContent=x.t;mb.textContent=x.d;ms.textContent=x.s;ml.href=x.u;modal.classList.add("open")}
function closeM(){modal.classList.remove("open")}
render();

/* ---------------- noticias en vivo (RSS reales, reemplazan el feed estático) ---------------- */
// Cada feed trae un "defaultCat": la materia más probable de esa fuente si
// ninguna palabra clave más específica coincide. Antes TODO lo que no
// coincidía con una palabra clave caía en "Jurisprudencia" por defecto, así
// que un feed 100% de negocios (Portafolio) nunca alimentaba Comercial.
const GENERAL_FEEDS = [
  { url:"https://www.eltiempo.com/rss/justicia.xml",                         defaultCat:"Jurisprudencia" },
  { url:"https://www.eltiempo.com/rss/justicia_cortes.xml",                  defaultCat:"Jurisprudencia" },
  { url:"https://www.eltiempo.com/rss/justicia_delitos.xml",                 defaultCat:"Penal" },
  { url:"https://www.eltiempo.com/rss/justicia_conflicto-y-narcotrafico.xml",defaultCat:"Penal" },
  { url:"https://www.eltiempo.com/rss/justicia_servicios.xml",               defaultCat:"Jurisprudencia" },
  { url:"https://www.elespectador.com/noticias/judicial/feed",               defaultCat:"Jurisprudencia" },
  // Economía / negocios: alimentan sobre todo Comercial y Administrativo (nunca cubiertas antes)
  { url:"https://www.eltiempo.com/rss/economia.xml",                         defaultCat:"Comercial" },
  { url:"https://www.eltiempo.com/rss/economia_empresas.xml",                defaultCat:"Comercial" },
  { url:"https://www.eltiempo.com/rss/economia_sector-financiero.xml",       defaultCat:"Comercial" },
  { url:"https://www.portafolio.co/rss/negocios.xml",                       defaultCat:"Comercial" },
  { url:"https://www.portafolio.co/rss/negocios/empresas.xml",              defaultCat:"Comercial" },
  { url:"https://www.portafolio.co/rss/economia/impuestos.xml",             defaultCat:"Administrativo" }
];
const RSS2JSON_BASE = "https://api.rss2json.com/v1/api.json?count=15&rss_url=";
let RSS2JSON_KEY = localStorage.getItem("lexium_rss2json_key") || "";
const CAT_KEYWORDS = {
  Constitucional:["corte constitucional","tutela","sentencia t-","sentencia c-","sentencia su-","exequible","inexequible"],
  Penal:["penal","delito","condena","cárcel","prisión","extradición","narcotráfico","homicidio","hurto","imputación"],
  Laboral:["laboral","trabajador","empleo","pensión","pensional","salario","despido"],
  Administrativo:["administrativo","consejo de estado","contrato estatal","función pública","licitación"],
  Civil:["civil","sucesión","arrendamiento","propiedad horizontal"],
  Comercial:["comercial","mercantil","insolvencia","sociedad anónima","superintendencia de industria y comercio","libre competencia","competencia desleal","superintendencia de sociedades","reorganización empresarial","consumidor"],
  Familia:["custodia","alimentos","divorcio","adopción","violencia intrafamiliar"],
  Internacional:["cidh","corte interamericana","tratado internacional","haya"],
  Legislativo:["congreso","proyecto de ley","reforma","senado","cámara de representantes"]
};
function classifyNews(text, defaultCat){
  const low = text.toLowerCase();
  for(const cat in CAT_KEYWORDS){
    if(CAT_KEYWORDS[cat].some(k=>low.includes(k))) return cat;
  }
  return defaultCat || "Jurisprudencia";
}

// Fuentes generales solas casi nunca hablan de Comercial, Civil, Familia, etc.
// (son secciones de sucesos/cortes). En vez de esperar a que "les toque" salir
// por casualidad, se pide explícitamente una búsqueda de noticias por materia
// vía Google News RSS, que agrega decenas de medios reales (La República,
// Portafolio, Dinero, Ámbito Jurídico, Valora Analitik, etc.) y garantiza que
// cada categoría tenga contenido real y actual, no solo lo que "cae" en 5 feeds.
const CATEGORY_QUERIES = {
  Comercial:      "derecho comercial OR mercantil OR insolvencia OR sociedades",
  Civil:          "derecho civil sentencia OR fallo",
  Familia:        "derecho de familia custodia OR alimentos OR divorcio",
  Internacional:  "derecho internacional CIDH OR \"corte interamericana\"",
  Administrativo: "\"consejo de estado\" OR contratación estatal",
  Laboral:        "derecho laboral pensión OR despido OR salario",
  Legislativo:    "congreso proyecto de ley OR reforma",
  Constitucional: "\"corte constitucional\" sentencia"
};
function googleNewsUrl(q){
  return "https://news.google.com/rss/search?q="+encodeURIComponent(q+" Colombia")+"&hl=es-419&gl=CO&ceid=CO:es";
}
function stripHtml(str){ const d=document.createElement("div"); d.innerHTML = str||""; return (d.textContent||d.innerText||"").trim(); }
function formatNewsDate(dstr){ const d=new Date(dstr); if(isNaN(d)) return ""; return d.toLocaleDateString("es-CO",{day:"2-digit",month:"short",year:"numeric"}); }

function fetchFeed(url){
  const apiUrl = RSS2JSON_BASE+encodeURIComponent(url)+(RSS2JSON_KEY?("&api_key="+encodeURIComponent(RSS2JSON_KEY)):"");
  return fetch(apiUrl).then(r=>r.json()).then(data=>{
    if(data.status!=="ok" || !data.items) throw new Error((data.message||"feed inválido")+" — "+url);
    return { sourceName: (data.feed && data.feed.title) || "", items: data.items };
  });
}

function loadLiveNews(){
  const generalCalls = GENERAL_FEEDS.map(feed=>
    fetchFeed(feed.url).then(({sourceName, items})=>items.map(item=>({
      c: classifyNews(item.title+" "+item.description, feed.defaultCat),
      t: item.title,
      d: stripHtml(item.description).slice(0,180),
      s: sourceName+" · "+formatNewsDate(item.pubDate),
      u: item.link,
      _date: item.pubDate
    }))).catch(err=>{ console.warn("[LEXIUM] feed general falló:", feed.url, err.message); throw err; })
  );

  const categoryCalls = Object.keys(CATEGORY_QUERIES).map(cat=>
    fetchFeed(googleNewsUrl(CATEGORY_QUERIES[cat])).then(({items})=>items.slice(0,4).map(item=>({
      c: cat, // categoría fijada por la búsqueda, no adivinada
      t: item.title,
      d: stripHtml(item.description).slice(0,180),
      s: (item.title.split(" - ").pop() || "Google Noticias")+" · "+formatNewsDate(item.pubDate),
      u: item.link,
      _date: item.pubDate
    }))).catch(err=>{ console.warn("[LEXIUM] búsqueda de categoría falló:", cat, err.message); throw err; })
  );

  Promise.allSettled([...generalCalls, ...categoryCalls]).then(results=>{
    let merged = [];
    let failed = 0;
    results.forEach(r=>{ if(r.status==="fulfilled") merged = merged.concat(r.value); else failed++; });
    merged = merged.filter(x=>x.t && x.u);
    // dedup por URL (Google News y los feeds directos a veces repiten la misma nota)
    const seen = new Set();
    merged = merged.filter(x=>{ if(seen.has(x.u)) return false; seen.add(x.u); return true; });
    merged.sort((a,b)=> new Date(b._date) - new Date(a._date));
    if(merged.length > 0){
      news = merged.slice(0,90);
      render();
    }
    const total = results.length;
    if(failed > 0){
      const msg = failed+"/"+total+" fuentes no respondieron"+(RSS2JSON_KEY?"":" (agrega tu propia clave de rss2json en ☆ para más estabilidad)");
      count.textContent += " · en vivo · "+msg;
      console.warn("[LEXIUM] "+failed+" de "+total+" solicitudes a rss2json fallaron (probable límite de cuota compartida sin api_key).");
    } else {
      count.textContent += " · en vivo";
    }
    // si todos los feeds fallan, se queda el FALLBACK_NEWS que ya está renderizado
  });
}
loadLiveNews();

/* ---------------- buscador jurídico universal (Gemini + Google Search) ---------------- */
const feedView = document.getElementById("feedView");
const searchView = document.getElementById("searchView");
const searchBody = document.getElementById("searchBody");
const queryLabel = document.getElementById("queryLabel");
const searchBtn = document.getElementById("searchBtn");
const qInput = document.getElementById("q");

const SOURCE_TYPES = [
  { test:/corteconstitucional\.gov\.co/, label:"Jurisprudencia · Corte Constitucional", color:"var(--gold)" },
  { test:/consejodeestado\.gov\.co/,      label:"Jurisprudencia · Consejo de Estado",    color:"var(--gold)" },
  { test:/cortesuprema.*\.gov\.co/,       label:"Jurisprudencia · Corte Suprema",        color:"var(--gold)" },
  { test:/suin-juriscol\.gov\.co|secretariasenado\.gov\.co|funcionpublica\.gov\.co|imprenta\.gov\.co/, label:"Normativa", color:"var(--green)" },
  { test:/congreso\.gov\.co/,             label:"Congreso",     color:"var(--green)" },
  { test:/fiscalia\.gov\.co/,             label:"Fiscalía General de la Nación", color:"var(--red)" },
  { test:/procuraduria\.gov\.co/,         label:"Procuraduría General",          color:"var(--red)" },
];
function classify(url){
  for(const t of SOURCE_TYPES){ if(t.test.test(url)) return t; }
  return { label:"Noticias y medios", color:"#8f96a0" };
}
function escapeHtml(s){ const d=document.createElement("div"); d.textContent = s || ""; return d.innerHTML; }
function hostname(url){ try{ return new URL(url).hostname.replace(/^www\./,""); }catch(e){ return url; } }

function showFeed(){
  searchView.classList.add("hidden");
  feedView.classList.remove("hidden");
  document.getElementById("feed").classList.remove("hidden");
}
function showSearch(){
  feedView.classList.add("hidden");
  document.getElementById("feed").classList.add("hidden");
  searchView.classList.remove("hidden");
}

document.getElementById("backBtn").onclick = showFeed;

async function runUniversalSearch(query){
  if(!query.trim()) return;

  showSearch();
  queryLabel.textContent = query;
  searchBtn.disabled = true;

  if(!GEMINI_API_KEY){
    searchBody.innerHTML = `<div class="search-error">Falta tu clave de Gemini. Haz clic en la estrella ☆ (arriba a la derecha) para agregarla.</div>`;
    searchBtn.disabled = false;
    openKeyModal();
    return;
  }

  searchBody.innerHTML = `<div class="loading">Buscando en fuentes jurídicas reales, puede tardar unos segundos<span class="dots"><span></span><span></span><span></span></span></div>`;

  const prompt = `Eres el motor de búsqueda de LEXIUM, un buscador jurídico especializado en derecho colombiano.
Busca información real y actual sobre esta consulta: "${query}".
Prioriza fuentes oficiales colombianas (Corte Constitucional, Consejo de Estado, Corte Suprema de Justicia, Fiscalía General de la Nación, Procuraduría General de la Nación, Congreso de la República, Función Pública / Diario Oficial). Si no encuentras una fuente oficial directa, usa medios de noticias jurídicas confiables.
Responde en español, en un máximo de 80 palabras, con un análisis breve y directo de lo que encontraste (sin rodeos ni introducciones). Si la consulta corresponde a una sentencia o providencia específica, indica número, corporación, fecha y tema si logras confirmarlos. Limítate a los 5-6 resultados más relevantes. No inventes datos que no estén respaldados por lo que encontraste al buscar.`;

  try{
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        tools: [{ google_search: {} }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 350, thinkingConfig: { thinkingBudget: 0 } }
      })
    });

    if(!res.ok){
      const errText = await res.text();
      throw new Error("HTTP " + res.status + " — " + errText.slice(0,200));
    }

    const data = await res.json();
    const candidate = data.candidates && data.candidates[0];
    const analysisText = candidate && candidate.content && candidate.content.parts
      ? candidate.content.parts.map(p=>p.text||"").join("")
      : "";
    const chunks = (candidate && candidate.groundingMetadata && candidate.groundingMetadata.groundingChunks) || [];
    const sources = chunks.map(c=>c.web).filter(w=>w && w.uri);

    renderSearchResults(analysisText, sources);
  }catch(err){
    searchBody.innerHTML = `<div class="search-error">No se pudo completar la búsqueda: <code>${escapeHtml(err.message)}</code>. Revisa que la API key sea válida y que tu proyecto de Gemini tenga habilitada la herramienta de Google Search grounding.</div>`;
  }finally{
    searchBtn.disabled = false;
  }
}

function renderSearchResults(analysisText, sources){
  let html = "";

  if(sources.length === 0){
    html += `<div class="search-error">No se encontraron fuentes verificables para esta búsqueda. LEXIUM no muestra análisis sin respaldo documental — intenta con otros términos (por ejemplo, el número exacto de la sentencia o el nombre de la corporación).</div>`;
    searchBody.innerHTML = html;
    return;
  }

  if(analysisText){
    html += `<div class="ai-panel"><div class="tag">Análisis de LEXIUM IA</div><p>${escapeHtml(analysisText).replace(/\n+/g,"<br>")}</p><div class="disclaimer">Generado por IA a partir de las fuentes listadas abajo. Verifica siempre en la fuente oficial antes de usarlo profesionalmente.</div></div>`;
  }

  const groups = {};
  sources.forEach(s=>{
    const type = classify(s.uri);
    if(!groups[type.label]) groups[type.label] = { color: type.color, items: [] };
    groups[type.label].items.push(s);
  });

  Object.keys(groups).forEach(label=>{
    const g = groups[label];
    html += `<div class="resultgroup"><h4 style="color:${g.color}">${escapeHtml(label)} <span class="count">${g.items.length} resultado${g.items.length>1?"s":""}</span></h4><div class="rgrid">`;
    g.items.forEach(s=>{
      html += `<div class="rcard"><div class="rdomain">${escapeHtml(hostname(s.uri))}</div><h5>${escapeHtml(s.title || s.uri)}</h5><a class="openlink" href="${s.uri}" target="_blank" rel="noopener noreferrer">Abrir fuente →</a></div>`;
    });
    html += `</div></div>`;
  });

  searchBody.innerHTML = html;
}

searchBtn.addEventListener("click", ()=> runUniversalSearch(qInput.value));
qInput.addEventListener("keydown", (e)=>{ if(e.key === "Enter") runUniversalSearch(qInput.value); });

/* ---------------- clave de Gemini (estrella) ---------------- */
const keyModal = document.getElementById("keyModal");
const apiKeyBtn = document.getElementById("apiKeyBtn");
const apiKeyInput = document.getElementById("apiKeyInput");

function updateStarIcon(){
  if(GEMINI_API_KEY || RSS2JSON_KEY){ apiKeyBtn.textContent = "★"; apiKeyBtn.classList.add("active"); }
  else { apiKeyBtn.textContent = "☆"; apiKeyBtn.classList.remove("active"); }
}
function openKeyModal(){
  apiKeyInput.value = GEMINI_API_KEY;
  keyModal.classList.add("open");
}
function closeKeyModalFn(){ keyModal.classList.remove("open"); }

apiKeyBtn.addEventListener("click", openKeyModal);
document.getElementById("closeKeyModal").addEventListener("click", closeKeyModalFn);
document.getElementById("saveKeyBtn").addEventListener("click", ()=>{
  const val = apiKeyInput.value.trim();
  if(!val) return;
  GEMINI_API_KEY = val;
  localStorage.setItem("lexium_gemini_key", val);
  updateStarIcon();
  closeKeyModalFn();
});
document.getElementById("clearKeyBtn").addEventListener("click", ()=>{
  GEMINI_API_KEY = "";
  localStorage.removeItem("lexium_gemini_key");
  apiKeyInput.value = "";
  updateStarIcon();
});
apiKeyInput.addEventListener("keydown",(e)=>{ if(e.key==="Enter") document.getElementById("saveKeyBtn").click(); });

const rss2jsonKeyInput = document.getElementById("rss2jsonKeyInput");
rss2jsonKeyInput.value = RSS2JSON_KEY;
document.getElementById("saveRssKeyBtn").addEventListener("click", ()=>{
  const val = rss2jsonKeyInput.value.trim();
  if(!val) return;
  RSS2JSON_KEY = val;
  localStorage.setItem("lexium_rss2json_key", val);
  updateStarIcon();
  loadLiveNews();
});
document.getElementById("clearRssKeyBtn").addEventListener("click", ()=>{
  RSS2JSON_KEY = "";
  localStorage.removeItem("lexium_rss2json_key");
  rss2jsonKeyInput.value = "";
  updateStarIcon();
});
rss2jsonKeyInput.addEventListener("keydown",(e)=>{ if(e.key==="Enter") document.getElementById("saveRssKeyBtn").click(); });

updateStarIcon();
