/* "Our song": the official YouTube video, played through YouTube's own embedded player */
/* start and end are in seconds; when both are set, only that stretch of the video plays, on a loop */
export const SONG = { id: 'ZHsKQ_R0ZqI', title: 'Gal Mitthi Mitthi', from: 'Aisha', credit: 'Music by Amit Trivedi, lyrics by Javed Akhtar', start: null, end: null };
const clip = () => SONG.start != null && SONG.end != null && SONG.end > SONG.start;

let api = null, player = null, ready = false, failed = false, state = -1, wanted = false;
const listeners = new Set();
const snapshot = () => ({ ready, failed, playing: state === 1, loading: state === 3 });
const emit = () => listeners.forEach(f => f(snapshot()));

function loadApi() {
  if (api) return api;
  api = new Promise((res, rej) => {
    if (window.YT && window.YT.Player) { res(window.YT); return; }
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { if (prev) prev(); res(window.YT); };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.async = true;
    s.onerror = () => rej(new Error('YouTube did not load'));
    document.head.appendChild(s);
    setTimeout(() => rej(new Error('YouTube took too long')), 20000);
  });
  api.catch(() => { failed = true; emit(); });
  return api;
}

export function mountSong(el) {
  loadApi().then(YT => {
    if (player) return;
    player = new YT.Player(el, {
      videoId: SONG.id,
      host: 'https://www.youtube-nocookie.com',
      width: '100%', height: '100%',
      playerVars: clip()
        ? { playsinline: 1, rel: 0, modestbranding: 1, start: SONG.start, end: SONG.end }
        : { playsinline: 1, rel: 0, modestbranding: 1, loop: 1, playlist: SONG.id },
      events: {
        onReady: () => { ready = true; emit(); if (wanted) player.playVideo(); },
        onStateChange: e => {
          state = e.data;
          /* a video that started itself muted is no use as music: try to unmute it */
          if (e.data === 1) { try { if (player.isMuted()) player.unMute(); } catch (x) { /* ignore */ } }
          /* loop just the tune: when the clip ends, jump back to its start */
          if (e.data === 0 && clip() && wanted) { try { player.seekTo(SONG.start, true); player.playVideo(); } catch (x) { /* ignore */ } }
          emit();
        },
        onError: () => { failed = true; state = -1; emit(); }
      }
    });
  }).catch(() => {});
}

export function playSong() {
  wanted = true;
  if (player && ready && !failed) { try { player.playVideo(); } catch (e) { return false; } return true; }
  return !failed && !!api;
}
export function pauseSong() {
  wanted = false;
  if (player && ready) { try { player.pauseVideo(); } catch (e) { /* ignore */ } }
}
export const songState = snapshot;
export const onSong = f => { listeners.add(f); return () => listeners.delete(f); };
