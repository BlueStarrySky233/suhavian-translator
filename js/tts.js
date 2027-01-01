(function (NS) {
  let _speechSupported = 'speechSynthesis' in window;
  let _availableVoices = [];
  let _currentAudio = null;

  function loadVoices() {
    if (!_speechSupported) return;
    _availableVoices = speechSynthesis.getVoices();
  }
  if (_speechSupported) {
    loadVoices();
    speechSynthesis.onvoiceschanged = loadVoices;
  }

  function findVoice(langCode) {
    if (!_availableVoices.length) _availableVoices = speechSynthesis.getVoices();
    const exact = _availableVoices.find(v => v.lang === langCode);
    if (exact) return exact;
    const prefix = langCode.slice(0, 2);
    return _availableVoices.find(v => v.lang && v.lang.toLowerCase().startsWith(prefix)) || null;
  }

  function fallbackToBrowserTTS(word, lang, btn) {
    if (btn) { btn.classList.remove('speaking'); btn.textContent = '🔊'; btn.disabled = false; }
    if (!_speechSupported) return;
    const u = new SpeechSynthesisUtterance(word.split(/\s+/).map(w => lang.tts.spell(w)).join(' '));
    const v = findVoice(lang.tts.voicePrefix || 'et-EE');
    if (v) u.voice = v;
    u.rate = lang.tts.rate || 0.7;
    speechSynthesis.speak(u);
  }

  NS.speakConlang = async function (word, langKey, btnElement) {
    const lang = NS.getLangDataByKey(langKey);
    if (_currentAudio) { _currentAudio.pause(); _currentAudio = null; }
    if (btnElement) { btnElement.classList.add('speaking'); btnElement.textContent = '⏳'; btnElement.disabled = true; }

    try {
      const ttsText = word.split(/\s+/).map(w => lang.tts.spell(w)).join(' ');
      const response = await fetch('https://cloudflare-edge-tts.bluestarrysky.workers.dev/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: ttsText, voice: lang.tts.voice })
      });
      if (!response.ok) throw new Error('TTS failed: ' + response.status);

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      _currentAudio = audio;
      if (btnElement) btnElement.textContent = '🔈';

      audio.onended = () => {
        if (btnElement) { btnElement.classList.remove('speaking'); btnElement.textContent = '🔊'; btnElement.disabled = false; }
        URL.revokeObjectURL(audioUrl); _currentAudio = null;
      };
      audio.onerror = () => {
        if (btnElement) { btnElement.classList.remove('speaking'); btnElement.textContent = '🔊'; btnElement.disabled = false; }
        URL.revokeObjectURL(audioUrl); _currentAudio = null;
      };
      audio.playbackRate = lang.tts.rate || 0.7;
      await audio.play();
    } catch (e) {
      console.error('Cloud TTS failed:', e);
      fallbackToBrowserTTS(word, lang, btnElement);
    }
  };
})(window.Conlang = window.Conlang || {});