/**
 * All user-facing text for the safety space, in English and Amharic.
 *
 * English and Amharic are drafts: every line must be checked by native speakers
 * (and legal or counselling lines by a lawyer or counsellor) before launch.
 * Every contact marked SAMPLE must be verified. Lines added for the Next.js build
 * are grouped at the end of each language block under "web build".
 */

export type Lang = 'en' | 'am';
export type Answer = 'yes' | 'no' | 'ns';
export type Box = 'A' | 'B' | 'C';
export type Bi = { en: string; am: string };
export type Answers = Record<string, Answer>;
export type Question = Bi & { k: string; when?: (a: Answers) => boolean };
export type Advice = Bi & { go?: string };
export type Category =
  | 'money' | 'marriage' | 'exposure' | 'family'
  | 'deadline' | 'stalking' | 'sexual' | 'bluff';

const en = {
  brand:'Amanah', exit:'Quick exit', lang:'አማርኛ', voice:'Voice', bigger:'A+',
  home:'What is happening?', homeSub:'Tap the one closest to your situation.',
  boxA:'He is threatening me. Nothing is posted yet.', boxB:'He already posted it or sent it to someone.', boxC:'He says he has my photo, but I\'m not sure.',
  navCheck:'Check a message', navHelp:'Get help now', navTools:'My tools',
  yes:'Yes', no:'No', ns:'Not sure', back:'Back', next:'Next', skip:'Skip', save:'Save', saved:'Saved and locked', cont:'Continue', done:'Done', cancel:'Cancel', home2:'Home',
  qOf:'Question {i} of {n}', stepOf:'Step {i} of {n}',
  police:'Call police now: 991 (to be verified)',
  pressure:'He wants you to panic. Deadlines are a pressure tactic. You don\'t have to decide anything now.',
  told:'Here is what you told me', tapChange:'Tap a line to change it.', looks:'What this looks like', do3:'Do these 3 things now', more:'See more steps', less:'Fewer steps', sendReport:'Send my report',
  sign:'Sign language', signNote:'Ethiopian Sign Language video for this screen: to be recorded with a deaf community organization (placeholder).',
  // report flow
  r1:'His phone number', r1h:'Type it, or use the number found in the message you checked.', r2:'His username and platform', r2h:'Example: @sample_user', r3:'His name', r3h:'Skip if you don\'t know it.',
  r4:'What does he want?', wMoney:'Money', wMarry:'Marriage or to come back', wPhotos:'More photos', wOther:'Something else',
  r5:'Add the screenshot', r5h:'Pick it from your gallery. It is never uploaded to any company server.', pickImg:'Choose screenshot', keepCopy:'Keep a locked copy on this phone',
  r6:'Who receives this', r6pick:'Choose who gets your report:', goesTo:'This goes to:', includes:'It includes:', notIncl:'It does not include:', notInclTxt:'your name, your phone number, your location.',
  complaint:'It is sent as your complaint, not as a proven fact. A false report can have legal consequences (wording to be written by a lawyer).',
  contactQ:'How may they contact you? (optional)', cNone:'Don\'t contact me', cSms:'SMS to this phone', cCall:'Call this phone',
  viaTg:', through Telegram', sendNow:'Send', offline:'No internet: the text report goes by SMS. The screenshot stays on your phone to send later or bring in person.',
  limit:'You have sent 3 reports today. To protect everyone from false reports, more can be sent tomorrow, or bring it in person.',
  galleryQ:'Delete the original screenshot from your gallery?', galleryWhy:'Someone with your phone could find it there.', galleryDemo:'In the Android app this deletes it for you. In this demo nothing on your phone is changed.',
  inclHis:'his details', inclWant:'what he wants', inclShot:'the screenshot',
  calmT:'You did the right thing.', calm1:'This is not your fault. Help is now handling it.',
  calmDont:'Please don\'t: pay him, send more photos or information, threaten him, post about him, or contact his family.',
  calmDo:'Do: keep the chat (don\'t delete it), change your passwords, and tell one person you trust.',
  calmContact:'Someone will contact you the way you chose.',
  // detector
  detT:'Check a message', detH:'Paste or type his message. It is checked on this phone only.', detBtn:'Check', samples:'Sample messages:',
  found:'Found in the message:', useInReport:'Use these in my report', linkWarn:'Don\'t open this link. It may steal passwords.',
  detBlack:'This looks like blackmail. Don\'t pay. Save it as proof.', detStalk:'This looks like stalking. Your safety comes first.', detSex:'This looks like sexual harassment. You don\'t have to reply.',
  detBluff:'He makes a vague claim. This may be a bluff, but stay careful.', detNone:'Not sure. Nothing clear was found. If it feels wrong, trust that feeling.',
  startA:'Start: he is threatening me', startC:'Start: I\'m not sure he has it', startStalk:'Check: is he watching me?', detSaved:'Save this message as proof', suggested:'Suggested from the message: please confirm',
  catmoney:'Money demand', catmarriage:'Marriage coercion', catexposure:'Exposure threat', catfamily:'Family or work threat', catdeadline:'Deadline pressure', catstalking:'Stalking signals', catsexual:'Sexual harassment', catbluff:'Bluff signals',
  care:'You matter. Please talk to someone right now: a person near you, or a support line (to be verified). If you are in danger, call 991 (to be verified).',
  // help
  helpT:'Get help now', dirT:'Places that can help', dirNote:'SAMPLE directory. Every number and address must be verified before launch.', verified:'Verified on: not yet verified',
  d1:'SAMPLE: Police cybercrime unit', d1r:'Takes reports of online crimes', d2:'SAMPLE: Women\'s legal aid organization', d2r:'Free legal advice', d3:'SAMPLE: Women\'s help line', d3r:'Someone to talk to', d4:'SAMPLE: Counselling partner', d4r:'Emotional support',
  rightsT:'Your rights (Ethiopia)', rights:'This guide covers Ethiopian law only. Laws that may apply include the Criminal Code and the Computer Crime Proclamation No. 958/2016 (to be verified by an Ethiopian lawyer). This app is not a lawyer and cannot promise removal or prosecution.',
  // tools
  toolsT:'My tools', tProof:'Saved proof and backup', tTime:'Harassment timeline', tStalk:'Is he watching me?', tReply:'What should I type?', tTell:'Tell someone first', tFam:'Family message', tCode:'Code-word alert', tPre:'Pre-block the image', tTake:'Take-down kit', tLock:'Lock down my accounts', tRights:'Your rights (Ethiopia)', tMinor:'If you are under 18',
  smsSelf:'Open in SMS (you send it yourself)', smsNote:'Nothing is sent unless you press send in your SMS app.',
  tellT:'Tell one trusted person first', tellWhy:'Once someone knows, his threat loses most of its power.',
  tellMsg:'I need your help. Someone is threatening me with a private photo. I am not the one in the wrong. Please call me when you can.',
  famT:'Family message', famWhy:'If he contacts your family, they will already have heard it from you.',
  famMsg:'A person is trying to blackmail me with a private photo. I am the victim and I need your support, not blame.',
  elderMsg:'Please speak to my family before this person contacts them. Someone is blackmailing me with a private photo. I am the victim.',
  famRiskQ:'Are you afraid of how your family will react?', famRiskYes:'Go to a safe person or organization first. You don\'t have to face them alone.',
  codeT:'Code-word alert', codeWhy:'Agree a harmless phrase with one trusted person. When they get it, it means: I need help, call me.',
  codePhrase:'Your phrase', codeNum:'Trusted person\'s number', codeSend:'Send my code word', codeSaveNote:'Kept locked on this phone. No location is shared.', codeDefault:'Can you bring the blue scarf?',
  preT:'Pre-block the image', pre1:'You can stop the image from being posted on some platforms, even before he posts it.',
  pre2:'StopNCII.org (adults): makes a fingerprint of the image on your own phone. Participating platforms block uploads that match. The image itself is not sent.',
  pre3:'Take It Down (images taken when you were under 18) works the same way.',
  pre4:'These are outside services, not part of this app. This app uploads nothing. Check they are available before relying on them.',
  takeT:'Take-down kit', take1:'Save proof first, then report the post.', takeWord:'Words you can use:', takeMsg:'This is a private intimate image shared without my consent. Please remove it.',
  takeTg:'Telegram: open the message or channel, tap the name, then Report.', takeFb:'Facebook or Instagram: tap ⋯ on the post, then Report.', takeTt:'TikTok: press and hold the video, then Report.',
  take2:'Removal is not guaranteed, but reports help, and StopNCII can block re-uploads.',
  lockT:'Lock down my accounts', l1:'Change your passwords.', l2:'Turn on two-step verification.', l3:'Log out devices you don\'t know (Telegram: Settings, Devices. WhatsApp: Linked devices. Facebook: Password and security).', l4:'Make your profiles private and hide your friends list.', l5:'Turn off location sharing.',
  stalkT:'Is he watching me?', s1:'Does he know where you were without being told?', s2:'Are there unknown devices logged in to your Telegram, WhatsApp or Facebook?', s3:'Is your phone suddenly slow, hot, or losing battery fast?', s4:'Has someone else had your phone, or is location sharing on?',
  sa1:'Turn off location sharing in your phone and apps, and check who has had your phone.', sa2:'Log out those devices now (Lock down my accounts).', sa3:'This can have many causes. Ask a trusted phone technician to check for spy apps.', sa4:'Change your phone lock code and turn off location sharing.',
  stalkNote:'These signs alone cannot prove you are being tracked. A trusted phone technician or a digital security help line (to be verified) can check.',
  replyT:'What should I type?', replyBest:'Best choice: stop replying. People who bluff often give up when they get no reaction.', replyIf:'If you feel you must answer, use one short line:',
  rp1:'I will not pay. Stop contacting me. I have reported this.', rp2:'Do not contact me again.', rp3:'I need time.', rp3w:'Stalling may only delay things.',
  replyRules:'Never: threaten, insult, hack, post his details, or contact his family or employer.', replyPolice:'If the police ask you to keep him talking, they give you the words. This app only shows them.',
  copy:'Copy', copied:'Copied. It is cleared from the clipboard in 30 seconds.',
  minorT:'If you are under 18', minor1:'You are not in trouble. Tell a trusted adult today: a parent, relative, teacher or school counsellor.', minor2:'They can help you reach child-protection services (contact to be verified).', minor3:'Take It Down can help block images taken when you were under 18.',
  timeT:'Harassment timeline', timeWhy:'A short record so a police officer or lawyer sees the pattern. Only what you type is kept, locked.', timeDate:'Date', timePlat:'Platform', timeSaid:'What he said (short)', timeWant:'What he wants', timeAdd:'Add to timeline', timeEmpty:'No entries yet.',
  proofT:'Saved proof', proofAdd:'Add proof', proofNote:'Note (optional)', proofEmpty:'Nothing saved yet.', logT:'Reports you sent', logEmpty:'No reports sent yet.',
  bkT:'Backup', bkWhy:'Locked before it leaves the app. Only your recovery code opens it.', bkWhere:'Where to keep the backup:', bkSd:'SD card', bkPerson:'Trusted person', bkMail:'My own email', bkNow:'Back up now', bkLast:'Last backup: {d} ({w})', bkNone:'No backup yet.',
  delT:'Delete saved proof', delWhy:'Deleting needs your delete PIN and waits 24 hours, so nobody can force you to delete it quickly.', delPin:'Delete PIN', delBtn:'Delete everything in 24 hours', delWait:'Everything will be deleted on {d}.', delCancel:'Cancel delete', delBad:'That PIN is not right.', delSet:'Set a delete PIN first', delSetBtn:'Set delete PIN',
  decoyNote:'',
  // setup
  su1T:'A private safety space', su1:'Nothing leaves this phone unless you choose to send it. No notifications, ever. No account, no name needed.', su1b:'Restore from a backup', su1alone:'Do this when you are alone. Choose numbers only you know.', su1skip:'Skip for now (just use the shop)',
  su2T:'Choose your PIN', su2:'4 to 8 digits. To open this space, tap any item in the shop and type your PIN where it asks for the price.',
  su3T:'Choose a duress PIN', su3:'If someone forces you to open it, type this one instead. It opens an empty, harmless version.',
  su4T:'Choose a delete PIN', su4:'Deleting saved proof will need this PIN and a 24-hour wait.',
  su5T:'Your recovery code', su5:'Write it on paper and keep it safe. With it, your backup opens on a new phone.', su5b:'I wrote it down',
  pinBad:'Use 4 to 8 digits, not all the same, not 1234, and different from your other PINs.',
  rsT:'Restore from a backup', rsCode:'Recovery code', rsGo:'Restore', rsBad:'That code did not open a backup.', rsOk:'{n} items restored. Now choose your PINs.',
  // web build
  sentOk:'Your report was received.', sending:'Sending…', wait:'One moment…',
  queued:'It could not be sent right now. It is saved, locked, and will be sent the next time you open this space with internet.',
  smsInstead:'Send the text by SMS now', contactNum:'Your number, for them to use', notInclTxtC:'your name, your location.',
  galleryHow:'Open your Gallery or Photos app and delete it there. This website cannot reach your gallery.',
  bkFile:'Save a backup file', bkFileH:'Put the file on an SD card, give it to a trusted person, or email it to yourself. It only opens with your recovery code.',
  bkOnline:'Back up online (locked)', bkOnlineH:'Stored locked on our server. We cannot open it. Only your recovery code can.',
  bkTooBig:'Too big to back up online. Save a backup file instead.', bkFail:'Backup failed. Check your internet and try again.', bkDone:'Backup saved.',
  rsFile:'Backup file (optional: leave empty to use the online backup)',
  bkCode:'Type your recovery code (from your paper) to back up online.', bkBadCode:'That recovery code is not right.',
  verifiedOn:'Verified on: {d}', call:'Call', sendFail:'Something went wrong. Please try again.',
};

export type UIKey = keyof typeof en;

const am: Partial<Record<UIKey, string>> = {
  brand:'አማናህ', exit:'በፍጥነት ውጪ', lang:'English', voice:'ድምፅ', bigger:'A+',
  home:'ምን እየሆነ ነው?', homeSub:'ካንቺ ሁኔታ ጋር የሚቀራረበውን ንኪ።',
  boxA:'እያስፈራራኝ ነው። እስካሁን ምንም አልተለጠፈም።', boxB:'አስቀድሞ ለጥፎታል ወይም ለሰው ልኮታል።', boxC:'ፎቶዬ አለኝ ይላል፣ ግን እርግጠኛ አይደለሁም።',
  navCheck:'መልእክት ፈትሺ', navHelp:'አሁን እርዳታ', navTools:'መሳሪያዎቼ',
  yes:'አዎ', no:'አይ', ns:'እርግጠኛ አይደለሁም', back:'ተመለሺ', next:'ቀጣይ', skip:'እለፊ', save:'አስቀምጪ', saved:'ተቀምጦ ተቆልፏል', cont:'ቀጥዪ', done:'ጨርሻለሁ', cancel:'ተዪው', home2:'መነሻ',
  qOf:'ጥያቄ {i} ከ{n}', stepOf:'ደረጃ {i} ከ{n}',
  police:'አሁን ፖሊስ ደውዪ፦ 991 (ይረጋገጣል)',
  pressure:'እንድትደናገጪ ይፈልጋል። የጊዜ ገደብ የማስፈራሪያ ዘዴ ነው። አሁን ምንም መወሰን የለብሽም።',
  told:'የነገርሽኝ ይህ ነው', tapChange:'ለመቀየር መስመሩን ንኪ።', looks:'ይህ ምን ይመስላል', do3:'አሁን እነዚህን 3 ነገሮች አድርጊ', more:'ተጨማሪ እርምጃዎች', less:'ያነሱ እርምጃዎች', sendReport:'ሪፖርቴን ላኪ',
  sign:'የምልክት ቋንቋ', signNote:'ለዚህ ገጽ የኢትዮጵያ ምልክት ቋንቋ ቪዲዮ፦ ከመስማት የተሳናቸው ማኅበር ጋር ይቀረጻል (ቦታ ያዥ)።',
  r1:'የእሱ ስልክ ቁጥር', r1h:'ጻፊው፣ ወይም በፈተሽሽው መልእክት የተገኘውን ቁጥር ተጠቀሚ።', r2:'የተጠቃሚ ስሙና መድረኩ', r2h:'ምሳሌ፦ @sample_user', r3:'ስሙ', r3h:'ካላወቅሽው እለፊ።',
  r4:'ምን ይፈልጋል?', wMoney:'ገንዘብ', wMarry:'ጋብቻ ወይም መመለስ', wPhotos:'ተጨማሪ ፎቶ', wOther:'ሌላ ነገር',
  r5:'ስክሪንሾቱን አክዪ', r5h:'ከጋለሪሽ ምረጪው። ወደ የትኛውም የድርጅት ሰርቨር አይጫንም።', pickImg:'ስክሪንሾት ምረጪ', keepCopy:'በዚህ ስልክ ላይ የተቆለፈ ቅጂ አስቀምጥ',
  r6:'ይህን የሚቀበለው ማን ነው', r6pick:'ሪፖርትሽን ማን እንዲቀበል ምረጪ፦', goesTo:'የሚላከው ወደ፦', includes:'የሚያካትተው፦', notIncl:'የማያካትተው፦', notInclTxt:'ስምሽን፣ ስልክ ቁጥርሽን፣ ያለሽበትን ቦታ።',
  complaint:'የሚላከው እንደ አንቺ ቅሬታ ነው እንጂ እንደ ተረጋገጠ እውነታ አይደለም። ሐሰተኛ ሪፖርት የሕግ ተጠያቂነት ሊያስከትል ይችላል (አገላለጹ በጠበቃ ይጻፋል)።',
  contactQ:'እንዴት ሊያገኙሽ ይችላሉ? (ካልፈለግሽ አትምረጪ)', cNone:'አታግኙኝ', cSms:'በዚህ ስልክ በSMS', cCall:'በዚህ ስልክ ይደውሉ',
  viaTg:'፣ በቴሌግራም በኩል', sendNow:'ላኪ', offline:'ኢንተርኔት የለም፦ የጽሑፍ ሪፖርቱ በSMS ይሄዳል። ስክሪንሾቱ በኋላ ለመላክ ወይም በአካል ለማምጣት በስልክሽ ይቆያል።',
  limit:'ዛሬ 3 ሪፖርቶች ልከሻል። ሁሉንም ከሐሰተኛ ሪፖርት ለመጠበቅ ተጨማሪ ነገ መላክ ትችያለሽ፣ ወይም በአካል አምጪው።',
  galleryQ:'ዋናውን ስክሪንሾት ከጋለሪሽ ላጥፋው?', galleryWhy:'ስልክሽን የያዘ ሰው እዚያ ሊያገኘው ይችላል።', galleryDemo:'በአንድሮይድ መተግበሪያው ይህ ያጠፋዋል። በዚህ ማሳያ በስልክሽ ላይ ምንም አይቀየርም።',
  inclHis:'የእሱ መረጃ', inclWant:'የሚፈልገው', inclShot:'ስክሪንሾቱ',
  calmT:'ትክክለኛውን ነገር አድርገሻል።', calm1:'ይህ ያንቺ ጥፋት አይደለም። አሁን እርዳታ እየተከታተለው ነው።',
  calmDont:'እባክሽ አታድርጊ፦ አትክፈዪው፣ ተጨማሪ ፎቶ ወይም መረጃ አትላኪ፣ አታስፈራሪው፣ ስለእሱ አትለጥፊ፣ ቤተሰቡን አታግኚ።',
  calmDo:'አድርጊ፦ ውይይቱን አስቀምጪ (አታጥፊው)፣ የይለፍ ቃሎችሽን ቀይሪ፣ ለአንድ የምታምኚው ሰው ንገሪ።',
  calmContact:'በመረጥሽው መንገድ ያገኙሻል።',
  detT:'መልእክት ፈትሺ', detH:'የእሱን መልእክት ለጥፊ ወይም ጻፊ። የሚፈተሸው በዚህ ስልክ ላይ ብቻ ነው።', detBtn:'ፈትሺ', samples:'ናሙና መልእክቶች፦',
  found:'በመልእክቱ የተገኘው፦', useInReport:'እነዚህን በሪፖርቴ ተጠቀም', linkWarn:'ይህን ሊንክ አትክፈቺ። የይለፍ ቃል ሊሰርቅ ይችላል።',
  detBlack:'ይህ ማስፈራሪያ (ብላክሜል) ይመስላል። አትክፈዪ። እንደ ማስረጃ አስቀምጪው።', detStalk:'ይህ ክትትል ይመስላል። ደህንነትሽ ይቅደም።', detSex:'ይህ ጾታዊ ትንኮሳ ይመስላል። መመለስ የለብሽም።',
  detBluff:'ግልጽ ያልሆነ ነገር ይላል። ማስመሰል ሊሆን ይችላል፣ ግን ተጠንቀቂ።', detNone:'እርግጠኛ አይደለም። ግልጽ ነገር አልተገኘም። ስህተት እንደሆነ ከተሰማሽ ስሜትሽን እመኚ።',
  startA:'ጀምሪ፦ እያስፈራራኝ ነው', startC:'ጀምሪ፦ እንዳለው እርግጠኛ አይደለሁም', startStalk:'ፈትሺ፦ እየተከታተለኝ ነው?', detSaved:'ይህን መልእክት እንደ ማስረጃ አስቀምጪ', suggested:'ከመልእክቱ የተጠቆመ፦ እባክሽ አረጋግጪ',
  catmoney:'የገንዘብ ጥያቄ', catmarriage:'የጋብቻ ማስገደድ', catexposure:'የማጋለጥ ዛቻ', catfamily:'ቤተሰብ ወይም ሥራ ላይ ዛቻ', catdeadline:'የጊዜ ገደብ ጫና', catstalking:'የክትትል ምልክቶች', catsexual:'ጾታዊ ትንኮሳ', catbluff:'የማስመሰል ምልክቶች',
  care:'አንቺ ዋጋ አለሽ። እባክሽ አሁኑኑ ከሰው ጋር ተነጋገሪ፦ በአቅራቢያሽ ካለ ሰው ወይም ከድጋፍ መስመር (ይረጋገጣል)። አደጋ ላይ ከሆንሽ 991 ደውዪ (ይረጋገጣል)።',
  helpT:'አሁን እርዳታ', dirT:'ሊረዱ የሚችሉ ቦታዎች', dirNote:'ናሙና ዝርዝር። እያንዳንዱ ቁጥርና አድራሻ ከመጀመሩ በፊት መረጋገጥ አለበት።', verified:'የተረጋገጠበት ቀን፦ ገና አልተረጋገጠም',
  d1:'ናሙና፦ የፖሊስ የሳይበር ወንጀል ክፍል', d1r:'የኦንላይን ወንጀል ሪፖርቶችን ይቀበላል', d2:'ናሙና፦ የሴቶች የሕግ ድጋፍ ድርጅት', d2r:'ነጻ የሕግ ምክር', d3:'ናሙና፦ የሴቶች የእርዳታ መስመር', d3r:'የሚያነጋግርሽ ሰው', d4:'ናሙና፦ የምክር አገልግሎት አጋር', d4r:'የስሜት ድጋፍ',
  rightsT:'መብቶችሽ (ኢትዮጵያ)', rights:'ይህ መመሪያ የኢትዮጵያን ሕግ ብቻ ይሸፍናል። ተፈጻሚ ሊሆኑ የሚችሉ ሕጎች የወንጀል ሕግና የኮምፒውተር ወንጀል አዋጅ ቁጥር 958/2008 ይገኙበታል (በኢትዮጵያዊ ጠበቃ ይረጋገጣል)። ይህ መተግበሪያ ጠበቃ አይደለም፤ መወገድን ወይም ክስን ቃል መግባት አይችልም።',
  toolsT:'መሳሪያዎቼ', tProof:'የተቀመጠ ማስረጃና መጠባበቂያ', tTime:'የትንኮሳ የጊዜ መስመር', tStalk:'እየተከታተለኝ ነው?', tReply:'ምን ልጻፍ?', tTell:'መጀመሪያ ለሰው ንገሪ', tFam:'ለቤተሰብ መልእክት', tCode:'የሚስጥር ቃል ማንቂያ', tPre:'ፎቶውን አስቀድሞ ማገድ', tTake:'ልጥፍ ማስወገጃ', tLock:'አካውንቶቼን ቆልፍ', tRights:'መብቶችሽ (ኢትዮጵያ)', tMinor:'ከ18 ዓመት በታች ከሆንሽ',
  smsSelf:'በSMS ክፈት (አንቺ ራስሽ ትልኪዋለሽ)', smsNote:'በSMS መተግበሪያሽ ላኪ እስካልነካሽ ድረስ ምንም አይላክም።',
  tellT:'መጀመሪያ ለአንድ የምታምኚው ሰው ንገሪ', tellWhy:'አንድ ሰው ካወቀ በኋላ ዛቻው አብዛኛውን ኃይሉን ያጣል።',
  tellMsg:'እርዳታ ያስፈልገኛል። አንድ ሰው በግል ፎቶ እያስፈራራኝ ነው። ጥፋተኛው እኔ አይደለሁም። እባክዎ ሲመችዎ ይደውሉልኝ።',
  famT:'ለቤተሰብ መልእክት', famWhy:'እሱ ቤተሰብሽን ቢያገኝ፣ አስቀድመው ካንቺ ሰምተውታል።',
  famMsg:'አንድ ሰው በግል ፎቶ ሊያስፈራራኝ እየሞከረ ነው። ተጎጂዋ እኔ ነኝ፤ ወቀሳ ሳይሆን ድጋፋችሁ ያስፈልገኛል።',
  elderMsg:'እባክዎ ይህ ሰው ቤተሰቤን ከማግኘቱ በፊት ያናግሯቸው። አንድ ሰው በግል ፎቶ እያስፈራራኝ ነው። ተጎጂዋ እኔ ነኝ።',
  famRiskQ:'ቤተሰብሽ እንዴት ምላሽ እንደሚሰጡ ትፈሪያለሽ?', famRiskYes:'መጀመሪያ ወደ አስተማማኝ ሰው ወይም ድርጅት ሂጂ። ብቻሽን መጋፈጥ የለብሽም።',
  codeT:'የሚስጥር ቃል ማንቂያ', codeWhy:'ከአንድ የምታምኚው ሰው ጋር ምንም የማይመስል ሐረግ ተስማሙ። ሲደርሳቸው ትርጉሙ፦ እርዳታ ያስፈልገኛል፣ ደውሉልኝ።',
  codePhrase:'ሐረግሽ', codeNum:'የምታምኚው ሰው ቁጥር', codeSend:'የሚስጥር ቃሌን ላክ', codeSaveNote:'በዚህ ስልክ ላይ ተቆልፎ ይቀመጣል። ቦታ አይጋራም።', codeDefault:'ሰማያዊውን ሻርፕ ታመጪልኛለሽ?',
  preT:'ፎቶውን አስቀድሞ ማገድ', pre1:'እሱ ከመለጠፉ በፊትም ቢሆን ፎቶው በአንዳንድ መድረኮች እንዳይለጠፍ ማገድ ትችያለሽ።',
  pre2:'StopNCII.org (ለአዋቂዎች)፦ በራስሽ ስልክ ላይ የፎቶውን አሻራ ይሠራል። ተሳታፊ መድረኮች የሚመሳሰሉ ልጥፎችን ያግዳሉ። ፎቶው ራሱ አይላክም።',
  pre3:'Take It Down (ከ18 ዓመት በታች ሳለሽ ለተነሱ ፎቶዎች) በተመሳሳይ መንገድ ይሠራል።',
  pre4:'እነዚህ የውጭ አገልግሎቶች ናቸው፣ የዚህ መተግበሪያ ክፍል አይደሉም። ይህ መተግበሪያ ምንም አይጭንም። ከመተማመንሽ በፊት መኖራቸውን አረጋግጪ።',
  takeT:'ልጥፍ ማስወገጃ', take1:'መጀመሪያ ማስረጃ አስቀምጪ፣ ከዚያ ልጥፉን ሪፖርት አድርጊ።', takeWord:'ልትጠቀሚባቸው የምትችዪ ቃላት፦', takeMsg:'ይህ ያለኔ ፈቃድ የተጋራ የግል ፎቶ ነው። እባካችሁ አስወግዱት።',
  takeTg:'ቴሌግራም፦ መልእክቱን ወይም ቻናሉን ክፈቺ፣ ስሙን ንኪ፣ ከዚያ Report።', takeFb:'ፌስቡክ ወይም ኢንስታግራም፦ በልጥፉ ላይ ⋯ ንኪ፣ ከዚያ Report።', takeTt:'ቲክቶክ፦ ቪዲዮውን ተጭነሽ ያዢ፣ ከዚያ Report።',
  take2:'መወገዱ ዋስትና የለውም፣ ግን ሪፖርት ይረዳል፤ StopNCII ደግሞ ዳግም መለጠፍን ሊያግድ ይችላል።',
  lockT:'አካውንቶቼን ቆልፍ', l1:'የይለፍ ቃሎችሽን ቀይሪ።', l2:'ባለ ሁለት ደረጃ ማረጋገጫን አብሪ።', l3:'የማታውቂያቸውን መሣሪያዎች አስወጪ (ቴሌግራም፦ Settings, Devices። ዋትስአፕ፦ Linked devices። ፌስቡክ፦ Password and security)።', l4:'ፕሮፋይሎችሽን የግል አድርጊ፣ የጓደኞች ዝርዝርሽን ደብቂ።', l5:'የቦታ ማጋራትን አጥፊ።',
  stalkT:'እየተከታተለኝ ነው?', s1:'ሳትነግሪው የት እንደነበርሽ ያውቃል?', s2:'በቴሌግራም፣ ዋትስአፕ ወይም ፌስቡክሽ ላይ የማታውቂያቸው መሣሪያዎች ገብተዋል?', s3:'ስልክሽ በድንገት ቀርፋፋ፣ ሞቃት ወይም ባትሪው በፍጥነት የሚያልቅ ሆኗል?', s4:'ሌላ ሰው ስልክሽን ይዞ ያውቃል፣ ወይም የቦታ ማጋራት በርቷል?',
  sa1:'በስልክሽና በመተግበሪያዎች ላይ የቦታ ማጋራትን አጥፊ፣ ስልክሽን ማን እንደያዘ አስቢ።', sa2:'እነዚያን መሣሪያዎች አሁኑኑ አስወጪ (አካውንቶቼን ቆልፍ)።', sa3:'ብዙ ምክንያቶች ሊኖሩት ይችላል። የምታምኚው የስልክ ባለሙያ የስለላ መተግበሪያ እንዲፈትሽ ጠይቂ።', sa4:'የስልክሽን መቆለፊያ ኮድ ቀይሪ፣ የቦታ ማጋራትን አጥፊ።',
  stalkNote:'እነዚህ ምልክቶች ብቻቸውን እየተከታተሉሽ እንደሆነ አያረጋግጡም። የምታምኚው የስልክ ባለሙያ ወይም የዲጂታል ደህንነት የእርዳታ መስመር (ይረጋገጣል) ሊፈትሽ ይችላል።',
  replyT:'ምን ልጻፍ?', replyBest:'ምርጡ ምርጫ፦ መመለስ አቁሚ። የሚያስመስሉ ሰዎች ምላሽ ሲያጡ ብዙ ጊዜ ይተዋሉ።', replyIf:'መመለስ እንዳለብሽ ከተሰማሽ አንድ አጭር መስመር ተጠቀሚ፦',
  rp1:'አልከፍልም። ማግኘትህን አቁም። ሪፖርት አድርጌዋለሁ።', rp2:'ዳግመኛ አታግኘኝ።', rp3:'ጊዜ ያስፈልገኛል።', rp3w:'ማዘግየት ነገሩን ብቻ ሊያራዝመው ይችላል።',
  replyRules:'በፍጹም፦ አታስፈራሪ፣ አትስደቢ፣ አትጥለፊ፣ የእሱን መረጃ አትለጥፊ፣ ቤተሰቡን ወይም አሠሪውን አታግኚ።', replyPolice:'ፖሊስ እንድታናግሪው ከጠየቀሽ ቃላቱን እነሱ ይሰጡሻል። ይህ መተግበሪያ የሚያሳየው ብቻ ነው።',
  copy:'ቅጂ', copied:'ተቀድቷል። በ30 ሰከንድ ውስጥ ይጠፋል።',
  minorT:'ከ18 ዓመት በታች ከሆንሽ', minor1:'ችግር ውስጥ አይደለሽም። ዛሬ ለምታምኚው ትልቅ ሰው ንገሪ፦ ወላጅ፣ ዘመድ፣ መምህር ወይም የትምህርት ቤት አማካሪ።', minor2:'የሕፃናት ጥበቃ አገልግሎት እንድታገኚ ሊረዱሽ ይችላሉ (አድራሻው ይረጋገጣል)።', minor3:'Take It Down ከ18 ዓመት በታች ሳለሽ የተነሱ ፎቶዎችን ለማገድ ሊረዳ ይችላል።',
  timeT:'የትንኮሳ የጊዜ መስመር', timeWhy:'ፖሊስ ወይም ጠበቃ ሁኔታውን በአንድ እይታ እንዲያዩ የሚረዳ አጭር መዝገብ። የምትጽፊው ብቻ ተቆልፎ ይቀመጣል።', timeDate:'ቀን', timePlat:'መድረክ', timeSaid:'ምን አለ (በአጭሩ)', timeWant:'ምን ይፈልጋል', timeAdd:'ወደ የጊዜ መስመሩ ጨምሪ', timeEmpty:'እስካሁን ምንም የለም።',
  proofT:'የተቀመጠ ማስረጃ', proofAdd:'ማስረጃ ጨምሪ', proofNote:'ማስታወሻ (ካስፈለገ)', proofEmpty:'እስካሁን ምንም አልተቀመጠም።', logT:'የላክሻቸው ሪፖርቶች', logEmpty:'እስካሁን ሪፖርት አልተላከም።',
  bkT:'መጠባበቂያ', bkWhy:'ከመተግበሪያው ከመውጣቱ በፊት ይቆለፋል። የሚከፍተው የመመለሻ ኮድሽ ብቻ ነው።', bkWhere:'መጠባበቂያው የት ይቀመጥ፦', bkSd:'SD ካርድ', bkPerson:'የምታምኚው ሰው', bkMail:'የራሴ ኢሜይል', bkNow:'አሁን አስቀምጥ', bkLast:'የመጨረሻ መጠባበቂያ፦ {d} ({w})', bkNone:'እስካሁን መጠባበቂያ የለም።',
  delT:'የተቀመጠ ማስረጃ ማጥፋት', delWhy:'ማጥፋት የማጥፊያ ፒንሽን ይፈልጋል፣ 24 ሰዓትም ይጠብቃል፤ ስለዚህ ማንም ቶሎ እንድታጠፊ ሊያስገድድሽ አይችልም።', delPin:'የማጥፊያ ፒን', delBtn:'ሁሉንም በ24 ሰዓት አጥፋ', delWait:'ሁሉም በ{d} ይጠፋል።', delCancel:'ማጥፋቱን ሰርዢ', delBad:'ፒኑ ትክክል አይደለም።', delSet:'መጀመሪያ የማጥፊያ ፒን አዘጋጂ', delSetBtn:'የማጥፊያ ፒን አዘጋጂ',
  su1T:'የግል የደህንነት ቦታ', su1:'አንቺ ለመላክ ካልመረጥሽ በቀር ምንም ከዚህ ስልክ አይወጣም። ማሳወቂያ በፍጹም የለም። አካውንት ወይም ስም አያስፈልግም።', su1b:'ከመጠባበቂያ መልስ', su1alone:'ይህን ብቻሽን ስትሆኚ አድርጊ። አንቺ ብቻ የምታውቂያቸውን ቁጥሮች ምረጪ።', su1skip:'ለአሁን እለፊ (ሱቁን ብቻ ተጠቀሚ)',
  su2T:'ፒንሽን ምረጪ', su2:'ከ4 እስከ 8 አሃዝ። ይህን ቦታ ለመክፈት በሱቁ ውስጥ ማንኛውንም እቃ ንኪና ዋጋ በሚጠየቅበት ቦታ ፒንሽን ጻፊ።',
  su3T:'የማስገደጃ ፒን ምረጪ', su3:'አንድ ሰው እንድትከፍቺ ቢያስገድድሽ፣ በምትኩ ይህን ጻፊ። ባዶና ጉዳት የሌለው ቅጂ ይከፈታል።',
  su4T:'የማጥፊያ ፒን ምረጪ', su4:'የተቀመጠ ማስረጃን ማጥፋት ይህን ፒንና የ24 ሰዓት ጥበቃ ይፈልጋል።',
  su5T:'የመመለሻ ኮድሽ', su5:'በወረቀት ጽፈሽ በአስተማማኝ ቦታ አስቀምጪው። በአዲስ ስልክ መጠባበቂያሽን ይከፍታል።', su5b:'ጽፌዋለሁ',
  pinBad:'ከ4 እስከ 8 አሃዝ ተጠቀሚ፤ ሁሉም አንድ አይነት፣ 1234 ወይም ከሌሎቹ ፒኖችሽ ጋር አንድ መሆን የለበትም።',
  rsT:'ከመጠባበቂያ መልስ', rsCode:'የመመለሻ ኮድ', rsGo:'መልስ', rsBad:'ኮዱ መጠባበቂያ አልከፈተም።', rsOk:'{n} ነገሮች ተመልሰዋል። አሁን ፒኖችሽን ምረጪ።',
  // web build
  sentOk:'ሪፖርትሽ ደርሷል።', sending:'በመላክ ላይ…', wait:'ትንሽ ጠብቂ…',
  queued:'አሁን መላክ አልተቻለም። ተቆልፎ ተቀምጧል፤ በሚቀጥለው ጊዜ ኢንተርኔት ኖሮ ይህን ቦታ ስትከፍቺ ይላካል።',
  smsInstead:'ጽሑፉን አሁን በSMS ላኪ', contactNum:'እንዲጠቀሙበት የአንቺ ቁጥር', notInclTxtC:'ስምሽን፣ ያለሽበትን ቦታ።',
  galleryHow:'የጋለሪ ወይም የፎቶ መተግበሪያሽን ከፍተሽ እዚያ አጥፊው። ይህ ድረ-ገጽ ጋለሪሽን መድረስ አይችልም።',
  bkFile:'የመጠባበቂያ ፋይል አስቀምጪ', bkFileH:'ፋይሉን በSD ካርድ አስቀምጪ፣ ለምታምኚው ሰው ስጪ፣ ወይም ለራስሽ ኢሜይል ላኪ። የሚከፈተው በመመለሻ ኮድሽ ብቻ ነው።',
  bkOnline:'በኦንላይን አስቀምጥ (የተቆለፈ)', bkOnlineH:'በሰርቨራችን ላይ ተቆልፎ ይቀመጣል። እኛ ልንከፍተው አንችልም፤ የመመለሻ ኮድሽ ብቻ ነው የሚከፍተው።',
  bkTooBig:'በኦንላይን ለማስቀመጥ በጣም ትልቅ ነው። በምትኩ የመጠባበቂያ ፋይል አስቀምጪ።', bkFail:'መጠባበቂያው አልተሳካም። ኢንተርኔትሽን አረጋግጠሽ እንደገና ሞክሪ።', bkDone:'መጠባበቂያው ተቀምጧል።',
  rsFile:'የመጠባበቂያ ፋይል (ካልመረጥሽ የኦንላይን መጠባበቂያው ይከፈታል)',
  bkCode:'በኦንላይን ለማስቀመጥ የመመለሻ ኮድሽን (ከወረቀትሽ) ጻፊ።', bkBadCode:'የመመለሻ ኮዱ ትክክል አይደለም።',
  verifiedOn:'የተረጋገጠበት ቀን፦ {d}', call:'ደውዪ', sendFail:'የሆነ ችግር ተፈጥሯል። እባክሽ እንደገና ሞክሪ።',
};

export const UI: { en: typeof en; am: Partial<Record<UIKey, string>> } = { en, am };

/* Triage: one yes/no/not-sure question per screen (Addendum 18.3) */
export const Q: Record<Box, Question[]> = {
 A: [
  {k:'safety', en:'Are you afraid for your physical safety right now?', am:'አሁን ለአካላዊ ደህንነትሽ ትፈሪያለሽ?'},
  {k:'money', en:'Does he want money from you?', am:'ከአንቺ ገንዘብ ይፈልጋል?'},
  {k:'marry', en:'Does he want you to marry him or come back to him?', am:'እንድታገቢው ወይም ወደ እሱ እንድትመለሺ ይፈልጋል?'},
  {k:'more', en:'Does he want more photos, or to meet you?', am:'ተጨማሪ ፎቶ ወይም ሊያገኝሽ ይፈልጋል?'},
  {k:'deadline', en:'Did he give you a deadline?', am:'የጊዜ ገደብ ሰጥቶሻል?'},
  {k:'proof', en:'Has he shown you proof, such as the photo itself?', am:'ማረጋገጫ አሳይቶሻል? ለምሳሌ ፎቶውን ራሱ?'},
  {k:'paid', en:'Have you already paid or sent anything?', am:'አስቀድመሽ ከፍለሻል ወይም የሆነ ነገር ልከሻል?', when: (a) => a.money === 'yes' || a.more === 'yes'}
 ],
 B: [
  {k:'safety', en:'Are you afraid for your physical safety right now?', am:'አሁን ለአካላዊ ደህንነትሽ ትፈሪያለሽ?'},
  {k:'public', en:'Is it posted publicly, such as on social media or in a group?', am:'በይፋ ተለጥፏል? ለምሳሌ በማህበራዊ ሚዲያ ወይም በግሩፕ?'},
  {k:'family', en:'Was it sent to your family or people you know?', am:'ለቤተሰብሽ ወይም ለምታውቂያቸው ሰዎች ተልኳል?'},
  {k:'visible', en:'Is it still visible online right now?', am:'አሁንም በኦንላይን ይታያል?'},
  {k:'minor', en:'Was the photo taken or shared when you were under 18?', am:'ፎቶው የተነሳው ወይም የተጋራው ከ18 ዓመት በታች ሳለሽ ነው?'},
  {k:'talk', en:'Do you feel you need to talk to someone today?', am:'ዛሬ ከአንድ ሰው ጋር ማውራት እንደሚያስፈልግሽ ይሰማሻል?'}
 ],
 C: [
  {k:'safety', en:'Are you afraid for your physical safety right now?', am:'አሁን ለአካላዊ ደህንነትሽ ትፈሪያለሽ?'},
  {k:'sent', en:'Did you ever take or send a photo like this to anyone?', am:'እንደዚህ ያለ ፎቶ ተነስተሽ ወይም ለማንም ልከሽ ታውቂያለሽ?'},
  {k:'access', en:'Did he ever have access to your phone or accounts?', am:'ስልክሽን ወይም አካውንቶችሽን ተጠቅሞ ያውቃል?'},
  {k:'proof', en:'Has he shown any proof, such as a sample or a detail only you would know?', am:'ማረጋገጫ አሳይቶሻል? ለምሳሌ ናሙና ወይም አንቺ ብቻ የምታውቂው ዝርዝር?'},
  {k:'rush', en:'Is he pushing you to pay or act quickly?', am:'ቶሎ እንድትከፍዪ ወይም እንድታደርጊ እየገፋፋሽ ነው?'},
  {k:'link', en:'Did he send you a link or file to open?', am:'የሚከፈት ሊንክ ወይም ፋይል ልኮልሻል?'}
 ]
};
export const LABEL: Record<string, Bi> = {
 safety:{en:'Afraid for your safety',am:'ለደህንነትሽ ፍርሃት'}, money:{en:'He wants money',am:'ገንዘብ ይፈልጋል'}, marry:{en:'He wants marriage or for you to return',am:'ጋብቻ ወይም መመለስ ይፈልጋል'},
 more:{en:'He wants more photos or to meet',am:'ተጨማሪ ፎቶ ወይም መገናኘት ይፈልጋል'}, deadline:{en:'He gave a deadline',am:'የጊዜ ገደብ ሰጥቷል'}, proof:{en:'He has shown proof',am:'ማረጋገጫ አሳይቷል'},
 paid:{en:'You already paid or sent something',am:'አስቀድመሽ ከፍለሻል ወይም ልከሻል'}, public:{en:'Posted publicly',am:'በይፋ ተለጥፏል'}, family:{en:'Sent to family or people you know',am:'ለቤተሰብ ወይም ለምታውቂያቸው ተልኳል'},
 visible:{en:'Still visible online',am:'አሁንም ይታያል'}, minor:{en:'Under 18 when taken or shared',am:'ከ18 ዓመት በታች ሳለሽ'}, talk:{en:'You need to talk to someone today',am:'ዛሬ ማውራት ያስፈልግሻል'},
 sent:{en:'You took or sent a photo like this',am:'እንደዚህ ያለ ፎቶ ልከሽ ታውቂያለሽ'}, access:{en:'He had access to your phone or accounts',am:'ስልክሽን ወይም አካውንትሽን ተጠቅሟል'},
 rush:{en:'He is pushing you to act fast',am:'ቶሎ እንድታደርጊ ይገፋፋል'}, link:{en:'He sent a link or file',am:'ሊንክ ወይም ፋይል ልኳል'}
};
export const READ = {
 A_real:{en:'This looks like real blackmail.',am:'ይህ እውነተኛ ማስፈራሪያ ይመስላል።'},
 A_maybe:{en:'This may be a bluff, but treat it carefully.',am:'ይህ ማስመሰል ሊሆን ይችላል፣ ግን በጥንቃቄ ያዢው።'},
 B:{en:'Someone sharing your photo is the one doing wrong. You are not the one who should feel ashamed.',am:'ፎቶሽን የሚያጋራው ሰው ነው ጥፋተኛው። ማፈር ያለብሽ አንቺ አይደለሽም።'},
 C_bluff:{en:'This is likely a bluff, but stay careful.',am:'ይህ ምናልባት ማስመሰል ነው፣ ግን ተጠንቀቂ።'},
 C_real:{en:'This may be real. Treat it carefully.',am:'ይህ እውነት ሊሆን ይችላል። በጥንቃቄ ያዢው።'},
 C_ns:{en:'It is not clear yet. Treat it carefully.',am:'እስካሁን ግልጽ አይደለም። በጥንቃቄ ያዢው።'}
};
/* Reviewed rules table (Addendum 18.5): advice text + the one-tap tool it opens */
export const ADV: Record<string, Advice> = {
 nopay:{en:'Don\'t pay. Payment usually brings more demands.',am:'አትክፈዪ። መክፈል ብዙ ጊዜ ተጨማሪ ጥያቄ ያመጣል።'},
 stoppay:{en:'Stop paying. Keep your payment records as evidence.',am:'መክፈል አቁሚ። የክፍያ መዝገቦችሽን እንደ ማስረጃ አስቀምጪ።',go:'proof'},
 nosend:{en:'Never send more photos.',am:'ተጨማሪ ፎቶ በፍጹም አትላኪ።'},
 nomeet:{en:'Never meet him alone. Tell someone first.',am:'ብቻሽን በፍጹም አታግኚው። መጀመሪያ ለሰው ንገሪ።',go:'tell'},
 coerce:{en:'Nobody can force you to marry or go back to them. (Legal wording to be verified by an Ethiopian lawyer.)',am:'ማንም ሰው እንድታገቢ ወይም እንድትመለሺ ሊያስገድድሽ አይችልም። (የሕግ አገላለጹ በኢትዮጵያዊ ጠበቃ ይረጋገጣል።)',go:'rights'},
 deadline:{en:'Deadlines are a pressure tactic. You don\'t have to decide now.',am:'የጊዜ ገደብ የማስፈራሪያ ዘዴ ነው። አሁን መወሰን የለብሽም።'},
 preblock:{en:'Treat it as real: pre-block the image.',am:'እንደ እውነት ያዢው፦ ፎቶውን አስቀድመሽ አግጂ።',go:'pre'},
 bluff:{en:'It may be a bluff. Don\'t test him, and never send anything to prove it.',am:'ማስመሰል ሊሆን ይችላል። አትፈትኚው፤ ለማረጋገጥ ምንም አትላኪ።'},
 family:{en:'Use a family message, or ask an elder or counsellor to speak first.',am:'ለቤተሰብ መልእክት ተጠቀሚ፣ ወይም ሽማግሌ ወይም አማካሪ መጀመሪያ እንዲያናግራቸው ጠይቂ።',go:'fam'},
 minor:{en:'Talk to a trusted adult. This needs child-protection help.',am:'ለምታምኚው ትልቅ ሰው ንገሪ። ይህ የሕፃናት ጥበቃ እርዳታ ያስፈልገዋል።',go:'minor'},
 talk:{en:'Talk to someone today.',am:'ዛሬ ከሰው ጋር ተነጋገሪ።',go:'help'},
 link:{en:'Don\'t open the link or file. It may steal passwords.',am:'ሊንኩን ወይም ፋይሉን አትክፈቺ። የይለፍ ቃል ሊሰርቅ ይችላል።',go:'lock'},
 tell:{en:'Tell one trusted person first.',am:'መጀመሪያ ለአንድ የምታምኚው ሰው ንገሪ።',go:'tell'},
 proof:{en:'Keep the chat as proof. Don\'t delete it.',am:'ውይይቱን እንደ ማስረጃ አስቀምጪ። አታጥፊው።',go:'proof'},
 lock:{en:'Lock down your accounts.',am:'አካውንቶችሽን ቆልፊ።',go:'lock'},
 takedown:{en:'Report the post to the platform.',am:'ልጥፉን ለመድረኩ ሪፖርት አድርጊ።',go:'take'},
 stopreply:{en:'Stop replying to him.',am:'ለእሱ መመለስ አቁሚ።',go:'reply'},
 check:{en:'Check your accounts for access you didn\'t allow.',am:'ያልፈቀድሽው መግቢያ እንዳለ አካውንቶችሽን ፈትሺ።',go:'lock'}
};

/* Rule-based detector (Addendum 19.8): Amharic (Ge'ez + Latin letters), English, a few Afaan Oromo words.
   Starter lists only: native speakers must extend and test them. */
export const CATS: Record<Category, string[]> = {
 money:['money','birr','pay ','pay.','pay!','pay now','send me','transfer','telebirr','ብር','ገንዘብ','ክፈዪ','ላኪ','ቴሌብር','genzeb','kifeyi','laki','maallaqa','qarshii','kaffali'],
 marriage:['marry','come back','be with me','አግቢኝ','ካላገባሽኝ','ተመለሺ','ትዳር','agbign','kalagebashign','temeleshi','na fuudhi'],
 exposure:['post','share your','send to everyone','leak','upload','everyone will see','እለጥፋለሁ','አጋራለሁ','ፎቶሽን','ቪዲዮሽን','ሁሉም ያያል','እልካለሁ','fotoshin','eletfalehu','videoshin','suuraa kee','nan maxxansa','nan ergaaf'],
 family:['your family','your father','your mother','your work','your boss','your church','your mosque','ለቤተሰብሽ','ለአባትሽ','ለእናትሽ','ለስራ ቦታሽ','ለአለቃሽ','lebetesebsh','lenatsh','leabatsh','maatii kee','abbaa kee','haadha kee'],
 deadline:['today','tonight','tomorrow','24 hours','last chance','hours left','ዛሬ','ነገ','እስከ ','የመጨረሻ','ሰዓት','zare','nege','eske','har\'a','boru'],
 stalking:['i know where','i saw you','i am watching','you were at','your address','የት እንዳለሽ አውቃለሁ','አይቼሻለሁ','አድራሻሽን','እከታተልሻለሁ','ayicheshalehu','adrashan','eessa akka jirtu'],
 sexual:['nude','naked','sex','send pics','more photos','ራቁት','ወሲብ','rakut','qullaa'],
 bluff:['i have something','you know what i have','i have your secret','i have pictures','ያለኝን ታውቂያለሽ','ሚስጥርሽ አለኝ','yalegnin tawkiyalesh']
};
export const CARE: string[] = ['can\'t go on','cannot go on','want to die','kill myself','end my life','hurt myself','መሞት እፈልጋለሁ','ራሴን ልገድል','መኖር አልፈልግም'];
export const SAMPLES: { l: string; t: string }[] = [
 {l:'Amharic', t:'SAMPLE: ፎቶሽን አለኝ። እስከ ነገ 5000 ብር ካልላክሽ ለቤተሰብሽ እልካለሁ። 0900000000'},
 {l:'Amharic (Latin)', t:'SAMPLE: kalagebashign fotoshin eletfalehu. zare melshi. @sample_user'},
 {l:'English', t:'SAMPLE: I have something on you. Pay now or everyone will see. t.me/sample_link'},
 {l:'English', t:'SAMPLE: I know where you live. I saw you at the cafe today.'},
 {l:'Afaan Oromoo', t:'SAMPLE: Suuraa kee qaba. Maallaqa naaf ergi yookaan maatii kee nan ergaaf.'},
 {l:'Neutral', t:'SAMPLE: Hi, are we still meeting for coffee on Sunday?'}
];
export const PLATFORMS = ['Telegram','Facebook','TikTok','Instagram','WhatsApp','SMS / call','Other'];
