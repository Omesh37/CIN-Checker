const cell = (x = '') => {
  const s = String(x)
  return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`
}
export const toCsv = (rows) => [
  ['Number','Format','Entity','Listing','State','Year','Company type','Registration No.','Lines','Notes'],
  ...rows.map((r) => [r.id, r.valid ? 'Valid' : 'Invalid', r.kind, r.listing, r.state, r.year, r.type, r.reg,
    r.lines.join(' '), [...r.errors, ...r.warnings].join(' ')]),
].map((row) => row.map(cell).join(',')).join('\r\n')
