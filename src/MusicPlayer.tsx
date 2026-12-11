import { useState } from 'react'
import { Play, X } from 'lucide-react'
import { parseMusicLink } from './music-link'

type Props = {
  link?: string
  title: string
  language: string
  tr: (fa: string, en: string) => string
}

/**
 * Click-to-load player: nothing is fetched from YouTube/Spotify/etc.
 * until the play button is tapped, so the list stays light and private.
 * The song streams from the source site; nothing is uploaded or stored.
 */
export default function MusicPlayer({ link, title, language, tr }: Props) {
  const [loaded, setLoaded] = useState(false)
  const info = parseMusicLink(link)
  const source = language === 'fa' ? info.sourceFa : info.sourceEn

  if (info.kind === 'none') {
    return (
      <p className="music-no-link">
        {tr('برای پخش این آهنگ، لینکش را هنگام ثبت آهنگ اضافه کنید؛ مثلاً لینک یوتیوب یا آپارات. چیزی آپلود نمی‌شود.', 'To play this song, add its link when saving it — e.g. a YouTube or Aparat link. Nothing is uploaded.')}
      </p>
    )
  }

  if (info.kind === 'audio') {
    return (
      <div className="music-player">
        {/* Direct audio file: native controls replace the old decorative slider. */}
        <audio className="music-audio" controls preload="none" src={info.href} aria-label={title} />
      </div>
    )
  }

  if (info.kind === 'external' || !info.embedUrl) {
    return (
      <div className="music-player">
        <a className="music-play-button" href={info.href} target="_blank" rel="noopener noreferrer">
          <Play size={17} fill="currentColor" />
          {source ? tr(`پخش آهنگ در ${source}`, `Play on ${source}`) : tr('پخش آهنگ', 'Play song')} ↗
        </a>
      </div>
    )
  }

  if (!loaded) {
    return (
      <div className="music-player">
        <button type="button" className="music-play-button" onClick={() => setLoaded(true)}>
          <Play size={17} fill="currentColor" />
          {tr('پخش آهنگ', 'Play song')}{source ? ` · ${source}` : ''}
        </button>
        <small className="music-stream-note">{tr('آهنگ از همان سایت پخش می‌شود؛ چیزی آپلود نشده و فضای درایو استفاده نمی‌شود.', 'Streams from the source site — nothing uploaded, no Drive space used.')}</small>
      </div>
    )
  }

  const height = info.kind === 'spotify' ? 152 : info.kind === 'soundcloud' ? 166 : undefined
  return (
    <div className="music-player">
      <div className={height ? 'music-embed music-embed-fixed' : 'music-embed'} style={height ? { height } : undefined}>
        <iframe
          src={info.embedUrl}
          title={title}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
      <div className="music-player-actions">
        <a href={info.href} target="_blank" rel="noopener noreferrer">{tr('اگر پخش نشد، در سایت اصلی بازش کن', "If it doesn't play, open it on the original site")} ↗</a>
        <button type="button" onClick={() => setLoaded(false)}><X size={13} />{tr('بستن پخش‌کننده', 'Close player')}</button>
      </div>
    </div>
  )
}
