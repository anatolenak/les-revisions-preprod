export function judgeKhmerCombination(value, question) {
  const answer = String(value).normalize('NFC').trim();
  if (!answer) return null;
  return question.orders.some(order => order.join('').replace(/◌/gu, '').normalize('NFC') === answer);
}
export function mountKhmerWriting(root, question, onSubmit, onChange) {
  const wrap = document.createElement('div'); wrap.className = 'word-order khmer-writing';
  const label = document.createElement('label'); label.textContent = 'Ta combinaison en khmer';
  const input = document.createElement('input'); input.type = 'text'; input.lang = 'km'; input.inputMode = 'text';
  input.value = ''; input.style.fontSize = '30px'; input.style.lineHeight = '1.8'; input.style.minHeight = '64px';
  input.autocomplete = 'off'; input.autocapitalize = 'none'; input.spellcheck = false; input.className = 'answer kh';
  input.setAttribute('aria-label', 'Écris la combinaison avec ton clavier khmer');
  const help = document.createElement('p'); help.className = 'widget-status'; help.textContent = 'Utilise ton clavier khmer, puis valide. Le cercle pointillé ne se tape pas.';
  let composing = false, locked = false, disposed = false;
  input.oncompositionstart = () => { composing = true; };
  input.oncompositionend = () => { composing = false; onChange?.(); };
  input.oninput = () => { if (!locked && !disposed) onChange?.(); };
  input.onkeydown = event => {
    if (event.isComposing || composing || event.keyCode === 229) { event.stopPropagation(); return; }
    if (event.key === 'Enter') { event.preventDefault(); event.stopPropagation(); if (!locked && !disposed) onSubmit(); }
  };
  label.appendChild(input); wrap.append(label, help); root.appendChild(wrap); input.focus();
  return {
    check: () => composing ? null : judgeKhmerCombination(input.value, question),
    focus: () => input.focus(),
    lock() { locked = true; input.disabled = true; },
    dispose() { disposed = true; locked = true; input.onkeydown = input.oninput = input.oncompositionstart = input.oncompositionend = null; wrap.remove(); }
  };
}
