const KEPT = 41 // results

// how long the graphics card really works on each part of the frame, in milliseconds.
// Results come a few frames later. Not every browser allows it, then values stay null
export function createGpuTimer(gl) {
  const context = gl.getContext()
  const extension = context.getExtension('EXT_disjoint_timer_query_webgl2')
  const parts = {}
  let running = false

  const partOf = (name) => (parts[name] ??= { pending: [], results: [], count: 0 })

  function collect(part) {
    const query = part.pending[0]
    if (!query || !context.getQueryParameter(query, context.QUERY_RESULT_AVAILABLE)) return
    part.pending.shift()
    if (!context.getParameter(extension.GPU_DISJOINT_EXT)) {
      const milliseconds = context.getQueryParameter(query, context.QUERY_RESULT) / 1e6
      part.count++
      part.results = [...part.results.slice(1 - KEPT), milliseconds]
    }
    context.deleteQuery(query)
  }

  return {
    available: Boolean(extension),
    measure(name, work) {
      if (!extension || running) return work()
      const part = partOf(name)
      collect(part)
      if (part.pending.length > 4) return work()
      const query = context.createQuery()
      running = true
      context.beginQuery(extension.TIME_ELAPSED_EXT, query)
      work()
      context.endQuery(extension.TIME_ELAPSED_EXT)
      running = false
      part.pending.push(query)
    },
    // the median, because single results are sometimes wildly wrong
    value(name) {
      const sorted = [...(parts[name]?.results ?? [])].sort((a, b) => a - b)
      return sorted[Math.floor(sorted.length / 2)] ?? null
    },
    // the newest result alone and how many there were
    latest: (name) => ({ time: parts[name]?.results.at(-1), count: parts[name]?.count ?? 0 }),
    // old times would slowly blend into the new ones after a setting changes
    reset() {
      for (const part of Object.values(parts)) {
        part.pending.forEach((query) => context.deleteQuery(query))
        part.pending = []
        part.results = []
        part.count = 0
      }
    },
    dispose() {
      this.reset()
    },
  }
}
