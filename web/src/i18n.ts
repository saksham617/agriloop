import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { AUTH_TEXT } from './i18n-auth'
import { MARKET_TEXT } from './i18n-market'
import { MATCH_TEXT, SHOP_TEXT } from './i18n-match'

// UI text in English, Kannada and Hindi.
// Kannada and Hindi are first drafts: a native speaker must check them before launch.
// To add a language: copy the `en` block, translate the values, add it to `resources` and LANGUAGES.

const en = {
  nav: { home: 'Home', knowledge: 'Farm waste guide', news: 'News', about: 'About', login: 'Log in / Register' },
  hero: {
    title: 'Farm waste is not waste.',
    subtitle:
      'AgriLoop collects crop waste from farmers, grades it, transports it and delivers it to small factories and companies that turn it into useful products – and pays farmers fairly and fast.',
    ctaFarmer: 'I am a farmer',
    ctaBuyer: 'I want to buy',
    pilot: 'Now piloting: areca (supari) leaf sheaths from Gubbi taluk, Tumakuru.',
    next: 'Next region: paddy straw and sugarcane leaves around Panipat, Haryana. Talking to farmers and baler owners now.',
  },
  chain: {
    title: 'How it works',
    farmer: 'Farmer',
    farmerText: 'Lists waste with a photo. Our field team helps.',
    collect: 'Collection',
    collectText: 'We grade it A / B / C and bundle it.',
    transport: 'Transport',
    transportText: 'We hire local vehicles per trip and track every load.',
    processor: 'Factory',
    processorText: 'Turns it into plates, fodder, cocopeat…',
    buyer: 'Buyer',
    buyerText: 'Companies buy finished products, with a full record of origin.',
  },
  promise: {
    title: 'Our promises',
    p1: 'Farmers see the agreed price before pickup, and every payment is recorded.',
    p2: 'Every batch is traced from farm to product.',
    p3: 'We earn by being efficient – full trucks, less spoilage – not by paying farmers less.',
  },
  home: {
    wasteTitle: 'Farm waste around Bengaluru',
    wasteIntro: 'What is produced, where, when, and what happens to it today.',
    seeAll: 'Open the full guide',
    seasonsTitle: 'When to collect (month by month)',
    productsTitle: 'What waste becomes',
  },
  labels: {
    where: 'Where',
    when: 'Season',
    amount: 'How much',
    now: 'Used today for',
    burned: 'Burned or dumped?',
    value: 'Value',
    sources: 'Sources',
    confidence: 'Confidence',
    from: 'Made from',
    process: 'Process',
    cost: 'Start-up cost',
    buyers: 'Who buys',
    status: 'Status',
    good: 'Good',
    fair: 'Fair',
    poor: 'Poor',
    focus: 'Our focus',
  },
  tags: {
    note: 'How to read our numbers',
    FACT: 'FACT – from a published source (year shown)',
    ESTIMATE: 'ESTIMATE – calculated by us from sources',
    ASSUMPTION: 'ASSUMPTION – a reasonable guess we still need to check',
    HYPOTHESIS: 'HYPOTHESIS – needs testing in the field',
    OLD: 'OLD – data more than 5 years old',
    disclaimer:
      'Sources were gathered in October 2026. Many are news reports or price signals; check the original before making money decisions.',
  },
  news: {
    latest: 'Latest news',
    background: 'Background reading',
    backgroundIntro: 'Key articles behind our research, with why each one matters to us.',
    updated: 'Updated',
    autoNote: 'Collected automatically every day from publishers’ own news feeds. We show the headline and link only – read the full story on the publisher’s site.',
    all: 'All news',
    allTopics: 'All topics',
    local: 'Karnataka',
    why: 'Why it matters',
    none: 'No matching news in the last few weeks yet – check back soon.',
    title: 'News',
    empty: 'No news yet. Our team adds real articles about crop waste, farmers and the circular economy, with a link to the original.',
  },
  about: {
    title: 'About AgriLoop',
    p1: 'AgriLoop is a student-led startup from RV College of Engineering, Bengaluru.',
    p2: 'We are starting small: one waste (areca leaf sheaths), a few farms in Gubbi taluk, and a few buyers. We measure real costs and prices before we grow.',
    p3: 'Next: coconut husk around Tiptur. Later: paddy straw in North India.',
  },
  login: {
    title: 'Log in or register',
    soon: 'Accounts open soon. You will be able to register as:',
    farmer: 'Farmer – sell your crop waste',
    processor: 'Factory / processor – buy raw waste, sell products',
    enterprise: 'Company – buy finished products',
    contact: 'Until then, contact our team directly.',
  },
  footer: { made: 'AgriLoop · Bengaluru · student pilot', lang: 'Language' },
}

type Dict = typeof en

const kn: Dict = {
  nav: { home: 'ಮುಖಪುಟ', knowledge: 'ಕೃಷಿ ತ್ಯಾಜ್ಯ ಮಾರ್ಗದರ್ಶಿ', news: 'ಸುದ್ದಿ', about: 'ನಮ್ಮ ಬಗ್ಗೆ', login: 'ಲಾಗಿನ್ / ನೋಂದಣಿ' },
  hero: {
    title: 'ಕೃಷಿ ತ್ಯಾಜ್ಯ ವ್ಯರ್ಥವಲ್ಲ.',
    subtitle:
      'ಅಗ್ರಿಲೂಪ್ ರೈತರಿಂದ ಬೆಳೆ ತ್ಯಾಜ್ಯವನ್ನು ಸಂಗ್ರಹಿಸಿ, ದರ್ಜೆ ಮಾಡಿ, ಸಾಗಿಸಿ, ಉಪಯುಕ್ತ ಉತ್ಪನ್ನ ಮಾಡುವ ಸಣ್ಣ ಕಾರ್ಖಾನೆಗಳು ಮತ್ತು ಕಂಪನಿಗಳಿಗೆ ತಲುಪಿಸುತ್ತದೆ – ರೈತರಿಗೆ ನ್ಯಾಯವಾಗಿ, ಬೇಗ ಹಣ ಪಾವತಿಸುತ್ತದೆ.',
    ctaFarmer: 'ನಾನು ರೈತ',
    ctaBuyer: 'ನಾನು ಖರೀದಿಸಬೇಕು',
    pilot: 'ಈಗಿನ ಪ್ರಯೋಗ: ಗುಬ್ಬಿ ತಾಲ್ಲೂಕು, ತುಮಕೂರಿನ ಅಡಿಕೆ ಹಾಳೆ.',
    next: 'ಮುಂದಿನ ಪ್ರದೇಶ: ಹರಿಯಾಣದ ಪಾಣಿಪತ್ ಸುತ್ತಮುತ್ತಲಿನ ಭತ್ತದ ಹುಲ್ಲು ಮತ್ತು ಕಬ್ಬಿನ ಸೋಗೆ. ಈಗ ರೈತರು ಮತ್ತು ಬೇಲರ್ ಮಾಲೀಕರೊಂದಿಗೆ ಮಾತುಕತೆ.',
  },
  chain: {
    title: 'ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ',
    farmer: 'ರೈತ',
    farmerText: 'ಫೋಟೋ ಜೊತೆ ತ್ಯಾಜ್ಯ ಪಟ್ಟಿ ಮಾಡುತ್ತಾರೆ. ನಮ್ಮ ತಂಡ ಸಹಾಯ ಮಾಡುತ್ತದೆ.',
    collect: 'ಸಂಗ್ರಹ',
    collectText: 'A / B / C ದರ್ಜೆ ಮಾಡಿ ಕಟ್ಟು ಕಟ್ಟುತ್ತೇವೆ.',
    transport: 'ಸಾಗಣೆ',
    transportText: 'ಪ್ರತಿ ಪ್ರಯಾಣಕ್ಕೆ ಸ್ಥಳೀಯ ವಾಹನ ಬಾಡಿಗೆಗೆ ಪಡೆದು, ಪ್ರತಿ ಲೋಡ್ ಟ್ರ್ಯಾಕ್ ಮಾಡುತ್ತೇವೆ.',
    processor: 'ಕಾರ್ಖಾನೆ',
    processorText: 'ತಟ್ಟೆ, ಮೇವು, ಕೊಕೊಪೀಟ್ ಆಗಿ ಬದಲಿಸುತ್ತದೆ…',
    buyer: 'ಖರೀದಿದಾರ',
    buyerText: 'ಕಂಪನಿಗಳು ಮೂಲದ ಸಂಪೂರ್ಣ ದಾಖಲೆಯೊಂದಿಗೆ ಉತ್ಪನ್ನ ಖರೀದಿಸುತ್ತವೆ.',
  },
  promise: {
    title: 'ನಮ್ಮ ಭರವಸೆಗಳು',
    p1: 'ಸಂಗ್ರಹಕ್ಕೆ ಮೊದಲೇ ರೈತರಿಗೆ ಒಪ್ಪಿದ ಬೆಲೆ ತಿಳಿಯುತ್ತದೆ, ಪ್ರತಿ ಪಾವತಿಯೂ ದಾಖಲಾಗುತ್ತದೆ.',
    p2: 'ಪ್ರತಿ ಬ್ಯಾಚ್ ಹೊಲದಿಂದ ಉತ್ಪನ್ನದವರೆಗೆ ದಾಖಲಾಗುತ್ತದೆ.',
    p3: 'ರೈತರಿಗೆ ಕಡಿಮೆ ಕೊಟ್ಟು ಅಲ್ಲ – ಪೂರ್ಣ ಲಾರಿ, ಕಡಿಮೆ ಹಾಳು – ದಕ್ಷತೆಯಿಂದ ಲಾಭ.',
  },
  home: {
    wasteTitle: 'ಬೆಂಗಳೂರಿನ ಸುತ್ತಮುತ್ತಲಿನ ಕೃಷಿ ತ್ಯಾಜ್ಯ',
    wasteIntro: 'ಏನು, ಎಲ್ಲಿ, ಯಾವಾಗ ಉತ್ಪತ್ತಿಯಾಗುತ್ತದೆ, ಇಂದು ಅದಕ್ಕೆ ಏನಾಗುತ್ತದೆ.',
    seeAll: 'ಪೂರ್ಣ ಮಾರ್ಗದರ್ಶಿ ನೋಡಿ',
    seasonsTitle: 'ಯಾವಾಗ ಸಂಗ್ರಹಿಸಬೇಕು (ತಿಂಗಳುವಾರು)',
    productsTitle: 'ತ್ಯಾಜ್ಯದಿಂದ ಏನಾಗುತ್ತದೆ',
  },
  labels: {
    where: 'ಎಲ್ಲಿ',
    when: 'ಋತು',
    amount: 'ಎಷ್ಟು',
    now: 'ಇಂದಿನ ಬಳಕೆ',
    burned: 'ಸುಡುತ್ತಾರಾ / ಎಸೆಯುತ್ತಾರಾ?',
    value: 'ಮೌಲ್ಯ',
    sources: 'ಮೂಲಗಳು',
    confidence: 'ವಿಶ್ವಾಸ',
    from: 'ಯಾವುದರಿಂದ',
    process: 'ಪ್ರಕ್ರಿಯೆ',
    cost: 'ಆರಂಭಿಕ ವೆಚ್ಚ',
    buyers: 'ಯಾರು ಖರೀದಿಸುತ್ತಾರೆ',
    status: 'ಸ್ಥಿತಿ',
    good: 'ಉತ್ತಮ',
    fair: 'ಪರವಾಗಿಲ್ಲ',
    poor: 'ಕಷ್ಟ',
    focus: 'ನಮ್ಮ ಗಮನ',
  },
  tags: {
    note: 'ನಮ್ಮ ಸಂಖ್ಯೆಗಳನ್ನು ಹೇಗೆ ಓದುವುದು',
    FACT: 'FACT – ಪ್ರಕಟಿತ ಮೂಲದಿಂದ (ವರ್ಷ ತೋರಿಸಲಾಗಿದೆ)',
    ESTIMATE: 'ESTIMATE – ಮೂಲಗಳಿಂದ ನಾವು ಲೆಕ್ಕ ಹಾಕಿದ್ದು',
    ASSUMPTION: 'ASSUMPTION – ಇನ್ನೂ ಪರಿಶೀಲಿಸಬೇಕಾದ ಊಹೆ',
    HYPOTHESIS: 'HYPOTHESIS – ಹೊಲದಲ್ಲಿ ಪರೀಕ್ಷಿಸಬೇಕು',
    OLD: 'OLD – 5 ವರ್ಷಕ್ಕಿಂತ ಹಳೆಯ ಮಾಹಿತಿ',
    disclaimer: 'ಮೂಲಗಳನ್ನು ಅಕ್ಟೋಬರ್ 2026ರಲ್ಲಿ ಸಂಗ್ರಹಿಸಲಾಗಿದೆ. ಹಣದ ನಿರ್ಧಾರಕ್ಕೆ ಮೊದಲು ಮೂಲವನ್ನು ಪರಿಶೀಲಿಸಿ.',
  },
  news: {
    latest: 'ಇತ್ತೀಚಿನ ಸುದ್ದಿ',
    background: 'ಹಿನ್ನೆಲೆ ಓದು',
    backgroundIntro: 'ನಮ್ಮ ಸಂಶೋಧನೆಯ ಹಿಂದಿನ ಮುಖ್ಯ ಲೇಖನಗಳು, ಪ್ರತಿಯೊಂದೂ ನಮಗೆ ಏಕೆ ಮುಖ್ಯ.',
    updated: 'ನವೀಕರಿಸಲಾಗಿದೆ',
    autoNote: 'ಪ್ರಕಾಶಕರ ಸುದ್ದಿ ಫೀಡ್‌ಗಳಿಂದ ಪ್ರತಿದಿನ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಸಂಗ್ರಹಿಸಲಾಗುತ್ತದೆ. ಪೂರ್ಣ ಸುದ್ದಿಯನ್ನು ಪ್ರಕಾಶಕರ ತಾಣದಲ್ಲಿ ಓದಿ.',
    all: 'ಎಲ್ಲಾ ಸುದ್ದಿ',
    allTopics: 'ಎಲ್ಲಾ ವಿಷಯಗಳು',
    local: 'ಕರ್ನಾಟಕ',
    why: 'ಏಕೆ ಮುಖ್ಯ',
    none: 'ಇನ್ನೂ ಹೊಂದುವ ಸುದ್ದಿ ಇಲ್ಲ – ಶೀಘ್ರದಲ್ಲಿ ನೋಡಿ.',
    title: 'ಸುದ್ದಿ',
    empty: 'ಇನ್ನೂ ಸುದ್ದಿ ಇಲ್ಲ. ನಮ್ಮ ತಂಡ ಮೂಲ ಲಿಂಕ್ ಜೊತೆ ನಿಜವಾದ ಲೇಖನಗಳನ್ನು ಸೇರಿಸುತ್ತದೆ.',
  },
  about: {
    title: 'ಅಗ್ರಿಲೂಪ್ ಬಗ್ಗೆ',
    p1: 'ಅಗ್ರಿಲೂಪ್ ಬೆಂಗಳೂರಿನ ಆರ್.ವಿ. ಎಂಜಿನಿಯರಿಂಗ್ ಕಾಲೇಜಿನ ವಿದ್ಯಾರ್ಥಿಗಳ ಸ್ಟಾರ್ಟ್‌ಅಪ್.',
    p2: 'ನಾವು ಚಿಕ್ಕದಾಗಿ ಆರಂಭಿಸುತ್ತಿದ್ದೇವೆ: ಒಂದು ತ್ಯಾಜ್ಯ (ಅಡಿಕೆ ಹಾಳೆ), ಗುಬ್ಬಿ ತಾಲ್ಲೂಕಿನ ಕೆಲವು ಹೊಲಗಳು, ಕೆಲವು ಖರೀದಿದಾರರು.',
    p3: 'ಮುಂದೆ: ತಿಪಟೂರು ಸುತ್ತಲಿನ ತೆಂಗಿನ ಸಿಪ್ಪೆ. ನಂತರ: ಉತ್ತರ ಭಾರತದ ಭತ್ತದ ಹುಲ್ಲು.',
  },
  login: {
    title: 'ಲಾಗಿನ್ ಅಥವಾ ನೋಂದಣಿ',
    soon: 'ಖಾತೆಗಳು ಶೀಘ್ರದಲ್ಲಿ. ನೀವು ಇವುಗಳಾಗಿ ನೋಂದಾಯಿಸಬಹುದು:',
    farmer: 'ರೈತ – ನಿಮ್ಮ ಬೆಳೆ ತ್ಯಾಜ್ಯ ಮಾರಿ',
    processor: 'ಕಾರ್ಖಾನೆ – ಕಚ್ಚಾ ತ್ಯಾಜ್ಯ ಖರೀದಿಸಿ, ಉತ್ಪನ್ನ ಮಾರಿ',
    enterprise: 'ಕಂಪನಿ – ಸಿದ್ಧ ಉತ್ಪನ್ನ ಖರೀದಿಸಿ',
    contact: 'ಅಲ್ಲಿಯವರೆಗೆ ನಮ್ಮ ತಂಡವನ್ನು ನೇರವಾಗಿ ಸಂಪರ್ಕಿಸಿ.',
  },
  footer: { made: 'ಅಗ್ರಿಲೂಪ್ · ಬೆಂಗಳೂರು · ವಿದ್ಯಾರ್ಥಿ ಪ್ರಯೋಗ', lang: 'ಭಾಷೆ' },
}

const hi: Dict = {
  nav: { home: 'होम', knowledge: 'कृषि अपशिष्ट गाइड', news: 'समाचार', about: 'हमारे बारे में', login: 'लॉगिन / रजिस्टर' },
  hero: {
    title: 'खेती का कचरा, कचरा नहीं है।',
    subtitle:
      'एग्रीलूप किसानों से फसल अवशेष इकट्ठा करता है, उसकी ग्रेडिंग करता है, ढुलाई करता है और उसे उपयोगी उत्पाद बनाने वाली छोटी फैक्ट्रियों व कंपनियों तक पहुँचाता है – और किसानों को उचित और जल्दी भुगतान करता है।',
    ctaFarmer: 'मैं किसान हूँ',
    ctaBuyer: 'मुझे खरीदना है',
    pilot: 'अभी का पायलट: गुब्बी तालुक, तुमकुरु की सुपारी के पेड़ की गिरी हुई पत्ती की परत (लीफ़ शीथ)।',
    next: 'अगला क्षेत्र: पानीपत, हरियाणा के आसपास धान की पराली और गन्ने की सूखी पत्तियाँ। अभी किसानों और बेलर मालिकों से बातचीत चल रही है।',
  },
  chain: {
    title: 'यह कैसे काम करता है',
    farmer: 'किसान',
    farmerText: 'फ़ोटो के साथ अपशिष्ट दर्ज करता है। हमारी टीम मदद करती है।',
    collect: 'संग्रह',
    collectText: 'हम A / B / C ग्रेड करके बंडल बनाते हैं।',
    transport: 'ढुलाई',
    transportText: 'हर ट्रिप के लिए स्थानीय वाहन किराये पर लेते हैं और हर लोड ट्रैक करते हैं।',
    processor: 'फैक्ट्री',
    processorText: 'इसे प्लेट, चारा, कोकोपीट में बदलती है…',
    buyer: 'खरीदार',
    buyerText: 'कंपनियाँ स्रोत के पूरे रिकॉर्ड के साथ तैयार उत्पाद खरीदती हैं।',
  },
  promise: {
    title: 'हमारे वादे',
    p1: 'उठान से पहले किसान को तय दाम पता होता है, और हर भुगतान का रिकॉर्ड रहता है।',
    p2: 'हर बैच का खेत से उत्पाद तक रिकॉर्ड।',
    p3: 'हम किसानों को कम देकर नहीं, कुशलता से कमाते हैं – भरे ट्रक, कम खराबी।',
  },
  home: {
    wasteTitle: 'बेंगलुरु के आसपास कृषि अपशिष्ट',
    wasteIntro: 'क्या, कहाँ, कब पैदा होता है और आज उसका क्या होता है।',
    seeAll: 'पूरी गाइड खोलें',
    seasonsTitle: 'कब इकट्ठा करें (महीनेवार)',
    productsTitle: 'अपशिष्ट से क्या बनता है',
  },
  labels: {
    where: 'कहाँ',
    when: 'मौसम',
    amount: 'कितना',
    now: 'आज उपयोग',
    burned: 'जलाया / फेंका जाता है?',
    value: 'मूल्य',
    sources: 'स्रोत',
    confidence: 'भरोसा',
    from: 'किससे बनता है',
    process: 'प्रक्रिया',
    cost: 'शुरुआती लागत',
    buyers: 'कौन खरीदता है',
    status: 'स्थिति',
    good: 'अच्छा',
    fair: 'ठीक',
    poor: 'कठिन',
    focus: 'हमारा फोकस',
  },
  tags: {
    note: 'हमारे आँकड़े कैसे पढ़ें',
    FACT: 'FACT – प्रकाशित स्रोत से (वर्ष दिया गया है)',
    ESTIMATE: 'ESTIMATE – स्रोतों से हमारी गणना',
    ASSUMPTION: 'ASSUMPTION – एक अनुमान जिसकी जाँच बाकी है',
    HYPOTHESIS: 'HYPOTHESIS – खेत में परखना ज़रूरी',
    OLD: 'OLD – 5 साल से पुराना डेटा',
    disclaimer: 'स्रोत अक्टूबर 2026 में जुटाए गए। पैसे के फ़ैसले से पहले मूल स्रोत जाँचें।',
  },
  news: {
    latest: 'ताज़ा समाचार',
    background: 'पृष्ठभूमि पठन',
    backgroundIntro: 'हमारे शोध के मुख्य लेख, और हर एक हमारे लिए क्यों मायने रखता है।',
    updated: 'अपडेट',
    autoNote: 'प्रकाशकों की अपनी न्यूज़ फ़ीड से हर दिन अपने-आप जुटाया जाता है। पूरी ख़बर प्रकाशक की साइट पर पढ़ें।',
    all: 'सभी समाचार',
    allTopics: 'सभी विषय',
    local: 'कर्नाटक',
    why: 'क्यों ज़रूरी',
    none: 'अभी कोई मिलता-जुलता समाचार नहीं – जल्द देखें।',
    title: 'समाचार',
    empty: 'अभी कोई समाचार नहीं। हमारी टीम मूल लिंक के साथ असली लेख जोड़ेगी।',
  },
  about: {
    title: 'एग्रीलूप के बारे में',
    p1: 'एग्रीलूप आर.वी. कॉलेज ऑफ इंजीनियरिंग, बेंगलुरु के छात्रों का स्टार्टअप है।',
    p2: 'हम छोटे से शुरू कर रहे हैं: एक अपशिष्ट (सुपारी की परत), गुब्बी तालुक के कुछ खेत, और कुछ खरीदार।',
    p3: 'अगला: तिपटूर के आसपास नारियल की भूसी। बाद में: उत्तर भारत में धान का पुआल।',
  },
  login: {
    title: 'लॉगिन या रजिस्टर',
    soon: 'खाते जल्द खुलेंगे। आप इस रूप में रजिस्टर कर सकेंगे:',
    farmer: 'किसान – अपना फसल अवशेष बेचें',
    processor: 'फैक्ट्री – कच्चा अपशिष्ट खरीदें, उत्पाद बेचें',
    enterprise: 'कंपनी – तैयार उत्पाद खरीदें',
    contact: 'तब तक हमारी टीम से सीधे संपर्क करें।',
  },
  footer: { made: 'एग्रीलूप · बेंगलुरु · छात्र पायलट', lang: 'भाषा' },
}

export const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
  { code: 'hi', label: 'हिन्दी' },
]

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: { ...en, auth: AUTH_TEXT.en, market: MARKET_TEXT.en, match: MATCH_TEXT.en, shop: SHOP_TEXT.en } },
    kn: { translation: { ...kn, auth: AUTH_TEXT.kn, market: MARKET_TEXT.kn, match: MATCH_TEXT.kn, shop: SHOP_TEXT.kn } },
    hi: { translation: { ...hi, auth: AUTH_TEXT.hi, market: MARKET_TEXT.hi, match: MATCH_TEXT.hi, shop: SHOP_TEXT.hi } },
  },
  lng: localStorage.getItem('lang') ?? 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

i18n.on('languageChanged', (lng) => {
  localStorage.setItem('lang', lng)
  document.documentElement.lang = lng
})

export default i18n
