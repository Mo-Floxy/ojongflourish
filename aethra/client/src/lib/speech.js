/** Shared browser text-to-speech helper for Chat and Voice Assistant. */
export function speakText(text, preferences, handlers = {}) {
  if (!('speechSynthesis' in window) || !preferences?.voiceEnabled) {
    handlers.onEnd?.();
    return false;
  }

  window.speechSynthesis.cancel();
  const clean = String(text).replace(/[#*`_>]/g, '').slice(0, 1200);
  const utterance = new SpeechSynthesisUtterance(clean);
  utterance.rate = Number(preferences.voiceRate) || 1;
  utterance.pitch = Number(preferences.voicePitch) || 1;

  if (preferences.voiceName && preferences.voiceName !== 'default') {
    const voice = window.speechSynthesis.getVoices().find((item) => item.name === preferences.voiceName);
    if (voice) utterance.voice = voice;
  }

  utterance.onstart = () => handlers.onStart?.();
  utterance.onend = () => handlers.onEnd?.();
  utterance.onerror = () => handlers.onError?.();
  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeaking() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}
