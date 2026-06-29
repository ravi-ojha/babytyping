let voice = null;

function pickVoice() {
  const voices = speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang.startsWith('en') && v.localService) ||
    voices.find((v) => v.lang.startsWith('en')) ||
    voices[0] ||
    null
  );
}

export function initTts() {
  if (!('speechSynthesis' in window)) return false;

  const refresh = () => {
    voice = pickVoice();
  };

  refresh();
  speechSynthesis.addEventListener('voiceschanged', refresh);
  return true;
}

export function speakLabel(label) {
  if (!('speechSynthesis' in window)) return;

  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(label);
  utterance.rate = 0.95;
  utterance.pitch = 1.05;
  if (voice) utterance.voice = voice;
  speechSynthesis.speak(utterance);
}

export function stopSpeech() {
  if ('speechSynthesis' in window) {
    speechSynthesis.cancel();
  }
}

export function isTtsAvailable() {
  return 'speechSynthesis' in window;
}
