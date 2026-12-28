let s = ''
process.stdin.on('data', (d) => (s += d)).on('end', () => {
  try {
    const j = JSON.parse(s)
    const path = (process.argv[2] || '').split('.').filter(Boolean)
    let v = j
    for (const k of path) v = v?.[k]
    if (v === null || v === undefined) {
      console.log('')
    } else {
      console.log(typeof v === 'string' ? v : JSON.stringify(v))
    }
  } catch {
    console.log('')
  }
})
