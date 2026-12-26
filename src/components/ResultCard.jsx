import { useState } from 'react'
import { segments } from '../lib/segments.js'

export default function ResultCard({ r, open }) {
  const [copied, setCopied] = useState('')
  const parts = r.kind !== 'LLP' && segments(r.id)
  const copy = async () => {
    try { await navigator.clipboard.writeText(r.id); setCopied('Copied') }
    catch { setCopied('Copy blocked') }
    setTimeout(() => setCopied(''), 1500)
  }
  const fields = r.valid && (r.kind === 'LLP'
    ? [['Entity', 'Limited Liability Partnership'], ['State and year', 'Not part of an LLPIN']]
    : [['Entity', 'Company'], ['Listing', r.listing], ['State', r.state], ['Year', r.year],
       ['Company type', r.type], ['Registration No.', r.reg], ['Industry (NIC) code', r.nic]])
  return (
    <li className="border-b border-line last:border-0">
      <details open={open} className="group">
        <summary className="flex cursor-pointer list-none items-center gap-3 p-4 hover:bg-slate-50 [&::-webkit-details-marker]:hidden">
          <span aria-hidden className={`grid size-7 shrink-0 place-items-center rounded-full font-bold ${r.valid ? 'bg-green-100 text-ok' : 'bg-red-100 text-bad'}`}>{r.valid ? '✓' : '✕'}</span>
          <span className="min-w-0 flex-1">
            <span className="block break-all font-mono text-[15px] font-medium">{r.id}</span>
            <span className={`block text-sm ${r.valid ? 'text-slate-600' : 'text-bad'}`}>
              {r.valid ? (r.kind === 'LLP' ? 'Valid format, LLP' : `Valid format, ${r.type}`) : r.errors[0]}
              {r.lines.length > 1 && `. Entered ${r.lines.length} times`}
            </span>
          </span>
          <span aria-hidden className="text-slate-400 transition-transform group-open:rotate-180">▾</span>
        </summary>
        <div className="space-y-4 px-4 pb-5 sm:pl-14">
          {parts && (
            <ol aria-label="Parts of this CIN" className="flex flex-wrap gap-1.5">
              {parts.map((p) => (
                <li key={p.label} className={`rounded-md border-b-2 px-2 py-1 ${p.ok ? 'border-blue bg-blue/5' : 'border-bad bg-red-50 text-bad'}`}>
                  <span className="block font-mono text-sm font-medium tracking-wider">{p.text}</span>
                  <span className="block text-xs">{p.label}{!p.ok && ', check this'}</span>
                </li>
              ))}
            </ol>
          )}
          {fields && (
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
              {fields.map(([k, v]) => <div key={k}><dt className="text-sm text-slate-500">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
            </dl>
          )}
          {r.errors.map((m) => <p key={m} className="text-sm text-bad">{m}</p>)}
          {r.warnings.map((m) => <p key={m} className="text-sm text-warn">{m}</p>)}
          {r.lines.length > 1 && <p className="text-sm text-slate-600">Found at entries {r.lines.join(', ')}.</p>}
          <button onClick={copy} className="text-sm font-semibold text-blue underline">{copied || 'Copy number'}</button>
        </div>
      </details>
    </li>
  )
}
