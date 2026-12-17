Kimia.define("tabs/letters/letters-filter", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.letterAuthorMatches = letterAuthorMatches;
exports.letterAuthorOf = void 0;
exports.letterCounts = letterCounts;
exports.otherProfile = void 0;
// Letter author filters, relative to the current user: «نامه‌های من» is
// always the current profile and the other chip names the partner (Kimia
// sees «نامه‌های رامین», Ramin sees «نامه‌های کیمیا»). Legacy letters with
// an unknown author are shown as Kimia's in the list, so counting uses
// the same normalisation and no letter disappears from the counters.

const letterAuthorOf = author => author === 'Ramin' ? 'Ramin' : 'Kimia';
exports.letterAuthorOf = letterAuthorOf;
const otherProfile = profile => profile === 'Kimia' ? 'Ramin' : 'Kimia';
exports.otherProfile = otherProfile;
function letterAuthorMatches(author, filter, profile) {
  if (filter === 'all') return true;
  const who = letterAuthorOf(author);
  return filter === 'mine' ? who === profile : who === otherProfile(profile);
}
function letterCounts(items, profile, filter, isLocked) {
  const mine = items.filter(item => letterAuthorOf(item.author) === profile).length;
  const other = items.filter(item => letterAuthorOf(item.author) === otherProfile(profile)).length;
  const inFilter = items.filter(item => letterAuthorMatches(item.author, filter, profile));
  return {
    all: items.length,
    mine,
    other,
    timeAll: inFilter.length,
    past: inFilter.filter(item => !isLocked(item)).length,
    future: inFilter.filter(item => isLocked(item)).length
  };
}

})
