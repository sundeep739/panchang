declare module 'tz-lookup' {
  /** Resolve the IANA timezone name for a geographic coordinate. */
  export default function tzlookup(lat: number, lon: number): string
}
