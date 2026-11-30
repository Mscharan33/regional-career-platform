import { LanguageCode, LanguageOption } from '@/types/pendulum';

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    bcp47: 'en-IN',
    speechSupported: true,
    sampleCareerPhrase:
      'I completed B.Tech in Computer Science. I know Python, Java and SQL. I completed an internship in web development.',
    sampleContentPhrase:
      'I want to create a 3D animated video explaining artificial intelligence, but I do not know how to create it.',
  },
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    bcp47: 'hi-IN',
    speechSupported: true,
    sampleCareerPhrase:
      'मैंने कंप्यूटर साइंस में बीटेक किया है। मुझे Python, Java और SQL आता है और मैंने वेब डेवलपमेंट इंटर्नशिप की है।',
    sampleContentPhrase:
      'मैं आर्टिफिशियल इंटेलिजेंस को समझाने वाला एक 3D एनिमेटेड वीडियो बनाना चाहता हूँ।',
  },
  {
    code: 'te',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    bcp47: 'te-IN',
    speechSupported: true,
    sampleCareerPhrase:
      'నేను కంప్యూటర్ సైన్స్‌లో B.Tech పూర్తి చేశాను. నాకు Python, Java, SQL వచ్చు మరియు వెబ్ డెవలప్‌మెంట్ ఇంటర్న్‌షిప్ చేశాను.',
    sampleContentPhrase:
      'ఆర్టిఫిషియల్ ఇంటెలిజెన్స్ గురించి వివరించే 3D యానిమేటెడ్ వీడియో తయారు చేయాలనుకుంటున్నాను.',
  },
  {
    code: 'ta',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    bcp47: 'ta-IN',
    speechSupported: true,
    sampleCareerPhrase:
      'நான் கணினி அறிவியலில் B.Tech முடித்துள்ளேன். எனக்கு Python, Java, SQL தெரியும்.',
    sampleContentPhrase:
      'செயற்கை நுண்ணறிவை எளிமையாக விளக்கும் 3D அனிமேஷன் வீடியோ உருவாக்க விரும்புகிறேன்.',
  },
  {
    code: 'kn',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    bcp47: 'kn-IN',
    speechSupported: true,
    sampleCareerPhrase:
      'ನಾನು ಕಂಪ್ಯೂಟರ್ ಸೈನ್ಸ್‌ನಲ್ಲಿ ಬಿ.ಟೆಕ್ ಪೂರ್ಣಗೊಳಿಸಿದ್ದೇನೆ. ನನಗೆ Python, Java ಮತ್ತು SQL ಗೊತ್ತಿದೆ.',
    sampleContentPhrase:
      'ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆಯನ್ನು ವಿವರಿಸುವ 3D ಅನಿಮೇಟೆಡ್ ವೀಡಿಯೊ ರಚಿಸಲು ನಾನು ಬಯಸುತ್ತೇನೆ.',
  },
  {
    code: 'ml',
    name: 'Malayalam',
    nativeName: 'മലയാളം',
    bcp47: 'ml-IN',
    speechSupported: true,
    sampleCareerPhrase:
      'ഞാൻ കമ്പ്യൂട്ടർ സയൻസിൽ ബി.ടെക് പൂർത്തിയാക്കി. എനിക്ക് Python, Java, SQL അറിയാം.',
    sampleContentPhrase:
      'ആർട്ടിഫിഷ്യൽ ഇന്റലിജൻസ് വിശദീകരിക്കുന്ന ഒരു 3D ആനിമേറ്റഡ് വീഡിയോ നിർമ്മിക്കാൻ ഞാൻ ആഗ്രഹിക്കുന്നു.',
  },
  {
    code: 'mr',
    name: 'Marathi',
    nativeName: 'मराठी',
    bcp47: 'mr-IN',
    speechSupported: true,
    sampleCareerPhrase:
      'मी कॉम्प्युटर सायन्समध्ये बी.टेक पूर्ण केले आहे. मला Python, Java आणि SQL येते.',
    sampleContentPhrase:
      'मला आर्टिफिशियल इंटेलिजन्स समजावून सांगणारा 3D अॅनिमेटेड व्हिडिओ तयार करायचा आहे.',
  },
  {
    code: 'bn',
    name: 'Bengali',
    nativeName: 'বাংলা',
    bcp47: 'bn-IN',
    speechSupported: true,
    sampleCareerPhrase:
      'আমি কম্পিউটার সায়েন্সে বি.টেক শেষ করেছি। আমি Python, Java এবং SQL জানি।',
    sampleContentPhrase:
      'আমি কৃত্রিম বুদ্ধিমত্তা বোঝানোর জন্য একটি 3D অ্যানিমেটেড ভিডিও তৈরি করতে চাই।',
  },
  {
    code: 'gu',
    name: 'Gujarati',
    nativeName: 'ગુજરાતી',
    bcp47: 'gu-IN',
    speechSupported: true,
    sampleCareerPhrase:
      'મેં કોમ્પ્યુટર સાયન્સમાં B.Tech પૂર્ણ કર્યું છે. મને Python, Java અને SQL આવડે છે.',
    sampleContentPhrase:
      'મારે આર્ટિફિશિયલ ઇન્ટેલિજન્સ સમજાવતો 3D એનિમેટેડ વીડિયો બનાવવો છે.',
  },
  {
    code: 'pa',
    name: 'Punjabi',
    nativeName: 'ਪੰਜਾਬੀ',
    bcp47: 'pa-IN',
    speechSupported: true,
    sampleCareerPhrase:
      'ਮੈਂ ਕੰਪਿਊਟਰ ਸਾਇੰਸ ਵਿੱਚ ਬੀ.ਟੈਕ ਪੂਰੀ ਕੀਤੀ ਹੈ। ਮੈਨੂੰ Python, Java ਅਤੇ SQL ਆਉਂਦਾ ਹੈ।',
    sampleContentPhrase:
      'ਮੈਂ ਆਰਟੀਫਿਸ਼ੀਅਲ ਇੰਟੈਲੀਜੈਂਸ ਸਮਝਾਉਣ ਵਾਲੀ 3D ਐਨੀਮੇਟਡ ਵੀਡੀਓ ਬਣਾਉਣਾ ਚਾਹੁੰਦਾ ਹਾਂ।',
  },
  {
    code: 'or',
    name: 'Odia',
    nativeName: 'ଓଡ଼ିଆ',
    bcp47: 'or-IN',
    // Tried in the browser; if it rejects the language, the mic falls back to typing.
    speechSupported: true,
    sampleCareerPhrase:
      'ମୁଁ କମ୍ପ୍ୟୁଟର ସାଇନ୍ସରେ ବି.ଟେକ୍ ଶେଷ କରିଛି। ମୁଁ Python, Java ଏବଂ SQL ଜାଣେ।',
    sampleContentPhrase:
      'ମୁଁ ଆର୍ଟିଫିସିଆଲ୍ ଇଣ୍ଟେଲିଜେନ୍ସ ବୁଝାଉଥିବା ଏକ 3D ଆନିମେଟେଡ୍ ଭିଡିଓ ତିଆରି କରିବାକୁ ଚାହୁଁଛି।',
  },
  {
    code: 'as',
    name: 'Assamese',
    nativeName: 'অসমীয়া',
    bcp47: 'as-IN',
    // Tried in the browser; if it rejects the language, the mic falls back to typing.
    speechSupported: true,
    sampleCareerPhrase:
      'মই কম্পিউটাৰ চাইন্সত বি.টেক সম্পূৰ্ণ কৰিছোঁ। মই Python, Java আৰু SQL জানোঁ।',
    sampleContentPhrase:
      'মই কৃত্ৰিম বুদ্ধিমত্তা বুজোৱা এটা 3D এনিমেটেড ভিডিঅ’ বনাব বিচাৰোঁ।',
  },
  {
    code: 'ur',
    name: 'Urdu',
    nativeName: 'اردو',
    bcp47: 'ur-IN',
    speechSupported: true,
    sampleCareerPhrase:
      'میں نے کمپیوٹر سائنس میں بی ٹیک مکمل کیا ہے۔ مجھے Python، Java اور SQL آتا ہے۔',
    sampleContentPhrase:
      'میں آرٹیفیشل انٹیلی جنس سمجھانے والی ایک 3D اینیمیٹڈ ویڈیو بنانا چاہتا ہوں۔',
  },
];

export function getLanguageByCode(code: LanguageCode): LanguageOption {
  return SUPPORTED_LANGUAGES.find((l) => l.code === code) ?? SUPPORTED_LANGUAGES[0];
}

export function isBrowserSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const win = window as unknown as {
    SpeechRecognition?: unknown;
    webkitSpeechRecognition?: unknown;
  };
  return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
}
