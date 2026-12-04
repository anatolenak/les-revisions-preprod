// UX des menus : récompenses, s'entraîner, quêtes, badges + pagination des chapitres + bannière du parcours fixe.
const CSS = `
/* bannière du parcours : fixée sous la barre du haut, ne bouge plus légèrement au défilement */
#v-path .banner{position:sticky;top:var(--tb,56px);z-index:5;margin:0 0 10px}
/* menus : cartes cohérentes avec le reste de l'app */
.qrow,.goal,.badge,.rw{background:#f3f8fa;border:1px solid #e2edf0;border-radius:16px;padding:12px;margin:0 0 10px}
.qrow .qt b,.goal .gt b{font-size:15px}
.qrow small,.goal small{color:#6b8790}
.badge{display:flex;gap:10px;align-items:center}
.badge .ic{width:40px;height:40px;border-radius:12px;background:rgba(31,122,140,.12);color:#1f7a8c;display:flex;align-items:center;justify-content:center;font-size:20px}
.rw{display:flex;gap:10px;align-items:center}
.rw span.ic{width:40px;height:40px;border-radius:12px;background:rgba(31,122,140,.12);color:#1f7a8c;display:flex;align-items:center;justify-content:center}
/* thèmes / chapitres : en-tête et cartes raccordés au reste */
.chhead{display:flex;align-items:center;gap:10px;margin:18px 0 10px;padding:10px 12px;border-radius:14px;background:rgba(31,122,140,.08);color:#1f7a8c;font-weight:800}
.chhead .kh{font-size:18px}
.catcard{background:#f3f8fa;border:1px solid #e2edf0;border-radius:16px;padding:12px;margin:0 0 10px}
.catcard .prog{height:8px;border-radius:4px;background:#e3edf0;overflow:hidden;margin:6px 0 4px}
.catcard .prog div{height:100%;background:#58cc02;border-radius:4px}
/* pagination des chapitres : une page par chapitre */
.mn-nav{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 12px}
.mn-btn{width:42px;height:42px;min-width:0;padding:0;border:0;border-radius:50%;background:rgba(31,122,140,.1);color:#1f7a8c;font-size:22px;font-weight:800;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:none}
.mn-btn:disabled{opacity:.35;cursor:default}
.mn-dots{display:flex;gap:6px}
.mn-dots span{width:8px;height:8px;border-radius:50%;background:#cfdadf}
.mn-dots span.on{background:#1f7a8c}
.mn-page{display:none}
.mn-page.on{display:block;animation:mnfade .25s ease-out}
@keyframes mnfade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
html.dark .qrow,html.dark .goal,html.dark .badge,html.dark .rw,html.dark .catcard{background:#10222a;border-color:#1d3a45}
html.dark .chhead{background:rgba(143,211,227,.08);color:#8fd3e3}
`;
function inject(){ const s=document.createElement('style'); s.textContent=CSS; document.head.appendChild(s); }
/* S'entraîner : regroupe chaque chapitre (h2.chhead + ses cartes) dans une page, avec navigation ‹ › et points. */
function paginateTrain(){
  const box=document.getElementById('trCats'); if(!box) return;
  if(box.querySelector('.mn-pages')) return;
  const nodes=[...box.childNodes];
  const hasCh=nodes.some(n=>n.nodeType===1&&n.tagName==='H2'&&n.classList.contains('chhead'));
  if(!hasCh) return;
  const pages=[]; let cur=null;
  nodes.forEach(n=>{
    if(n.nodeType===1&&n.tagName==='H2'&&n.classList.contains('chhead')){cur=document.createElement('div');cur.className='mn-page';pages.push(cur);}
    if(!cur){cur=document.createElement('div');cur.className='mn-page';pages.push(cur);}
    cur.appendChild(n);
  });
  const nav=document.createElement('div');nav.className='mn-nav';
  const prev=document.createElement('button');prev.className='mn-btn';prev.textContent='‹';prev.setAttribute('aria-label','Chapitre précédent');
  const dots=document.createElement('div');dots.className='mn-dots';
  const next=document.createElement('button');next.className='mn-btn';next.textContent='›';next.setAttribute('aria-label','Chapitre suivant');
  nav.append(prev,dots,next);
  const wrap=document.createElement('div');wrap.className='mn-pages';
  pages.forEach(p=>wrap.appendChild(p));
  box.innerHTML='';box.append(nav,wrap);
  let i=0;
  const show=()=>{pages.forEach((p,k)=>p.classList.toggle('on',k===i));[...dots.children].forEach((d,k)=>d.classList.toggle('on',k===i));prev.disabled=i===0;next.disabled=i===pages.length-1;};
  pages.forEach(()=>{const d=document.createElement('span');dots.appendChild(d);});
  prev.onclick=()=>{if(i>0){i--;show();window.scrollTo({top:0,behavior:'smooth'});}};
  next.onclick=()=>{if(i<pages.length-1){i++;show();window.scrollTo({top:0,behavior:'smooth'});}};
  show();
}
function init(){
  inject();
  const box=document.getElementById('trCats');
  if(box) new MutationObserver(()=>{ if(!box.querySelector('.mn-pages')) paginateTrain(); }).observe(box,{childList:true,subtree:false});
  document.addEventListener('click',e=>{ const t=e.target.closest('#v-train'); if(t) setTimeout(paginateTrain,60); },true);
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
