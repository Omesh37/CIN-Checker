import { expect, test } from 'vitest'
import { validate, checkAll } from './validate.js'
const ok = (s) => validate(s, 2026)
test('valid numbers', () => {
  for (const s of ['L17110MH1973PLC019786','U22203WR2026PTC294202','l17110mh 1973plc019786','aab1234','AAB–1234'])
    expect(ok(s).valid, s).toBe(true)
})
test('specific errors', () => {
  const cases = { L17110MH1973PLCO19786:'Did you mean zero', L17110MH1973PLC01978:'received 20',
    L17110ZZ1973PLC019786:'ZZ is not', L17110MH2027PLC019786:'outside', L17110MH1973ABC019786:'ABC is not',
    'AAB-12345':'Invalid LLPIN', ABCDE1234F:'a PAN', F01234:'FCRN' }
  for (const [s, msg] of Object.entries(cases)) expect(ok(s).errors.join(), s).toContain(msg)
})
test('duplicates, blanks and cap', () => {
  expect(checkAll('AAB-1234\n\naab1234').results[0].lines).toEqual([1, 3])
  expect(checkAll(' \n ').total).toBe(0)
  expect(checkAll('AAB1234\n'.repeat(1005)).skipped).toBe(5)
})
