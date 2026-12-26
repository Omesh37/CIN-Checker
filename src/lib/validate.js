import { STATES, TYPES } from './codes.js'
export const MAX = 1000
export const normalise = (s) => s.toUpperCase().replace(/[\s\u200B\-–—]/g, '')

const OTHER = [
  [/^F\d{5}$/, 'an FCRN (foreign company number)'],
  [/^[A-Z]{5}\d{4}[A-Z]$/, 'a PAN'],
  [/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]{3}$/, 'a GSTIN'],
  [/^\d{8}$/, 'a DIN'],
]

function segment(errors, v, from, to, type, label) {
  for (let i = from; i < to; i++) {
    const ok = type === 'digit' ? /\d/.test(v[i]) : /[A-Z]/.test(v[i])
    if (ok) continue
    const hint = type === 'digit' && v[i] === 'O' ? ' Did you mean zero?'
      : type === 'digit' && v[i] === 'I' ? ' Did you mean one?'
      : type === 'letter' && v[i] === '0' ? ' Did you mean the letter O?' : ''
    errors.push(`${label}: position ${i + 1} is “${v[i]}”, expected a ${type}.${hint}`)
    return false
  }
  return true
}

export function validate(raw, year = new Date().getFullYear()) {
  const v = normalise(raw)
  const bad = (errors, kind = 'Unknown') => ({ id: v, kind, valid: false, errors, warnings: [] })
  const other = OTHER.find(([re]) => re.test(v))
  if (other) return bad([`This looks like ${other[1]}, not a CIN or LLPIN.`])

  if (/^[A-Z]{3}/.test(v) && v.length <= 9) {
    if (!/^[A-Z]{3}\d{4}$/.test(v))
      return bad(['Invalid LLPIN: expected 3 letters followed by 4 digits, such as AAB-1234.'], 'LLP')
    return { id: `${v.slice(0, 3)}-${v.slice(3)}`, kind: 'LLP', valid: true, errors: [], warnings: [] }
  }
  if (v.length !== 21)
    return bad([`Expected 21 characters for a CIN (or 7 for an LLPIN), but received ${v.length}.`])

  const e = []
  const [listing, nic, state, yr, type, reg] =
    [v[0], v.slice(1, 6), v.slice(6, 8), v.slice(8, 12), v.slice(12, 15), v.slice(15)]
  if (!'LU'.includes(listing)) e.push(`Invalid listing status: position 1 must be L or U, not “${listing}”.`)
  segment(e, v, 1, 6, 'digit', 'Invalid industry code')
  if (segment(e, v, 6, 8, 'letter', 'Invalid state code') && !STATES[state])
    e.push(`Invalid state code: ${state} is not a recognised state or RoC code.`)
  if (segment(e, v, 8, 12, 'digit', 'Invalid year') && (+yr < 1850 || +yr > year))
    e.push(`Invalid year: ${yr} is outside 1850–${year}.`)
  if (segment(e, v, 12, 15, 'letter', 'Invalid company type') && !TYPES[type])
    e.push(`Invalid company type: ${type} is not a recognised code.`)
  if (segment(e, v, 15, 21, 'digit', 'Invalid registration number') && reg === '000000')
    e.push('Invalid registration number: it cannot be all zeros.')
  if (e.length) return bad(e, 'Company')

  const warnings = []
  if (listing === 'L' && ['PTC', 'OPC', 'FTC'].includes(type))
    warnings.push('A listed private or one person company is unusual. Verify this on the MCA register.')
  return { id: v, kind: 'Company', valid: true, errors: [], warnings,
    listing: listing === 'L' ? 'Listed' : 'Unlisted', nic, state: STATES[state],
    year: yr, type: TYPES[type], reg }
}

export function checkAll(text) {
  const seen = new Map()
  let total = 0
  text.split(/[\n,;]/).forEach((raw, i, all) => {
    const key = normalise(raw)
    if (!key) return
    total++
    if (total > MAX) return
    const line = text.includes(',') || text.includes(';') ? total : i + 1
    if (seen.has(key)) seen.get(key).lines.push(line)
    else seen.set(key, { ...validate(raw), lines: [line] })
  })
  return { results: [...seen.values()], total, skipped: Math.max(0, total - MAX) }
}
