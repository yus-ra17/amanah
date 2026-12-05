/**
 * The Amanah shop front: what anyone else sees.
 * Typing the item's price adds it to the cart. Typing her PIN opens the safety space.
 *
 * Every language other than English and Amharic is a first draft and must be
 * checked by a native speaker before launch. Sidama shows the Amharic text for now.
 */
import { langInfo, type ShopLang, type UiLang } from '@/lib/i18n/languages';

export type ShopText = {
  pick: string; sub: string; sample: string; birr: string;
  ask: string; add: string; added: string; mismatch: string; close: string; cart: string; empty: string;
  total: string; checkout: string; soon: string;
  botBtn: string; botTitle: string; hi: string; item: string; addedBot: string; again: string;
  noMic: string; listening: string; ph: string; back: string; remove: string; language: string;
  heroTitle: string; heroSub: string; shopNow: string; featured: string; voiceHelp: string;
  all: string; cDress: string; cBeauty: string; cScarf: string;
  items: string[];
};

export const SHOP: Record<UiLang, ShopText> = {
  en: {
    pick: 'Pick one', sub: 'Tap an item to see it.', sample: 'Sample prices', birr: 'birr',
    ask: 'Type the price to add it to your cart', add: 'Add to cart', added: 'Added to your cart',
    mismatch: 'Please type the price shown: {p}', close: 'Close', cart: 'Your cart', empty: 'Your cart is empty.',
    total: 'Total', checkout: 'Checkout', soon: 'Checkout opens when the shop launches.',
    botBtn: 'Ask Amanah', botTitle: 'Amanah shop assistant',
    hi: 'Hi! I can read the items for you. Say or type 1, 2 or 3.',
    item: '{n}: {name}, {p} birr. To add it, say or type the price.',
    addedBot: 'Added to your cart. Anything else? Say 1, 2 or 3.',
    again: "Sorry, I didn't get that. Say 1, 2 or 3.",
    noMic: 'Voice typing is not available here. Please type instead.',
    listening: 'Listening…', ph: 'Type here', back: 'Back', remove: 'Remove', language: 'Language',
    heroTitle: 'Dresses, beauty and scarves, made with care', heroSub: 'Pick something you love. Pay when the shop opens.',
    shopNow: 'Shop now', featured: 'Featured', voiceHelp: 'Voice help', all: 'All', cDress: 'Dresses', cBeauty: 'Beauty', cScarf: 'Scarves',
    items: ['Habesha kemis', 'Lipstick and kohl set', 'Netela scarf'],
  },
  am: {
    pick: 'አንዱን ምረጪ', sub: 'ለማየት እቃውን ንኪ።', sample: 'የናሙና ዋጋዎች', birr: 'ብር',
    ask: 'ወደ ጋሪሽ ለመጨመር ዋጋውን ጻፊ', add: 'ወደ ጋሪ ጨምሪ', added: 'ወደ ጋሪሽ ተጨምሯል',
    mismatch: 'እባክሽ የሚታየውን ዋጋ ጻፊ፦ {p}', close: 'ዝጊ', cart: 'ጋሪሽ', empty: 'ጋሪሽ ባዶ ነው።',
    total: 'ድምር', checkout: 'ክፍያ', soon: 'ክፍያ ሱቁ ሲከፈት ይጀምራል።',
    botBtn: 'አማናህን ጠይቂ', botTitle: 'የአማናህ ረዳት',
    hi: 'ሰላም! እቃዎቹን ላነብልሽ እችላለሁ። 1፣ 2 ወይም 3 በይ ወይም ጻፊ።',
    item: '{n}፦ {name}፣ {p} ብር። ለመጨመር ዋጋውን በይ ወይም ጻፊ።',
    addedBot: 'ወደ ጋሪሽ ተጨምሯል። ሌላ? 1፣ 2 ወይም 3 በይ።',
    again: 'ይቅርታ፣ አልገባኝም። 1፣ 2 ወይም 3 በይ።',
    noMic: 'የድምፅ መጻፊያ እዚህ የለም። እባክሽ ጻፊ።',
    listening: 'እያዳመጥኩ ነው…', ph: 'እዚህ ጻፊ', back: 'ተመለሺ', remove: 'አስወግጂ', language: 'ቋንቋ',
    heroTitle: 'በፍቅር የተሰሩ ቀሚሶች፣ የውበት ምርቶችና ነጠላዎች', heroSub: 'የወደድሽውን ምረጪ። ሱቁ ሲከፈት ትከፍያለሽ።',
    shopNow: 'አሁን ግዢ', featured: 'ተመራጮች', voiceHelp: 'የድምፅ እርዳታ', all: 'ሁሉም', cDress: 'ቀሚሶች', cBeauty: 'ውበት', cScarf: 'ነጠላዎች',
    items: ['የሀበሻ ቀሚስ', 'የከንፈር ቀለምና ኩል', 'ነጠላ'],
  },
  om: {
    pick: 'Tokko filadhu', sub: 'Ilaaluuf meeshaa tuqi.', sample: 'Gatii fakkeenyaa', birr: 'birrii',
    ask: 'Gaariitti dabaluuf gatii barreessi', add: 'Gaariitti dabali', added: 'Gaarii keetti dabalameera',
    mismatch: 'Maaloo gatii mul’atu barreessi: {p}', close: 'Cufi', cart: 'Gaarii kee', empty: 'Gaariin kee duwwaadha.',
    total: 'Walii gala', checkout: 'Kaffaltii', soon: 'Kaffaltiin yeroo suuqni banamu jalqaba.',
    botBtn: 'Amanaah gaafadhu', botTitle: 'Gargaaraa suuqii Amanaah',
    hi: 'Akkam! Meeshaalee sif dubbisuu nan danda’a. 1, 2 ykn 3 jedhi ykn barreessi.',
    item: '{n}: {name}, birrii {p}. Dabaluuf gatii jedhi ykn barreessi.',
    addedBot: 'Gaarii keetti dabalameera. Kan biraa? 1, 2 ykn 3 jedhi.',
    again: 'Dhiifama, hin hubanne. 1, 2 ykn 3 jedhi.',
    noMic: 'Sagaleedhaan barreessuun asitti hin jiru. Maaloo barreessi.',
    listening: 'Dhaggeeffachaa jira…', ph: 'Asitti barreessi', back: 'Deebi’i', remove: 'Haqi', language: 'Afaan',
    heroTitle: 'Uffata, miidhagina fi shaashii, of eeggannoodhaan hojjetame', heroSub: 'Waan jaallattu filadhu. Suuqni yeroo banamu kaffali.',
    shopNow: 'Amma bitadhu', featured: 'Filatamoo', voiceHelp: 'Gargaarsa sagalee', all: 'Hunda', cDress: 'Uffata', cBeauty: 'Miidhagina', cScarf: 'Shaashii',
    items: ['Habesha kemis', 'Lipstick fi kuulii', 'Shaashii Netela'],
  },
  ti: {
    pick: 'ሓደ ምረጺ', sub: 'ንምርኣይ ነቲ ኣቕሓ ጠውቂ።', sample: 'ናይ ኣብነት ዋጋታት', birr: 'ብር',
    ask: 'ናብ ጋሪ ንምውሳኽ ዋጋ ጽሓፊ', add: 'ናብ ጋሪ ወስኺ', added: 'ናብ ጋሪ ተወሲኹ',
    mismatch: 'በጃኺ እቲ ዝርአ ዋጋ ጽሓፊ፦ {p}', close: 'ዕጸዊ', cart: 'ጋሪኺ', empty: 'ጋሪኺ ባዶ እዩ።',
    total: 'ጠቕላላ', checkout: 'ክፍሊት', soon: 'ክፍሊት እቲ ድኳን ምስ ተኸፍተ ይጅምር።',
    botBtn: 'ኣማናህ ሕተቲ', botTitle: 'ሓጋዚ ድኳን ኣማናህ',
    hi: 'ሰላም! ነቲ ኣቕሓታት ከንብበልኪ እኽእል እየ። 1፣ 2 ወይ 3 በሊ ወይ ጽሓፊ።',
    item: '{n}፦ {name}፣ {p} ብር። ንምውሳኽ ዋጋ በሊ ወይ ጽሓፊ።',
    addedBot: 'ናብ ጋሪ ተወሲኹ። ካልእ? 1፣ 2 ወይ 3 በሊ።',
    again: 'ይቅሬታ፣ ኣይተረድኣንን። 1፣ 2 ወይ 3 በሊ።',
    noMic: 'ናይ ድምጺ ምጽሓፍ ኣብዚ የለን። በጃኺ ጽሓፊ።',
    listening: 'ይሰምዕ ኣለኹ…', ph: 'ኣብዚ ጽሓፊ', back: 'ተመለሲ', remove: 'ሰርዚ', language: 'ቋንቋ',
    heroTitle: 'ብጥንቃቐ ዝተሰርሑ ቀሚስ፣ ጌጽን ነጠላን', heroSub: 'ዝፈተኺዮ ምረጺ። እቲ ድኳን ምስ ተኸፍተ ትኸፍሊ።',
    shopNow: 'ሕጂ ግዝኢ', featured: 'ዝተመርጹ', voiceHelp: 'ሓገዝ ድምጺ', all: 'ኩሉ', cDress: 'ቀሚስ', cBeauty: 'ጌጽ', cScarf: 'ነጠላ',
    items: ['ሓበሻ ቀሚስ', 'ሊፕስቲክን ኩሕልን', 'ነጠላ'],
  },
  ar: {
    pick: 'اختاري واحدًا', sub: 'المسي المنتج لعرضه.', sample: 'أسعار تجريبية', birr: 'بر',
    ask: 'اكتبي السعر لإضافته إلى السلة', add: 'أضيفي إلى السلة', added: 'تمت الإضافة إلى السلة',
    mismatch: 'من فضلك اكتبي السعر الظاهر: {p}', close: 'إغلاق', cart: 'سلتك', empty: 'سلتك فارغة.',
    total: 'المجموع', checkout: 'الدفع', soon: 'سيبدأ الدفع عند افتتاح المتجر.',
    botBtn: 'اسألي أمانة', botTitle: 'مساعد متجر أمانة',
    hi: 'مرحبًا! يمكنني قراءة المنتجات لك. قولي أو اكتبي 1 أو 2 أو 3.',
    item: '{n}: {name}، {p} بر. للإضافة قولي السعر أو اكتبيه.',
    addedBot: 'تمت الإضافة إلى السلة. هل تريدين شيئًا آخر؟ قولي 1 أو 2 أو 3.',
    again: 'عذرًا، لم أفهم. قولي 1 أو 2 أو 3.',
    noMic: 'الكتابة الصوتية غير متاحة هنا. من فضلك اكتبي.',
    listening: 'أستمع…', ph: 'اكتبي هنا', back: 'رجوع', remove: 'حذف', language: 'اللغة',
    heroTitle: 'فساتين وجمال وأوشحة، صُنعت بعناية', heroSub: 'اختاري ما تحبينه. الدفع عند افتتاح المتجر.',
    shopNow: 'تسوقي الآن', featured: 'مميز', voiceHelp: 'مساعدة صوتية', all: 'الكل', cDress: 'فساتين', cBeauty: 'جمال', cScarf: 'أوشحة',
    items: ['فستان حبشي', 'طقم أحمر شفاه وكحل', 'شال نتيلا'],
  },
  so: {
    pick: 'Dooro mid', sub: 'Taabo alaabta si aad u aragto.', sample: 'Qiimo tusaale ah', birr: 'birr',
    ask: 'Qor qiimaha si aad ugu darto gaadhiga', add: 'Ku dar gaadhiga', added: 'Waxaa lagu daray gaadhigaaga',
    mismatch: 'Fadlan qor qiimaha muuqda: {p}', close: 'Xir', cart: 'Gaadhigaaga', empty: 'Gaadhigaagu waa madhan yahay.',
    total: 'Wadarta', checkout: 'Bixinta', soon: 'Bixintu way furmi doontaa marka dukaanku furmo.',
    botBtn: 'Weydii Amanah', botTitle: 'Caawiyaha dukaanka Amanah',
    hi: 'Salaan! Waan kuu akhrin karaa alaabta. Dheh ama qor 1, 2 ama 3.',
    item: '{n}: {name}, {p} birr. Si aad ugu darto, dheh ama qor qiimaha.',
    addedBot: 'Waxaa lagu daray gaadhigaaga. Wax kale? Dheh 1, 2 ama 3.',
    again: 'Raali ahow, ma fahmin. Dheh 1, 2 ama 3.',
    noMic: 'Qoritaanka codka halkan ma shaqeeyo. Fadlan qor.',
    listening: 'Waan dhegaysanayaa…', ph: 'Halkan qor', back: 'Dib', remove: 'Ka saar', language: 'Luqad',
    heroTitle: 'Dhar, quruxda iyo shaashyo, si taxadar leh loo sameeyay', heroSub: 'Dooro waxaad jeceshahay. Bixi marka dukaanku furmo.',
    shopNow: 'Hadda iibso', featured: 'La doortay', voiceHelp: 'Caawimo cod', all: 'Dhammaan', cDress: 'Dhar', cBeauty: 'Quruxda', cScarf: 'Shaashyo',
    items: ['Dharka Habesha', 'Lipstick iyo kuul', 'Shaashka Netela'],
  },
};

/** The shop text for a language (Sidama falls back to Amharic). */
export const shopText = (lang: ShopLang): ShopText => SHOP[langInfo(lang).ui];

export type ShopKey = Exclude<keyof ShopText, 'items'>;

export type ShopItem = { price: number; cat: 'dress' | 'beauty' | 'scarf'; bg: string; svg: string };

export const SHOP_ITEMS: ShopItem[] = [
  {
    price: 4800,
    cat: 'dress',
    bg: '#fbe9ef',
    svg: '<svg viewBox="0 0 100 124" aria-hidden="true"><path d="M38 6h24l7 16-9 8 16 76H24l16-76-9-8z" fill="#fff" stroke="#e7cfd8"/><path d="M26 98h48" stroke="#c2185b" stroke-width="6"/><path d="M28 90h44" stroke="#c2185b" stroke-width="2" stroke-dasharray="4 3"/><path d="M45 8l5 14 5-14" fill="none" stroke="#c2185b" stroke-width="2.5"/></svg>',
  },
  {
    price: 850,
    cat: 'beauty',
    bg: '#fde7e2',
    svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="30" width="16" height="28" rx="3" fill="#1d1b1e"/><rect x="12" y="16" width="12" height="16" rx="2" fill="#d4af37"/><path d="M13 16l5-10 5 10z" fill="#c2185b"/><rect x="36" y="14" width="9" height="44" rx="4" fill="#3b2a24"/><rect x="36" y="8" width="9" height="10" rx="4" fill="#d4af37"/><circle cx="54" cy="44" r="8" fill="#f4c7b8"/></svg>',
  },
  {
    price: 900,
    cat: 'scarf',
    bg: '#fff6d6',
    svg: '<svg viewBox="0 0 80 64" aria-hidden="true"><path d="M6 14c20-10 48-10 68 0v34c-20 10-48 10-68 0z" fill="#fffaf0" stroke="#e4d6a8" stroke-width="2"/><path d="M6 44c20 10 48 10 68 0" stroke="#c9a227" stroke-width="5" fill="none"/><path d="M8 38c20 9 44 9 64 0" stroke="#c9a227" stroke-width="1.5" stroke-dasharray="3 3" fill="none"/></svg>',
  },
];

export const SHOP_PRICES = SHOP_ITEMS.map((i) => i.price);

export const formatBirr = (n: number) => n.toLocaleString('en-US');
