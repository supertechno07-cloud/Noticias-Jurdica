

/* ================= LEXIUM 2.0: herramientas funcionales ================= */
let activeArticle = null;
const featureOutput = document.getElementById('featureOutput');
const savedKey = 'lexium_saved_articles_v2';
function getSaved(){ try{return JSON.parse(localStorage.getItem(savedKey)||'[]')}catch(e){return []} }
function saveSaved(items){localStorage.setItem(savedKey,JSON.stringify(items));}
function safeHttpUrl(value){try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)?u.href:'#'}catch(e){return '#'}}
function openM(i){
  const x=news[i]; if(!x)return; activeArticle=x; featureOutput.innerHTML='';
  document.getElementById('mc').textContent=x.c||'Actualidad jurídica';
  document.getElementById('mt').textContent=x.t||'';document.getElementById('mb').textContent=x.d||'';
  document.getElementById('ms').textContent=x.s||'';document.getElementById('ml').href=safeHttpUrl(x.u);
  document.getElementById('modal').classList.add('open');
  updateSaveButton();
}
function updateSaveButton(){
 const btn=document.getElementById('saveArticleBtn'); if(!btn||!activeArticle)return;
 const saved=getSaved().some(x=>x.u===activeArticle.u);
 btn.textContent=saved?'✓ Guardado en mi biblioteca':'＋ Guardar en mi biblioteca';btn.disabled=saved;
}
document.getElementById('saveArticleBtn').addEventListener('click',()=>{
 if(!activeArticle)return;const items=getSaved();if(!items.some(x=>x.u===activeArticle.u)){items.unshift({...activeArticle,savedAt:new Date().toISOString()});saveSaved(items);}
 updateSaveButton();renderLibrary();
});
function renderLibrary(){
 const section=document.getElementById('librarySection'),target=document.getElementById('libraryGrid'),items=getSaved();
 target.innerHTML=items.length?items.map((x,i)=>`<article class="card"><div class="tag">${escapeHtml(x.c||'Noticia')}</div><h3>${escapeHtml(x.t||'')}</h3><p>${escapeHtml(x.d||'')}</p><div class="library-actions"><button data-open-saved="${i}">Ver fuente</button><button data-remove-saved="${i}">Eliminar</button></div></article>`).join(''):'<div class="empty">Todavía no has guardado noticias. Abre una noticia y pulsa «Guardar en mi biblioteca».</div>';
 target.querySelectorAll('[data-open-saved]').forEach(b=>b.onclick=()=>{const x=getSaved()[Number(b.dataset.openSaved)];if(x){window.open(safeHttpUrl(x.u),'_blank','noopener');}});
 target.querySelectorAll('[data-remove-saved]').forEach(b=>b.onclick=()=>{const arr=getSaved();arr.splice(Number(b.dataset.removeSaved),1);saveSaved(arr);renderLibrary();updateSaveButton();});
}
document.getElementById('openLibrary').addEventListener('click',()=>{document.getElementById('feedView').classList.add('hidden');document.getElementById('feed').classList.add('hidden');document.getElementById('searchView').classList.add('hidden');const s=document.getElementById('librarySection');s.classList.remove('hidden');renderLibrary();s.scrollIntoView({behavior:'smooth'});});
document.getElementById('closeLibrary').addEventListener('click',()=>{document.getElementById('librarySection').classList.add('hidden');showFeed();});
const FEATURE_PROMPTS={
 analysis:(a)=>`Analiza jurídicamente esta noticia en el contexto del derecho colombiano. Noticia: ${a.t}. Resumen: ${a.d}. Materia: ${a.c}. Explica: (1) problema jurídico, (2) contexto y relevancia, (3) normas/principios posiblemente involucrados, (4) efectos jurídicos y actores afectados, (5) qué datos no se pueden concluir con la información disponible. Usa búsqueda web para verificar. Distingue hechos confirmados de inferencias. No inventes normas, providencias ni hechos. Responde en español, con subtítulos breves.`,
 jurisprudence:(a)=>`Busca jurisprudencia colombiana directamente relacionada con esta noticia: ${a.t}. Contexto: ${a.d}. Materia: ${a.c}. Prioriza Corte Constitucional, Corte Suprema de Justicia y Consejo de Estado. Para cada providencia indica corporación, número, fecha, tema/regla pertinente y enlace oficial, solo si puedes verificarlo. Explica brevemente la relación. Si no encuentras providencias verificables, dilo expresamente. No inventes citas ni enlaces.`,
 law:(a)=>`Identifica legislación colombiana relacionada con esta noticia: ${a.t}. Contexto: ${a.d}. Materia: ${a.c}. Busca fuentes oficiales (SUIN-Juriscol, Secretaría del Senado, Función Pública, Diario Oficial). Para cada norma indica número/año, artículos pertinentes, objeto y estado de vigencia únicamente si puedes verificarlo. Distingue normas directamente aplicables de contexto general. No inventes artículos, vigencia ni enlaces.`,
 study:(a)=>`Actúa como docente universitario de Derecho colombiano. A partir de esta noticia: ${a.t}. Contexto: ${a.d}. Materia: ${a.c}. Crea 5 preguntas de estudio de dificultad progresiva: 2 de comprensión, 2 de análisis jurídico y 1 caso práctico breve. Incluye respuestas orientadoras desplegables o claramente separadas, explica el razonamiento y advierte qué información de la noticia es insuficiente. No inventes hechos adicionales como si fueran reales.`
};
async function runArticleFeature(kind,button){
 if(!activeArticle)return;
 if(!GEMINI_API_KEY){featureOutput.innerHTML='<div class="feature-error">Para usar esta herramienta debes configurar tu clave de Gemini desde ☆ en la parte superior. La biblioteca funciona sin clave.</div>';openKeyModal();return;}
 const labels={analysis:'Análisis jurídico',jurisprudence:'Jurisprudencia relacionada',law:'Legislación relacionada',study:'Aula jurídica · preguntas de estudio'};
 document.querySelectorAll('[data-feature]').forEach(b=>b.disabled=true);
 featureOutput.innerHTML='<div class="loading">LEXIUM está preparando la consulta y verificando información<span class="dots"><span></span><span></span><span></span></span></div>';
 try{
  const useSearch=kind!=='study';
  const response=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{role:'user',parts:[{text:FEATURE_PROMPTS[kind](activeArticle)}]}],...(useSearch?{tools:[{google_search:{}}]}:{}),generationConfig:{temperature:0.2,maxOutputTokens:kind==='study'?1100:1300}})});
  if(!response.ok){let msg=await response.text();throw new Error(`Gemini respondió HTTP ${response.status}: ${msg.slice(0,260)}`)}
  const data=await response.json(),candidate=data.candidates?.[0],answer=(candidate?.content?.parts||[]).map(p=>p.text||'').join('\n').trim();
  if(!answer)throw new Error('La respuesta de Gemini llegó vacía. Revisa la cuota y los permisos de tu clave.');
  const chunks=candidate?.groundingMetadata?.groundingChunks||[];const sources=chunks.map(c=>c.web).filter(w=>w?.uri).filter((w,i,arr)=>arr.findIndex(z=>z.uri===w.uri)===i);
  const sourceHtml=sources.length?`<div class="feature-sources"><div class="tag">FUENTES DEVUELTAS POR LA BÚSQUEDA</div>${sources.map(s=>`<a href="${escapeHtml(safeHttpUrl(s.uri))}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.title||hostname(s.uri))} ↗</a>`).join('')}</div>`:(useSearch?'<div class="disclaimer">Gemini no devolvió enlaces de respaldo para esta respuesta. No la trates como verificación documental.</div>':'');
  featureOutput.innerHTML=`<div class="ai-panel"><div class="tag">${labels[kind]}</div><p>${escapeHtml(answer).replace(/\n/g,'<br>')}</p><div class="disclaimer">Contenido generado por IA con fines informativos y académicos. Comprueba las providencias y normas en sus fuentes oficiales; no constituye asesoría jurídica. ${useSearch&&!sources.length?'No se recibieron fuentes verificables en esta consulta.':''}</div>${sourceHtml}</div>`;
 }catch(err){featureOutput.innerHTML=`<div class="feature-error">No se pudo completar «${labels[kind]}». ${escapeHtml(err.message)}<br>Comprueba tu API key, la disponibilidad del modelo y la cuota de Google AI Studio.</div>`;}
 finally{document.querySelectorAll('[data-feature]').forEach(b=>b.disabled=false);}
}
document.querySelectorAll('[data-feature]').forEach(b=>b.addEventListener('click',()=>runArticleFeature(b.dataset.feature,b)));
