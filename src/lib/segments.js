import { STATES, TYPES } from './codes.js'
// Splits a 21-character CIN into its labelled parts and flags the ones that fail.
export function segments(id, year = new Date().getFullYear()) {
  if (id.length !== 21) return null
  return [
    ['Listing', 0, 1, (s) => /^[LU]$/.test(s)],
    ['Industry', 1, 6, (s) => /^\d{5}$/.test(s)],
    ['State', 6, 8, (s) => s in STATES],
    ['Year', 8, 12, (s) => /^\d{4}$/.test(s) && +s >= 1850 && +s <= year],
    ['Type', 12, 15, (s) => s in TYPES],
    ['Reg. no.', 15, 21, (s) => /^\d{6}$/.test(s) && s !== '000000'],
  ].map(([label, a, b, test]) => ({ label, text: id.slice(a, b), ok: test(id.slice(a, b)) }))
}
