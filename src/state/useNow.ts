import { useEffect, useState } from 'react'
import { nowJD } from '../lib/panchanga/now'

/** The current instant as a Julian Day, refreshed every 30 seconds. */
export function useNowJD(): number {
  const [jd, setJD] = useState(() => nowJD())
  useEffect(() => {
    const id = window.setInterval(() => setJD(nowJD()), 30_000)
    return () => window.clearInterval(id)
  }, [])
  return jd
}
