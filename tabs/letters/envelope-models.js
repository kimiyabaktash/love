
Kimia.define("tabs/letters/envelope-models", (exports, get, session) => {
exports.ENVELOPE_MODELS=[...get('paper0').items,...get('paper1').items,...get('paper2').items];exports.envelopeModelById=id=>exports.ENVELOPE_MODELS.find(x=>x.id===id)
})
