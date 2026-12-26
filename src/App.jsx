import { useEffect, useRef, useState } from 'react'
import { checkAll, MAX } from './lib/validate.js'
import { toCsv } from './lib/csv.js'
import ResultCard from './components/ResultCard.jsx'
import Backdrop from './components/Backdrop.jsx'

const SAMPLE = 'L17110MH1973PLC019786\nU22203WR2026PTC294202\nAAB-1234\nL17110MH1973PLCO19786\nU72200XX2015PTC123456'
const secondary = 'rounded-md border border-line bg-white px-4 py-2 text-sm font-medium hover:border-blue'

export default function App() {
  const [text, setText] = useState('')
  const [data, setData] = useState(null)
  const [filter, setFilter] = useState('All')
  const [note, setNote] = useState('')

  const [checkedText, setCheckedText] = useState('')
  const results = useRef(null)
  const ready = checkAll(text).total
  const stale = data && text !== checkedText
  const edit = (v) => { setText(v); setNote(''); if (!v.trim()) setData(null) }
  useEffect(() => { results.current?.focus({ preventScroll: true }); results.current?.scrollIntoView({ block: 'start' }) }, [data])
  const check = () => {
    const next = checkAll(text)
    setFilter('All')
    setData(next.total ? next : null)
    setCheckedText(text)
    setNote(next.total ? '' : 'Enter at least one CIN or LLPIN.')
  }
  const paste = async () => {
    try {
      const clip = await navigator.clipboard.readText()
      edit(text.trim() ? `${text.trimEnd()}\n${clip}` : clip)
    } catch { setNote('Your browser blocked clipboard access. Paste into the box instead.') }
  }
  const download = () => {
    const url = URL.createObjectURL(new Blob(['\uFEFF' + toCsv(data.results)], { type: 'text/csv' }))
    Object.assign(document.createElement('a'), { href: url, download: 'cin-check.csv' }).click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const all = data?.results ?? []
  const groups = { All: all, Valid: all.filter((r) => r.valid), Invalid: all.filter((r) => !r.valid) }
  const checked = data ? data.total - data.skipped : 0

  return (
    <div className="relative isolate min-h-screen">
      <Backdrop />
      <header className="border-b border-line bg-white/90">
        <div className="mx-auto max-w-3xl px-4 py-4 font-display text-xl font-bold">CIN Checker</div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">Check company and LLP numbers</h1>
        <p className="mt-3 max-w-xl text-lg text-slate-700">Paste CINs or LLPINs to check their format and read the details encoded in each one.</p>

        <label htmlFor="numbers" className="mt-8 block font-semibold">CINs or LLPINs, one per line</label>
        <textarea id="numbers" value={text} onChange={(e) => edit(e.target.value)} rows={7} spellCheck="false"
          autoCapitalize="characters" placeholder={'L17110MH1973PLC019786\nAAB-1234'}
          onKeyDown={(e) => (e.ctrlKey || e.metaKey) && e.key === 'Enter' && check()}
          className="mt-2 w-full rounded-lg border border-line bg-white p-4 font-mono text-base shadow-sm focus:border-blue" />
        <p className="mt-1 text-sm text-slate-600">{ready ? `${ready} ${ready === 1 ? 'number' : 'numbers'} ready to check` : 'Separate numbers with new lines or commas'}<span className="hidden sm:inline">. Ctrl or ⌘ + Enter to check</span></p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={check} className="w-full rounded-md bg-navy px-6 py-2.5 font-medium text-white hover:bg-blue sm:w-auto">Check numbers</button>
          <button onClick={paste} className={secondary}>Paste</button>
          <button onClick={() => edit(SAMPLE)} className={secondary}>Use examples</button>
          {text && <button onClick={() => edit('')} className={secondary}>Clear</button>}
        </div>
        <p role="status" className="mt-2 text-sm text-bad">{note}</p>

        {data && (
          <section ref={results} tabIndex={-1} aria-label="Results" className="mt-10 scroll-mt-4">
            {stale && <p className="mb-3 rounded-md bg-amber-50 p-3 text-sm text-warn">You’ve changed the list. Select “Check numbers” to update these results.</p>}
            <h2 className="font-display text-2xl font-bold">{groups.Valid.length} of {all.length} {all.length === 1 ? 'number has' : 'numbers have'} a valid format</h2>
            <p role="status" className="text-sm text-slate-600">
              {checked} entered, {all.length} unique. Select a number to see its details.
            </p>
            {data.skipped > 0 && <p className="mt-2 text-sm text-warn">Only the first {MAX} were checked. {data.skipped} were left out, so check them in another batch.</p>}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {Object.entries(groups).map(([name, rows]) => (
                <button key={name} onClick={() => setFilter(name)} aria-pressed={filter === name}
                  className={`rounded-md border px-3 py-2 text-sm font-medium ${filter === name ? 'border-navy bg-navy text-white' : 'border-line bg-white'}`}>
                  {name === 'All' ? 'All' : `${name} format`} ({rows.length})
                </button>
              ))}
              <button onClick={download} className={`${secondary} sm:ml-auto`}>Download CSV</button>
            </div>
            <ul className="mt-4 overflow-hidden rounded-xl border border-line bg-white">
              {groups[filter].map((r) => <ResultCard key={`${r.id}-${checkedText.length}`} r={r} open={all.length <= 3} />)}
            </ul>
            {!groups[filter].length && <p className="mt-4 text-sm text-slate-600">No {filter.toLowerCase()} numbers in this batch.</p>}
          </section>
        )}

        <footer className="mt-12 border-t border-line pt-4 text-sm text-slate-600">
          A valid format does not confirm that an entity exists or is active. Listing, state and type reflect the number as entered, which may be out of date. Verify on the <a className="text-blue underline" href="https://www.mca.gov.in" target="_blank" rel="noreferrer">MCA portal</a>. Your numbers are checked in your browser.
        </footer>
      </main>
    </div>
  )
}
