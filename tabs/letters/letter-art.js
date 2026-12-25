// Pictures of the letters tab that are not envelope designs.
Kimia.define("tabs/letters/letter-art", (exports, get) => {
const { assetUrl } = get("lib/art")
Object.assign(exports, {
  ENVELOPE_KIMIA: assetUrl('envelope-kimia'),
  ENVELOPE_RAMIN: assetUrl('envelope-ramin'),
  ENVELOPE_FUTURE: assetUrl('envelope-future'),
  ENVELOPE_EVERYDAY: assetUrl('envelope-everyday'),
  MAILBOX_KIMIA: assetUrl('mailbox-kimia'),
  MAILBOX_RAMIN: assetUrl('mailbox-ramin'),
  MAILBOX_FUTURE: assetUrl('mailbox-future'),
  MAILBOX_LONGING: assetUrl('mailbox-longing'),
  HAFEZIEH: assetUrl('hafezieh')
})
})
