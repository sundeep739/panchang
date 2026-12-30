/**
 * The About panel — how the panchang is computed, and what the numbers mean.
 *
 * This exists because accuracy claims are only worth something if the method
 * is stated. It documents the sources, the conventions and the known limits.
 */

export function AboutPanel() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-50">How this panchang is computed</h2>
        <p className="mt-1 text-sm leading-relaxed text-slate-400">
          Every value here is derived astronomically, from the positions of the Sun and the Moon.
          Nothing is looked up in a table.
        </p>
      </div>

      <section className="card p-5">
        <h3 className="text-sm font-semibold text-slate-200">The five limbs</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          The <strong>five limbs</strong> are the tithi, nakshatra, yoga, karana and the weekday.
          All of them are reported as they stand <strong>at sunrise</strong> at the selected place,
          because the Hindu day runs sunrise to sunrise. Each limb&rsquo;s end time is found by
          bisection on the underlying angle, to within a millisecond of the ephemeris&rsquo;s own
          precision.
        </p>
        <dl className="mt-3 space-y-2.5 text-sm">
          <div>
            <dt className="font-medium text-saffron-300">Tithi — तिथि</dt>
            <dd className="text-slate-400">
              One-thirtieth of the lunar month: each 12° of the Moon&rsquo;s elongation from the
              Sun. Because a tithi is a <em>difference</em> of longitudes, the ayanamsa cancels out
              — the tithi is the same whichever ayanamsa you choose.
            </dd>
          </div>
          <div>
            <dt className="font-medium text-saffron-300">Nakshatra — नक्षत्र</dt>
            <dd className="text-slate-400">
              The 27 lunar mansions, each 13°20′ of the sidereal circle, quartered into four
              padas. The Moon crosses roughly one per day.
            </dd>
          </div>
          <div>
            <dt className="font-medium text-saffron-300">Yoga — योग</dt>
            <dd className="text-slate-400">
              The sum of the Sun&rsquo;s and Moon&rsquo;s longitudes, divided into 27 equal parts of
              13°20′.
            </dd>
          </div>
          <div>
            <dt className="font-medium text-saffron-300">Karana — करण</dt>
            <dd className="text-slate-400">
              A half-tithi, so ~12 hours. Seven movable karanas repeat eight times through the
              month, closed by four fixed ones. The inauspicious Vishti (Bhadra) is flagged.
            </dd>
          </div>
          <div>
            <dt className="font-medium text-saffron-300">Vara — वार</dt>
            <dd className="text-slate-400">
              The weekday, anchored to sunrise.
            </dd>
          </div>
        </dl>
      </section>

      <section className="card p-5">
        <h3 className="text-sm font-semibold text-slate-200">Sources &amp; conventions</h3>
        <ul className="mt-2 space-y-2 text-sm leading-relaxed text-slate-400">
          <li>
            <strong className="text-slate-300">Ephemeris.</strong> astronomy-engine (MIT). The
            apparent ecliptic longitudes of the Sun and Moon agree with the Swiss Ephemeris to
            within a few arcseconds across 1900–2100.
          </li>
          <li>
            <strong className="text-slate-300">Ayanamsa.</strong> Lahiri (Chitra-paksha),
            23.85709° at J2000 — the value adopted by India&rsquo;s Calendar Reform Committee and
            used by the Indian Astronomical Ephemeris and the Rashtriya Panchang. The annual
            precession is the IAU-2006 figure of 50.29&Prime;.
          </li>
          <li>
            <strong className="text-slate-300">Sunrise &amp; sunset.</strong> Modelled with
            atmospheric refraction (~34&Prime;) and the solar semi-diameter (~16&Prime;), giving an
            apparent horizon of ~0°50&Prime; below the true horizon — the convention used by Drik
            Panchang and the Rashtriya Panchang.
          </li>
          <li>
            <strong className="text-slate-300">Festivals.</strong> Rule-based, following the
            classical rule types in Dharmasindhu and Nirnaya Sindhu. The rule that decides the
            <em>day</em> is not always the sunrise tithi — Diwali, for instance, is anchored to
            the evening (Pradosha), so on some years the sunrise tithi that day is Chaturdashi.
          </li>
        </ul>
      </section>

      <section className="card p-5">
        <h3 className="text-sm font-semibold text-slate-200">Known limits</h3>
        <ul className="mt-2 space-y-2 text-sm leading-relaxed text-slate-400">
          <li>
            <strong className="text-slate-300">The Moon is the limit.</strong> The Sun&rsquo;s
            position is good to a fraction of an arcsecond; the Moon&rsquo;s is good to about an
            arcminute. A tithi end-time therefore carries a few seconds of uncertainty — a
            published panchang may differ by a minute.
          </li>
          <li>
            <strong className="text-slate-300">Cusp cases.</strong> A body within a fraction of a
            degree of a nakshatra or rashi boundary could be labelled either way; the ayanamsa
            debate does not change times, only such labels.
          </li>
          <li>
            <strong className="text-slate-300">Short-tithi years.</strong> When a tithi pervades
            no day&rsquo;s sunrise, a festival falls back to the sunrise rule so it never
            disappears — but on those rare days it may differ by one from some published
            panchangs.
          </li>
          <li>
            <strong className="text-slate-300">The 1983 Kshaya Maas.</strong> The one dropped
            lunar month in 1950–2100 is not specially handled, so its Magha festivals are absent.
          </li>
        </ul>
      </section>

      <section className="card p-5">
        <h3 className="text-sm font-semibold text-slate-200">Verification</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          The engine is checked against published panchang values from Drik Panchang and Prokerala
          for New Delhi, Mumbai, Kolkata, Chennai, Bengaluru, Thiruvananthapuram, Ujjain, Varanasi,
          London, New York, Toronto, Dubai, Singapore, Sydney and more — sunrise and sunset to
          within 45 seconds, and every tithi, nakshatra, yoga and karana end time to within two
          minutes.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          If a festival date here differs from your tradition&rsquo;s panchang, your tradition may
          be using a different rule — that is a real and interesting disagreement, not necessarily
          an error.
        </p>
      </section>
    </div>
  )
}
