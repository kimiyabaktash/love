Kimia.define("tabs/music/music-link", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.parseMusicLink = parseMusicLink;
// Link-based song playback: the song itself is never uploaded or stored.
// We only keep the link text and stream from the source site on tap.

const YOUTUBE_ID = /^[A-Za-z0-9_-]{6,20}$/;
const SPOTIFY_ID = /^[A-Za-z0-9]{10,40}$/;
const APARAT_ID = /^[A-Za-z0-9]{4,20}$/;
function parseUrl(raw) {
  try {
    const url = new URL(raw.trim());
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return url;
  } catch {
    return null;
  }
}
function parseMusicLink(raw) {
  if (!raw || !raw.trim()) return {
    kind: 'none'
  };
  const url = parseUrl(raw);
  if (!url) return {
    kind: 'none'
  };
  const host = url.hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '');
  const segments = url.pathname.split('/').filter(Boolean);
  const href = url.toString();

  // YouTube / YouTube Music / youtu.be / shorts / live / embed
  if (host === 'youtu.be' || host === 'youtube.com' || host === 'music.youtube.com' || host === 'youtube-nocookie.com') {
    var _segments$, _segments$2, _segments$3;
    let id = null;
    if (host === 'youtu.be') id = (_segments$ = segments[0]) !== null && _segments$ !== void 0 ? _segments$ : null;else if (segments[0] === 'watch') id = url.searchParams.get('v');else if (['shorts', 'live', 'embed', 'v'].includes((_segments$2 = segments[0]) !== null && _segments$2 !== void 0 ? _segments$2 : '')) id = (_segments$3 = segments[1]) !== null && _segments$3 !== void 0 ? _segments$3 : null;
    if (id && YOUTUBE_ID.test(id)) {
      return {
        kind: 'youtube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&enablejsapi=1`,
        href,
        sourceFa: 'یوتیوب',
        sourceEn: 'YouTube'
      };
    }
    return {
      kind: 'external',
      href,
      sourceFa: 'یوتیوب',
      sourceEn: 'YouTube'
    };
  }

  // Spotify track / album / playlist / episode / show
  if (host === 'open.spotify.com') {
    var _segments$4;
    const kinds = ['track', 'album', 'playlist', 'episode', 'show'];
    // paths may carry a locale prefix: /intl-fa/track/ID
    const start = (_segments$4 = segments[0]) !== null && _segments$4 !== void 0 && _segments$4.startsWith('intl-') ? 1 : 0;
    const type = segments[start];
    const id = segments[start + 1];
    if (type && kinds.includes(type) && id && SPOTIFY_ID.test(id)) {
      return {
        kind: 'spotify',
        embedUrl: `https://open.spotify.com/embed/${type}/${id}?utm_source=generator`,
        href,
        sourceFa: 'اسپاتیفای',
        sourceEn: 'Spotify'
      };
    }
    return {
      kind: 'external',
      href,
      sourceFa: 'اسپاتیفای',
      sourceEn: 'Spotify'
    };
  }

  // SoundCloud track page → widget player (URL is rebuilt on the allowlisted host)
  if (host === 'soundcloud.com' && segments.length >= 2) {
    const trackUrl = `https://soundcloud.com/${segments.map(encodeURIComponent).join('/')}`;
    return {
      kind: 'soundcloud',
      embedUrl: `https://w.soundcloud.com/player/?url=${encodeURIComponent(trackUrl)}&color=%23ec4899&auto_play=true&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false`,
      href,
      sourceFa: 'ساندکلاود',
      sourceEn: 'SoundCloud'
    };
  }

  // Aparat video page: aparat.com/v/ID
  if (host === 'aparat.com' && segments[0] === 'v' && segments[1] && APARAT_ID.test(segments[1])) {
    return {
      kind: 'aparat',
      embedUrl: `https://www.aparat.com/video/video/embed/videohash/${segments[1]}/vt/frame?autoplay=true`,
      href,
      sourceFa: 'آپارات',
      sourceEn: 'Aparat'
    };
  }

  // Direct audio file
  if (/\.(mp3|m4a|ogg|oga|wav|opus|flac|aac)$/i.test(url.pathname)) {
    return {
      kind: 'audio',
      href,
      sourceFa: 'فایل صوتی',
      sourceEn: 'audio file'
    };
  }
  return {
    kind: 'external',
    href
  };
}

})
