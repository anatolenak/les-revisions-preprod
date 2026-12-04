// ui.js — petits helpers partagés (aucune logique métier, sûr à ajouter)
// Objectif : donner une base commune avant de découper les gros fichiers (engine, daily, feed...).

export const $ = (sel, root=document) => root.querySelector(sel);
export const $$ = (sel, root=document) => [...root.querySelectorAll(sel)];

export function el(tag, attrs={}, ...children){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){
    if(k==='class') n.className=v;
    else if(k==='text') n.textContent=v;
    else if(k==='html') n.innerHTML=v;
    else n.setAttribute(k,v);
  }
  children.flat().forEach(c=>{ if(c!=null) n.append(c); });
  return n;
}

export function on(root, type, selector, fn){
  root.addEventListener(type, e=>{
    const t=e.target.closest(selector);
    if(t && root.contains(t)) fn(e, t);
  });
}

// debounce utilitaire (évite les re-rendus en rafale)
export function debounce(fn, ms=120){
  let t; return (...a)=>{ clearTimeout(t); t=setTimeout(()=>fn(...a), ms); };
}
