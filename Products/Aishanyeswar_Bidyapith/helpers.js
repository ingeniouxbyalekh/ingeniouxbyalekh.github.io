// Pure helpers, shared with the test suite.
export function normalizeName(value){return String(value).trim().replace(/\s+/gu,' ');}
export function normalizePhone(value){const raw=String(value).trim();if(!/^[+\d\s().-]+$/.test(raw))return null;const digits=raw.replace(/\D/g,'');if(digits.length<7||digits.length>15)return null;return (raw.startsWith('+')?'+':'')+digits;}

// A single name ordering for the homepage, batch directory, and private profile.
// Normalize spacing and case; do not change the stored/displayed name.
const nameCollator = new Intl.Collator('en-IN', {
  usage: 'sort', sensitivity: 'base', numeric: true, ignorePunctuation: true
});
export function compareNames(a,b) {
  return nameCollator.compare(normalizeName(a ?? '').normalize('NFC'), normalizeName(b ?? '').normalize('NFC'));
}
