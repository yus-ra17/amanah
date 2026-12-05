/**
 * The 8 problems she can choose from, each with a few quick questions,
 * a one-line reading, and the advice to show. Pure data + pure functions.
 *
 * Text is in English, Amharic, Afaan Oromoo (om), Tigrinya (ti), Arabic (ar) and Somali (so).
 * All are drafts: native speakers (and a lawyer for legal lines) must review before launch.
 * `label` is a short English/Amharic summary used in the partner's report.
 */
import { ADV, type Advice, type Answers, type Bi } from '@/lib/i18n/strings';

export type CaseId =
  | 'hacked' | 'threat' | 'silence' | 'partner'
  | 'deepfake' | 'tracking' | 'doxx' | 'messages';

export type CaseQuestion = Bi & { k: string; label: Bi };

export type Case = {
  id: CaseId;
  icon: string;
  /** Accent colour for the card */
  hue: string;
  /** Card title, in her words */
  title: Bi;
  /** Short name used in reports and the partner inbox */
  short: Bi;
  questions: CaseQuestion[];
  reading: (a: Answers) => Bi;
  advice: (a: Answers) => string[];
};

const yes = (a: Answers, k: string) => a[k] === 'yes';
const maybe = (a: Answers, k: string) => a[k] === 'yes' || a[k] === 'ns';

const SAFETY: CaseQuestion = {
  k: 'safety',
  en: 'Are you afraid for your physical safety right now?',
  am: 'አሁን ለአካላዊ ደህንነትሽ ትፈሪያለሽ?',
  om: 'Amma nageenya qaama keetiif sodaattaa?',
  ti: 'ሕጂ ንድሕንነት ኣካላትኪ ትፈርሂ ዶ?',
  ar: 'هل تخافين الآن على سلامتكِ الجسدية؟',
  so: 'Ma ka baqaysaa hadda badbaadadaada jireed?',
  label: { en: 'Afraid for her safety', am: 'ለደህንነቷ ትፈራለች' },
};

/** Translations for the shared advice lines in strings.ts that the 8 cases use. */
const ADV_EXTRA: Record<string, Partial<Bi>> = {
  nopay: { om: 'Hin kaffalin. Kaffaltiin yeroo baay’ee gaaffii dabalataa fida.', ti: 'ኣይትኽፈሊ። ምኽፋል መብዛሕትኡ ግዜ ተወሳኺ ሕቶ የምጽእ።', ar: 'لا تدفعي. الدفع غالبًا يجلب مطالب أكثر.', so: 'Ha bixin. Lacag bixintu badanaa waxay keentaa dalab dheeraad ah.' },
  nosend: { om: 'Gonkumaa suuraa dabalataa hin ergin.', ti: 'ተወሳኺ ስእሊ ፈጺምኪ ኣይትስደዲ።', ar: 'لا ترسلي صورًا أخرى أبدًا.', so: 'Weligaa ha dirin sawiro kale.' },
  nomeet: { om: 'Kophaa kee gonkumaa isa hin argin. Dursa nama itti himi.', ti: 'በይንኺ ፈጺምኪ ኣይትራኸብዮ። ቅድም ንሰብ ንገሪ።', ar: 'لا تقابليه وحدكِ أبدًا. أخبري أحدًا أولًا.', so: 'Weligaa kaligaa ha la kulmin. Marka hore qof u sheeg.' },
  family: { om: 'Ergaa maatii fayyadami, ykn maanguddoo ykn gorsaa akka dursee dubbatu gaafadhu.', ti: 'መልእኽቲ ስድራ ተጠቐሚ፣ ወይ ሽማግለ ወይ ኣማኻሪ ቅድም ክዛረብ ሕተቲ።', ar: 'استخدمي رسالة العائلة، أو اطلبي من أحد الكبار أو مستشار أن يتحدث أولًا.', so: 'Isticmaal fariinta qoyska, ama ka codso oday ama la-taliye inuu hore u hadlo.' },
  preblock: { om: 'Akka dhugaatti fudhu: suuraa dursee dhorki.', ti: 'ከም ሓቂ ውሰድዮ፦ ስእሊ ኣቐዲምኪ ዓግቲ።', ar: 'تعاملي معه كأنه حقيقي: احظري الصورة مسبقًا.', so: 'U qaado sidii run: horay u xannib sawirka.' },
  bluff: { om: 'Sobaan doorsisuu ta’uu mala. Hin qorin, mirkaneessuufis homaa hin ergin.', ti: 'ምምሳል ክኸውን ይኽእል። ኣይትፈትንዮ፣ ንምርግጋጽ ዋላ ሓንቲ ኣይትስደዲ።', ar: 'قد يكون خداعًا. لا تختبريه، ولا ترسلي شيئًا لإثبات ذلك.', so: 'Waxay noqon kartaa been. Ha tijaabin, waxna ha dirin si aad u caddeyso.' },
  tell: { om: 'Dursa nama tokko kan amantu itti himi.', ti: 'ቅድም ንሓደ እትኣምንዮ ሰብ ንገሪ።', ar: 'أخبري أولًا شخصًا تثقين به.', so: 'Marka hore u sheeg qof aad aaminto.' },
  proof: { om: 'Haasaa akka ragaatti olkaa’i. Hin haqin.', ti: 'ዕላል ከም መርትዖ ዓቅቢ። ኣይትደምስስዮ።', ar: 'احتفظي بالمحادثة كدليل. لا تحذفيها.', so: 'Kaydi wada-hadalka sidii caddayn. Ha tirtirin.' },
  lock: { om: 'Akkaawuntii kee cufi.', ti: 'ሕሳባትኪ ዕጸዊ።', ar: 'أمّني حساباتكِ.', so: 'Xidh akoonadaada.' },
  takedown: { om: 'Maxxansa sana marsariitiif gabaasi.', ti: 'ነቲ ልጥፍ ናብቲ መድረኽ ጸብጽቢ።', ar: 'أبلغي المنصة عن المنشور.', so: 'U sheeg barxadda qoraalka.' },
  stopreply: { om: 'Deebii isaaf kennuu dhaabi.', ti: 'ምምላስ ሓድጊ።', ar: 'توقفي عن الرد عليه.', so: 'Jooji inaad ka jawaabto.' },
};

/** Advice lines added for the 8 cases. */
const MORE_ADVICE: Record<string, Advice> = {
  recover: {
    en: "Use the platform's “forgot password” and account recovery now.", am: 'የመድረኩን “የይለፍ ቃል ረሳሁ” እና የአካውንት መመለሻ አሁኑኑ ተጠቀሚ።',
    om: 'Amma "jecha icciitii dagadhe" fi deebisuu akkaawuntii marsariitichaa fayyadami.', ti: 'ሕጂ ናይቲ መድረኽ "ፓስዎርድ ረሲዐ" ን ምምላስ ሕሳብን ተጠቐሚ።',
    ar: 'استخدمي الآن خيار "نسيت كلمة المرور" واستعادة الحساب في المنصة.', so: 'Hadda isticmaal "waan ilaabay furaha" iyo soo celinta akoonka ee barxadda.', go: 'lock',
  },
  impersonate: {
    en: 'Report the fake account as impersonation, and ask friends to report it too.', am: 'የሀሰት አካውንቱን “አስመሳይ” ብለሽ ሪፖርት አድርጊ፤ ጓደኞችሽም ሪፖርት እንዲያደርጉ ጠይቂ።',
    om: 'Akkaawuntii sobaa akka nama of fakkeessuutti gabaasi, hiriyoonni kees akka gabaasan gaafadhu.', ti: 'ነቲ ናይ ሓሶት ሕሳብ ከም ምምሳል ጸብጽብዮ፣ ኣዕሩኽትኺ’ውን ክጸብጽብዎ ሕተቲ።',
    ar: 'أبلغي عن الحساب المزيف بأنه انتحال شخصية، واطلبي من أصدقائكِ الإبلاغ أيضًا.', so: 'U sheeg akoonka been ah inuu yahay iska-dhigid, oo ka codso saaxiibadaa inay iyaguna soo sheegaan.', go: 'take',
  },
  warnfriends: {
    en: 'Warn your contacts not to trust messages from that account.', am: 'ከዚያ አካውንት የሚመጡ መልእክቶችን እንዳያምኑ ለምታውቂያቸው ንገሪ።',
    om: 'Namoota ati beektu akka ergaa akkaawuntii sanaa hin amanne akeekkachiisi.', ti: 'እትፈልጥዮም ሰባት ካብቲ ሕሳብ ንዝመጽእ መልእኽቲ ከይኣምኑ ኣጠንቅቒ።',
    ar: 'حذّري معارفكِ من الوثوق بالرسائل القادمة من ذلك الحساب.', so: 'Uga digo dadka aad taqaanno inay aaminaan fariimaha akoonkaas.', go: 'tell',
  },
  filter: {
    en: 'Turn on comment filters and limit who can comment or message you.', am: 'የአስተያየት ማጣሪያ አብሪ፤ ማን አስተያየት ወይም መልእክት እንደሚልክልሽ ገድቢ።',
    om: 'Calaltuu yaadaa bani, eenyu akka yaada ykn ergaa siif ergu daangessi.', ti: 'መጻረዪ ርእይቶ ወልዕሊ፣ መን ርእይቶ ወይ መልእኽቲ ክሰደልኪ ከም ዝኽእል ገድቢ።',
    ar: 'فعّلي فلاتر التعليقات وحدّدي من يمكنه التعليق أو مراسلتكِ.', so: 'Shid shaandhaynta faallooyinka oo xaddid cidda kuu faallayn karta ama fariin kuu soo diri karta.', go: 'lock',
  },
  massreport: {
    en: 'Report the accounts together. Save screenshots with usernames and dates.', am: 'አካውንቶቹን በአንድ ላይ ሪፖርት አድርጊ። ስክሪንሾቶችን ከተጠቃሚ ስምና ቀን ጋር አስቀምጪ።',
    om: 'Akkaawuntiiwwan walitti gabaasi. Suuraa iskiriinii maqaa fayyadamaa fi guyyaa waliin olkaa’i.', ti: 'ነቶም ሕሳባት ብሓባር ጸብጽቢ። ስክሪንሾት ምስ ስም ተጠቃሚን ዕለትን ዓቅቢ።',
    ar: 'أبلغي عن الحسابات معًا. احفظي لقطات شاشة مع أسماء المستخدمين والتواريخ.', so: 'Wada sheeg akoonnada. Kaydi sawir-shaashadeedyo leh magacyada iyo taariikhaha.', go: 'proof',
  },
  violence: {
    en: 'Threats of violence are a crime. Keep them and report to the police.', am: 'የጥቃት ዛቻ ወንጀል ነው። አስቀምጪውና ለፖሊስ ሪፖርት አድርጊ።',
    om: 'Doorsisni jeequmsaa yakka dha. Olkaa’ii poolisiitti gabaasi.', ti: 'ምፍርራሕ ዓመጽ ገበን እዩ። ዓቂብኪ ንፖሊስ ጸብጽቢ።',
    ar: 'التهديد بالعنف جريمة. احتفظي به وأبلغي الشرطة.', so: 'Hanjabaadda rabshaddu waa dambi. Kaydi oo u sheeg booliska.', go: 'help',
  },
  pause: {
    en: "It's okay to take a break or make your account private for a while. You did nothing wrong.", am: 'ለጊዜው እረፍት መውሰድ ወይም አካውንትሽን የግል ማድረግ ችግር የለውም። ምንም ስህተት አልሠራሽም።',
    om: 'Yeroof boqochuu ykn akkaawuntii kee dhuunfaa gochuun rakkoo hin qabu. Ati dogoggora hin hojjenne.', ti: 'ንግዜኡ ምዕራፍ ወይ ሕሳብኪ ውልቃዊ ምግባር ጸገም የብሉን። ዋላ ሓንቲ ጌጋ ኣይገበርክን።',
    ar: 'لا بأس أن تأخذي استراحة أو تجعلي حسابكِ خاصًا لفترة. لم تفعلي شيئًا خاطئًا.', so: 'Waa caadi inaad nasato ama akoonkaaga ka dhigto mid gaar ah muddo. Wax khalad ah ma aadan samayn.',
  },
  safeplan: {
    en: 'Change things slowly and quietly: sudden changes can make him angry. Plan with a support organisation.', am: 'ነገሮችን ቀስ ብለሽና በጸጥታ ቀይሪ፤ ድንገተኛ ለውጥ ሊያስቆጣው ይችላል። ከድጋፍ ድርጅት ጋር እቅድ አውጪ።',
    om: 'Wantoota suuta fi callisaan jijjiiri: jijjiirraan tasaa isa aarsuu danda’a. Dhaabbata deeggarsaa waliin karoorsi.', ti: 'ነገራት ቀስ ኢልክን ብህድኣትን ቀይሪ፤ ሃንደበታዊ ለውጢ ከቑጥዖ ይኽእል። ምስ ትካል ደገፍ መደብ ኣውጽኢ።',
    ar: 'غيّري الأمور ببطء وهدوء: التغييرات المفاجئة قد تثير غضبه. خطّطي مع منظمة دعم.', so: 'Wax u beddel si tartiib ah oo aamusan: isbeddel degdeg ah ayaa ka careysiin kara. La qorshee urur taageero.', go: 'help',
  },
  codeword: {
    en: 'Agree a code word with someone you trust, for when you need help.', am: 'እርዳታ ሲያስፈልግሽ የሚሆን የሚስጥር ቃል ከምታምኚው ሰው ጋር ተስማሙ።',
    om: 'Nama ati amantu waliin jecha icciitii yeroo gargaarsa barbaaddu itti fayyadamtu walii galaa.', ti: 'ሓገዝ ምስ ዘድልየኪ ዝኸውን ምስጢራዊ ቃል ምስ እትኣምንዮ ሰብ ተሰማምዑ።',
    ar: 'اتفقي مع شخص تثقين به على كلمة سرّ لوقت حاجتكِ للمساعدة.', so: 'La heshii qof aad aaminto erey sir ah oo loo isticmaalo marka aad caawimaad u baahato.', go: 'code',
  },
  fakeisnot: {
    en: 'A fake image is not you. Tell the people you trust clearly: this is fake.', am: 'የሀሰት ምስል አንቺ አይደለሽም። ለምታምኚያቸው ሰዎች “ይህ ሀሰት ነው” ብለሽ በግልጽ ንገሪ።',
    om: 'Suuraan sobaa si miti. Namoota ati amantuuf ifatti himi: kun soba.', ti: 'ናይ ሓሶት ስእሊ ንስኺ ኣይኮነን። ነቶም እትኣምንዮም ሰባት ብንጹር ንገሪ፦ እዚ ሓሶት እዩ።',
    ar: 'الصورة المزيفة ليست أنتِ. قولي بوضوح لمن تثقين بهم: هذه مزيفة.', so: 'Sawirka been abuurka ah ma aha adiga. Si cad ugu sheeg dadka aad aaminto: tani waa been.', go: 'fam',
  },
  locoff: {
    en: 'Turn off location sharing in your phone and apps.', am: 'በስልክሽና በመተግበሪያዎች የቦታ ማጋራትን አጥፊ።',
    om: 'Bilbila fi appii kee keessatti bakka qooduu dhaamsi.', ti: 'ኣብ ተሌፎንክን ኣፕታትክን ምክፋል ቦታ ኣጥፍኢ።',
    ar: 'أوقفي مشاركة الموقع في هاتفكِ وتطبيقاتكِ.', so: 'Dami wadaagista goobta ee taleefankaaga iyo barnaamijyada.', go: 'lock',
  },
  checkphone: {
    en: 'Ask a trusted technician to check your phone and any gifts for trackers.', am: 'ስልክሽንና ስጦታዎችን ለመከታተያ እንዲፈትሽ የምታምኚውን ባለሙያ ጠይቂ።',
    om: 'Ogeessa ati amantu bilbila fi kennaa kee hordoftuuf akka sakatta’u gaafadhu.', ti: 'እትኣምንዮ ኪኢላ ተሌፎንክን ህያባትክን ንመከታተሊ ክፍትሽ ሕተቲ።',
    ar: 'اطلبي من فني موثوق فحص هاتفكِ وأي هدايا بحثًا عن أجهزة تتبّع.', so: 'Ka codso farsamoyaqaan aad aaminto inuu ka baaro taleefankaaga iyo hadiyadaha qalab raadraac.', go: 'stalk',
  },
  blockcalls: {
    en: "Block unknown numbers and don't answer strangers. Keep a list of the calls.", am: 'የማታውቂያቸውን ቁጥሮች አግጂ፣ ለማታውቂያቸው አትመልሺ። የጥሪዎቹን ዝርዝር ያዢ።',
    om: 'Lakkoofsota hin beekamne dhorki, namoota hin beekneef deebii hin kenniin. Tarree bilbilaa qabadhu.', ti: 'ዘይፍለጡ ቁጽርታት ዓግቲ፣ ንዘይትፈልጥዮም ኣይትመልሲ። ዝርዝር ጻውዒታት ሓዝዮ።',
    ar: 'احظري الأرقام المجهولة ولا تردّي على الغرباء. احتفظي بقائمة بالمكالمات.', so: 'Xannib lambarrada aan la aqoon, hana ka jawaabin dad aanad aqoon. Hay liiska wicitaannada.', go: 'time',
  },
  block: {
    en: 'Save the messages first, then block and report the sender.', am: 'መጀመሪያ መልእክቶቹን አስቀምጪ፣ ከዚያ ላኪውን አግጂና ሪፖርት አድርጊ።',
    om: 'Dursa ergaawwan olkaa’i, ergaa sana dhorkii gabaasi.', ti: 'ቅድም መልእኽትታት ዓቅቢ፣ ድሕሪኡ ንሰዳዲ ዓጊትኪ ጸብጽቢ።',
    ar: 'احفظي الرسائل أولًا، ثم احظري المرسل وأبلغي عنه.', so: 'Marka hore kaydi fariimaha, kadib xannib oo soo sheeg qofka diray.', go: 'proof',
  },
  timeline: {
    en: 'Write each one in your timeline: the pattern helps the police.', am: 'እያንዳንዱን በጊዜ መስመርሽ ጻፊ፤ ሁኔታው ፖሊስን ይረዳል።',
    om: 'Tokkoon tokkoon isaanii yeroo kee keessatti barreessi: haalli isaa poolisii gargaara.', ti: 'ነፍሲ ወከፍ ኣብ መስመር ግዜኺ ጽሓፊ፤ እቲ ኣገባብ ንፖሊስ ይሕግዝ።',
    ar: 'دوّني كل رسالة في سجلكِ: النمط يساعد الشرطة.', so: 'Mid walba ku qor jadwalkaaga: qaabku wuxuu caawiyaa booliska.', go: 'time',
  },
};

export const ADVICE: Record<string, Advice> = {
  ...Object.fromEntries(Object.entries(ADV).map(([k, v]) => [k, { ...v, ...ADV_EXTRA[k] }])),
  ...MORE_ADVICE,
};

export const CASES: Case[] = [
  {
    id: 'hacked', icon: '🔓', hue: '#3346c7',
    title: {
      en: 'My account was hacked, or someone made a fake account of me', am: 'አካውንቴ ተጠልፏል፣ ወይም በስሜ የሀሰት አካውንት ተከፍቷል',
      om: 'Akkaawuntiin koo hacked ta’e, ykn namni maqaa kootiin akkaawuntii sobaa bane', ti: 'ሕሳበይ ተሰሪቑ፣ ወይ ብስመይ ናይ ሓሶት ሕሳብ ተኸፊቱ',
      ar: 'تم اختراق حسابي، أو أنشأ أحدهم حسابًا مزيفًا باسمي', so: 'Akoonkayga waa la jabsaday, ama qof ayaa magacayga ku furay akoon been ah',
    },
    short: { en: 'Hacked or fake account', am: 'የተጠለፈ ወይም የሀሰት አካውንት', om: 'Akkaawuntii hacked ykn sobaa', ti: 'ዝተሰርቀ ወይ ሓሶት ሕሳብ', ar: 'حساب مخترق أو مزيف', so: 'Akoon la jabsaday ama been ah' },
    questions: [
      SAFETY,
      { k: 'locked', en: 'Are you locked out of your account?', am: 'ከአካውንትሽ መግባት አልቻልሽም?', om: 'Akkaawuntii keetti seenuu dadhabdee?', ti: 'ናብ ሕሳብኪ ክትኣትዊ ኣይከኣልኪን ዶ?', ar: 'هل أنتِ غير قادرة على الدخول إلى حسابكِ؟', so: 'Miyaad ka xirantay akoonkaaga?', label: { en: 'Locked out of her account', am: 'ከአካውንቷ ተዘግታለች' } },
      { k: 'fake', en: 'Is there a fake account using your name or photos?', am: 'በስምሽ ወይም በፎቶሽ የሀሰት አካውንት አለ?', om: 'Akkaawuntiin sobaa maqaa ykn suuraa keetiin jiraa?', ti: 'ብስምኪ ወይ ብስእልኺ ናይ ሓሶት ሕሳብ ኣሎ ዶ?', ar: 'هل يوجد حساب مزيف يستخدم اسمكِ أو صوركِ؟', so: 'Ma jiraa akoon been ah oo isticmaalaya magacaaga ama sawiradaada?', label: { en: 'Fake account using her name or photos', am: 'በስሟ ወይም በፎቶዋ የሀሰት አካውንት' } },
      { k: 'contacts', en: 'Is it sending messages to people you know?', am: 'ለምታውቂያቸው ሰዎች መልእክት እየላከ ነው?', om: 'Namoota ati beektuuf ergaa ergaa jiraa?', ti: 'ናብ እትፈልጥዮም ሰባት መልእኽቲ ይሰድድ ኣሎ ዶ?', ar: 'هل يرسل رسائل إلى أشخاص تعرفينهم؟', so: 'Ma u diraa fariimo dadka aad taqaanno?', label: { en: 'Messaging people she knows', am: 'ለምታውቃቸው መልእክት ይልካል' } },
    ],
    reading: () => ({
      en: 'Someone is misusing your identity. This is not your fault.', am: 'አንድ ሰው ማንነትሽን አላግባብ እየተጠቀመ ነው። ያንቺ ጥፋት አይደለም።',
      om: 'Namni tokko eenyummaa kee haala hin taaneen fayyadamaa jira. Kun yakka kee miti.', ti: 'ሓደ ሰብ መንነትኪ ብዘይግቡእ ይጥቀም ኣሎ። እዚ ጌጋኺ ኣይኮነን።',
      ar: 'هناك من يسيء استخدام هويتكِ. هذا ليس ذنبكِ.', so: 'Qof ayaa si khaldan u isticmaalaya aqoonsigaaga. Tani ma aha khaladkaaga.',
    }),
    advice: (a) => [
      ...(yes(a, 'locked') ? ['recover'] : []),
      'lock',
      ...(maybe(a, 'fake') ? ['impersonate'] : []),
      ...(maybe(a, 'contacts') ? ['warnfriends'] : []),
      'proof',
    ],
  },
  {
    id: 'threat', icon: '⚠️', hue: '#c62828',
    title: {
      en: 'Someone threatens to post my photo or private information unless I give them something', am: 'የሆነ ነገር ካልሰጠሁት ፎቶዬን ወይም የግል መረጃዬን እንደሚለጥፍ ያስፈራራኛል',
      om: 'Namni tokko yoo waan tokko hin kennineef suuraa ykn odeeffannoo dhuunfaa koo maxxansuuf na doorsisa', ti: 'ሓደ ነገር እንተዘይሂበዮ ስእለይ ወይ ውልቃዊ ሓበሬታይ ክልጥፍ የፈራርሃኒ',
      ar: 'يهددني أحدهم بنشر صورتي أو معلوماتي الخاصة إن لم أعطه شيئًا', so: 'Qof ayaa ii hanjabaya inuu daabici doono sawirkayga ama macluumaadkayga gaarka ah haddii aanan wax siin',
    },
    short: { en: 'Threat to post photo or information', am: 'ፎቶ ወይም መረጃ ለመለጠፍ ዛቻ', om: 'Doorsisa suuraa ykn odeeffannoo maxxansuu', ti: 'ስእሊ ወይ ሓበሬታ ንምልጣፍ ምፍርራሕ', ar: 'تهديد بنشر صورة أو معلومات', so: 'Hanjabaad lagu daabacayo sawir ama macluumaad' },
    questions: [
      SAFETY,
      { k: 'money', en: 'Does he want money from you?', am: 'ከአንቺ ገንዘብ ይፈልጋል?', om: 'Maallaqa sirraa barbaadaa?', ti: 'ካባኺ ገንዘብ ይደሊ ዶ?', ar: 'هل يريد منكِ مالًا؟', so: 'Ma lacag ayuu kaa rabaa?', label: { en: 'He wants money', am: 'ገንዘብ ይፈልጋል' } },
      { k: 'more', en: 'Does he want more photos, or to meet you?', am: 'ተጨማሪ ፎቶ ወይም ሊያገኝሽ ይፈልጋል?', om: 'Suuraa dabalataa ykn si arguu barbaadaa?', ti: 'ተወሳኺ ስእሊ ወይ ክራኸበኪ ይደሊ ዶ?', ar: 'هل يريد صورًا أخرى أو أن يقابلكِ؟', so: 'Ma wuxuu rabaa sawiro kale ama inuu kula kulmo?', label: { en: 'He wants more photos or to meet', am: 'ተጨማሪ ፎቶ ወይም መገናኘት ይፈልጋል' } },
      { k: 'family', en: 'Did he threaten to send it to your family?', am: 'ለቤተሰብሽ እንደሚልክ አስፈራርቷል?', om: 'Maatii keetti akka ergu si doorsisee?', ti: 'ናብ ስድራኺ ከም ዝሰድዶ ኣፈራሪሁኪ ዶ?', ar: 'هل هدّد بإرسالها إلى عائلتكِ؟', so: 'Ma kuugu hanjabay inuu u diri doono qoyskaaga?', label: { en: 'Threatened to send it to her family', am: 'ለቤተሰቧ እንደሚልክ አስፈራርቷል' } },
      { k: 'proof', en: 'Has he shown you proof, such as the photo itself?', am: 'ማረጋገጫ አሳይቶሻል? ለምሳሌ ፎቶውን ራሱ?', om: 'Ragaa siif agarsiisee, fakkeenyaaf suuraa sana?', ti: 'መርትዖ ኣርእዩኪ ዶ፣ ንኣብነት ነቲ ስእሊ ባዕሉ?', ar: 'هل أراكِ دليلًا، مثل الصورة نفسها؟', so: 'Ma ku tusay caddayn, sida sawirka laftiisa?', label: { en: 'He has shown proof', am: 'ማረጋገጫ አሳይቷል' } },
    ],
    reading: (a) =>
      yes(a, 'proof')
        ? { en: 'This looks like real blackmail.', am: 'ይህ እውነተኛ ማስፈራሪያ ይመስላል።', om: 'Kun doorsisa dhugaa fakkaata.', ti: 'እዚ ናይ ሓቂ ምፍርራሕ ይመስል።', ar: 'يبدو هذا ابتزازًا حقيقيًا.', so: 'Tani waxay u egtahay baad dhab ah.' }
        : { en: 'This may be a bluff, but treat it carefully.', am: 'ይህ ማስመሰል ሊሆን ይችላል፣ ግን በጥንቃቄ ያዢው።', om: 'Kun sobaan doorsisuu ta’uu mala, garuu of eeggannoon qabi.', ti: 'እዚ ምምሳል ክኸውን ይኽእል፣ ግን ብጥንቃቐ ሓዝዮ።', ar: 'قد يكون هذا خداعًا، لكن تعاملي معه بحذر.', so: 'Tani waxay noqon kartaa been, laakiin si taxaddar leh ula dhaqan.' },
    advice: (a) => [
      ...(maybe(a, 'money') ? ['nopay'] : []),
      ...(maybe(a, 'more') ? ['nosend', 'nomeet'] : []),
      ...(maybe(a, 'family') ? ['family'] : []),
      yes(a, 'proof') ? 'preblock' : 'bluff',
      'tell', 'proof', 'stopreply',
    ],
  },
  {
    id: 'silence', icon: '🤐', hue: '#7b1fa2',
    title: {
      en: 'People attack me in comments or messages to make me stop speaking online', am: 'በኦንላይን መናገሬን እንዳቆም በአስተያየት ወይም በመልእክት ያጠቁኛል',
      om: 'Namoonni akka ani interneetii irratti dubbachuu dhiisuuf yaada ykn ergaan na lolu', ti: 'ኣብ መስመር ምዝራብ ከቋርጽ ብርእይቶን መልእኽትን የጥቅዑኒ',
      ar: 'يهاجمني أشخاص في التعليقات أو الرسائل ليجبروني على التوقف عن الكلام على الإنترنت', so: 'Dad ayaa iigu weeraraya faallooyin ama fariimo si aan u joojiyo hadalka online-ka',
    },
    short: { en: 'Online attacks to silence her', am: 'ዝም ለማሰኘት የኦንላይን ጥቃት', om: 'Lola interneetii callisuuf', ti: 'ንምጽቃጥ ናይ መስመር መጥቃዕቲ', ar: 'هجمات إلكترونية لإسكاتها', so: 'Weerar online ah oo lagu aamusiinayo' },
    questions: [
      SAFETY,
      { k: 'many', en: 'Are many accounts doing it at the same time?', am: 'ብዙ አካውንቶች በአንድ ጊዜ እያደረጉት ነው?', om: 'Akkaawuntiiwwan baay’een yeroo tokkotti godhaa jiru?', ti: 'ብዙሓት ሕሳባት ብሓንሳብ ይገብርዎ ኣለዉ ዶ?', ar: 'هل تفعل ذلك حسابات كثيرة في الوقت نفسه؟', so: 'Ma akoono badan ayaa hal mar samaynaya?', label: { en: 'Many accounts at once', am: 'ብዙ አካውንቶች በአንድ ጊዜ' } },
      { k: 'violent', en: 'Do the comments include threats of violence?', am: 'አስተያየቶቹ የጥቃት ዛቻ ይዘዋል?', om: 'Yaadonni doorsisa jeequmsaa of keessaa qabuu?', ti: 'ርእይቶታት ምፍርራሕ ዓመጽ ሒዞም ዶ?', ar: 'هل تتضمن التعليقات تهديدات بالعنف؟', so: 'Faallooyinku ma ku jiraan hanjabaad rabshad?', label: { en: 'Threats of violence', am: 'የጥቃት ዛቻ' } },
      { k: 'sexual', en: 'Are they sexual, or about your body?', am: 'ጾታዊ ወይም ስለ ሰውነትሽ ናቸው?', om: 'Kan saalqunnamtii ykn waa’ee qaama keetii?', ti: 'ጾታዊ ወይ ብዛዕባ ኣካላትኪ ድዮም?', ar: 'هل هي جنسية أو عن جسدكِ؟', so: 'Ma galmo ayay ku saabsan yihiin ama jidhkaaga?', label: { en: 'Sexual or about her body', am: 'ጾታዊ ወይም ስለ ሰውነቷ' } },
    ],
    reading: () => ({
      en: 'This is online harassment meant to silence you. Your voice matters.', am: 'ይህ ዝም ሊያሰኝሽ የታሰበ የኦንላይን ትንኮሳ ነው። ድምፅሽ ዋጋ አለው።',
      om: 'Kun miidhaa interneetii si callisuuf yaadame. Sagaleen kee barbaachisaa dha.', ti: 'እዚ ንምጽቃጥኪ ዝተሓሰበ ናይ መስመር ምጽራፍ እዩ። ድምጽኺ ኣገዳሲ እዩ።',
      ar: 'هذا تحرّش إلكتروني يهدف إلى إسكاتكِ. صوتكِ مهم.', so: 'Tani waa dhibaateyn online ah oo loogu talagalay in lagu aamusiiyo. Codkaagu waa muhiim.',
    }),
    advice: (a) => [
      ...(maybe(a, 'violent') ? ['violence'] : []),
      'filter',
      ...(maybe(a, 'many') ? ['massreport'] : ['proof']),
      'pause', 'tell',
    ],
  },
  {
    id: 'partner', icon: '📱', hue: '#b26a00',
    title: {
      en: 'My husband or a close man controls my phone, accounts or private information', am: 'ባለቤቴ ወይም የቅርብ ወንድ ሰው ስልኬን፣ አካውንቶቼን ወይም የግል መረጃዬን ይቆጣጠራል',
      om: 'Abbaan manaa koo ykn dhiirri natti dhiyaatu bilbila, akkaawuntii ykn odeeffannoo dhuunfaa koo to’ata', ti: 'በዓል ቤተይ ወይ ቀረባ ሰብኣይ ተሌፎነይ፣ ሕሳባተይ ወይ ውልቃዊ ሓበሬታይ ይቆጻጸር',
      ar: 'زوجي أو رجل قريب مني يتحكم بهاتفي أو حساباتي أو معلوماتي الخاصة', so: 'Ninkayga ama nin ii dhow ayaa maamula taleefankayga, akoonadayda ama macluumaadkayga gaarka ah',
    },
    short: { en: 'Partner controls her phone or accounts', am: 'የቅርብ ሰው ስልኳን ወይም አካውንቷን ይቆጣጠራል', om: 'Namni dhiyoo bilbila ykn akkaawuntii ishee to’ata', ti: 'ቀረባ ሰብ ተሌፎና ወይ ሕሳባታ ይቆጻጸር', ar: 'شريك يتحكم بهاتفها أو حساباتها', so: 'Lammaane maamula taleefankeeda ama akoonadeeda' },
    questions: [
      SAFETY,
      { k: 'passwords', en: 'Does he know your passwords or phone code?', am: 'የይለፍ ቃሎችሽን ወይም የስልክ ኮድሽን ያውቃል?', om: 'Jecha icciitii ykn koodii bilbila kee ni beekaa?', ti: 'ፓስዎርድኪ ወይ ኮድ ተሌፎንኪ ይፈልጥ ዶ?', ar: 'هل يعرف كلمات مروركِ أو رمز هاتفكِ؟', so: 'Ma yaqaan furayaashaada sirta ah ama koodhka taleefankaaga?', label: { en: 'He knows her passwords', am: 'የይለፍ ቃሎቿን ያውቃል' } },
      { k: 'checks', en: 'Does he check your phone or messages?', am: 'ስልክሽን ወይም መልእክቶችሽን ይፈትሻል?', om: 'Bilbila ykn ergaa kee ni sakatta’aa?', ti: 'ተሌፎንኪ ወይ መልእኽትኺ ይፍትሽ ዶ?', ar: 'هل يفتّش هاتفكِ أو رسائلكِ؟', so: 'Ma hubiyaa taleefankaaga ama fariimahaaga?', label: { en: 'He checks her phone', am: 'ስልኳን ይፈትሻል' } },
      { k: 'live', en: 'Do you live with him?', am: 'አብረሽው ትኖሪያለሽ?', om: 'Isa waliin jiraattaa?', ti: 'ምስኡ ትነብሪ ዶ?', ar: 'هل تعيشين معه؟', so: 'Ma la nooshahay?', label: { en: 'Lives with him', am: 'አብራው ትኖራለች' } },
    ],
    reading: () => ({
      en: 'Controlling your phone and private life is abuse. You deserve privacy and safety.', am: 'ስልክሽንና የግል ሕይወትሽን መቆጣጠር ጥቃት ነው። ግላዊነትና ደህንነት ይገባሻል።',
      om: 'Bilbila fi jireenya dhuunfaa kee to’achuun miidhaa dha. Dhuunfaa fi nageenyi siif mala.', ti: 'ተሌፎንክን ውልቃዊ ህይወትክን ምቁጽጻር ዓመጽ እዩ። ውልቃውነትን ድሕንነትን ይግብኣኪ።',
      ar: 'التحكم بهاتفكِ وحياتكِ الخاصة إساءة. تستحقين الخصوصية والأمان.', so: 'Maamulidda taleefankaaga iyo noloshaada gaarka ah waa xadgudub. Waxaad xaq u leedahay asturnaan iyo badbaado.',
    }),
    advice: (a) => [
      ...(maybe(a, 'live') ? ['safeplan'] : []),
      'codeword',
      ...(maybe(a, 'passwords') ? ['lock'] : []),
      'tell', 'proof',
    ],
  },
  {
    id: 'deepfake', icon: '🖼️', hue: '#00838f',
    title: {
      en: 'Someone made fake or AI pictures or videos of me', am: 'አንድ ሰው በፎቶዬ የሀሰት ወይም የAI ምስል ወይም ቪዲዮ ሠርቷል',
      om: 'Namni tokko suuraa ykn viidiyoo sobaa ykn AI kootiin hojjete', ti: 'ሓደ ሰብ ብስእለይ ናይ ሓሶት ወይ AI ስእሊ ወይ ቪድዮ ሰሪሑ',
      ar: 'صنع أحدهم صورًا أو فيديوهات مزيفة أو بالذكاء الاصطناعي لي', so: 'Qof ayaa sameeyay sawiro ama muuqaal been ah ama AI ah oo aniga ah',
    },
    short: { en: 'Fake or AI images', am: 'የሀሰት ወይም የAI ምስሎች', om: 'Suuraa sobaa ykn AI', ti: 'ሓሶት ወይ AI ስእልታት', ar: 'صور مزيفة أو بالذكاء الاصطناعي', so: 'Sawiro been ah ama AI' },
    questions: [
      SAFETY,
      { k: 'posted', en: 'Has it been posted or shared?', am: 'ተለጥፏል ወይም ተጋርቷል?', om: 'Maxxanfameera ykn qoodameeraa?', ti: 'ተለጢፉ ወይ ተኻፊሉ ዶ?', ar: 'هل نُشر أو تمت مشاركته؟', so: 'Ma la daabacay ama la wadaagay?', label: { en: 'Posted or shared', am: 'ተለጥፏል ወይም ተጋርቷል' } },
      { k: 'sexual', en: 'Is it sexual?', am: 'ጾታዊ ነው?', om: 'Kan saalqunnamtii?', ti: 'ጾታዊ ድዩ?', ar: 'هل هو جنسي؟', so: 'Ma galmo ayuu yahay?', label: { en: 'Sexual image', am: 'ጾታዊ ምስል' } },
      { k: 'demand', en: 'Is he asking for something to remove it?', am: 'ለማስወገድ የሆነ ነገር እየጠየቀ ነው?', om: 'Balleessuuf waan tokko gaafachaa jiraa?', ti: 'ንምእላዩ ገለ ነገር ይሓትት ኣሎ ዶ?', ar: 'هل يطلب شيئًا مقابل حذفه؟', so: 'Ma wax buu ku weydiinayaa si uu u tirtiro?', label: { en: 'Demands something to remove it', am: 'ለማስወገድ ነገር ይጠይቃል' } },
    ],
    reading: () => ({
      en: 'This is image-based abuse. The person who made it is the one in the wrong.', am: 'ይህ በምስል የሚፈጸም ጥቃት ነው። ጥፋተኛው የሠራው ሰው ነው።',
      om: 'Kun miidhaa suuraan raawwatamu dha. Kan balleesse nama hojjete sana.', ti: 'እዚ ብስእሊ ዝፍጸም ዓመጽ እዩ። ጌጋኛ ዝሰርሖ ሰብ እዩ።',
      ar: 'هذه إساءة عبر الصور. المخطئ هو من صنعها.', so: 'Tani waa xadgudub sawir ku saleysan. Qofka sameeyay ayaa khaldan.',
    }),
    advice: (a) => [
      'fakeisnot',
      ...(maybe(a, 'posted') ? ['takedown'] : []),
      ...(maybe(a, 'sexual') ? ['preblock'] : []),
      ...(maybe(a, 'demand') ? ['nopay'] : []),
      'proof', 'tell',
    ],
  },
  {
    id: 'tracking', icon: '📍', hue: '#d84315',
    title: {
      en: 'Someone is secretly tracking where I am', am: 'አንድ ሰው ያለሁበትን በሚስጥር ይከታተላል',
      om: 'Namni tokko iccitiin bakka ani jiru hordofa', ti: 'ሓደ ሰብ ዘለኹዎ ቦታ ብሕቡእ ይከታተል',
      ar: 'يتعقّب أحدهم مكاني سرًا', so: 'Qof ayaa si qarsoodi ah ula socda meesha aan joogo',
    },
    short: { en: 'Secret location tracking', am: 'በሚስጥር ቦታ መከታተል', om: 'Bakka iccitiin hordofuu', ti: 'ብሕቡእ ቦታ ምክትታል', ar: 'تتبّع سري للموقع', so: 'Raadraac qarsoodi ah oo goobta' },
    questions: [
      SAFETY,
      { k: 'knows', en: 'Does he know where you were without being told?', am: 'ሳትነግሪው የት እንደነበርሽ ያውቃል?', om: 'Utuu hin himin bakka ati turte ni beekaa?', ti: 'ከይነገርክዮ ኣበይ ከም ዝነበርኪ ይፈልጥ ዶ?', ar: 'هل يعرف أين كنتِ دون أن تخبريه؟', so: 'Ma yaqaan meeshii aad joogtay adigoo aan u sheegin?', label: { en: 'Knows where she was', am: 'የት እንደነበረች ያውቃል' } },
      { k: 'device', en: 'Has he had your phone, or given you a phone or gift?', am: 'ስልክሽን ይዞ ያውቃል፣ ወይም ስልክ ወይም ስጦታ ሰጥቶሻል?', om: 'Bilbila kee qabateeraa, ykn bilbila ykn kennaa siif kenneeraa?', ti: 'ተሌፎንኪ ሒዙ ይፈልጥ ዶ፣ ወይ ተሌፎን ወይ ህያብ ሂቡኪ?', ar: 'هل أخذ هاتفكِ، أو أعطاكِ هاتفًا أو هدية؟', so: 'Ma qaatay taleefankaaga, ama ma ku siiyay taleefan ama hadiyad?', label: { en: 'Had her phone or gave a device', am: 'ስልኳን ይዟል ወይም መሣሪያ ሰጥቷል' } },
      { k: 'sharing', en: 'Is location sharing on in your phone or apps?', am: 'በስልክሽ ወይም በመተግበሪያዎች የቦታ ማጋራት በርቷል?', om: 'Bilbila ykn appii kee keessatti bakka qooduun banaa dha?', ti: 'ኣብ ተሌፎንኪ ወይ ኣፕታት ምክፋል ቦታ ተወሊዑ ዶ?', ar: 'هل مشاركة الموقع مفعّلة في هاتفكِ أو تطبيقاتكِ؟', so: 'Wadaagista goobta ma ka shidan tahay taleefankaaga ama barnaamijyada?', label: { en: 'Location sharing is on', am: 'የቦታ ማጋራት በርቷል' } },
    ],
    reading: () => ({
      en: 'Being tracked without consent is stalking. Your safety comes first.', am: 'ያለፈቃድሽ መከታተል ክትትል (ስቶኪንግ) ነው። ደህንነትሽ ይቅደም።',
      om: 'Hayyama malee hordofamuun hordoffii seeraan ala dha. Nageenyi kee dursa.', ti: 'ብዘይ ፍቓድኪ ምክትታል ምህዳን እዩ። ድሕንነትኪ ይቕድም።',
      ar: 'التعقّب دون موافقتكِ ملاحقة. سلامتكِ أولًا.', so: 'In lagula socdo ogolaanshahaaga la’aan waa daba-galka. Badbaadadaadu ayaa ka horreysa.',
    }),
    advice: (a) => [
      ...(maybe(a, 'safety') ? ['safeplan'] : []),
      ...(maybe(a, 'sharing') ? ['locoff'] : []),
      ...(maybe(a, 'device') ? ['checkphone'] : []),
      'lock', 'tell',
    ],
  },
  {
    id: 'doxx', icon: '🏠', hue: '#2e7d32',
    title: {
      en: 'Someone published my phone number or home address', am: 'አንድ ሰው ስልክ ቁጥሬን ወይም የቤት አድራሻዬን ለጥፏል',
      om: 'Namni tokko lakkoofsa bilbila koo ykn teessoo mana koo maxxanse', ti: 'ሓደ ሰብ ቁጽሪ ተሌፎነይ ወይ ኣድራሻ ገዛይ ለጢፉ',
      ar: 'نشر أحدهم رقم هاتفي أو عنوان منزلي', so: 'Qof ayaa daabacay lambarkayga ama cinwaanka gurigayga',
    },
    short: { en: 'Phone number or address published', am: 'ስልክ ቁጥር ወይም አድራሻ ተለጥፏል', om: 'Lakkoofsa bilbilaa ykn teessoo maxxanfame', ti: 'ቁጽሪ ተሌፎን ወይ ኣድራሻ ተለጢፉ', ar: 'نشر رقم الهاتف أو العنوان', so: 'Lambar ama cinwaan la daabacay' },
    questions: [
      SAFETY,
      { k: 'address', en: 'Was your home address shared?', am: 'የቤት አድራሻሽ ተጋርቷል?', om: 'Teessoon mana keetii qoodameeraa?', ti: 'ኣድራሻ ገዛኺ ተኻፊሉ ዶ?', ar: 'هل تمت مشاركة عنوان منزلكِ؟', so: 'Ma la wadaagay cinwaanka gurigaaga?', label: { en: 'Home address shared', am: 'የቤት አድራሻዋ ተጋርቷል' } },
      { k: 'strangers', en: 'Are strangers calling, messaging or coming to you?', am: 'የማታውቂያቸው ሰዎች እየደወሉ፣ እየላኩ ወይም እየመጡ ነው?', om: 'Namoonni ati hin beekne si bilbilaa, ergaa siif ergaa ykn sitti dhufaa jiru?', ti: 'ዘይትፈልጥዮም ሰባት ይድውሉ፣ መልእኽቲ ይሰዱ ወይ ናባኺ ይመጹ ኣለዉ ዶ?', ar: 'هل يتصل بكِ غرباء أو يراسلونكِ أو يأتون إليكِ؟', so: 'Ma dad aanad aqoon ayaa ku soo wacaya, fariin kuu soo diraya ama kuu imanaya?', label: { en: 'Strangers contacting her', am: 'የማታውቃቸው ሰዎች ያገኟታል' } },
      { k: 'visible', en: 'Is it still online right now?', am: 'አሁንም በኦንላይን ይታያል?', om: 'Ammas interneetii irra jiraa?', ti: 'ሕጂ’ውን ኣብ መስመር ኣሎ ዶ?', ar: 'هل ما زال منشورًا على الإنترنت الآن؟', so: 'Weli ma online ayuu ku jiraa hadda?', label: { en: 'Still online', am: 'አሁንም ይታያል' } },
    ],
    reading: () => ({
      en: 'Sharing your private details to harm you is doxxing. It is not your fault.', am: 'ልትጎጂ ብሎ የግል መረጃሽን ማጋራት ዶክሲንግ ይባላል። ያንቺ ጥፋት አይደለም።',
      om: 'Si miidhuuf odeeffannoo dhuunfaa kee qooduun doxxing jedhama. Kun yakka kee miti.', ti: 'ንኽጎድኣኪ ውልቃዊ ሓበሬታኺ ምክፋል ዶክሲንግ ይበሃል። እዚ ጌጋኺ ኣይኮነን።',
      ar: 'نشر معلوماتكِ الخاصة لإيذائكِ يُسمّى "دوكسينغ". هذا ليس ذنبكِ.', so: 'Wadaagidda macluumaadkaaga gaarka ah si lagu dhibo waxaa la yiraahdaa doxxing. Tani ma aha khaladkaaga.',
    }),
    advice: (a) => [
      ...(maybe(a, 'address') ? ['safeplan'] : []),
      ...(maybe(a, 'visible') ? ['takedown'] : []),
      ...(maybe(a, 'strangers') ? ['blockcalls'] : []),
      'proof', 'tell',
    ],
  },
  {
    id: 'messages', icon: '💬', hue: '#455a64',
    title: {
      en: 'I keep receiving abusive messages', am: 'የሚያንገላቱ መልእክቶች በተደጋጋሚ ይደርሱኛል',
      om: 'Ergaawwan miidhaa qaban irra deddeebiin natti dhufu', ti: 'ዘሳቕዩ መልእኽቲ ብተደጋጋሚ ይመጹኒ',
      ar: 'تصلني رسائل مسيئة باستمرار', so: 'Waxaa si joogto ah ii imanaya fariimo xun',
    },
    short: { en: 'Repeated abusive messages', am: 'ተደጋጋሚ አንገላቺ መልእክቶች', om: 'Ergaa miidhaa irra deddeebii', ti: 'ተደጋጋሚ ዘሳቕዩ መልእኽቲ', ar: 'رسائل مسيئة متكررة', so: 'Fariimo xun oo soo noqnoqda' },
    questions: [
      SAFETY,
      { k: 'same', en: 'Is it the same person every time?', am: 'ሁልጊዜ ያው ሰው ነው?', om: 'Yeroo hunda nama tokkuma?', ti: 'ኩሉ ግዜ እቲ ሓደ ሰብ ድዩ?', ar: 'هل هو الشخص نفسه في كل مرة؟', so: 'Mar walba ma isla qofkii baa?', label: { en: 'Same person each time', am: 'ሁልጊዜ ያው ሰው' } },
      { k: 'known', en: 'Do you know who it is?', am: 'ማን እንደሆነ ታውቂያለሽ?', om: 'Eenyu akka ta’e ni beektaa?', ti: 'መን ምዃኑ ትፈልጢ ዶ?', ar: 'هل تعرفين من هو؟', so: 'Ma taqaannaa cidda uu yahay?', label: { en: 'She knows who it is', am: 'ማን እንደሆነ ታውቃለች' } },
      { k: 'sexual', en: 'Are the messages sexual?', am: 'መልእክቶቹ ጾታዊ ናቸው?', om: 'Ergaawwan sun kan saalqunnamtii?', ti: 'እቶም መልእኽቲ ጾታዊ ድዮም?', ar: 'هل الرسائل جنسية؟', so: 'Fariimuhu ma galmo ayay ku saabsan yihiin?', label: { en: 'Sexual messages', am: 'ጾታዊ መልእክቶች' } },
    ],
    reading: () => ({
      en: "Repeated abusive messages are harassment. You don't have to reply.", am: 'ተደጋጋሚ አንገላቺ መልእክቶች ትንኮሳ ናቸው። መመለስ የለብሽም።',
      om: 'Ergaa miidhaa irra deddeebii dararaa dha. Deebisuu hin qabdu.', ti: 'ተደጋጋሚ ዘሳቕዩ መልእኽቲ ምጽራፍ እዩ። ክትምልሲ የብልክን።',
      ar: 'الرسائل المسيئة المتكررة تحرّش. لستِ مضطرة للرد.', so: 'Fariimaha xun ee soo noqnoqda waa dhibaateyn. Uma baahnid inaad ka jawaabto.',
    }),
    advice: (a) => ['stopreply', 'block', ...(maybe(a, 'same') ? ['timeline'] : []), 'tell'],
  },
];

export const caseById = (id: CaseId) => CASES.find((c) => c.id === id)!;

/** Advice keys for her answers, without duplicates. */
export const adviceFor = (c: Case, a: Answers) => [...new Set(c.advice(a))];

/** Plain-English lines for the partner's report: everything she answered yes or not sure to. */
export const reportDetails = (c: Case, a: Answers): string[] =>
  c.questions
    .filter((q) => a[q.k] === 'yes' || a[q.k] === 'ns')
    .map((q) => (a[q.k] === 'ns' ? `${q.label.en} (not sure)` : q.label.en));
