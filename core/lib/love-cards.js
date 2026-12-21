Kimia.define("lib/love-cards", (exports, get, session) => {
"use strict";

// 1.1.0.51 — «کارت عشق ما + فانوس دلتنگی» (Kimiya): cards and the old
// surprise card are one flow. A new card carries lantern:true; it
// arrives sealed on the recipient's home as the watercolor lantern and
// opening it stamps seenAt/seenBy, which syncs back so the sender's
// lantern lights up. Legacy cards (no lantern flag) were already
// visible everywhere, so they count as seen and never seal shut.
// Pure helpers only; views own rendering, setData owns persistence.

const byNewest = (a, b) =>
  String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
const sortCards = cards => [...(cards || [])].sort(byNewest);
const isLanternCard = card => !!card && card.lantern === true;
const isCardSeen = card => !isLanternCard(card) || !!card.seenAt;
// Sealed for the recipient only: hidden surprise, not opened yet.
const isCardSealed = (card, profile) =>
  isLanternCard(card) && card.hidden === true && !card.seenAt && card.author !== profile;
const unreadIncoming = (cards, profile) =>
  sortCards(cards).filter(card => isLanternCard(card) && card.author !== profile && !card.seenAt);
const latestOutgoing = (cards, profile) =>
  sortCards(cards).find(card => isLanternCard(card) && card.author === profile) || null;
const latestIncoming = (cards, profile) =>
  sortCards(cards).find(card => isLanternCard(card) && card.author !== profile) || null;

// Opening a card: only the recipient stamps it, only once. Returns the
// same list reference when nothing changes so callers can skip saving.
function markCardSeen(cards, id, profile, nowIso) {
  const list = cards || [];
  const card = list.find(item => item.id === id);
  if (!card || !isLanternCard(card) || card.author === profile || card.seenAt) return list;
  return list.map(item => item.id === id
    ? { ...item, seenAt: nowIso, seenBy: profile }
    : item);
}

Object.assign(exports, {
  sortCards, isLanternCard, isCardSeen, isCardSealed,
  unreadIncoming, latestOutgoing, latestIncoming, markCardSeen
})
})
