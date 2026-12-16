// What Google shows publicly about a business, turned into answers for the new client screen and the client's own form.
// First match wins. A category that fits nothing gives '' and the type stays as it was.
const TYPES = [
  ['ca', /account|\btax|audit|book ?keep|company secretary|gst\b/],
  ['salon', /salon|beaut|barber|\bspa\b|hair|nail|make-?up|mehndi|henna/],
  ['clinic', /clinic|doctor|dent(al|ist)|hospital|physio|physician|surgeon|homeopath|ayurved|p(a)?ediatric|patholog|(dermat|cardi|gyn(a)?ec|ur|neur|ophthalm|radi)ologist/],
  ['sweets', /sweet|baker|confection|dessert|mithai|namkeen|farsan|\bcake|ice cream|snack/],
  ['restaurant', /restaurant|caf[eé]|coffee|\btea\b|fast food|pizza|juice|caterer|food court|dhaba/],
  ['bearings', /bearing|industrial|machin|power transmission/],
  ['retail', /pharmacy|chemist|stationery|supermarket|grocer|boutique|jewel/],
  ['repair', /repair|service cent|mechanic|garage/],
  ['coaching', /coaching|tuition|tutor|class(es)?\b|academy|institute|training|school|education|college/],
  ['retail', /store|shop|showroom|dealer|market/],
];
export const typeFromCategory = c => { const s = String(c || '').toLowerCase(); return TYPES.find(([, r]) => r.test(s))?.[0] || ''; };

/** Indian mobile number from Google's "097143 04573". A landline ("079 2550 6094") gives ''. */
export const mobileFrom = phone => { const m = /^(?:\+91[ -]?|0)?([6-9]\d{4}) ?(\d{5})$/.exec(String(phone || '').trim()); return m ? m[1] + m[2] : ''; };
