/**
 * Hindi (Devanagari) translations of the panchanga vocabulary that has no
 * Devanagari form in the astronomy layer: muhurta notes, moon phases,
 * meanings, deities, festival notes and the 60-year cycle.
 */

export const PLANETS_HI: Record<string, string> = {
  Sun: 'सूर्य', Moon: 'चन्द्र', Mars: 'मंगल', Mercury: 'बुध', Jupiter: 'गुरु',
  Venus: 'शुक्र', Saturn: 'शनि', Rahu: 'राहु', Ketu: 'केतु',
}

export const DEITIES_HI: Record<string, string> = {
  'Ashwini Kumaras': 'अश्विनी कुमार', Gauri: 'गौरी', Yama: 'यम', Agni: 'अग्नि', Brahma: 'ब्रह्मा',
  Rohini: 'रोहिणी', Soma: 'सोम', Rudra: 'रुद्र', Aditi: 'अदिति', Brihaspati: 'बृहस्पति',
  Naga: 'नाग', Pitris: 'पितर', Bhaaga: 'भग', Aryaman: 'अर्यमा', Savitr: 'सवितृ',
  Tvashtar: 'त्वष्टा', Vayu: 'वायु', 'Indra-Agni': 'इन्द्राग्नि', Indra: 'इन्द्र', Mitra: 'मित्र',
  Nirriti: 'निरृति', Apas: 'आपः', Vishvedevas: 'विश्वेदेव', Vishnu: 'विष्णु', Vasus: 'वसु',
  Rahu: 'राहु', 'Aja Ekapada': 'अज एकपाद', 'Ahir Budhnya': 'अहिर्बुध्न्य', Pushan: 'पूषा',
}

export const RITU_HI: Record<string, string> = {
  Vasanta: 'वसन्त', Grishma: 'ग्रीष्म', Varsha: 'वर्षा', Sharad: 'शरद', Hemanta: 'हेमन्त', Shishira: 'शिशिर',
}

export const MOON_PHASE_HI: Record<string, string> = {
  'New Moon': 'अमावस्या',
  'Waxing Crescent': 'शुक्ल पक्ष की कला',
  'First Quarter': 'अर्ध चन्द्र (वर्धमान)',
  'Waxing Gibbous': 'बढ़ता चन्द्र',
  'Full Moon': 'पूर्णिमा',
  'Waning Gibbous': 'घटता चन्द्र',
  'Last Quarter': 'अर्ध चन्द्र (क्षीयमाण)',
  'Waning Crescent': 'कृष्ण पक्ष की कला',
}

export const NATURE_HI: Record<string, string> = { Deva: 'देव', Manushya: 'मनुष्य', Rakshasa: 'राक्षस' }

/** Meanings of tithis, yogas and karanas. */
export const MEANINGS_HI: Record<string, string> = {
  'beginning, new start': 'आरम्भ, नई शुरुआत',
  'second, the other': 'द्वितीय, दूसरा',
  'third, effort': 'तृतीय, प्रयास',
  'fourth, stability': 'चतुर्थ, स्थिरता',
  'fifth, abundance': 'पंचम, समृद्धि',
  'sixth, conflict': 'षष्ठ, संघर्ष',
  'seventh, learning': 'सप्तम, विद्या',
  'eighth, crisis': 'अष्टम, संकट',
  'ninth, fortune': 'नवम, भाग्य',
  'tenth, peak': 'दशम, शिखर',
  'eleventh, fulfilment': 'एकादश, पूर्णता',
  'twelfth, completion': 'द्वादश, समापन',
  'thirteenth, preparation': 'त्रयोदश, तैयारी',
  'fourteenth, maturity': 'चतुर्दश, परिपक्वता',
  'full moon, fullness': 'पूर्णिमा, पूर्णता',
  'new moon, rest': 'अमावस्या, विश्राम',
  'beginnings, activity': 'आरम्भ, सक्रियता',
  'strength, prosperity': 'बल, समृद्धि',
  'variable, changeable': 'परिवर्तनशील',
  'rest, comfort': 'विश्राम, सुख',
  'obstacles, disputes': 'बाधाएँ, विवाद',
  'trade, exchange': 'व्यापार, लेन-देन',
  'inauspicious, obstructed (Vishti/Bhadra)': 'अशुभ, बाधित (विष्टि/भद्रा)',
  'disease, cruelty': 'रोग, क्रूरता',
  'stability, quadrupeds': 'स्थिरता, चतुष्पद',
  'serpents, punishment': 'सर्प, दण्ड',
  'destruction, misfortune': 'विनाश, दुर्भाग्य',
  'obstacles, restlessness': 'बाधाएँ, बेचैनी',
  'pleasure, delight': 'आनन्द, प्रसन्नता',
  'life, vitality': 'जीवन, ऊर्जा',
  'good fortune': 'शुभ भाग्य',
  'beauty, prosperity': 'सौन्दर्य, समृद्धि',
  'fierceness, misbehaviour': 'उग्रता, दुराचरण',
  'good deeds, success': 'सुकर्म, सफलता',
  'firmness, resolve': 'दृढ़ता, संकल्प',
  'sharpness, illness': 'तीक्ष्णता, रोग',
  'knot, obstacle': 'गाँठ, बाधा',
  'growth, increase': 'वृद्धि, उन्नति',
  'stability, firmness': 'स्थिरता, दृढ़ता',
  'obstruction, distress': 'रुकावट, कष्ट',
  'joy, happiness': 'हर्ष, सुख',
  'thunderbolt, power': 'वज्र, शक्ति',
  'attainment, success': 'प्राप्ति, सफलता',
  'upheaval, failure': 'उथल-पुथल, विफलता',
  'excellence, superior': 'उत्कृष्टता, श्रेष्ठ',
  'obstruction, closure': 'रुकावट, समाप्ति',
  'pure, auspicious': 'पवित्र, शुभ',
  'accomplished, perfect': 'सिद्ध, पूर्ण',
  'achieved, goal': 'प्राप्त, लक्ष्य',
  'auspicious, good': 'शुभ, उत्तम',
  'bright, pure': 'उज्ज्वल, शुद्ध',
  'brahma, expansive': 'ब्रह्म, विस्तृत',
  'indulgent, powerful': 'भोगप्रद, शक्तिशाली',
  'supportive, sustaining': 'सहायक, पोषक',
}

export const SARA_HI: Record<string, string> = {
  Prabhava: 'प्रभव', Vibhava: 'विभव', Shukla: 'शुक्ल', Pramoda: 'प्रमोद', Prajotpatti: 'प्रजोत्पत्ति',
  Angirasa: 'अंगिरा', Srimukha: 'श्रीमुख', Bhava: 'भाव', Yuva: 'युवा', Dhata: 'धाता',
  Ishvara: 'ईश्वर', Bahudhanya: 'बहुधान्य', Pramathi: 'प्रमाथी', Vikrama: 'विक्रम', Vishu: 'वृष',
  Chitrabhanu: 'चित्रभानु', Svabhanu: 'स्वभानु', Tara: 'तारण', Parthiva: 'पार्थिव', Vyaya: 'व्यय',
  Sarvajit: 'सर्वजित्', Sarvadhari: 'सर्वधारी', Virodhi: 'विरोधी', Vikriti: 'विकृति', Khara: 'खर',
  Nandana: 'नन्दन', Vijaya: 'विजय', Jaya: 'जय', Manmatha: 'मन्मथ', Durmukhi: 'दुर्मुख',
  Hevilambi: 'हेमलम्बी', Vilambi: 'विलम्बी', Vikari: 'विकारी', Sharvari: 'शार्वरी', Plava: 'प्लव',
  Shubhakrit: 'शुभकृत्', Shobhakrit: 'शोभकृत्', Krodhi: 'क्रोधी', Vishvavasu: 'विश्वावसु', Parabhava: 'पराभव',
  Plavanga: 'प्लवंग', Kilaka: 'कीलक', Saumya: 'सौम्य', Sadharana: 'साधारण', Virodhikrit: 'विरोधकृत्',
  Paridhavi: 'परिधावी', Pramadi: 'प्रमादी', Ananda: 'आनन्द', Rakshasa: 'राक्षस', Nala: 'नल',
  Pingala: 'पिंगल', Kalayukti: 'कालयुक्ति', Siddharthi: 'सिद्धार्थी', Raudra: 'रौद्र', Durmati: 'दुर्मति',
  Dundubhi: 'दुन्दुभि', Rudhirodgari: 'रुधिरोद्गारी', Raktakshi: 'रक्ताक्षी', Krodhana: 'क्रोधन', Akshaya: 'अक्षय',
}

export const MUHURTA_HI: Record<string, { name: string; note: string }> = {
  'rahu-kaal': { name: 'राहु काल', note: 'नए कार्य, यात्रा और महत्त्वपूर्ण लेन-देन से बचें।' },
  yamaganda: { name: 'यमगण्ड', note: 'यात्रा से बचें।' },
  'gulika-kaal': { name: 'गुलिक काल', note: 'सामान्यतः अशुभ; नया कार्य आरम्भ न करें।' },
  'brahma-muhurta': { name: 'ब्रह्म मुहूर्त', note: 'दिन की सबसे शुभ घड़ी। अध्ययन, ध्यान और नए कार्य के लिए उत्तम।' },
  'pratah-sandhya': { name: 'प्रातः सन्ध्या', note: 'उषाकाल। प्रार्थना, जप और प्रातःकालीन अनुष्ठान के लिए उत्तम।' },
  'abhijit-muhurta': { name: 'अभिजित् मुहूर्त', note: 'मध्याह्न का तारा — अनुष्ठानों के लिए दिन का सबसे शुभ क्षण।' },
  'vijaya-muhurta': { name: 'विजय मुहूर्त', note: 'दिन का ग्यारहवाँ मुहूर्त। विजय, नई शुरुआत और यात्रा के लिए शुभ।' },
  'godhuli-muhurta': { name: 'गोधूलि मुहूर्त', note: 'गौओं की धूल का समय। विवाह और सायं अनुष्ठानों के लिए शुभ।' },
  'sayahna-sandhya': { name: 'सायं सन्ध्या', note: 'सन्ध्याकाल। सायं प्रार्थना और हवन के लिए उत्तम।' },
  'nishita-kaal': { name: 'निशित काल', note: 'रात्रि का आठवाँ मुहूर्त — रात्रिकालीन व्रतों का मुख्य समय।' },
  bhadra: { name: 'भद्रा (विष्टि)', note: 'अशुभ विष्टि करण। लम्बी चले तो होलिका दहन और रक्षा बन्धन में बाधक।' },
}

export const ACTIVITY_HI: Record<string, { label: string; note: string }> = {
  marriage: { label: 'विवाह', note: 'गोधूलि मुहूर्त (सूर्यास्त के आसपास) विवाह का श्रेष्ठ समय है। मध्याह्न का अभिजित् मुहूर्त दिन का सबसे शुभ क्षण है।' },
  business: { label: 'व्यापार आरम्भ', note: 'विजय मुहूर्त — दिन का ग्यारहवाँ मुहूर्त — दुकान खोलने या नया उद्यम शुरू करने का पारम्परिक समय है।' },
  travel: { label: 'यात्रा', note: 'सूर्योदय से 96–48 मिनट पहले का ब्रह्म मुहूर्त प्रस्थान के लिए सर्वोत्तम है। यमगण्ड से बचें।' },
  education: { label: 'विद्या / अध्ययन', note: 'प्रातःकाल के मुहूर्त अध्ययन और जप के लिए पारम्परिक समय हैं।' },
  property: { label: 'गृह / भूमि क्रय', note: 'वास्तु-पुरुष का दिन: सूर्य की निरयन राशि जल या अग्नि तत्त्व की हो और चन्द्रमा मित्र राशि में हो।' },
  vehicles: { label: 'वाहन क्रय', note: 'चन्द्रमा सूर्य की मित्र या सम राशि में हो और तिथि शुभ हो।' },
  groundbreaking: { label: 'भूमि पूजन / नींव', note: 'शुभ तिथि और बलवान नक्षत्र आवश्यक हैं।' },
  journey: { label: 'यात्रा प्रारम्भ', note: 'राहु काल या यमगण्ड में कभी यात्रा आरम्भ न करें।' },
  medical: { label: 'चिकित्सा आरम्भ', note: 'चिकित्सा आरम्भ करने का पारम्परिक समय ब्रह्म मुहूर्त है।' },
  agri: { label: 'बुवाई / रोपण', note: 'चन्द्र नक्षत्र जल या वनस्पति सम्बन्धी हो — रोहिणी, मृगशिरा, पुनर्वसु या श्रवण।' },
  any: { label: 'कोई भी शुभ समय', note: 'दिन के सभी शुभ समय, क्रमबद्ध।' },
}

export const FESTIVAL_NOTES_HI: Record<string, string> = {
  ugadi: 'हिन्दू नववर्ष। चैत्र शुक्ल प्रतिपदा — सूर्य के निरयन मेष में प्रवेश के अगले दिन।',
  ram_navami: 'श्रीराम का मध्याह्न जन्म — यह पर्व मध्याह्न-व्यापिनी तिथि में होता है।',
  akshaya_tritiya: 'पूर्वाह्न में तृतीया तिथि व्याप्त होनी चाहिए।',
  rakhi: 'श्रावण पूर्णिमा को अपराह्न में बाँधी जाती है, भद्रा में कभी नहीं। जिस दिन अपराह्न भद्रामुक्त हो वही दिन; अन्यथा पूर्णिमा का पहला भद्रामुक्त समय।',
  vishwakarma_puja: 'कन्या संक्रान्ति पर मनाई जाती है, जब सूर्य निरयन कन्या में प्रवेश करता है।',
  mahalaya_amavasya: 'सर्वपितृ अमावस्या, पितृ पक्ष का अन्तिम दिन।',
  valmiki_jayanti: 'आश्विन पूर्णिमा को मनाई जाती है।',
  guru_nanak_jayanti: 'कार्तिक पूर्णिमा।',
  bhogi: 'मकर संक्रान्ति की पूर्व सन्ध्या।',
  mattu_pongal: 'मकर संक्रान्ति के अगले दिन।',
  janmashtami: 'श्रीकृष्ण का मध्यरात्रि जन्म — अष्टमी निशीथ काल में व्याप्त होनी चाहिए।',
  ganesh_chaturthi: 'श्रीगणेश का मध्याह्न जन्म।',
  vijayadashami: 'दशमी अपराह्न में व्याप्त हो; श्रवण नक्षत्र को प्राथमिकता है।',
  karva_chauth: 'चतुर्थी चन्द्रोदय में व्याप्त होनी चाहिए।',
  dhanteras: 'सायंकाल (प्रदोष) में त्रयोदशी व्याप्त होनी चाहिए।',
  diwali: 'दीपावली प्रदोष काल पर आधारित है, इसलिए कुछ वर्षों में उस दिन सूर्योदय की तिथि चतुर्दशी होती है।',
  maha_shivaratri: 'शिव का मध्यरात्रि जन्म — चतुर्दशी निशीथ काल में व्याप्त होनी चाहिए।',
  holika_dahan: 'सायंकाल (प्रदोष) में पूर्णिमा व्याप्त हो; भद्रा अधिक देर रहे तो बाधक होती है।',
  holi: 'होलिका दहन के अगले दिन।',
  makara_sankranti: 'सूर्य का निरयन मकर में प्रवेश। संक्रमण का दिन पर्व है, यदि संक्रमण सूर्यास्त के बाद हो तो अगला दिन।',
  pongal: 'तमिल फसल उत्सव, मकर संक्रान्ति के दिन मनाया जाता है।',
  lohri: 'मकर संक्रान्ति की पूर्व सन्ध्या।',
  onam: 'चिंगम सौर मास में मध्याह्न के समय तिरुवोणम नक्षत्र।',
  ekadashi: 'दोनों पक्षों की ग्यारहवीं तिथि। स्मार्त परम्परा में पूर्वाह्न में व्याप्त एकादशी (पूर्वविद्धा) मानी जाती है।',
}
