import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, Volume2, VolumeX, X } from 'lucide-react'
import { parseMusicLink } from './music-link'

type Props = {
  link?: string
  title: string
  trackId: string
  language: string
  tr: (fa: string, en: string) => string
}

// Only one song plays at a time across all cards: claiming playback
// stops every other loaded player.
let activePlayerId: string | null = null
const listeners = new Set<(id: string | null) => void>()
export const claimPlayback = (id: string) => {
  activePlayerId = id
  listeners.forEach((fn) => fn(id))
}
export const getActivePlayerId = () => activePlayerId

/**
 * Click-to-load player: nothing is fetched from YouTube/Spotify/etc.
 * until the play button is tapped, so the list stays light and private.
 * The song streams inside this card from the source site's official
 * embed (or the direct audio file); nothing is downloaded or uploaded.
 * Unknown site pages cannot play inside the app, and say so honestly.
 */
export default function MusicPlayer({ link, title, trackId, language, tr }: Props) {
  const [loaded, setLoaded] = useState(false)
  const [paused, setPaused] = useState(false)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [audioPlaying, setAudioPlaying] = useState(false)
  const [audioTime, setAudioTime] = useState(0)
  const [audioDuration, setAudioDuration] = useState(0)
  const [audioMuted, setAudioMuted] = useState(false)
  const iframeRef = useRef<HTMLIFrameElement | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const loadTimer = useRef<number | undefined>(undefined)
  const info = parseMusicLink(link)
  const source = language === 'fa' ? info.sourceFa : info.sourceEn
  const canPauseInPlace = info.kind === 'youtube' || info.kind === 'soundcloud'

  useEffect(() => {
    const onClaim = (id: string | null) => {
      if (id !== trackId) {
        setLoaded(false)
        setPaused(false)
        audioRef.current?.pause()
      }
    }
    listeners.add(onClaim)
    return () => { listeners.delete(onClaim) }
  }, [trackId])

  useEffect(() => () => window.clearTimeout(loadTimer.current), [])

  const startEmbed = () => {
    claimPlayback(trackId)
    setFailed(false)
    setPaused(false)
    setLoaded(true)
    window.clearTimeout(loadTimer.current)
    loadTimer.current = window.setTimeout(() => setFailed(true), 15000)
  }

  const togglePause = () => {
    const frame = iframeRef.current?.contentWindow
    if (info.kind === 'youtube' && frame) {
      frame.postMessage(JSON.stringify({ event: 'command', func: paused ? 'playVideo' : 'pauseVideo', args: [] }), 'https://www.youtube-nocookie.com')
      setPaused(!paused)
    } else if (info.kind === 'soundcloud' && frame) {
      frame.postMessage(JSON.stringify({ method: paused ? 'play' : 'pause' }), 'https://w.soundcloud.com')
      setPaused(!paused)
    } else {
      // Spotify/Aparat embeds expose their own controls inside the frame;
      // our button stops playback by unloading the player.
      setLoaded(false)
      setPaused(false)
    }
  }

  if (info.kind === 'none') {
    return (
      <p className="music-no-link">
        {tr('برای پخش مستقیم، لینک یوتیوب، اسپاتیفای، ساندکلاود، آپارات یا فایل صوتی را در ویرایش آهنگ اضافه کن.', 'For direct playback, add a YouTube, Spotify, SoundCloud, Aparat or audio-file link when editing the song.')}
      </p>
    )
  }

  if (info.kind === 'audio') {
    const progress = audioDuration > 0 ? Math.min(1, audioTime / audioDuration) : 0
    const fmt = (sec: number) => {
      if (!Number.isFinite(sec) || sec < 0) sec = 0
      const m = Math.floor(sec / 60); const r = Math.floor(sec % 60)
      return `${m}:${String(r).padStart(2, '0')}`
    }
    return (
      <div className="music-player music-player-audio">
        <div className="music-audio-bar">
          <button
            type="button"
            className="music-audio-toggle"
            aria-label={audioPlaying ? tr('مکث', 'Pause') : tr('پخش آهنگ', 'Play song')}
            onClick={() => {
              const audio = audioRef.current
              if (!audio) return
              if (audio.paused) { claimPlayback(trackId); void audio.play().catch(() => setFailed(true)) }
              else audio.pause()
            }}
          >
            {audioPlaying ? <Pause size={19} fill="currentColor" /> : <Play size={19} fill="currentColor" />}
          </button>
          <div className="music-wave-seek">
            <div className="music-wave-bars" aria-hidden="true">
              {Array.from({ length: 39 }, (_, i) => (
                <i key={i} className={(i + 1) / 39 <= progress ? 'played' : ''}
                  style={{ height: (8 + ((i * 17) % 22)) + 'px' }} />
              ))}
            </div>
            <input
              type="range"
              className="music-seek"
              min={0}
              max={audioDuration || 0}
              step={0.1}
              value={Math.min(audioTime, audioDuration || 0)}
              aria-label={tr('جابه‌جایی در آهنگ', 'Seek within the song')}
              onChange={(e) => {
                const value = Number(e.target.value)
                setAudioTime(value)
                if (audioRef.current) audioRef.current.currentTime = value
              }}
            />
          </div>
          <button
            type="button"
            className="music-audio-mute"
            aria-label={audioMuted ? tr('صدا روشن شود', 'Unmute') : tr('بی‌صدا شود', 'Mute')}
            aria-pressed={audioMuted}
            onClick={() => {
              const next = !audioMuted
              setAudioMuted(next)
              if (audioRef.current) audioRef.current.muted = next
            }}
          >
            {audioMuted ? <VolumeX size={17} /> : <Volume2 size={17} />}
          </button>
        </div>
        <div className="music-audio-times" dir="ltr">
          <span>{fmt(audioTime)}</span><span>{fmt(audioDuration)}</span>
        </div>
        <audio
          ref={audioRef}
          className="music-audio-hidden"
          preload="metadata"
          src={info.href}
          aria-label={title}
          onLoadedMetadata={(e) => setAudioDuration(e.currentTarget.duration || 0)}
          onDurationChange={(e) => setAudioDuration(e.currentTarget.duration || 0)}
          onTimeUpdate={(e) => setAudioTime(e.currentTarget.currentTime)}
          onPlay={() => { claimPlayback(trackId); setAudioPlaying(true); setFailed(false) }}
          onPause={() => setAudioPlaying(false)}
          onEnded={() => { setAudioPlaying(false); setAudioTime(0) }}
          onError={() => setFailed(true)}
        />
        {failed && (
          <p className="music-player-error" role="alert">
            {tr('پخش این فایل صوتی ممکن نشد؛ شاید لینک خراب است یا شبکه قطع شده.', 'This audio file could not play; the link may be broken or the network is down.')}
            <button type="button" onClick={() => { setFailed(false); audioRef.current?.load() }}><RotateCcw size={13} />{tr('تلاش دوباره', 'Try again')}</button>
          </p>
        )}
        <small className="music-stream-note">{tr('پخش مستقیم داخل اپ · فایل صوتی', 'Direct playback inside the app · audio file')}</small>
      </div>
    )
  }

  if (info.kind === 'external' || !info.embedUrl) {
    return (
      <div className="music-player">
        <p className="music-external-note">
          {tr('این لینک داخل اپ پخش نمی‌شود؛ برای پخش مستقیم، لینک یوتیوب، اسپاتیفای، ساندکلاود، آپارات یا فایل صوتی بگذار.', 'This link cannot play inside the app; for direct playback use a YouTube, Spotify, SoundCloud, Aparat or audio-file link.')}
        </p>
        <a className="music-open-site" href={info.href} target="_blank" rel="noopener noreferrer">
          {tr('باز کردن در سایت', 'Open on the site')} ↗
        </a>
      </div>
    )
  }

  if (!loaded) {
    return (
      <div className="music-player">
        <button type="button" className="music-play-button" onClick={startEmbed}>
          <Play size={17} fill="currentColor" />
          {tr('پخش آهنگ', 'Play song')}
        </button>
        <small className="music-stream-note">
          {tr(`پخش مستقیم داخل اپ${source ? ' · ' + source : ''}؛ وارد سایت نمی‌شوی.`, `Plays directly inside the app${source ? ' · ' + source : ''}; you stay here.`)}
        </small>
      </div>
    )
  }

  const height = info.kind === 'spotify' ? 152 : info.kind === 'soundcloud' ? 166 : undefined
  return (
    <div className="music-player">
      <div className={height ? 'music-embed music-embed-fixed' : 'music-embed'} style={height ? { height } : undefined}>
        <iframe
          key={attempt}
          ref={iframeRef}
          src={info.embedUrl}
          title={title}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => window.clearTimeout(loadTimer.current)}
        />
      </div>
      {failed && (
        <p className="music-player-error" role="alert">
          {tr('پخش‌کننده بارگذاری نشد؛ شاید شبکه یا فیلتر مانع شده یا آهنگ حذف شده است.', 'The player did not load; the network may be blocking it or the song was removed.')}
          <button type="button" onClick={() => { setAttempt((n) => n + 1); startEmbed() }}><RotateCcw size={13} />{tr('تلاش دوباره', 'Try again')}</button>
          <a href={info.href} target="_blank" rel="noopener noreferrer">{tr('باز کردن در سایت', 'Open on the site')} ↗</a>
        </p>
      )}
      <div className="music-player-actions">
        <button type="button" className="music-pause-button" onClick={togglePause}>
          {canPauseInPlace && !paused ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
          {canPauseInPlace
            ? (paused ? tr('ادامه‌ی پخش', 'Resume') : tr('مکث', 'Pause'))
            : tr('توقف پخش', 'Stop')}
        </button>
        <a href={info.href} target="_blank" rel="noopener noreferrer">{tr('باز کردن در سایت', 'Open on the site')} ↗</a>
        <button type="button" onClick={() => { setLoaded(false); setPaused(false) }}><X size={13} />{tr('بستن پخش‌کننده', 'Close player')}</button>
      </div>
      {(info.kind === 'spotify' || info.kind === 'aparat') && (
        <small className="music-stream-note">{tr('اگر پخش خودکار شروع نشد، دکمه‌ی پلی داخل قاب را بزن؛ همان‌جا داخل اپ پخش می‌شود.', 'If autoplay does not start, tap play inside the frame; it plays right here in the app.')}</small>
      )}
    </div>
  )
}
