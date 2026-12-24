Kimia.define("tabs/letters/letters-filter", (exports, get, session) => {
"use strict";
// Letter author filters, relative to the current user: «نامه‌های من» is
// always the current profile and the other chip names the partner (Kimia
// sees «نامه‌های رامین», Ramin sees «نامه‌های کیمیا»). Legacy letters with
// an unknown author are shown as Kimia's in the list, so counting uses
// the same normalisation and no letter disappears from the counters.

const letterAuthorOf = author => author === 'Ramin' ? 'Ramin' : 'Kimia';
const otherProfile = profile => profile === 'Kimia' ? 'Ramin' : 'Kimia';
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

// 1.0.354.0 — Model 3 mailboxes (Kimiya's choice): صندوق کیمیا، صندوق
// رامین، صندوق آینده، صندوق دلتنگی. A future-locked letter lives ONLY
// in صندوق آینده (never duplicated in its author's box); once its day
// comes it moves to its author's mailbox. Legacy unknown authors count
// as Kimia, matching how the list renders them.

function letterMailboxOf(item, isLocked) {
  if (isLocked(item)) return 'future';
  return letterAuthorOf(item.author) === 'Ramin' ? 'ramin' : 'kimia';
}
function mailboxCounts(items, isLocked, longingCount) {
  const counts = {
    kimia: 0,
    ramin: 0,
    future: 0,
    longing: longingCount
  };
  for (const item of items) counts[letterMailboxOf(item, isLocked)]++;
  return counts;
}

// 1.1.0.141 — English letter text reads left-to-right in a flowing
// script font (Kimiya: «متن انگلیسی داخل نامه از چپ به راست نوشته
// بشه، فونت خوب و خوانا شبیه نستعلیق»). Direction follows the
// majority script of the text, line by line in the sheet.
function textDirection(text) {
  const s = String(text ?? '');
  const latin = (s.match(/[A-Za-z]/g) || []).length;
  const arabic = (s.match(/[\u0600-\u06FF]/g) || []).length;
  return latin > arabic ? 'ltr' : 'rtl';
}

Object.assign(exports, { letterAuthorOf, otherProfile, letterAuthorMatches, letterCounts, letterMailboxOf, mailboxCounts, textDirection })
})
