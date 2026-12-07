// Notifications : bandeaux qui descendent en haut de l'écran (personnage, récompense, quête, badge…) et fenêtre des nouveautés au centre.
// onNotify(fn) : branche le fil d'actualité (js/feed.js) pour garder une trace de chaque notification importante.
import { ic } from './icons.js';
const esc = s => { const d = document.createElement('div'); d.textContent = s == null ? '' : s; return d.innerHTML; };
let box = null, queue = [], shown = 0, hook = null;
export const onNotify = fn => { hook = fn; };
const ensure = () => box || (box = Object.assign(document.createElement('div'), { id: 'ntf' }), document.body.appendChild(box), box);
export function notify(o) { if (hook) { try { hook(o); } catch (e) { /* le journal ne doit jamais bloquer une notification */ } } queue.push(o); pump(); }          // o : { kind, icon, title, text, ms }
function pump() { ensure(); while (shown < 2 && queue.length) display(queue.shift()); }
function display(o) {
  shown++;
  const el = document.createElement('div'); el.className = 'ntfc ' + (o.kind || 'info'); el.setAttribute('role', 'status');
  el.innerHTML = `<span class="ntfi">${ic(o.icon || 'bell', 22)}</span><span class="ntft">${o.title ? '<b>' + esc(o.title) + '</b>' : ''}<small>${esc(o.text)}</small></span>`;
  box.appendChild(el); requestAnimationFrame(() => el.classList.add('in'));
  const close = () => { if (el._c) return; el._c = 1; el.classList.remove('in'); setTimeout(() => { el.remove(); shown--; pump(); }, 260); };
  el.addEventListener('click', close); setTimeout(close, o.ms || 4800);
  if (o.title && /^Niveau \d+$/.test(o.title)) celebrate(o.title);   // passage de niveau : petite célébration en plus du bandeau
}
// Célébration de niveau : fenêtre courte, non bloquante, qui apparaît au centre puis disparaît toute seule.
function celebrate(title) {
  const ov = document.createElement('div'); ov.className = 'lvlo';
  ov.innerHTML = `<div class="lvlc"><div class="lvli">${ic('sparkle', 34)}</div><h2>${esc(title)} atteint !</h2><p>Bravo, tu progresses !</p></div>`;
  document.body.appendChild(ov); requestAnimationFrame(() => ov.classList.add('in'));
  setTimeout(() => { ov.classList.remove('in'); setTimeout(() => ov.remove(), 300); }, 2600);
}
// Fenêtre des nouveautés : au centre, très arrondie, avec le numéro de version.
export function showRelease(r, onClose) {
  const ov = document.createElement('div'); ov.className = 'relo';
  ov.innerHTML = `<div class="rel" role="dialog" aria-modal="true"><div class="reli">${ic('sparkle', 30)}</div>` +
    `<div class="relv">v${esc(r.version)}</div><h2>${esc(r.title || 'Nouveautés')}</h2>` + (r.date ? `<p class="reld">${esc(r.date)}</p>` : '') +
    `<ul>${(r.items || []).map(t => `<li>${ic('check', 16)}<span>${esc(t)}</span></li>`).join('')}</ul>` +
    `<button class="relb" type="button">Compris</button></div>`;
  const close = () => { ov.classList.remove('in'); setTimeout(() => ov.remove(), 220); if (onClose) onClose(); };
  ov.querySelector('.relb').addEventListener('click', close);
  ov.addEventListener('click', e => { if (e.target === ov) close(); });
  document.body.appendChild(ov); requestAnimationFrame(() => ov.classList.add('in'));
}
const css = document.createElement('style');
css.textContent = `\n#ntf{position:fixed;left:0;right:0;top:calc(8px + env(safe-area-inset-top));z-index:90;display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none}\n.ntfc{pointer-events:auto;width:calc(100% - 24px);max-width:420px;box-sizing:border-box;display:flex;align-items:center;gap:12px;padding:11px 14px;border-radius:22px;background:#fff;color:#1b2b31;box-shadow:0 10px 28px rgba(10,30,38,.22);border:1px solid #e5edf0;transform:translateY(-130%);opacity:0;transition:transform .26s ease,opacity .26s ease}\n.ntfc.in{transform:none;opacity:1}\n.ntfi{flex:none;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(31,122,140,.12);color:#1f7a8c}\n.ntfc.avatar .ntfi{background:rgba(111,91,214,.14);color:#6f5bd6}.ntfc.quest .ntfi{background:rgba(88,204,2,.16);color:#3f9b00}\n.ntfc.reward .ntfi{background:rgba(255,150,0,.16);color:#e08300}.ntfc.badge .ntfi{background:rgba(214,91,140,.14);color:#c4437a}\n.ntft{display:flex;flex-direction:column;gap:2px;min-width:0}.ntft b{font-size:15px}.ntft small{font-size:13px;color:#5b7a83;line-height:1.25}\n.lvlo{position:fixed;inset:0;z-index:92;display:flex;align-items:center;justify-content:center;padding:22px;background:rgba(10,30,38,.35);opacity:0;pointer-events:none;transition:opacity .25s}\n.lvlo.in{opacity:1}\n.lvlc{width:100%;max-width:320px;box-sizing:border-box;padding:26px 22px;text-align:center;border-radius:30px;background:#fff;color:#1b2b31;box-shadow:0 20px 60px rgba(0,0,0,.35);transform:scale(.9);transition:transform .25s}\n.lvlo.in .lvlc{transform:none}\n.lvli{width:64px;height:64px;margin:0 auto 10px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(88,204,2,.16);color:#3f9b00}\n.lvlc h2{margin:0 0 4px;font-size:24px}.lvlc p{margin:0;font-size:15px;color:#5b7a83}\n.relo{position:fixed;inset:0;z-index:95;display:flex;align-items:center;justify-content:center;padding:22px;background:rgba(10,30,38,.5);opacity:0;transition:opacity .22s}\n.relo.in{opacity:1}\n.rel{width:100%;max-width:360px;box-sizing:border-box;padding:26px 22px 20px;border-radius:32px;background:#fff;color:#1b2b31;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.35);transform:scale(.92);transition:transform .22s}\n.relo.in .rel{transform:none}\n.reli{width:60px;height:60px;margin:0 auto 10px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(31,122,140,.13);color:#1f7a8c}\n.relv{display:inline-block;padding:4px 14px;border-radius:14px;background:#1f7a8c;color:#fff;font:800 14px/1.4 system-ui,sans-serif;letter-spacing:.04em}\n.rel h2{margin:10px 0 2px;font-size:22px}.reld{margin:0 0 12px;font-size:13px;color:#7a8e96}\n.rel ul{list-style:none;margin:10px 0 16px;padding:0;text-align:left;display:flex;flex-direction:column;gap:9px}\n.rel li{display:flex;gap:10px;align-items:flex-start;font-size:14.5px;line-height:1.3}.rel li .ico{color:#58a700;margin-top:2px}\n.relb{width:100%;padding:13px;border:0;border-radius:18px;background:#1f7a8c;color:#fff;font:800 16px system-ui,sans-serif;cursor:pointer}.relb:active{transform:scale(.98)}\nhtml.dark .ntfc,html.dark .rel,html.dark .lvlc{background:#10222a;color:#e8f1f4;border-color:#1d3a45}html.dark .ntft small,html.dark .reld,html.dark .lvlc p{color:#9fb8c0}\n`;
document.head.appendChild(css);
