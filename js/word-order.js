// Comparaison des tuiles sans normalisation latine ni suppression du khmer.
export function judgeOrder(tokens, selected, accepted) {
  if (!Array.isArray(tokens) || !Array.isArray(selected) || !selected.length || !Array.isArray(accepted)) return false;
  if (new Set(selected).size !== selected.length || selected.some(i => !Number.isInteger(i) || i < 0 || i >= tokens.length)) return false;
  const norm = s => String(s).normalize('NFC').trim();
  const actual = selected.map(i => norm(tokens[i]));
  return accepted.some(sequence => Array.isArray(sequence) && sequence.length === actual.length && sequence.every((word, i) => norm(word) === actual[i]));
}
