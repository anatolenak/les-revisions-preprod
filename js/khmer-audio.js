// Lecture des enregistrements pedagogiques, independante des effets sonores.
let current = null;
let activeButton = null;
let generation = 0;

function releaseButton() {
  if (!activeButton) return;
  activeButton.classList.remove('audio-playing');
  activeButton.setAttribute('aria-pressed', 'false');
  activeButton = null;
}

export function stopRecording() {
  generation++;
  if (current) {
    current.pause();
    current.removeAttribute('src');
    current.load();
    current = null;
  }
  releaseButton();
}

export function recordingUrl(path) {
  if (typeof path !== 'string' || !path.trim()) throw new Error('Enregistrement indisponible');
  const base = new URL('../', import.meta.url);
  const url = new URL(path, base);
  const root = new URL('assets/audio/khmer/', base);
  if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname) ||
      !url.pathname.toLowerCase().endsWith('.mp3') || url.search || url.hash) {
    throw new Error('Chemin audio khmer non autorise');
  }
  return url.href;
}

export async function playRecording(path, options = {}) {
  stopRecording();
  const token = generation;
  let player = null;
  try {
    const url = recordingUrl(path);
    player = new Audio(url);
    player.preload = 'none';
    current = player;
    const button = options.button;
    if (button) {
      activeButton = button;
      button.classList.add('audio-playing');
      button.setAttribute('aria-pressed', 'true');
    }
    const finish = () => {
      if (token !== generation) return;
      releaseButton();
      current = null;
    };
    player.addEventListener('ended', finish, { once: true });
    player.addEventListener('error', () => {
      if (token !== generation) return;
      finish();
      options.onError?.('Impossible de lire cet enregistrement.');
    }, { once: true });
    await player.play();
    return token === generation;
  } catch (error) {
    if (token === generation) {
      stopRecording();
      options.onError?.('Enregistrement indisponible ou lecture non autorisee.');
    }
    return false;
  }
}

export function isRecordingPlaying() {
  return Boolean(current && !current.paused && !current.ended);
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopRecording();
  });
  window.addEventListener('pagehide', stopRecording);
}
