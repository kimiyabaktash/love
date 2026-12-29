// Partner labels. "a" is the woman (pink), "b" the man (blue). Labels are local authorship only, not authentication.
export function partnerName(state, who) { return state.profile?.names?.[who] || (who === 'a' ? 'همراه اول' : 'همراه دوم') }
export function otherOf(who) { return who === 'a' ? 'b' : 'a' }
export function toneOf(who) { return who === 'a' ? 'pink' : 'blue' }
export function heartOf(who) { return who === 'a' ? '🩷' : '🩵' }
