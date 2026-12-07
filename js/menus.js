// UX des menus : récompenses, entraînements, quêtes, badges + chapitres dépliables + bannière fixe.
// Les anciens boutons (mélanges + tableau) sont masqués mais conservés comme source de données
// afin que ក et les mélanges utilisent toujours le cours réellement affiché.
const CSS = `
/* bannière du parcours : fixée sous la barre du haut */
#v-path .banner{position:sticky;top:var(--tb,56px);z-index:5;margin:0 0 10px}
/* on masque les anciens boutons remplacés par la nouvelle rangée */
.mn-hide{display:none!important}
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
