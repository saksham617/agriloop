// Short tap-to-choose questions for each kind of account (key: `q.*` for text).
// The allowed keys and choices must match valid_answers() in migration 0007.
// Kannada and Hindi are first drafts: a native speaker must check them before launch.

export type Answers = Partial<Record<QuestionKey, string | string[]>>
export type QuestionKey =
  | 'crops' | 'land' | 'waste_now' | 'contact'
  | 'buy_crops' | 'monthly' | 'problem'
  | 'products' | 'priority'

export type Question = { key: QuestionKey; multi: boolean; options: string[] }

const CROPS = ['ARECA', 'COCONUT', 'PADDY', 'SUGARCANE', 'WHEAT', 'MAIZE', 'OTHER']

export const QUESTIONS: Record<'farmer' | 'processor' | 'enterprise', Question[]> = {
  farmer: [
    { key: 'crops', multi: true, options: CROPS },
    { key: 'land', multi: false, options: ['lt2', '2to5', '5to10', 'gt10'] },
    { key: 'waste_now', multi: true, options: ['burn', 'leave', 'own_use', 'give', 'sell'] },
    { key: 'contact', multi: false, options: ['call', 'whatsapp', 'village'] },
  ],
  processor: [
    { key: 'buy_crops', multi: true, options: CROPS },
    { key: 'monthly', multi: false, options: ['lt1', '1to10', '10to50', 'gt50'] },
    { key: 'problem', multi: true, options: ['unsteady', 'quality', 'transport', 'price'] },
  ],
  enterprise: [
    { key: 'products', multi: true, options: ['plates', 'fodder', 'cocopeat', 'pellets', 'other'] },
    { key: 'priority', multi: false, options: ['price', 'steady', 'origin', 'eco'] },
  ],
}

export const ALL_QUESTIONS: Question[] = [...QUESTIONS.farmer, ...QUESTIONS.processor, ...QUESTIONS.enterprise]

/** Drop empty answers so the database gets only what was tapped. */
export function cleanAnswers(a: Answers): Answers {
  return Object.fromEntries(Object.entries(a).filter(([, v]) => (Array.isArray(v) ? v.length > 0 : !!v)))
}

const crops = {
  en: { ARECA: 'Areca (supari)', COCONUT: 'Coconut', PADDY: 'Paddy', SUGARCANE: 'Sugarcane', WHEAT: 'Wheat', MAIZE: 'Maize', OTHER: 'Other' },
  kn: { ARECA: 'ಅಡಿಕೆ', COCONUT: 'ತೆಂಗು', PADDY: 'ಭತ್ತ', SUGARCANE: 'ಕಬ್ಬು', WHEAT: 'ಗೋಧಿ', MAIZE: 'ಮೆಕ್ಕೆಜೋಳ', OTHER: 'ಇತರೆ' },
  hi: { ARECA: 'सुपारी', COCONUT: 'नारियल', PADDY: 'धान', SUGARCANE: 'गन्ना', WHEAT: 'गेहूँ', MAIZE: 'मक्का', OTHER: 'अन्य' },
}

export const QUESTION_TEXT = {
  en: {
    title: 'A few quick questions',
    intro: 'Optional. Tap your answers. This helps us find the right buyers and sellers for you.',
    helpTitle: 'Help us – 1 minute',
    multiHint: 'Tap all that fit',
    save: 'Save answers',
    skip: 'Skip',
    saving: 'Saving…',
    saved: 'Thank you!',
    error: 'Could not save. Please try again.',
    labels: {
      crops: 'Which crops do you grow?',
      land: 'How much land?',
      waste_now: 'What happens to the crop waste today?',
      contact: 'How should we contact you?',
      buy_crops: 'Which crop waste do you buy or want?',
      monthly: 'About how much each month?',
      problem: 'Biggest problem in getting it?',
      products: 'Which products do you want?',
      priority: 'What matters most to you?',
    },
    options: {
      crops: crops.en,
      buy_crops: crops.en,
      land: { lt2: 'Under 2 acres', '2to5': '2–5 acres', '5to10': '5–10 acres', gt10: 'Over 10 acres' },
      waste_now: { burn: 'Burned', leave: 'Left in the field', own_use: 'Used at home (fodder, fuel)', give: 'Given away free', sell: 'Sold' },
      contact: { call: 'Phone call', whatsapp: 'WhatsApp', village: 'Through someone in the village' },
      monthly: { lt1: 'Under 1 tonne', '1to10': '1–10 tonnes', '10to50': '10–50 tonnes', gt50: 'Over 50 tonnes' },
      problem: { unsteady: 'Supply is not steady', quality: 'Poor quality', transport: 'Transport', price: 'Price' },
      products: { plates: 'Areca leaf plates', fodder: 'Fodder', cocopeat: 'Cocopeat', pellets: 'Biomass pellets', other: 'Other' },
      priority: { price: 'Price', steady: 'Steady supply', origin: 'Proof of where it came from', eco: 'Eco certificate' },
    },
  },
  kn: {
    title: 'ಕೆಲವು ಸಣ್ಣ ಪ್ರಶ್ನೆಗಳು',
    intro: 'ಕಡ್ಡಾಯವಲ್ಲ. ನಿಮ್ಮ ಉತ್ತರವನ್ನು ಒತ್ತಿ. ಇದರಿಂದ ನಿಮಗೆ ಸರಿಯಾದ ಖರೀದಿದಾರರು ಮತ್ತು ಮಾರಾಟಗಾರರನ್ನು ಹುಡುಕಲು ಸಹಾಯವಾಗುತ್ತದೆ.',
    helpTitle: 'ನಮಗೆ ಸಹಾಯ ಮಾಡಿ – 1 ನಿಮಿಷ',
    multiHint: 'ಸರಿಹೊಂದುವ ಎಲ್ಲವನ್ನೂ ಒತ್ತಿ',
    save: 'ಉತ್ತರ ಉಳಿಸಿ',
    skip: 'ಬಿಟ್ಟುಬಿಡಿ',
    saving: 'ಉಳಿಸಲಾಗುತ್ತಿದೆ…',
    saved: 'ಧನ್ಯವಾದಗಳು!',
    error: 'ಉಳಿಸಲು ಆಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    labels: {
      crops: 'ನೀವು ಯಾವ ಬೆಳೆ ಬೆಳೆಯುತ್ತೀರಿ?',
      land: 'ಎಷ್ಟು ಜಮೀನು?',
      waste_now: 'ಇಂದು ಬೆಳೆ ತ್ಯಾಜ್ಯಕ್ಕೆ ಏನಾಗುತ್ತದೆ?',
      contact: 'ನಿಮ್ಮನ್ನು ಹೇಗೆ ಸಂಪರ್ಕಿಸಬೇಕು?',
      buy_crops: 'ನೀವು ಯಾವ ಬೆಳೆಯ ತ್ಯಾಜ್ಯ ಖರೀದಿಸುತ್ತೀರಿ ಅಥವಾ ಬೇಕು?',
      monthly: 'ತಿಂಗಳಿಗೆ ಸುಮಾರು ಎಷ್ಟು?',
      problem: 'ಅದನ್ನು ಪಡೆಯುವಲ್ಲಿ ದೊಡ್ಡ ಸಮಸ್ಯೆ ಯಾವುದು?',
      products: 'ನಿಮಗೆ ಯಾವ ಉತ್ಪನ್ನಗಳು ಬೇಕು?',
      priority: 'ನಿಮಗೆ ಯಾವುದು ಹೆಚ್ಚು ಮುಖ್ಯ?',
    },
    options: {
      crops: crops.kn,
      buy_crops: crops.kn,
      land: { lt2: '2 ಎಕರೆಗಿಂತ ಕಡಿಮೆ', '2to5': '2–5 ಎಕರೆ', '5to10': '5–10 ಎಕರೆ', gt10: '10 ಎಕರೆಗಿಂತ ಹೆಚ್ಚು' },
      waste_now: { burn: 'ಸುಡಲಾಗುತ್ತದೆ', leave: 'ಹೊಲದಲ್ಲೇ ಬಿಡುತ್ತೇವೆ', own_use: 'ಮನೆಯಲ್ಲಿ ಬಳಕೆ (ಮೇವು, ಉರುವಲು)', give: 'ಉಚಿತವಾಗಿ ಕೊಡುತ್ತೇವೆ', sell: 'ಮಾರುತ್ತೇವೆ' },
      contact: { call: 'ಫೋನ್ ಕರೆ', whatsapp: 'ವಾಟ್ಸಾಪ್', village: 'ಊರಿನ ಯಾರಾದರೂ ಮೂಲಕ' },
      monthly: { lt1: '1 ಟನ್‌ಗಿಂತ ಕಡಿಮೆ', '1to10': '1–10 ಟನ್', '10to50': '10–50 ಟನ್', gt50: '50 ಟನ್‌ಗಿಂತ ಹೆಚ್ಚು' },
      problem: { unsteady: 'ಪೂರೈಕೆ ನಿಯಮಿತವಾಗಿಲ್ಲ', quality: 'ಗುಣಮಟ್ಟ ಕಳಪೆ', transport: 'ಸಾಗಣೆ', price: 'ಬೆಲೆ' },
      products: { plates: 'ಅಡಿಕೆ ಹಾಳೆ ತಟ್ಟೆ', fodder: 'ಮೇವು', cocopeat: 'ಕೊಕೊಪೀಟ್', pellets: 'ಬಯೋಮಾಸ್ ಪೆಲೆಟ್', other: 'ಇತರೆ' },
      priority: { price: 'ಬೆಲೆ', steady: 'ನಿಯಮಿತ ಪೂರೈಕೆ', origin: 'ಎಲ್ಲಿಂದ ಬಂತು ಎಂಬ ಪುರಾವೆ', eco: 'ಪರಿಸರ ಪ್ರಮಾಣಪತ್ರ' },
    },
  },
  hi: {
    title: 'कुछ छोटे सवाल',
    intro: 'ज़रूरी नहीं। अपने जवाब पर टैप करें। इससे हम आपके लिए सही खरीदार और विक्रेता ढूँढ पाते हैं।',
    helpTitle: 'हमारी मदद करें – 1 मिनट',
    multiHint: 'जो भी सही हों, सब पर टैप करें',
    save: 'जवाब सेव करें',
    skip: 'छोड़ें',
    saving: 'सेव हो रहा है…',
    saved: 'धन्यवाद!',
    error: 'सेव नहीं हुआ। फिर से कोशिश करें।',
    labels: {
      crops: 'आप कौन-सी फसलें उगाते हैं?',
      land: 'कितनी ज़मीन है?',
      waste_now: 'आज फसल के कचरे का क्या होता है?',
      contact: 'हम आपसे कैसे संपर्क करें?',
      buy_crops: 'आप किस फसल का कचरा खरीदते हैं या चाहते हैं?',
      monthly: 'हर महीने लगभग कितना?',
      problem: 'इसे पाने में सबसे बड़ी परेशानी?',
      products: 'आपको कौन-से उत्पाद चाहिए?',
      priority: 'आपके लिए सबसे ज़रूरी क्या है?',
    },
    options: {
      crops: crops.hi,
      buy_crops: crops.hi,
      land: { lt2: '2 एकड़ से कम', '2to5': '2–5 एकड़', '5to10': '5–10 एकड़', gt10: '10 एकड़ से ज़्यादा' },
      waste_now: { burn: 'जलाया जाता है', leave: 'खेत में छोड़ देते हैं', own_use: 'घर में इस्तेमाल (चारा, ईंधन)', give: 'मुफ़्त दे देते हैं', sell: 'बेच देते हैं' },
      contact: { call: 'फ़ोन कॉल', whatsapp: 'WhatsApp', village: 'गाँव के किसी व्यक्ति के ज़रिए' },
      monthly: { lt1: '1 टन से कम', '1to10': '1–10 टन', '10to50': '10–50 टन', gt50: '50 टन से ज़्यादा' },
      problem: { unsteady: 'सप्लाई नियमित नहीं', quality: 'क्वालिटी खराब', transport: 'ढुलाई', price: 'दाम' },
      products: { plates: 'सुपारी पत्ती की प्लेट', fodder: 'चारा', cocopeat: 'कोकोपीट', pellets: 'बायोमास पेलेट', other: 'अन्य' },
      priority: { price: 'दाम', steady: 'नियमित सप्लाई', origin: 'कहाँ से आया, इसका सबूत', eco: 'पर्यावरण प्रमाणपत्र' },
    },
  },
}

/** English text by dotted key (e.g. 'options.land.lt2'), for the English-only admin pages. */
export function englishText(key: string): string {
  let v: unknown = QUESTION_TEXT.en
  for (const part of key.split('.')) v = (v as Record<string, unknown> | undefined)?.[part]
  return typeof v === 'string' ? v : key
}
