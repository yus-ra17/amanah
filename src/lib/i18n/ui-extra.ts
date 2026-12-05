/**
 * Safety-space interface text in Afaan Oromoo, Tigrinya, Arabic and Somali.
 *
 * Covers the main path: menus, the 8 cards, questions, results and the report.
 * Anything missing falls back (Tigrinya → Amharic, the others → English).
 * FIRST DRAFTS: every line must be checked by a native speaker before launch.
 * Arabic and Tigrinya address a woman (feminine forms), like the Amharic.
 */
import type { UIKey } from './strings';

type Table = Partial<Record<UIKey, string>>;

const om: Table = {
  voice: 'Sagalee', exit: "Saffisaan ba'i", police: "Amma poolisii bilbili: 991 (ni mirkanaa'a)",
  home: 'Maaltu si mudataa jira?', homeSub: 'Kan haala kee waliin walitti dhiyaatu tuqi.',
  navCheck: 'Ergaa qori', navHelp: 'Amma gargaarsa', navTools: 'Meeshaalee koo',
  yes: 'Eeyyee', no: 'Lakki', ns: 'Hin beeku', back: "Deebi'i", next: 'Itti aanu', skip: 'Darbi', save: "Olkaa'i",
  saved: "Olkaa'ameera, cufameera", cont: 'Itti fufi', cancel: 'Haqi', home2: 'Fuula jalqabaa', wait: 'Xiqqoo eegi…',
  qOf: 'Gaaffii {i} keessaa {n}', told: 'Kan ati natti himte', tapChange: 'Jijjiiruuf sarara tuqi.',
  looks: 'Kun maal fakkaata', do3: 'Amma waan 3 kana godhi', more: 'Tarkaanfiiwwan dabalataa', less: 'Tarkaanfii muraasa',
  sendReport: 'Gabaasa koo ergi', suggested: 'Ergaa irraa kan yaadame: maaloo mirkaneessi', sign: 'Afaan mallattoo',
  repReady: "Gabaasni kee qophaa'eera", repAuto: 'Deebii kee irraa guutameera. Mirkaneessiitii Ergi tuqi.',
  repProblem: 'Rakkoo', repTold: 'Kan ati himte', repHis: 'Odeeffannoo isaa dabali (yoo barbaachise)', repTo: 'Kan itti ergamu',
  repNoOrg: 'Amma dhaabbanni gabaasa fudhatu hin jiru.', notIncl: 'Hin dabalatu:',
  notInclTxt: 'maqaa kee, lakkoofsa bilbila kee, bakka ati jirtu.', notInclTxtC: 'maqaa kee, bakka ati jirtu.',
  complaint: "Akka komii keetti ergama malee akka dhugaa mirkanaa'eetti miti. Gabaasni sobaa seeraan si gaafachiisuu danda'a.",
  contactQ: "Akkamitti si qunnamuu danda'u? (filannoo)", cNone: 'Na hin qunnaminaa', cSms: 'SMS bilbila kanaan',
  cCall: 'Bilbila kanatti bilbilaa', contactNum: 'Lakkoofsa kee, akka itti fayyadaman', sendNow: 'Ergi', sending: 'Ergamaa jira…',
  sentOk: "Gabaasni kee ga'eera.",
  queued: "Amma erguun hin danda'amne. Cufamee olkaa'ameera; yeroo itti aanu interneetiin bantu ni ergama.",
  limit: "Har'a gabaasa 3 ergiteetta. Kan dabalataa boru ergi.", sendFail: "Rakkoon uumame. Maaloo irra deebi'ii yaali.",
  r1: 'Lakkoofsa bilbila isaa', r2: 'Maqaa fayyadamaa fi marsariitii isaa', r3: 'Maqaa isaa',
  calmT: 'Waan sirrii hojjette.', calm1: 'Kun yakka kee miti. Gargaarsi amma hordofaa jira.',
  calmDont: "Maaloo hin godhin: maallaqa hin kaffalin, suuraa ykn odeeffannoo dabalataa hin ergin, hin doorsisin, waa'ee isaa hin maxxansin, maatii isaa hin qunnamin.",
  calmDo: "Godhi: haasaa olkaa'i (hin haqin), jecha icciitii jijjiiri, nama tokko kan amantu itti himi.",
  calmContact: 'Karaa ati filatteen si qunnamu.', tReply: 'Maal barreessuu qaba?',
  defaultPinWarn: 'PIN jalqabaa 1234 fayyadamaa jirta. Akka ati qofti beektuuf jijjiiri.', tPin: 'PIN koo jijjiiri',
  pinDone: "PIN haaraan kee olkaa'ameera.", toolsT: 'Meeshaalee koo', helpT: 'Amma gargaarsa', detT: 'Ergaa qori',
  tProof: "Ragaa olkaa'ame", tTime: 'Yeroo rakkinaa', tStalk: 'Na hordofaa jiraa?', tTell: 'Dursa nama tokkotti himi',
  tFam: 'Ergaa maatii', tCode: 'Jecha icciitii akeekkachiisaa', tPre: 'Suuraa dursee dhorki', tTake: 'Meeshaa balleessuu',
  tLock: 'Akkaawuntii koo cufi', tMinor: "Yoo umuriin kee 18 gadi ta'e", tRights: 'Mirga kee (Itoophiyaa)',
  dirT: 'Bakkeewwan gargaaran', call: 'Bilbili',
};

const ti: Table = {
  voice: 'ድምጺ', exit: 'ቀልጢፍኪ ውጺ', police: 'ሕጂ ፖሊስ ደውሊ፦ 991 (ክረጋገጽ እዩ)',
  home: 'እንታይ ይገጥመኪ ኣሎ?', homeSub: 'ምስ ኩነታትኪ ዝቐረበ ጠውቒ።',
  navCheck: 'መልእኽቲ መርምሪ', navHelp: 'ሕጂ ሓገዝ', navTools: 'መሳርሒታተይ',
  yes: 'እወ', no: 'ኣይፋልን', ns: 'ርግጸኛ ኣይኮንኩን', back: 'ተመለሲ', next: 'ቀጻሊ', skip: 'ሕለፊ', save: 'ዓቕቢ',
  saved: 'ተዓቂቡን ተዓጽዩን', cont: 'ቀጽሊ', cancel: 'ሰርዚ', home2: 'መበገሲ', wait: 'ቁሩብ ጽንሒ…',
  qOf: 'ሕቶ {i} ካብ {n}', told: 'ዝነገርክኒ', tapChange: 'ንምቕያር ነቲ መስመር ጠውቒ።',
  looks: 'እዚ እንታይ ይመስል', do3: 'ሕጂ እዘን 3 ግበሪ', more: 'ተወሳኺ ስጉምትታት', less: 'ውሑድ ስጉምትታት',
  sendReport: 'ጸብጻበይ ስደዲ', suggested: 'ካብቲ መልእኽቲ ዝተሓበረ፦ በጃኺ ኣረጋግጺ', sign: 'ቋንቋ ምልክት',
  repReady: 'ጸብጻብኪ ድሉው እዩ', repAuto: 'ካብ መልስታትኪ ተመሊኡ ኣሎ። ኣረጋጊጽኪ ስደዲ ጠውቒ።',
  repProblem: 'ጸገም', repTold: 'ዝነገርክዮ', repHis: 'ሓበሬታኡ ወስኺ (እንተ ደሊኺ)', repTo: 'ዝስደደሉ',
  repNoOrg: 'ሕጂ ጸብጻብ ዝቕበል ትካል የለን።', notIncl: 'ዘይሓዘ፦',
  notInclTxt: 'ስምኪ፣ ቁጽሪ ተሌፎንኪ፣ ዘለኽዮ ቦታ።', notInclTxtC: 'ስምኪ፣ ዘለኽዮ ቦታ።',
  complaint: 'ከም ናይ ገዛእ ርእስኺ ጥርዓን እዩ ዝስደድ፣ ከም ዝተረጋገጸ ሓቂ ኣይኮነን። ሓሶት ጸብጻብ ሕጋዊ ሳዕቤን ክህልዎ ይኽእል።',
  contactQ: 'ብኸመይ ክረኽቡኺ ይኽእሉ? (ኣማራጺ)', cNone: 'ኣይትረኽቡኒ', cSms: 'ብSMS ናብዚ ተሌፎን',
  cCall: 'ናብዚ ተሌፎን ደውሉ', contactNum: 'ቁጽርኺ፣ ንኽጥቀሙሉ', sendNow: 'ስደዲ', sending: 'ይለኣኽ ኣሎ…',
  sentOk: 'ጸብጻብኪ በጺሑ።',
  queued: 'ሕጂ ክለኣኽ ኣይከኣለን። ተዓጽዩ ተዓቂቡ ኣሎ፤ ብድሕሪ ሕጂ ምስ ኢንተርነት ክትከፍትዮ ከለኺ ክለኣኽ እዩ።',
  limit: 'ሎሚ 3 ጸብጻባት ሰዲድኪ። ተወሳኺ ጽባሕ ስደዲ።', sendFail: 'ጸገም ኣጋጢሙ። በጃኺ እንደገና ፈትኒ።',
  r1: 'ቁጽሪ ተሌፎኑ', r2: 'ስም ተጠቃሚኡን መድረኹን', r3: 'ስሙ',
  calmT: 'ቅኑዕ ነገር ገይርኪ።', calm1: 'እዚ ጌጋኺ ኣይኮነን። ሕጂ ሓገዝ ይከታተሎ ኣሎ።',
  calmDont: 'በጃኺ ኣይትግበሪ፦ ኣይትኽፈሊ፣ ተወሳኺ ስእሊ ወይ ሓበሬታ ኣይትስደዲ፣ ኣይተፈራርሂ፣ ብዛዕባኡ ኣይትለጥፊ፣ ስድራኡ ኣይትረኽቢ።',
  calmDo: 'ግበሪ፦ ዕላል ዓቅቢ (ኣይትደምስሲ)፣ ፓስዎርድ ቀይሪ፣ ንሓደ እትኣምንዮ ሰብ ንገሪ።',
  calmContact: 'ብዝመረጽክዮ መገዲ ክረኽቡኺ እዮም።', tReply: 'እንታይ ክጽሕፍ?',
  defaultPinWarn: 'ናይ መጀመርታ PIN 1234 ትጥቀሚ ኣለኺ። ንስኺ ጥራይ ክትፈልጥዮ ቀይርዮ።', tPin: 'PIN ቀይር',
  pinDone: 'ሓድሽ PIN ተዓቂቡ።', toolsT: 'መሳርሒታተይ', helpT: 'ሕጂ ሓገዝ', detT: 'መልእኽቲ መርምሪ',
  tProof: 'ዝተዓቀበ መርትዖ', tTime: 'መስመር ግዜ ምጽራፍ', tStalk: 'ይከታተለኒ ድዩ?', tTell: 'ቅድም ንሓደ ሰብ ንገሪ',
  tFam: 'መልእኽቲ ስድራ', tCode: 'ምስጢራዊ ቃል መጠንቀቕታ', tPre: 'ስእሊ ኣቐዲምኪ ዓግቲ', tTake: 'መሳርሒ ምእላይ',
  tLock: 'ሕሳባተይ ዕጸዊ', tMinor: 'ካብ 18 ዓመት ንታሕቲ እንተኾንኪ', tRights: 'መሰላትኪ (ኢትዮጵያ)',
  dirT: 'ክሕግዙ ዝኽእሉ ቦታታት', call: 'ደውሊ',
};

const ar: Table = {
  voice: 'الصوت', exit: 'خروج سريع', police: 'اتصلي بالشرطة الآن: 991 (يُرجى التحقق)',
  home: 'ماذا يحدث لكِ؟', homeSub: 'اختاري الأقرب إلى ما تمرّين به.',
  navCheck: 'افحصي رسالة', navHelp: 'مساعدة الآن', navTools: 'أدواتي',
  yes: 'نعم', no: 'لا', ns: 'لستُ متأكدة', back: 'رجوع', next: 'التالي', skip: 'تخطّي', save: 'حفظ',
  saved: 'تم الحفظ والقفل', cont: 'متابعة', cancel: 'إلغاء', home2: 'الرئيسية', wait: 'لحظة…',
  qOf: 'السؤال {i} من {n}', told: 'ما أخبرتِني به', tapChange: 'اضغطي على أي سطر لتغييره.',
  looks: 'كيف يبدو هذا', do3: 'افعلي هذه الأمور الثلاثة الآن', more: 'خطوات إضافية', less: 'خطوات أقل',
  sendReport: 'أرسلي بلاغي', suggested: 'مقترح من الرسالة: يُرجى التأكيد', sign: 'لغة الإشارة',
  repReady: 'بلاغكِ جاهز', repAuto: 'ملأناه من إجاباتكِ. راجعيه ثم اضغطي إرسال.',
  repProblem: 'المشكلة', repTold: 'ما قلتِه', repHis: 'أضيفي معلوماته (اختياري)', repTo: 'يُرسل إلى',
  repNoOrg: 'لا توجد جهة تستقبل البلاغات الآن.', notIncl: 'لا يتضمن:',
  notInclTxt: 'اسمكِ، رقم هاتفكِ، مكانكِ.', notInclTxtC: 'اسمكِ، مكانكِ.',
  complaint: 'يُرسل كشكوى منكِ، لا كحقيقة مثبتة. البلاغ الكاذب قد تترتب عليه عواقب قانونية.',
  contactQ: 'كيف يمكنهم التواصل معكِ؟ (اختياري)', cNone: 'لا تتواصلوا معي', cSms: 'رسالة SMS لهذا الهاتف',
  cCall: 'اتصال بهذا الهاتف', contactNum: 'رقمكِ ليستخدموه', sendNow: 'إرسال', sending: 'جارٍ الإرسال…',
  sentOk: 'تم استلام بلاغكِ.',
  queued: 'تعذّر الإرسال الآن. تم حفظه مقفلاً، وسيُرسل عندما تفتحين هذه المساحة مع اتصال بالإنترنت.',
  limit: 'أرسلتِ 3 بلاغات اليوم. يمكنكِ إرسال المزيد غدًا.', sendFail: 'حدث خطأ. يُرجى المحاولة مرة أخرى.',
  r1: 'رقم هاتفه', r2: 'اسم المستخدم والمنصة', r3: 'اسمه',
  calmT: 'لقد فعلتِ الصواب.', calm1: 'هذا ليس ذنبكِ. المساعدة تتابع الأمر الآن.',
  calmDont: 'من فضلكِ لا: تدفعي له، ترسلي صورًا أو معلومات أخرى، تهدّديه، تنشري عنه، أو تتواصلي مع عائلته.',
  calmDo: 'افعلي: احتفظي بالمحادثة (لا تحذفيها)، غيّري كلمات المرور، وأخبري شخصًا تثقين به.',
  calmContact: 'سيتواصلون معكِ بالطريقة التي اخترتِها.', tReply: 'ماذا أكتب؟',
  defaultPinWarn: 'أنتِ تستخدمين الرمز الأولي 1234. غيّريه ليكون معروفًا لكِ وحدكِ.', tPin: 'تغيير رمزي',
  pinDone: 'تم حفظ الرموز الجديدة.', toolsT: 'أدواتي', helpT: 'مساعدة الآن', detT: 'افحصي رسالة',
  tProof: 'الأدلة المحفوظة', tTime: 'سجل المضايقات', tStalk: 'هل يراقبني؟', tTell: 'أخبري شخصًا أولًا',
  tFam: 'رسالة للعائلة', tCode: 'كلمة سر للتنبيه', tPre: 'احظري الصورة مسبقًا', tTake: 'أدوات الإزالة',
  tLock: 'أمّني حساباتي', tMinor: 'إذا كان عمركِ أقل من 18', tRights: 'حقوقكِ (إثيوبيا)',
  dirT: 'جهات يمكنها المساعدة', call: 'اتصال',
};

const so: Table = {
  voice: 'Cod', exit: 'Si degdeg ah u bax', police: 'Hadda wac booliska: 991 (waa la xaqiijin doonaa)',
  home: 'Maxaa kugu dhacaya?', homeSub: 'Dooro midka ugu dhow xaaladdaada.',
  navCheck: 'Hubi fariin', navHelp: 'Caawimaad hadda', navTools: 'Qalabkayga',
  yes: 'Haa', no: 'Maya', ns: 'Ma hubo', back: 'Dib u noqo', next: 'Xiga', skip: 'Ka bood', save: 'Kaydi',
  saved: 'Waa la kaydiyay oo la xiray', cont: 'Sii wad', cancel: 'Jooji', home2: 'Bogga hore', wait: 'Daqiiqad…',
  qOf: "Su'aal {i} ee {n}", told: 'Waxa aad ii sheegtay', tapChange: 'Taabo sadar si aad u beddesho.',
  looks: 'Waxa ay u egtahay', do3: 'Hadda samee 3-dan arrimood', more: 'Tallaabooyin dheeraad ah', less: 'Tallaabooyin ka yar',
  sendReport: 'Dir warbixintayda', suggested: 'Laga soo jeediyay fariinta: fadlan xaqiiji', sign: 'Luuqadda calaamadaha',
  repReady: 'Warbixintaadu waa diyaar', repAuto: 'Waxaan ka buuxinay jawaabahaaga. Hubi, kadib taabo Dir.',
  repProblem: 'Dhibaatada', repTold: 'Waxa aad sheegtay', repHis: 'Ku dar macluumaadkiisa (ikhtiyaari)', repTo: 'Waxaa loo diraa',
  repNoOrg: 'Hadda ma jiro urur qaata warbixinnada.', notIncl: 'Kuma jiro:',
  notInclTxt: 'magacaaga, lambarkaaga, goobta aad joogto.', notInclTxtC: 'magacaaga, goobta aad joogto.',
  complaint: 'Waxaa loo diraa sidii cabashadaada, ee ma aha xaqiiq la xaqiijiyay. Warbixin been ah waxay yeelan kartaa cawaaqib sharci.',
  contactQ: 'Sidee lagula soo xiriiri karaa? (ikhtiyaari)', cNone: 'Ha ila soo xiriirin', cSms: 'SMS taleefankan',
  cCall: 'Wac taleefankan', contactNum: 'Lambarkaaga, si ay u isticmaalaan', sendNow: 'Dir', sending: 'Waa la dirayaa…',
  sentOk: 'Warbixintaada waa la helay.',
  queued: 'Hadda lama diri karin. Waa la xiray oo la kaydiyay, waxaana la diri doonaa marka xigta ee aad furto adoo internet haysta.',
  limit: 'Maanta waxaad dirtay 3 warbixinood. Kuwa kale berri dir.', sendFail: 'Khalad ayaa dhacay. Fadlan isku day mar kale.',
  r1: 'Lambarka taleefankiisa', r2: 'Magaca isticmaalaha iyo barxadda', r3: 'Magaciisa',
  calmT: 'Waxa saxda ah ayaad samaysay.', calm1: 'Tani ma aha khaladkaaga. Caawimaad ayaa hadda wax ka qabanaysa.',
  calmDont: 'Fadlan ha: lacag siin, ha dirin sawiro ama macluumaad kale, ha u hanjabin, wax ha ka qorin, ha la xiriirin qoyskiisa.',
  calmDo: 'Samee: kaydi wada-hadalka (ha tirtirin), beddel furahaaga sirta ah, oo u sheeg qof aad aaminto.',
  calmContact: 'Waxay kula soo xiriiri doonaan sida aad dooratay.', tReply: 'Maxaan qoraa?',
  defaultPinWarn: 'Waxaad isticmaalaysaa PIN-ka bilowga 1234. Beddel si adiga keliya u ogaato.', tPin: 'Beddel PIN-kayga',
  pinDone: 'PIN-kaaga cusub waa la kaydiyay.', toolsT: 'Qalabkayga', helpT: 'Caawimaad hadda', detT: 'Hubi fariin',
  tProof: 'Caddaymaha la kaydiyay', tTime: 'Jadwalka dhibaatada', tStalk: 'Ma ila socdaa?', tTell: 'Marka hore u sheeg qof',
  tFam: 'Fariin qoyska', tCode: 'Erey sir ah oo digniin', tPre: 'Horay u xannib sawirka', tTake: 'Qalabka ka saarista',
  tLock: 'Xidh akoonadayda', tMinor: 'Haddii aad ka yar tahay 18', tRights: 'Xuquuqdaada (Itoobiya)',
  dirT: 'Meelaha caawin kara', call: 'Wac',
};


/** The small sign-language guide (see components/safety/SignGuide.tsx). */
const SIGN: Record<'om' | 'ti' | 'ar' | 'so', Table> = {
  om: {
    sgTitle: 'Qajeelfama afaan mallattoo', sgShow: 'Natti agarsiisi',
    sgNoVideo: 'Viidiyoon afaan mallattoo tarkaanfii kanaaf waraabamaa jira. Ammaaf fakkii fi tarkaanfiiwwan hordofi.',
    sg_home: 'Kaardii rakkoo kee waliin walitti dhiyaatu filadhu.', sg_q: 'Gaaffii dubbisi. Eeyyee, Lakki ykn Hin beeku tuqi.',
    sg_result: 'Tarkaanfiiwwan 3 raawwadhu. Achiin gabaasa kee erguuf qabduu cuquliisa tuqi.', sg_report: 'Gabaasa kee mirkaneessi. Ergi tuqi.',
    sg_calm: 'Gabaasni kee xumurameera. Waan sirrii hojjette.', sg_det: 'Ergaa isaa saanduqa keessa maxxansi. Qori tuqi.',
    sg_help: 'Gargaarsaaf bilbiluuf qabduu tuqi.', sg_tools: 'Of eeguuf meeshaa filadhu.',
    sg_other: "Fuula dubbisi. Deebi'uuf Deebi'i tuqi. Yeroo kamiyyuu dhoksuuf Saffisaan ba'i tuqi.",
  },
  ti: {
    sgTitle: 'መምርሒ ቋንቋ ምልክት', sgShow: 'ኣርእይኒ',
    sgNoVideo: 'ናይዚ ስጉምቲ ቪድዮ ቋንቋ ምልክት ይቕረጽ ኣሎ። ንሕጂ ነቲ ስእልን ስጉምትታትን ተኸተሊ።',
    sg_home: 'ምስ ጸገምኪ ዝቐረበ ካርድ ምረጺ።', sg_q: 'ሕቶ ኣንብቢ። እወ፣ ኣይፋልን ወይ ርግጸኛ ኣይኮንኩን ጠውቒ።',
    sg_result: '3 ስጉምትታት ግበሪ። ድሕሪኡ ጸብጻብኪ ንምስዳድ ሰማያዊ መልጎም ጠውቒ።', sg_report: 'ጸብጻብኪ ኣረጋግጺ። ስደዲ ጠውቒ።',
    sg_calm: 'ጸብጻብኪ ተዛዚሙ። ቅኑዕ ነገር ገይርኪ።', sg_det: 'መልእኽቱ ኣብቲ ሳጹን ለጥፊ። መርምሪ ጠውቒ።',
    sg_help: 'ሓገዝ ንምድዋል መልጎም ጠውቒ።', sg_tools: 'ንርእስኺ ንምሕላው መሳርሒ ምረጺ።',
    sg_other: 'ነቲ ገጽ ኣንብቢ። ንምምላስ ተመለሲ ጠውቒ። ኣብ ዝኾነ ግዜ ንምሕባእ ቀልጢፍኪ ውጺ ጠውቒ።',
  },
  ar: {
    sgTitle: 'دليل لغة الإشارة', sgShow: 'أريني',
    sgNoVideo: 'يجري تسجيل فيديو بلغة الإشارة لهذه الخطوة. الآن اتبعي الصورة والخطوات.',
    sg_home: 'اختاري البطاقة الأقرب إلى مشكلتكِ.', sg_q: 'اقرئي السؤال. اضغطي نعم أو لا أو لستُ متأكدة.',
    sg_result: 'نفّذي الخطوات الثلاث. ثم اضغطي الزر الأزرق لإرسال بلاغكِ.', sg_report: 'راجعي بلاغكِ. اضغطي إرسال.',
    sg_calm: 'تم بلاغكِ. لقد فعلتِ الصواب.', sg_det: 'الصقي رسالته في المربع. اضغطي افحصي.',
    sg_help: 'اضغطي زرًا للاتصال طلبًا للمساعدة.', sg_tools: 'اختاري أداة لحماية نفسكِ.',
    sg_other: 'اقرئي الشاشة. اضغطي رجوع للعودة. اضغطي خروج سريع للإخفاء في أي وقت.',
  },
  so: {
    sgTitle: 'Hagaha luuqadda calaamadaha', sgShow: 'I tus',
    sgNoVideo: 'Muuqaal luuqadda calaamadaha ee tallaabadan waa la duubayaa. Hadda raac sawirka iyo tallaabooyinka.',
    sg_home: 'Dooro kaarka ugu dhow dhibaatadaada.', sg_q: "Akhri su'aasha. Taabo Haa, Maya ama Ma hubo.",
    sg_result: 'Samee 3-da tallaabo. Kadib taabo badhanka buluugga ah si aad u dirto warbixintaada.', sg_report: 'Hubi warbixintaada. Taabo Dir.',
    sg_calm: 'Warbixintaada waa dhammaatay. Waxa saxda ah ayaad samaysay.', sg_det: 'Ku dheji fariintiisa sanduuqa. Taabo Hubi.',
    sg_help: 'Taabo badhan si aad caawimaad u wacdo.', sg_tools: 'Dooro qalab aad isku ilaaliso.',
    sg_other: 'Akhri shaashadda. Taabo Dib u noqo si aad dib ugu noqoto. Taabo Si degdeg ah u bax si aad u qariso wakhti kasta.',
  },
};


/** "People who can help you" (support organizations after each card). */
const SUPPORT: Record<'om' | 'ti' | 'ar' | 'so', Table> = {
  om: {
    supT: 'Namoota si gargaaruu danda’an', supSub: 'Si dhaggeeffachuu, si gorsuu fi tarkaanfii itti aanuuf si gargaaruu danda’u. Bilbiliif ykn marsariitii isaanii daawwadhu.',
    supHot: 'Sarara bilisaa miidhaa saalaa', supPolice: 'Poolisii', supHelp: 'Sarara gargaarsa miidhaa saalaa', supCall: 'Bilbili', supWeb: 'Marsariitii',
    supNote: 'Bilbilli seenaa bilbilaa keessatti, marsariitiin seenaa barbaadduu keessatti mul’ata. Namni bilbila kee yoo sakatta’e, booda haqi ykn tab dhuunfaa fayyadami.',
  },
  ti: {
    supT: 'ክሕግዙኺ ዝኽእሉ', supSub: 'ክሰምዑኺ፣ ክመኽሩኺን ኣብ ዝቕጽል ስጉምቲ ክሕግዙኺን ይኽእሉ። ደውልሎም ወይ መርበብ ሓበሬታኦም ርኣዪ።',
    supHot: 'ናጻ መስመር ጾታዊ ዓመጽ', supPolice: 'ፖሊስ', supHelp: 'መስመር ሓገዝ ጾታዊ ዓመጽ', supCall: 'ደውሊ', supWeb: 'መርበብ',
    supNote: 'ጻውዒታት ኣብ ታሪኽ ጻውዒት፣ መርበባት ኣብ ታሪኽ መርበብ ይርኣዩ። ተሌፎንኪ ዝፍትሽ ሰብ እንተሎ ድሒርኪ ደምስስዮም ወይ ብሕቡእ ታብ ተጠቐሚ።',
  },
  ar: {
    supT: 'جهات يمكنها مساعدتكِ', supSub: 'يمكنهم الاستماع إليكِ ونصحكِ ومساعدتكِ في الخطوة التالية. اتصلي بهم أو زوري موقعهم.',
    supHot: 'خط مجاني للعنف القائم على النوع', supPolice: 'الشرطة', supHelp: 'خط مساعدة العنف القائم على النوع', supCall: 'اتصال', supWeb: 'الموقع',
    supNote: 'تظهر المكالمات في سجل المكالمات والمواقع في سجل المتصفح. إن كان أحد يفتّش هاتفكِ، احذفيها بعد ذلك أو استخدمي نافذة خاصة.',
  },
  so: {
    supT: 'Dadka ku caawin kara', supSub: 'Way ku dhageysan karaan, kula talin karaan oo kaa caawin karaan tallaabada xigta. Wac ama booqo bogooda.',
    supHot: 'Khadka bilaashka ah ee xadgudubka jinsiga', supPolice: 'Booliska', supHelp: 'Khadka caawinta xadgudubka jinsiga', supCall: 'Wac', supWeb: 'Bogga',
    supNote: 'Wicitaannadu waxay ka muuqdaan taariikhda wicitaannada, boggagana taariikhda browser-ka. Haddii qof hubiyo taleefankaaga, tirtir kadib ama isticmaal tab gaar ah.',
  },
};

export const UI_EXTRA = {
  om: { ...om, ...SIGN.om, ...SUPPORT.om },
  ti: { ...ti, ...SIGN.ti, ...SUPPORT.ti },
  ar: { ...ar, ...SIGN.ar, ...SUPPORT.ar },
  so: { ...so, ...SIGN.so, ...SUPPORT.so },
};
