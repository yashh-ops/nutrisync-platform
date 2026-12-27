import { ExternalLink, Loader2, Play, TriangleAlert } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useImageUrl } from '../../utils/images.js';

const ID = /^[A-Za-z0-9_-]{11}$/;

// The official YouTube IFrame Player API, loaded only when someone presses Play (nothing from YouTube loads with the page).
let apiPromise;
function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!apiPromise) {
    apiPromise = new Promise((resolve, reject) => {
      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        previous?.();
        resolve(window.YT);
      };
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        apiPromise = undefined; // allow another try
        reject(new Error('The video player could not be loaded.'));
      };
      document.head.appendChild(script);
    });
  }
  return apiPromise;
}

// A demonstration video that plays inside the page. It shows the workout's cover picture first with a calm play control;
// on Play the YouTube player (privacy-enhanced youtube-nocookie.com host) takes the same 16:9 frame. Nothing autoplays on
// load. The address is built from a validated 11-character ID only. YouTube's own controls and branding stay as YouTube
// provides them. If the video cannot be embedded (removed, private, embedding disabled, region-blocked, blocked network)
// the cover stays with a clear message and a link that says it opens YouTube.
export default function WorkoutVideo({ videoId, title, image, kind, slug }) {
  const [state, setState] = useState('poster'); // poster | loading | playing | unavailable
  const holder = useRef(null);
  const player = useRef(null);
  const { url: poster, onError: posterFailed } = useImageUrl({ src: image, kind, slug, width: 1200 });
  const valid = ID.test(videoId ?? '');

  useEffect(() => () => { try { player.current?.destroy(); } catch { /* the player is already gone */ } }, []);
  useEffect(() => {
    // A different video (navigating between workouts) starts again from the cover.
    try { player.current?.destroy(); } catch { /* nothing to remove */ }
    player.current = null;
    setState('poster');
  }, [videoId]);

  if (!valid) return null;

  async function play() {
    if (state === 'loading') return;
    setState('loading');
    try {
      const YT = await loadYouTubeApi();
      const target = document.createElement('div');
      holder.current.replaceChildren(target);
      player.current = new YT.Player(target, {
        videoId,
        host: 'https://www.youtube-nocookie.com',
        width: '100%',
        height: '100%',
        playerVars: { autoplay: 1, rel: 0, playsinline: 1, modestbranding: 1, iv_load_policy: 3 },
        events: {
          onReady: (event) => { setState('playing'); event.target.playVideo(); },
          onError: () => setState('unavailable'),
        },
      });
    } catch {
      setState('unavailable');
    }
  }

  return (
    <figure className="mb-5">
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-brand-900">
        <div ref={holder} className={`absolute inset-0 [&_iframe]:h-full [&_iframe]:w-full ${state === 'playing' ? '' : 'pointer-events-none opacity-0'}`} />
        {state !== 'playing' && (
          <>
            {poster && <img src={poster} alt="" onError={posterFailed} className="absolute inset-0 h-full w-full object-cover" decoding="async" />}
            <div className="absolute inset-0 bg-brand-900/35" aria-hidden="true" />
            {state === 'unavailable' ? (
              <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-brand-900/70 p-5 text-center text-cream">
                <TriangleAlert className="h-6 w-6" aria-hidden="true" />
                <p className="max-w-sm text-sm">This video cannot be played inside NutriSync right now. It may have been removed, made private, or blocked from embedding.</p>
                <a href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-cream px-4 text-sm font-semibold text-brand-900 hover:bg-white">
                  Watch on YouTube (opens YouTube)<ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            ) : (
              <button type="button" onClick={play} aria-label={`Play video: ${title}`} className="group absolute inset-0 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-[-6px]">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-cream/95 text-brand-900 shadow-lift transition-transform duration-150 group-hover:scale-105 group-active:scale-95 motion-reduce:transition-none">
                  {state === 'loading' ? <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" /> : <Play className="ml-0.5 h-7 w-7" aria-hidden="true" />}
                </span>
              </button>
            )}
          </>
        )}
      </div>
      <figcaption className="mt-2 text-xs text-muted">Demonstration video. It plays from YouTube when you press play.</figcaption>
    </figure>
  );
}
