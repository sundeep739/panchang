import { useEffect, useRef, useState } from 'react'

interface Progress<T> {
  key: string
  items: T[]
}

/**
 * Compute `compute(0) … compute(total − 1)` a chunk at a time, yielding to
 * the browser between chunks so long scans don't freeze the page.
 *
 * The first chunk is computed during render, so something is on screen
 * immediately (and server rendering shows it). Changing `key` restarts the
 * scan; `key` must capture every input `compute` depends on.
 */
export function useIncremental<T>(
  key: string,
  total: number,
  compute: (index: number) => T,
  chunk: number,
): { items: T[]; done: boolean } {
  const computeRef = useRef(compute)
  computeRef.current = compute

  const firstChunk = (): Progress<T> => {
    const items: T[] = []
    for (let i = 0; i < Math.min(chunk, total); i++) items.push(compute(i))
    return { key, items }
  }

  const [state, setState] = useState<Progress<T>>(firstChunk)
  let current = state
  if (state.key !== key) {
    current = firstChunk()
    setState(current)
  }

  const latest = useRef(current)
  latest.current = current

  useEffect(() => {
    let cancelled = false
    let timer = 0
    const step = () => {
      const s = latest.current
      if (cancelled || s.key !== key || s.items.length >= total) return
      const more: T[] = []
      const end = Math.min(total, s.items.length + chunk)
      for (let i = s.items.length; i < end; i++) more.push(computeRef.current(i))
      const next = { key, items: [...s.items, ...more] }
      latest.current = next
      setState(next)
      timer = window.setTimeout(step, 0)
    }
    timer = window.setTimeout(step, 0)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [key, total, chunk])

  return { items: current.items, done: current.items.length >= total }
}
