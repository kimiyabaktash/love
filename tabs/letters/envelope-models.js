
Kimia.define("tabs/letters/envelope-models", (exports, get, session) => {
// 1.1.0.85: the 24 old models (paper0/paper1) are gone at Kimiya's
// request; her eight new envelopes come first, then the 15 watercolor
// models. Letters saved with an old model fall back in letters.js.
exports.ENVELOPE_MODELS=[...get('paper3').items,...get('paper2').items];exports.envelopeModelById=id=>exports.ENVELOPE_MODELS.find(x=>x.id===id)
})
