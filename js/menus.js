// UX des menus : récompenses, entraînements, quêtes, badges + chapitres dépliables + bannière du parcours fixe.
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
/* Entraînements : rangée d'actions sous le titre */
.mn-actions{display:flex;align-items:center;gap:10px;margin:10px 0 14px}
.mn-ab{width:52px;height:52px;min-width:0;padding:0;border:0;border-radius:16px;background:#1f7a8c;color:#fff;font-size:26px;font-weight:800;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 3px 0 #16606f}
.mn-ab:active{transform:translateY(2px);box-shadow:0 1px 0 #16606f}
.mn-mix{display:flex;gap:8px;flex:1}
.mn-mixbtn{flex:1;height:52px;min-width:0;border:0;border-radius:16px;background:rgba(31,122,140,.1);color:#1f7a8c;font-size:18px;font-weight:800;cursor:pointer;box-shadow:none}
.mn-mixbtn:active{background:rgba(31,122,140,.18)}
/* on masque les anciens boutons remplacés par la nouvelle rangée (mais on les garde dans le DOM comme source de données) */
.mn-hide{display:none!important}
/* Chapitres : accordéon (leçons avant les quiz) */
.mn-ch-item{background:#f3f8fa;border:1px solid #e2edf0;border-radius:16px;margin:0 0 10px;overflow:hidden}
.mn-ch-head{display:flex;align-items:center;gap:10px;width:100%;padding:12px;border:0;background:none;color:#1f7a8c;font-weight:800;cursor:pointer;box-shadow:none;text-align:left}
.mn-ch-head .kh{font-size:18px}
.mn-ch-head::after{content:'▾';margin-left:auto;transition:transform .2s}
.mn-ch-item.open .mn-ch-head::after{transform:rotate(180deg)}
.mn-ch-body{display:none;padding:0 12px 12px}
.mn-ch-item.open .mn-ch-body{display:block;animation:mnfade .25s ease-out}
@keyframes mnfade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.catcard{background:#fff;border:1px solid #e2edf0;border-radius:14px;padding:12px;margin:0 0 10px}
.catcard .prog{height:8px;border-radius:4px;background:#e3edf0;overflow:hidden;margin:6px 0 4px}
.catcard .prog div{height:100%;background:#58cc02;border-radius:4px}
html.dark .qrow,html.dark .goal,html.dark .badge,html.dark .rw,html.dark .catcard,html.dark .mn-ch-item{background:#10222a;border-color:#1d3a45}
html.dark .mn-ch-head{color:#8fd3e3}
html.dark .mn-mixbtn{background:rgba(143,211,227,.08);color:#8fd3e3}
`;
function inject(){ const s=document.createElement('style'); s.textContent=CSS; document.head.appendChild(s); }

/* masque les anciens boutons (mélanges + tableau) remplacés par la nouvelle rangée */
function hideOld(){
  const card=document.querySelector('#v-train .card'); if(!card) return;
  const h=card.querySelector('h2.mt'); if(h&&h.textContent.includes('Tout mélanger')) h.classList.add('mn-hide');
  const s=document.getElementById('trSessions'); if(s) s.classList.add('mn-hide');
  const t=card.querySelector('#trDash [data-action=showTable]'); if(t) t.classList.add('mn-hide');
}

/* Entraînements : bouton alphabet (ក) + mélanges de 10, 20 et 50 questions, liés au cours courant */
function buildTrainActions(){
  const card=document.querySelector('#v-train .card'); if(!card||card.querySelector('.mn-actions')) return;
  const title=card.querySelector('h1'); if(!title) return;
  const row=document.createElement('div');row.className='mn-actions';
  const ab=document.createElement('button');ab.className='mn-ab';ab.textContent='ក';ab.dataset.action='showTable';ab.setAttribute('aria-label','Tableau de l’alphabet');
  ab.addEventListener('click',()=>{const t=card.querySelector('#trDash [data-action=showTable]');if(t)ab.dataset.arg=t.dataset.arg||'';});
  const mix=document.createElement('div');mix.className='mn-mix';
  [10,20,50].forEach(n=>{
    const b=document.createElement('button');b.className='mn-mixbtn';b.textContent=n;b.dataset.action='startQuiz';b.setAttribute('aria-label','Quiz mélangé de '+n+' questions');
    b.addEventListener('click',()=>{const s=card.querySelector('#trSessions [data-deck]');if(s)b.dataset.deck=s.dataset.deck;});
    mix.appendChild(b);
  });
  row.append(ab,mix);
  const holder=title.closest('.row'); if(holder) holder.after(row); else title.after(row);
}

/* Chapitres : accordéon robuste (délégation + reconstruction à chaque rendu), leçons avant les quiz */
function chapters(){
  const box=document.getElementById('trCats'); if(!box) return;
  if(box.querySelector('.mn-ch')) return;
  const nodes=[...box.childNodes];
  const hasCh=nodes.some(n=>n.nodeType===1&&n.tagName==='H2'&&n.classList.contains('chhead'));
  if(!hasCh) return;
  const wrap=document.createElement('div');wrap.className='mn-ch';
  let item=null,body=null;
  nodes.forEach(n=>{
    if(n.nodeType===1&&n.tagName==='H2'&&n.classList.contains('chhead')){
      item=document.createElement('div');item.className='mn-ch-item';
      n.classList.add('mn-ch-head');
      body=document.createElement('div');body.className='mn-ch-body';
      item.append(n,body);wrap.appendChild(item);
    } else if(item){ body.appendChild(n); } else { wrap.appendChild(n); }
  });
  box.innerHTML='';box.appendChild(wrap);
  // délégation : un seul écouteur, robuste même si le contenu est re-rendu
  wrap.addEventListener('click',e=>{
    const h=e.target.closest('.mn-ch-head'); if(!h) return;
    h.parentElement.classList.toggle('open');
  });
  const first=wrap.querySelector('.mn-ch-item'); if(first) first.classList.add('open');
}

function refresh(){
  hideOld();
  buildTrainActions();
  chapters();
  // le bouton ក n'apparaît que si le cours courant a vraiment un tableau de lettres
  const card=document.querySelector('#v-train .card');
  const ab=card&&card.querySelector('.mn-ab');
  const t=card&&card.querySelector('#trDash [data-action=showTable]');
  if(ab) ab.classList.toggle('mn-hide', !t);
}

function init(){
  inject();
  const box=document.getElementById('trCats');
  if(box) new MutationObserver(()=>refresh()).observe(box,{childList:true});
  const dash=document.getElementById('trDash');
  if(dash) new MutationObserver(()=>refresh()).observe(dash,{childList:true});
  const sess=document.getElementById('trSessions');
  if(sess) new MutationObserver(()=>refresh()).observe(sess,{childList:true});
  document.addEventListener('click',e=>{ if(e.target.closest('#v-train')) setTimeout(refresh,60); },true);
  setTimeout(refresh,300);
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
