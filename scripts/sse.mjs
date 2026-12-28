let s = ''
process.stdin.on('data', (d) => (s += d)).on('end', () => {
  const lines = s.split('\n').filter((l) => l.startsWith('data: '))
  for (const l of lines) {
    try {
      const j = JSON.parse(l.slice(6))
      if (j.result?.tools) {
        console.log('TOOLS (' + j.result.tools.length + '): ' + j.result.tools.map((t) => t.name).join(', '))
      } else if (j.result?.content?.[0]?.text) {
        console.log('RESULT: ' + String(j.result.content[0].text).replace(/\n/g, ' | ').slice(0, 900))
      } else {
        console.log(JSON.stringify(j).slice(0, 900))
      }
    } catch (e) {
      console.log('UNPARSEABLE: ' + l.slice(0, 200))
    }
  }
})
