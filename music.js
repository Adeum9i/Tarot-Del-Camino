'use strict';
// Both entry points share preferences. Playback position belongs only to this tab.
const soundtrack = (() => {
  const positionKey = 'caminoMoonpathSeconds';
  function preference(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  }
  let enabled = preference('caminoMusic', true);
  let volume = preference('caminoMusicVolume', 35);
  let context, gain, source, loading, ducked = false;
  let offset = 0, started = 0;
  try { offset = Number(sessionStorage.getItem(positionKey)) || 0; } catch {}
  function mix() {
    if (gain) gain.gain.setTargetAtTime(volume / 100 * (ducked ? 0.07 : 0.45), context.currentTime, 0.12);
  }
  function pause() {
    if (!source) return;
    offset = (offset + context.currentTime - started) % source.buffer.duration;
    try { sessionStorage.setItem(positionKey, String(offset)); } catch {}
    source.stop();
    source.disconnect();
    source = null;
  }
  async function play() {
    if (!enabled || document.hidden) return;
    try {
      if (!context) {
        context = new (window.AudioContext || window.webkitAudioContext)();
        gain = context.createGain();
        gain.gain.value = 0;
        gain.connect(context.destination);
        mix();
      }
      if (context.state !== 'running') await context.resume();
      if (source || !enabled || document.hidden) return;
      loading ??= fetch('audio/moonpath.mp3').then(r => {
        if (!r.ok) throw Error('Music unavailable');
        return r.arrayBuffer();
      }).then(data => context.decodeAudioData(data));
      const clip = await loading;
      if (source || !enabled || document.hidden) return;
      source = context.createBufferSource();
      source.buffer = clip;
      source.loop = true;
      source.connect(gain);
      started = context.currentTime;
      source.start(0, offset % clip.duration);
    } catch {
      loading = null;
      source = null;
    }
  }
  function set(on) {
    enabled = on;
    if (on) play(); else pause();
  }
  function refresh() {
    volume = preference('caminoMusicVolume', 35);
    mix();
    set(preference('caminoMusic', true));
    window.dispatchEvent(new Event('camino-audio'));
  }
  window.addEventListener('pageshow', refresh);
  window.addEventListener('pagehide', pause);
  document.addEventListener('visibilitychange', () => document.hidden ? pause() : play());
  document.addEventListener('click', play);
  document.addEventListener('keydown', play);
  return {
    play, set, get enabled(){return enabled}, get volume(){return volume},
    get context(){return context}, get playing(){return !!source && context.state === 'running'},
    duck(on){ducked = on; mix()},
    level(value){volume = value; mix()},
  };
})();
