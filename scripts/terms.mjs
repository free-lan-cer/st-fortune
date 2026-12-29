import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
const { SearchSunLongitude } = createRequire(import.meta.url)('astronomy-engine')

// One entry per Gregorian month, starting with 小寒 at 285 degrees.
const terms = []
for (let year = 1899; year <= 2162; year++) {
  const row = []
  for (let month = 0; month < 12; month++) {
    const start = new Date(Date.UTC(year, month, 1))
    const hit = SearchSunLongitude((285 + 30 * month) % 360, start, 12)
    if (!hit) throw Error('Missing term ' + start.toISOString())
    row.push(Math.round(hit.date.getTime() / 1000))
  }
  terms.push(row)
}
writeFileSync('src/terms.json', '[\n' + terms.map((row) => JSON.stringify(row)).join(',\n') + '\n]\n')
