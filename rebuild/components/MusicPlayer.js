Kimia.define("components/MusicPlayer", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.claimPlayback = void 0;
exports.default = MusicPlayer;
exports.getActivePlayerId = void 0;
var _react = get("react");
var _lucideReact = get("icons");
var _musicLink = get("tabs/music/music-link");
var _jsxRuntime = get("jsx");
// Only one song plays at a time across all cards: claiming playback
// stops every other loaded player.
let activePlayerId = null;
const listeners = new Set();
const claimPlayback = id => {
  activePlayerId = id;
  listeners.forEach(fn => fn(id));
};
exports.claimPlayback = claimPlayback;
const getActivePlayerId = () => activePlayerId;

/**
 * Click-to-load player: nothing is fetched from YouTube/Spotify/etc.
 * until the play button is tapped, so the list stays light and private.
 * The song streams inside this card from the source site's official
 * embed (or the direct audio file); nothing is downloaded or uploaded.
 * Unknown site pages cannot play inside the app, and say so honestly.
 */
exports.getActivePlayerId = getActivePlayerId;
function MusicPlayer({
  link,
  title,
  trackId,
  tr
}) {
  const [loaded, setLoaded] = (0, _react.useState)(false);
  const [paused, setPaused] = (0, _react.useState)(false);
  const [failed, setFailed] = (0, _react.useState)(false);
  const [attempt, setAttempt] = (0, _react.useState)(0);
  const [audioPlaying, setAudioPlaying] = (0, _react.useState)(false);
  const [audioTime, setAudioTime] = (0, _react.useState)(0);
  const [audioDuration, setAudioDuration] = (0, _react.useState)(0);
  const [audioMuted, setAudioMuted] = (0, _react.useState)(false);
  const iframeRef = (0, _react.useRef)(null);
  const audioRef = (0, _react.useRef)(null);
  const loadTimer = (0, _react.useRef)(undefined);
  const info = (0, _musicLink.parseMusicLink)(link);
  const canPauseInPlace = info.kind === 'youtube' || info.kind === 'soundcloud';
  (0, _react.useEffect)(() => {
    const onClaim = id => {
      if (id !== trackId) {
        var _audioRef$current;
        setLoaded(false);
        setPaused(false);
        (_audioRef$current = audioRef.current) === null || _audioRef$current === void 0 || _audioRef$current.pause();
      }
    };
    listeners.add(onClaim);
    return () => {
      listeners.delete(onClaim);
    };
  }, [trackId]);
  (0, _react.useEffect)(() => () => window.clearTimeout(loadTimer.current), []);
  const startEmbed = () => {
    claimPlayback(trackId);
    setFailed(false);
    setPaused(false);
    setLoaded(true);
    window.clearTimeout(loadTimer.current);
    loadTimer.current = window.setTimeout(() => setFailed(true), 15000);
  };
  const togglePause = () => {
    var _iframeRef$current;
    const frame = (_iframeRef$current = iframeRef.current) === null || _iframeRef$current === void 0 ? void 0 : _iframeRef$current.contentWindow;
    if (info.kind === 'youtube' && frame) {
      frame.postMessage(JSON.stringify({
        event: 'command',
        func: paused ? 'playVideo' : 'pauseVideo',
        args: []
      }), 'https://www.youtube-nocookie.com');
      setPaused(!paused);
    } else if (info.kind === 'soundcloud' && frame) {
      frame.postMessage(JSON.stringify({
        method: paused ? 'play' : 'pause'
      }), 'https://w.soundcloud.com');
      setPaused(!paused);
    } else {
      // Spotify/Aparat embeds expose their own controls inside the frame;
      // our button stops playback by unloading the player.
      setLoaded(false);
      setPaused(false);
    }
  };
  if (info.kind === 'none') {
    return (0, _jsxRuntime.jsx)("p", {
      className: "music-no-link",
      children: tr('برای پخش مستقیم، لینک یوتیوب، اسپاتیفای، ساندکلاود، آپارات یا فایل صوتی را در ویرایش آهنگ اضافه کن.', 'For direct playback, add a YouTube, Spotify, SoundCloud, Aparat or audio-file link when editing the song.')
    });
  }
  if (info.kind === 'audio') {
    const progress = audioDuration > 0 ? Math.min(1, audioTime / audioDuration) : 0;
    const fmt = sec => {
      if (!Number.isFinite(sec) || sec < 0) sec = 0;
      const m = Math.floor(sec / 60);
      const r = Math.floor(sec % 60);
      return `${m}:${String(r).padStart(2, '0')}`;
    };
    return (0, _jsxRuntime.jsxs)("div", {
      className: "music-player music-player-audio",
      children: [(0, _jsxRuntime.jsxs)("div", {
        className: "music-audio-bar",
        children: [(0, _jsxRuntime.jsx)("button", {
          type: "button",
          className: "music-audio-toggle",
          "aria-label": audioPlaying ? tr('مکث', 'Pause') : tr('پخش آهنگ', 'Play song'),
          onClick: () => {
            const audio = audioRef.current;
            if (!audio) return;
            if (audio.paused) {
              claimPlayback(trackId);
              void audio.play().catch(() => setFailed(true));
            } else audio.pause();
          },
          children: audioPlaying ? (0, _jsxRuntime.jsx)(_lucideReact.Pause, {
            size: 19,
            fill: "currentColor"
          }) : (0, _jsxRuntime.jsx)(_lucideReact.Play, {
            size: 19,
            fill: "currentColor"
          })
        }), (0, _jsxRuntime.jsxs)("div", {
          className: "music-wave-seek",
          children: [(0, _jsxRuntime.jsx)("div", {
            className: "music-wave-bars",
            "aria-hidden": "true",
            children: Array.from({
              length: 48
            }, (_, i) => (0, _jsxRuntime.jsx)("i", {
              className: (i + 1) / 48 <= progress ? 'played' : '',
              style: {
                height: 7 + i * 19 % 27 + 'px'
              }
            }, i))
          }), (0, _jsxRuntime.jsx)("input", {
            type: "range",
            className: "music-seek",
            min: 0,
            max: audioDuration || 0,
            step: 0.1,
            value: Math.min(audioTime, audioDuration || 0),
            "aria-label": tr('جابه‌جایی در آهنگ', 'Seek within the song'),
            onChange: e => {
              const value = Number(e.target.value);
              setAudioTime(value);
              if (audioRef.current) audioRef.current.currentTime = value;
            }
          })]
        }), (0, _jsxRuntime.jsx)("button", {
          type: "button",
          className: "music-audio-mute",
          "aria-label": audioMuted ? tr('صدا روشن شود', 'Unmute') : tr('بی‌صدا شود', 'Mute'),
          "aria-pressed": audioMuted,
          onClick: () => {
            const next = !audioMuted;
            setAudioMuted(next);
            if (audioRef.current) audioRef.current.muted = next;
          },
          children: audioMuted ? (0, _jsxRuntime.jsx)(_lucideReact.VolumeX, {
            size: 17
          }) : (0, _jsxRuntime.jsx)(_lucideReact.Volume2, {
            size: 17
          })
        })]
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "music-audio-times",
        dir: "ltr",
        children: [(0, _jsxRuntime.jsx)("span", {
          children: fmt(audioTime)
        }), (0, _jsxRuntime.jsx)("span", {
          children: fmt(audioDuration)
        })]
      }), (0, _jsxRuntime.jsx)("audio", {
        ref: audioRef,
        className: "music-audio-hidden",
        preload: "metadata",
        src: info.href,
        "aria-label": title,
        onLoadedMetadata: e => setAudioDuration(e.currentTarget.duration || 0),
        onDurationChange: e => setAudioDuration(e.currentTarget.duration || 0),
        onTimeUpdate: e => setAudioTime(e.currentTarget.currentTime),
        onPlay: () => {
          claimPlayback(trackId);
          setAudioPlaying(true);
          setFailed(false);
        },
        onPause: () => setAudioPlaying(false),
        onEnded: () => {
          setAudioPlaying(false);
          setAudioTime(0);
        },
        onError: () => setFailed(true)
      }), failed && (0, _jsxRuntime.jsxs)("p", {
        className: "music-player-error",
        role: "alert",
        children: [tr('پخش این فایل صوتی ممکن نشد؛ شاید لینک خراب است یا شبکه قطع شده.', 'This audio file could not play; the link may be broken or the network is down.'), (0, _jsxRuntime.jsxs)("button", {
          type: "button",
          onClick: () => {
            var _audioRef$current2;
            setFailed(false);
            (_audioRef$current2 = audioRef.current) === null || _audioRef$current2 === void 0 || _audioRef$current2.load();
          },
          children: [(0, _jsxRuntime.jsx)(_lucideReact.RotateCcw, {
            size: 13
          }), tr('تلاش دوباره', 'Try again')]
        })]
      })]
    });
  }
  if (info.kind === 'external' || !info.embedUrl) {
    return (0, _jsxRuntime.jsxs)("div", {
      className: "music-player",
      children: [(0, _jsxRuntime.jsx)("p", {
        className: "music-external-note",
        children: tr('این لینک داخل اپ پخش نمی‌شود؛ برای پخش مستقیم، لینک یوتیوب، اسپاتیفای، ساندکلاود، آپارات یا فایل صوتی بگذار.', 'This link cannot play inside the app; for direct playback use a YouTube, Spotify, SoundCloud, Aparat or audio-file link.')
      }), (0, _jsxRuntime.jsxs)("a", {
        className: "music-open-site",
        href: info.href,
        target: "_blank",
        rel: "noopener noreferrer",
        children: [tr('باز کردن در سایت', 'Open on the site'), " \u2197"]
      })]
    });
  }
  if (!loaded) {
    return (0, _jsxRuntime.jsx)("div", {
      className: "music-player",
      children: (0, _jsxRuntime.jsxs)("button", {
        type: "button",
        className: "music-play-button",
        onClick: startEmbed,
        children: [(0, _jsxRuntime.jsx)(_lucideReact.Play, {
          size: 17,
          fill: "currentColor"
        }), tr('پخش آهنگ', 'Play song')]
      })
    });
  }
  const height = info.kind === 'spotify' ? 152 : info.kind === 'soundcloud' ? 166 : undefined;
  return (0, _jsxRuntime.jsxs)("div", {
    className: "music-player",
    children: [(0, _jsxRuntime.jsx)("div", {
      className: height ? 'music-embed music-embed-fixed' : 'music-embed',
      style: height ? {
        height
      } : undefined,
      children: (0, _jsxRuntime.jsx)("iframe", {
        ref: iframeRef,
        src: info.embedUrl,
        title: title,
        loading: "lazy",
        allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
        allowFullScreen: true,
        referrerPolicy: "strict-origin-when-cross-origin",
        onLoad: () => window.clearTimeout(loadTimer.current)
      }, attempt)
    }), failed && (0, _jsxRuntime.jsxs)("p", {
      className: "music-player-error",
      role: "alert",
      children: [tr('پخش‌کننده بارگذاری نشد؛ شاید شبکه یا فیلتر مانع شده یا آهنگ حذف شده است.', 'The player did not load; the network may be blocking it or the song was removed.'), (0, _jsxRuntime.jsxs)("button", {
        type: "button",
        onClick: () => {
          setAttempt(n => n + 1);
          startEmbed();
        },
        children: [(0, _jsxRuntime.jsx)(_lucideReact.RotateCcw, {
          size: 13
        }), tr('تلاش دوباره', 'Try again')]
      }), (0, _jsxRuntime.jsxs)("a", {
        href: info.href,
        target: "_blank",
        rel: "noopener noreferrer",
        children: [tr('باز کردن در سایت', 'Open on the site'), " \u2197"]
      })]
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "music-player-actions",
      children: [(0, _jsxRuntime.jsxs)("button", {
        type: "button",
        className: "music-pause-button",
        onClick: togglePause,
        children: [canPauseInPlace && !paused ? (0, _jsxRuntime.jsx)(_lucideReact.Pause, {
          size: 14,
          fill: "currentColor"
        }) : (0, _jsxRuntime.jsx)(_lucideReact.Play, {
          size: 14,
          fill: "currentColor"
        }), canPauseInPlace ? paused ? tr('ادامه‌ی پخش', 'Resume') : tr('مکث', 'Pause') : tr('توقف پخش', 'Stop')]
      }), (0, _jsxRuntime.jsxs)("a", {
        href: info.href,
        target: "_blank",
        rel: "noopener noreferrer",
        children: [tr('باز کردن در سایت', 'Open on the site'), " \u2197"]
      }), (0, _jsxRuntime.jsxs)("button", {
        type: "button",
        onClick: () => {
          setLoaded(false);
          setPaused(false);
        },
        children: [(0, _jsxRuntime.jsx)(_lucideReact.X, {
          size: 13
        }), tr('بستن پخش‌کننده', 'Close player')]
      })]
    })]
  });
}

})
