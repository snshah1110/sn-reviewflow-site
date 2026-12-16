// Text for everything a customer sees. Front language and review language are separate:
//   FRONT = languages of the page itself (signs, questions, buttons)
//   LANGS = languages the review text can be written in (one phrases/<code>.json file each)
export const FRONT = [
  { code: 'en', label: 'English' },
  { code: 'gu', label: 'ગુજરાતી' },
];
export const LANGS = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिंदी' },
  { code: 'hinglish', label: 'Hinglish' },
];
/** Review language offered first for each front language (the customer can change it with one tap). */
export const DRAFT_FOR = { en: 'en', gu: 'hi' };

export const UI = {
  en: {
    chooseLang: 'Choose your language',
    welcomeDefault: 'Thank you for visiting. Please tell us about your experience.',
    back: 'Back',
    ratingTitle: 'How was your experience?', tapStar: 'Tap a star',
    skipRating: 'Continue without stars',
    svcTitle: { service: 'Which service did you take?', product: 'What did you buy?' },
    topicsTitle: 'What was good, what was not?',
    tapHint: 'Optional. Each tap is added to your review above.',
    good: 'Good', okay: 'Okay', poor: 'Poor',
    cat: { product: 'Product quality', service: 'Service', staff: 'Staff behaviour', cleanliness: 'Cleanliness', value: 'Price & value', speed: 'Speed / waiting time', communication: 'Communication', ambience: 'Ambience', expertise: 'Knowledge & advice' },
    outOf: n => `${n} out of 5`, noRating: 'No star rating', stamp: 'Thank you',
    reviewTitle: 'Your review', language: 'Review language',
    reviewHint: 'Change anything you like, or write your own.',
    emptyPh: 'Tap your choices below, write in your own words, or leave this empty to give only stars.',
    regen: 'New wording', clear: 'Clear text',
    typed: 'You changed the text yourself, so your taps no longer change it. “New wording” writes it again from your choices.',
    own: 'This is my own experience. The text is copied: on Google tap your stars, paste it and tap Post.', ownNoText: 'On Google, tap your stars and then Post.',
    post: 'Post on Google',
    googleTitle: 'Last step on Google',
    steps: ['Tap your stars.', 'Press and hold the text box, then tap Paste.', 'Tap Post.'],
    stepsNoText: ['Tap your stars.', 'Tap Post.'],
    copy: 'Copy again', copied: 'Copied', openAgain: 'Open Google',
    thanksDefault: 'Thank you for your rating and review.',
    notFound: 'This review page is not available.',
    paused: 'This review page is temporarily unavailable. Thank you for visiting.',
    privacy: 'No login. We do not ask for your name, phone or email.',
  },
  gu: {
    chooseLang: 'ભાષા પસંદ કરો',
    welcomeDefault: 'પધારવા બદલ આભાર. તમારો અનુભવ જણાવશો.',
    back: 'પાછળ',
    ratingTitle: 'તમારો અનુભવ કેવો રહ્યો?', tapStar: 'સ્ટાર પસંદ કરો',
    skipRating: 'સ્ટાર વગર આગળ વધો',
    svcTitle: { service: 'તમે કઈ સેવા લીધી?', product: 'તમે શું ખરીદ્યું?' },
    topicsTitle: 'શું સારું લાગ્યું, શું નહીં?',
    tapHint: 'મરજિયાત. તમે જે પસંદ કરશો તે ઉપરના રિવ્યૂમાં ઉમેરાશે.',
    good: 'સારું', okay: 'ઠીક', poor: 'ખરાબ',
    cat: { product: 'પ્રોડક્ટની ક્વોલિટી', service: 'સર્વિસ', staff: 'સ્ટાફનું વર્તન', cleanliness: 'સ્વચ્છતા', value: 'ભાવ અને વળતર', speed: 'ઝડપ / રાહ જોવાનો સમય', communication: 'વાતચીત', ambience: 'વાતાવરણ', expertise: 'જાણકારી અને સલાહ' },
    outOf: n => `5 માંથી ${n}`, noRating: 'સ્ટાર આપ્યા નથી', stamp: 'આભાર',
    reviewTitle: 'તમારો રિવ્યૂ', language: 'રિવ્યૂની ભાષા',
    reviewHint: 'જે ઇચ્છો તે બદલી શકો છો અથવા જાતે લખી શકો છો.',
    emptyPh: 'નીચેથી પસંદ કરો, તમારા શબ્દોમાં લખો, અથવા ફક્ત સ્ટાર આપવા માટે ખાલી રાખો.',
    regen: 'નવા શબ્દો', clear: 'લખાણ કાઢી નાખો',
    typed: 'તમે લખાણ જાતે બદલ્યું છે, તેથી હવે પસંદગીથી તે બદલાશે નહીં. “નવા શબ્દો” દબાવશો તો પસંદગી પરથી ફરી લખાશે.',
    own: 'આ મારો પોતાનો અનુભવ છે. લખાણ કૉપિ થશે: Google પર સ્ટાર પસંદ કરો, પેસ્ટ કરો અને Post દબાવો.', ownNoText: 'Google પર સ્ટાર પસંદ કરીને Post દબાવો.',
    post: 'Google પર પોસ્ટ કરો',
    googleTitle: 'Google પર છેલ્લું પગલું',
    steps: ['સ્ટાર પસંદ કરો.', 'લખવાની જગ્યા દબાવી રાખો અને Paste કરો.', 'Post દબાવો.'],
    stepsNoText: ['સ્ટાર પસંદ કરો.', 'Post દબાવો.'],
    copy: 'ફરી કૉપિ કરો', copied: 'કૉપિ થઈ ગયું', openAgain: 'Google ખોલો',
    thanksDefault: 'તમારા રેટિંગ અને રિવ્યૂ બદલ આભાર.',
    notFound: 'આ રિવ્યૂ પેજ ઉપલબ્ધ નથી.',
    paused: 'આ રિવ્યૂ પેજ હાલ ઉપલબ્ધ નથી. પધારવા બદલ આભાર.',
    privacy: 'લૉગિન નહીં. નામ, ફોન કે ઇમેઇલ માંગતા નથી.',
  },
};
