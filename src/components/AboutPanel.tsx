import { useI18n } from '../i18n'

/**
 * The About panel — how the panchang is computed, and what the numbers mean.
 *
 * This exists because accuracy claims are only worth something if the method
 * is stated. It documents the sources, the conventions and the known limits.
 */

function AboutEnglish() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="heading text-3xl">How this panchang is computed</h2>
        <p className="mt-1 text-sm leading-relaxed text-ink-soft">
          Every value here is derived astronomically, from the positions of the Sun and the Moon.
          Nothing is looked up in a table.
        </p>
      </div>

      <section className="card p-5">
        <h3 className="font-display text-lg font-semibold text-ink">The five limbs</h3>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          The <strong>five limbs</strong> are the tithi, nakshatra, yoga, karana and the weekday.
          All of them are reported as they stand <strong>at sunrise</strong> at the selected place,
          because the Hindu day runs sunrise to sunrise. Each limb&rsquo;s end time is found by
          bisection on the underlying angle, to within a millisecond of the ephemeris&rsquo;s own
          precision.
        </p>
        <dl className="mt-3 space-y-2.5 text-sm">
          <div>
            <dt className="font-medium text-saffron-700">Tithi — तिथि</dt>
            <dd className="text-ink-soft">
              One-thirtieth of the lunar month: each 12° of the Moon&rsquo;s elongation from the
              Sun. Because a tithi is a <em>difference</em> of longitudes, the ayanamsa cancels out
              — the tithi is the same whichever ayanamsa you choose.
            </dd>
          </div>
          <div>
            <dt className="font-medium text-saffron-700">Nakshatra — नक्षत्र</dt>
            <dd className="text-ink-soft">
              The 27 lunar mansions, each 13°20′ of the sidereal circle, quartered into four
              padas. The Moon crosses roughly one per day.
            </dd>
          </div>
          <div>
            <dt className="font-medium text-saffron-700">Yoga — योग</dt>
            <dd className="text-ink-soft">
              The sum of the Sun&rsquo;s and Moon&rsquo;s longitudes, divided into 27 equal parts of
              13°20′.
            </dd>
          </div>
          <div>
            <dt className="font-medium text-saffron-700">Karana — करण</dt>
            <dd className="text-ink-soft">
              A half-tithi, so ~12 hours. Seven movable karanas repeat eight times through the
              month, closed by four fixed ones. The inauspicious Vishti (Bhadra) is flagged.
            </dd>
          </div>
          <div>
            <dt className="font-medium text-saffron-700">Vara — वार</dt>
            <dd className="text-ink-soft">
              The weekday, anchored to sunrise.
            </dd>
          </div>
        </dl>
      </section>

      <section className="card p-5">
        <h3 className="font-display text-lg font-semibold text-ink">Sources &amp; conventions</h3>
        <ul className="mt-2 space-y-2 text-sm leading-relaxed text-ink-soft">
          <li>
            <strong className="text-ink-soft">Ephemeris.</strong> astronomy-engine (MIT). The
            apparent ecliptic longitudes of the Sun and Moon agree with the Swiss Ephemeris to
            within a few arcseconds across 1900–2100.
          </li>
          <li>
            <strong className="text-ink-soft">Ayanamsa.</strong> Lahiri (Chitra-paksha),
            23.85709° at J2000 — the value adopted by India&rsquo;s Calendar Reform Committee and
            used by the Indian Astronomical Ephemeris and the Rashtriya Panchang. The annual
            precession is the IAU-2006 figure of 50.29&Prime;.
          </li>
          <li>
            <strong className="text-ink-soft">Sunrise &amp; sunset.</strong> Modelled with
            atmospheric refraction (~34&Prime;) and the solar semi-diameter (~16&Prime;), giving an
            apparent horizon of ~0°50&Prime; below the true horizon — the convention used by Drik
            Panchang and the Rashtriya Panchang.
          </li>
          <li>
            <strong className="text-ink-soft">Festivals.</strong> Rule-based, following the
            classical rule types in Dharmasindhu and Nirnaya Sindhu. The rule that decides the
            <em>day</em> is not always the sunrise tithi — Diwali, for instance, is anchored to
            the evening (Pradosha), so on some years the sunrise tithi that day is Chaturdashi.
          </li>
        </ul>
      </section>

      <section className="card p-5">
        <h3 className="font-display text-lg font-semibold text-ink">Known limits</h3>
        <ul className="mt-2 space-y-2 text-sm leading-relaxed text-ink-soft">
          <li>
            <strong className="text-ink-soft">The Moon is the limit.</strong> The Sun&rsquo;s
            position is good to a fraction of an arcsecond; the Moon&rsquo;s is good to about an
            arcminute. A tithi end-time therefore carries a few seconds of uncertainty — a
            published panchang may differ by a minute.
          </li>
          <li>
            <strong className="text-ink-soft">Cusp cases.</strong> A body within a fraction of a
            degree of a nakshatra or rashi boundary could be labelled either way; the ayanamsa
            debate does not change times, only such labels.
          </li>
          <li>
            <strong className="text-ink-soft">Short-tithi years.</strong> When a tithi pervades
            no day&rsquo;s sunrise, a festival falls back to the sunrise rule so it never
            disappears — but on those rare days it may differ by one from some published
            panchangs.
          </li>
          <li>
            <strong className="text-ink-soft">The 1983 Kshaya Maas.</strong> The one dropped
            lunar month in 1950–2100 is not specially handled, so its Magha festivals are absent.
          </li>
        </ul>
      </section>

      <section className="card p-5">
        <h3 className="font-display text-lg font-semibold text-ink">Verification</h3>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          The engine is checked against published panchang values from Drik Panchang and Prokerala
          for New Delhi, Mumbai, Kolkata, Chennai, Bengaluru, Thiruvananthapuram, Ujjain, Varanasi,
          London, New York, Toronto, Dubai, Singapore, Sydney and more — sunrise and sunset to
          within 45 seconds, and every tithi, nakshatra, yoga and karana end time to within two
          minutes.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          If a festival date here differs from your tradition&rsquo;s panchang, your tradition may
          be using a different rule — that is a real and interesting disagreement, not necessarily
          an error.
        </p>
      </section>
    </div>
  )
}

export function AboutPanel() {
  return useI18n().hi ? <AboutHindi /> : <AboutEnglish />
}

function AboutHindi() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="heading text-3xl">यह पंचांग कैसे गणित होता है</h2>
        <p className="mt-1 text-sm leading-relaxed text-ink-soft">
          यहाँ का प्रत्येक मान सूर्य और चन्द्रमा की स्थितियों से खगोलीय रूप से निकाला गया है।
          कुछ भी किसी सारणी से नहीं लिया गया।
        </p>
      </div>

      <section className="card p-5">
        <h3 className="font-display text-lg font-semibold text-ink">पंचांग के पाँच अंग</h3>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          <strong>पाँच अंग</strong> हैं — तिथि, नक्षत्र, योग, करण और वार। सभी चुने हुए स्थान पर{' '}
          <strong>सूर्योदय के समय</strong> की स्थिति में बताए जाते हैं, क्योंकि हिन्दू दिन सूर्योदय से
          सूर्योदय तक चलता है। प्रत्येक अंग की समाप्ति का समय सम्बन्धित कोण पर द्विभाजन विधि से निकाला
          जाता है।
        </p>
        <dl className="mt-3 space-y-2.5 text-sm">
          <div>
            <dt className="font-medium text-saffron-700">तिथि</dt>
            <dd className="text-ink-soft">
              चान्द्र मास का तीसवाँ भाग: सूर्य से चन्द्रमा की दूरी का प्रत्येक 12°। तिथि देशान्तरों का{' '}
              <em>अन्तर</em> है, इसलिए अयनांश कट जाता है — आप कोई भी अयनांश चुनें, तिथि वही रहती है।
            </dd>
          </div>
          <div>
            <dt className="font-medium text-saffron-700">नक्षत्र</dt>
            <dd className="text-ink-soft">
              27 चान्द्र नक्षत्र, प्रत्येक निरयन वृत्त का 13°20′, जो चार पादों में बँटा है। चन्द्रमा
              प्रायः एक दिन में एक नक्षत्र पार करता है।
            </dd>
          </div>
          <div>
            <dt className="font-medium text-saffron-700">योग</dt>
            <dd className="text-ink-soft">
              सूर्य और चन्द्रमा के देशान्तरों का योग, जो 13°20′ के 27 बराबर भागों में बँटा है।
            </dd>
          </div>
          <div>
            <dt className="font-medium text-saffron-700">करण</dt>
            <dd className="text-ink-soft">
              आधी तिथि, अर्थात् लगभग 12 घंटे। सात चर करण मास में आठ बार दोहराए जाते हैं और चार स्थिर
              करण उन्हें पूर्ण करते हैं। अशुभ विष्टि (भद्रा) चिह्नित की जाती है।
            </dd>
          </div>
          <div>
            <dt className="font-medium text-saffron-700">वार</dt>
            <dd className="text-ink-soft">सप्ताह का दिन, सूर्योदय से जुड़ा हुआ।</dd>
          </div>
        </dl>
      </section>

      <section className="card p-5">
        <h3 className="font-display text-lg font-semibold text-ink">स्रोत एवं परम्पराएँ</h3>
        <ul className="mt-2 space-y-2 text-sm leading-relaxed text-ink-soft">
          <li>
            <strong>पंचांग-गणना।</strong> astronomy-engine (MIT)। सूर्य और चन्द्रमा के आभासी क्रान्तिवृत्तीय
            देशान्तर 1900–2100 में Swiss Ephemeris से कुछ चाप-सेकण्ड के भीतर मेल खाते हैं।
          </li>
          <li>
            <strong>अयनांश।</strong> लाहिरी (चित्रा-पक्ष), J2000 पर 23.85709° — भारत की पंचांग सुधार समिति द्वारा
            अपनाया गया और राष्ट्रीय पंचांग में प्रयुक्त मान। वार्षिक अयन-गति IAU-2006 के अनुसार 50.29″ है।
          </li>
          <li>
            <strong>सूर्योदय एवं सूर्यास्त।</strong> वायुमण्डलीय अपवर्तन (~34′) और सूर्य के अर्धव्यास (~16′)
            सहित, यानी वास्तविक क्षितिज से ~0°50′ नीचे का आभासी क्षितिज — द्रिक पंचांग और राष्ट्रीय पंचांग की
            परिपाटी।
          </li>
          <li>
            <strong>पर्व।</strong> धर्मसिन्धु और निर्णयसिन्धु के शास्त्रीय नियम-प्रकारों पर आधारित। दिन तय
            करने वाला नियम सदैव सूर्योदय की तिथि नहीं होता — जैसे दीपावली प्रदोष पर आधारित है, इसलिए
            कुछ वर्षों में उस दिन सूर्योदय की तिथि चतुर्दशी होती है।
          </li>
        </ul>
      </section>

      <section className="card p-5">
        <h3 className="font-display text-lg font-semibold text-ink">सीमाएँ</h3>
        <ul className="mt-2 space-y-2 text-sm leading-relaxed text-ink-soft">
          <li>
            <strong>चन्द्रमा ही सीमा है।</strong> सूर्य की स्थिति चाप-सेकण्ड के अंश तक सटीक है; चन्द्रमा की लगभग
            एक चाप-मिनट तक। इसलिए तिथि-समाप्ति में कुछ सेकण्ड की अनिश्चितता रहती है — प्रकाशित पंचांग से
            एक मिनट का अन्तर हो सकता है।
          </li>
          <li>
            <strong>सीमा-रेखा के मामले।</strong> नक्षत्र या राशि की सीमा से डिग्री के अंश भर दूर कोई ग्रह दोनों
            ओर गिना जा सकता है; अयनांश-विवाद समय नहीं बदलता, केवल ऐसे नाम बदलता है।
          </li>
          <li>
            <strong>छोटी तिथियों वाले वर्ष।</strong> जब कोई तिथि किसी दिन के सूर्योदय को नहीं छूती, तो पर्व
            सूर्योदय-नियम पर लौट आता है ताकि लुप्त न हो — पर ऐसे दुर्लभ दिनों में कुछ प्रकाशित पंचांगों से
            एक दिन का अन्तर हो सकता है।
          </li>
          <li>
            <strong>1983 का क्षय मास।</strong> 1950–2100 का एकमात्र क्षय मास विशेष रूप से नहीं सँभाला गया,
            इसलिए उसके माघ के पर्व अनुपस्थित हैं।
          </li>
        </ul>
      </section>

      <section className="card p-5">
        <h3 className="font-display text-lg font-semibold text-ink">सत्यापन</h3>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          इंजन की जाँच द्रिक पंचांग और प्रोकेरला के प्रकाशित मानों से की गई है — नई दिल्ली, मुम्बई, कोलकाता,
          चेन्नई, बेंगलुरु, तिरुवनन्तपुरम, उज्जैन, वाराणसी, लन्दन, न्यूयॉर्क, टोरंटो, दुबई, सिंगापुर, सिडनी
          आदि के लिए — सूर्योदय-सूर्यास्त 45 सेकण्ड के भीतर और प्रत्येक तिथि, नक्षत्र, योग व करण की समाप्ति
          दो मिनट के भीतर।
        </p>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          यदि यहाँ किसी पर्व की तिथि आपकी परम्परा के पंचांग से भिन्न हो, तो सम्भव है आपकी परम्परा कोई अन्य
          नियम अपनाती हो — यह वास्तविक और रोचक मतभेद है, आवश्यक नहीं कि त्रुटि हो।
        </p>
      </section>
    </div>
  )
}
