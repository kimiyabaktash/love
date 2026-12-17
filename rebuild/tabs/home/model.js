import { records, favorites } from '../../core/session.js'
import { dailyHafezIndex } from './poems.js'
import { routes } from '../../core/routes.js'

export const toFaDigits = value => String(value).replace(/\d/g, n => '۰۱۲۳۴۵۶۷۸۹'[n])
export function localDateKey(date) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-')
}
export function relativeActivityTime(value, language) {
  const minutes = Math.round((new Date(value) - Date.now()) / 60000)
  return new Intl.RelativeTimeFormat(language, { numeric: 'auto' }).format(minutes, 'minute')
}
export function useHome(props) {
  const [savedFortunes, setSaved] = React.useState(() => [...favorites])
  const data = props.data ?? records
  return {
    ...props, data, savedFortunes,
    setData(write) {
      props.setData(write)
    },
    setSavedFortunes(write) {
      const next = write(savedFortunes)
      next.forEach(id => favorites.add(id))
      setSaved(next)
    },
    quoteIndex: dailyHafezIndex(new Date()),
    nav: Array.from(routes, ([id,label]) => ({id,label})),


    vaultUrls: props.vaultUrls ?? {},
    stickerDef: id => props.stickers?.[id],
    stickerArtUrlFor: item => item.url,
    renderStickerSyncBadge: () => null,
    moodRecords: props.moodRecords ?? [],
    recentActivities: props.activities ?? [],
    activityKindLabel: props.activityKindLabel,
    activityKindIcon: props.activityKindIcon,
    isUnreadActivity: props.isUnreadActivity,
    openActivity: props.openActivity
  }
}
