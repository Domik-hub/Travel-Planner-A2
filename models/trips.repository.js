const fs = require('node:fs/promises')
const { randomUUID } = require('node:crypto')

module.exports = file => {
  let queue = Promise.resolve()
  const read = async () => JSON.parse(await fs.readFile(file, 'utf8'))

  function mutate(change) {
    const job = queue.then(async () => {
      const rows = await read()
      const result = change(rows)
      const temp = file + '.' + randomUUID() + '.tmp'
      try {
        await fs.writeFile(temp, JSON.stringify(rows, null, 2) + '\n')
        await fs.rename(temp, file)
      } finally {
        await fs.rm(temp, { force: true })
      }
      return result
    })
    queue = job.catch(() => {})
    return job
  }

  return {
    async list() { await queue; return read() },
    insert(row) { return mutate(rows => { rows.push(row); return row }) },
    replace(id, fields) {
      return mutate(rows => {
        const row = rows.find(t => t.id === id)
        return row && Object.assign(row, fields)
      })
    },
    remove(id) {
      return mutate(rows => {
        const index = rows.findIndex(t => t.id === id)
        if (index >= 0) return rows.splice(index, 1)[0]
      })
    }
  }
}
