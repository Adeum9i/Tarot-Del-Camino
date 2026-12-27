'use strict';
// Both entry points share preferences. Playback position belongs only to this tab.
const soundtrack = (() => {
  let track = 'moonpath', revision = 0, effects;
  const positionKey = () => track === 'moonpath' ? 'caminoMoonpathSeconds' : 'caminoPosition-' + track;
  function select(next) {
    if (next === track) return;
    pause(true);
    track = next;
    loading = null;
    offset = 0;
    try { offset = Number(sessionStorage.getItem(positionKey())) || 0; } catch {}
    play();
  }
  function preference(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  }
  let enabled = preference('caminoMusic', true);
  let volume = preference('caminoMusicVolume', 35);
  let context, gain, source, loading, ducked = false;
  let offset = 0, started = 0;
  try { offset = Number(sessionStorage.getItem(positionKey())) || 0; } catch {}
  function mix() {
    if (gain) gain.gain.setTargetAtTime(volume / 100 * (ducked ? 0.07 : 0.45), context.currentTime, 0.12);
  }
  function pause(fade = false) {
    revision++;
    if (!source) return;
    offset = (offset + context.currentTime - started) % source.buffer.duration;
    try { sessionStorage.setItem(positionKey(), String(offset)); } catch {}
    if (fade === true) {
      gain.gain.setTargetAtTime(0, context.currentTime, 0.045);
      source.stop(context.currentTime + 0.25);
      gain = null;
    } else {
      source.stop();
      source.disconnect();
    }
    source = null;
  }
  async function play() {
    if (!enabled || document.hidden) return;
    const ticket = revision;
    try {
      if (!context) {
        context = new (window.AudioContext || window.webkitAudioContext)();
        effects = context.createGain();
        effects.connect(context.destination);
        effectLevel(preference('caminoEffectsVolume', 65));
        window.dispatchEvent(new Event('camino-audio'));
      }
      if (!gain) {
        gain = context.createGain();
        gain.gain.value = 0;
        gain.connect(context.destination);
        mix();
      }
      if (context.state !== 'running') await context.resume();
      if (ticket !== revision || source || !enabled || document.hidden) return;
      loading ??= fetch('audio/' + track + '.mp3').then(r => {
        if (!r.ok) throw Error('Music unavailable');
        return r.arrayBuffer();
      }).then(data => context.decodeAudioData(data));
      const clip = await loading;
      if (ticket !== revision || source || !enabled || document.hidden) return;
      source = context.createBufferSource();
      source.buffer = clip;
      source.loop = true;
      source.connect(gain);
      started = context.currentTime;
      source.start(0, offset % clip.duration);
    } catch {
      if (ticket === revision) loading = null;
    }
  }
  function effectLevel(value) {
    if (effects) effects.gain.value = enabled ? value / 100 : 0;
  }
  function set(on) {
    enabled = on;
    effectLevel(preference('caminoEffectsVolume', 65));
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
    select, effectLevel, get effects(){return effects}, play, set, get enabled(){return enabled}, get volume(){return volume},
    get context(){return context}, get playing(){return !!source && context.state === 'running'},
    duck(on){ducked = on; mix()},
    level(value){volume = value; mix()},
  };
})();
