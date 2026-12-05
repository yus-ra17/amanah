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
  /** Spoken when a language is chosen. */
  welcome: string;
  sgTitle: string; sg1: string; sg2: string; sg3: string; sgShow: string; sgNoVideo: string;
  calcTitle: string; calcAsk: string; calcOk: string; calcBad: string;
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
    welcome: 'Welcome to Amanah. Tap the voice help button at the top if you would like me to read the shop to you.',
    sgTitle: 'Sign language help', sg1: 'Choose an item you like.', sg2: 'Tap the Add to cart button.', sg3: 'Need help? Tap the assistant button.', sgShow: 'Show me', sgNoVideo: 'Sign language video coming soon. Follow the pictures for now.',
    calcTitle: 'Checkout', calcAsk: 'Type your total price here', calcOk: 'Total confirmed. Checkout opens when the shop launches.', calcBad: 'That does not match your total. Please try again.',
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
    welcome: 'እንኳን ወደ አማናህ በደህና መጡ። ሱቁን እንዳነብልዎ ከፈለጉ፣ ከላይ ያለውን የድምፅ እርዳታ ቁልፍ ይንኩ።',
    sgTitle: 'የምልክት ቋንቋ እርዳታ', sg1: 'የወደድሽውን እቃ ምረጪ።', sg2: 'ወደ ጋሪ የመጨመሪያውን ቁልፍ ንኪ።', sg3: 'እርዳታ ካስፈለገሽ የረዳቱን ቁልፍ ንኪ።', sgShow: 'አሳዪኝ', sgNoVideo: 'የምልክት ቋንቋ ቪዲዮ በቅርቡ ይመጣል። ለአሁን ስዕሎቹን ተከተዪ።',
    calcTitle: 'ክፍያ', calcAsk: 'ጠቅላላ ዋጋሽን እዚህ ጻፊ', calcOk: 'ድምሩ ተረጋግጧል። ክፍያ ሱቁ ሲከፈት ይጀምራል።', calcBad: 'ከድምርሽ ጋር አይመሳሰልም። እባክሽ እንደገና ሞክሪ።',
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
    welcome: 'Baga nagaan gara Amanaah dhuftan. Suuqicha isiniif dubbisuu yoo barbaaddan, qabduu gargaarsa sagalee gubbaa tuqaa.',
    sgTitle: 'Gargaarsa afaan mallattoo', sg1: 'Meeshaa jaallattu filadhu.', sg2: 'Qabduu gaariitti dabaluu tuqi.', sg3: 'Gargaarsa barbaaddaa? Qabduu gargaaraa tuqi.', sgShow: 'Natti agarsiisi', sgNoVideo: 'Viidiyoon afaan mallattoo dhiyootti dhufa. Ammaaf fakkiiwwan hordofi.',
    calcTitle: 'Kaffaltii', calcAsk: 'Gatii waliigalaa asitti barreessi', calcOk: 'Waliigalli mirkanaa’eera. Kaffaltiin yeroo suuqni banamu jalqaba.', calcBad: 'Kun waliigala kee wajjin wal hin simu. Irra deebi’ii yaali.',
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
    welcome: 'ናብ ኣማናህ ብደሓን መጻእኩም። ነቲ ድኳን ከንብበልኩም እንተደሊዩኩም፣ ኣብ ላዕሊ ዘሎ ናይ ድምጺ ሓገዝ መጥወቒ ጠውቑ።',
    sgTitle: 'ሓገዝ ቋንቋ ምልክት', sg1: 'ዝፈተኽዮ ኣቕሓ ምረጺ።', sg2: 'መልጎም ናብ ጋሪ ምውሳኽ ጠውቒ።', sg3: 'ሓገዝ ትደልዪ? መልጎም ሓጋዚ ጠውቒ።', sgShow: 'ኣርእይኒ', sgNoVideo: 'ቪድዮ ቋንቋ ምልክት ቀልጢፉ ክመጽእ እዩ። ንሕጂ ነቶም ስእልታት ተኸተሊ።',
    calcTitle: 'ክፍሊት', calcAsk: 'ጠቕላላ ዋጋኺ ኣብዚ ጽሓፊ', calcOk: 'ጠቕላላ ተረጋጊጹ። ክፍሊት እቲ ድኳን ምስ ተኸፍተ ይጅምር።', calcBad: 'ምስ ጠቕላላኺ ኣይሰማማዕን። በጃኺ እንደገና ፈትኒ።',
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
    welcome: 'مرحبًا بكم في أمانة. اضغطوا على زر المساعدة الصوتية في الأعلى إذا أردتم أن أقرأ لكم المتجر.',
    sgTitle: 'مساعدة بلغة الإشارة', sg1: 'اختاري منتجًا يعجبكِ.', sg2: 'اضغطي زر الإضافة إلى السلة.', sg3: 'تحتاجين مساعدة؟ اضغطي زر المساعد.', sgShow: 'أريني', sgNoVideo: 'فيديو لغة الإشارة قريبًا. اتبعي الصور الآن.',
    calcTitle: 'الدفع', calcAsk: 'اكتبي السعر الإجمالي هنا', calcOk: 'تم تأكيد المجموع. يبدأ الدفع عند افتتاح المتجر.', calcBad: 'هذا لا يطابق المجموع. حاولي مرة أخرى.',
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
    welcome: 'Ku soo dhawaada Amanah. Riix badhanka caawinta codka ee sare haddii aad rabto inaan dukaanka kuu akhriyo.',
    sgTitle: 'Caawimaad luuqadda calaamadaha', sg1: 'Dooro shay aad jeceshahay.', sg2: 'Taabo badhanka gaariga ku darista.', sg3: 'Caawimaad ma u baahan tahay? Taabo badhanka caawiyaha.', sgShow: 'I tus', sgNoVideo: 'Muuqaalka luuqadda calaamadaha dhowaan ayuu iman doonaa. Hadda raac sawirada.',
    calcTitle: 'Lacag bixin', calcAsk: 'Halkan ku qor wadarta qiimahaaga', calcOk: 'Wadarta waa la xaqiijiyay. Lacag bixintu waxay furmaysaa marka dukaanku furmo.', calcBad: 'Taasi kuma eka wadartaada. Fadlan isku day mar kale.',
    items: ['Dharka Habesha', 'Lipstick iyo kuul', 'Shaashka Netela'],
  },
};

/** The shop text for a language (Sidama falls back to Amharic). */
export const shopText = (lang: ShopLang): ShopText => SHOP[langInfo(lang).ui];

export type ShopKey = Exclude<keyof ShopText, 'items'>;

export type ShopItem = {
  price: number;
  cat: 'dress' | 'beauty' | 'scarf';
  /** Product photo in /public/images. */
  img: string;
  /** CSS object-position, to keep the subject in frame when cropped. */
  pos: string;
  /** Required credit line for CC-BY photos. */
  credit?: string;
};

/**
 * Product-only photos (no people) from Wikimedia Commons, all CC0 (no credit needed):
 * a Metropolitan Museum gown on a dress form, a cosmetics display and a silk scarf.
 * Replace them with your own product photos before launch.
 */
export const SHOP_ITEMS: ShopItem[] = [
  { price: 4800, cat: 'dress', img: '/images/dress.jpg', pos: '50% 40%' },
  { price: 850, cat: 'beauty', img: '/images/cosmetics.jpg', pos: '45% 55%' },
  { price: 900, cat: 'scarf', img: '/images/scarf.jpg', pos: '50% 50%' },
];
export const SHOP_PRICES = SHOP_ITEMS.map((i) => i.price);

export const formatBirr = (n: number) => n.toLocaleString('en-US');
