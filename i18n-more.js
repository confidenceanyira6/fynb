/* fynb extra languages: isiZulu, Afrikaans, Deutsch, العربية, Kiswahili, 中文, हिन्दी.
 * Works on top of i18n.js: it adds the new languages to the picker and translates the main
 * screens. Anything not listed stays in English. It also translates the newest sign-up and
 * verification texts for the languages i18n.js already has.
 */
(function () {
  "use strict";
  var KEY = "fynb_lang";
  var NEW = [["zu", "isiZulu"], ["af", "Afrikaans"], ["de", "Deutsch"], ["ar", "العربية"], ["sw", "Kiswahili"], ["zh", "中文"], ["hi", "हिन्दी"]];
  var NEWCODES = NEW.map(function (x) { return x[0]; });
  var OLDCODES = ["fr", "es", "pt", "yo", "ig", "ha"];

  /* [English, isiZulu, Afrikaans, Deutsch, العربية, Kiswahili, 中文, हिन्दी] */
  var T2 = [
    ["Get Started", "Qala", "Begin", "Loslegen", "ابدأ", "Anza", "开始使用", "शुरू करें"],
    ["Already have an account?", "Usunayo i-akhawunti?", "Het jy reeds 'n rekening?", "Schon ein Konto?", "هل لديك حساب بالفعل؟", "Tayari una akaunti?", "已有账户？", "पहले से खाता है?"],
    ["Log In", "Ngena", "Teken in", "Anmelden", "تسجيل الدخول", "Ingia", "登录", "लॉग इन करें"],
    ["Welcome to", "Siyakwamukela ku", "Welkom by", "Willkommen bei", "مرحبًا بك في", "Karibu kwenye", "欢迎来到", "स्वागत है"],
    ["Simple · Secure · Convenient", "Kulula · Kuphephile · Kulungile", "Eenvoudig · Veilig · Gerieflik", "Einfach · Sicher · Bequem", "بسيط · آمن · مريح", "Rahisi · Salama · Starehe", "简单 · 安全 · 便捷", "सरल · सुरक्षित · सुविधाजनक"],
    ["Manage your money", "Phatha imali yakho", "Bestuur jou geld", "Verwalte dein Geld", "أدر أموالك", "Simamia pesa zako", "管理您的资金", "अपना पैसा प्रबंधित करें"],
    ["Send money and withdraw", "Thumela imali futhi ukhiphe", "Stuur geld en onttrek", "Geld senden und abheben", "أرسل الأموال واسحبها", "Tuma pesa na toa", "汇款和提现", "पैसे भेजें और निकालें"],
    ["Pay bills and more", "Khokha amabhili nokunye", "Betaal rekeninge en meer", "Rechnungen bezahlen und mehr", "ادفع الفواتير والمزيد", "Lipa bili na zaidi", "缴费等更多功能", "बिल भुगतान और बहुत कुछ"],
    ["Welcome Back", "Siyakwamukela futhi", "Welkom terug", "Willkommen zurück", "مرحبًا بعودتك", "Karibu tena", "欢迎回来", "वापसी पर स्वागत है"],
    ["Login to your account", "Ngena ku-akhawunti yakho", "Teken in by jou rekening", "Melde dich bei deinem Konto an", "سجّل الدخول إلى حسابك", "Ingia kwenye akaunti yako", "登录您的账户", "अपने खाते में लॉग इन करें"],
    ["Email, Phone or Username", "I-imeyili, ucingo noma igama lomsebenzisi", "E-pos, foon of gebruikersnaam", "E-Mail, Telefon oder Benutzername", "البريد الإلكتروني أو الهاتف أو اسم المستخدم", "Barua pepe, simu au jina la mtumiaji", "邮箱、手机号或用户名", "ईमेल, फ़ोन या उपयोगकर्ता नाम"],
    ["Password", "Iphasiwedi", "Wagwoord", "Passwort", "كلمة المرور", "Nenosiri", "密码", "पासवर्ड"],
    ["Forgot Password?", "Ukhohlwe iphasiwedi?", "Wagwoord vergeet?", "Passwort vergessen?", "هل نسيت كلمة المرور؟", "Umesahau nenosiri?", "忘记密码？", "पासवर्ड भूल गए?"],
    ["Don't have an account?", "Awunayo i-akhawunti?", "Het jy nie 'n rekening nie?", "Noch kein Konto?", "ليس لديك حساب؟", "Huna akaunti?", "没有账户？", "खाता नहीं है?"],
    ["Sign Up", "Bhalisa", "Registreer", "Registrieren", "إنشاء حساب", "Jisajili", "注册", "साइन अप करें"],
    ["Name", "Igama", "Naam", "Name", "الاسم", "Jina", "姓名", "नाम"],
    ["Email", "I-imeyili", "E-pos", "E-Mail", "البريد الإلكتروني", "Barua pepe", "邮箱", "ईमेल"],
    ["Phone", "Ucingo", "Foon", "Telefon", "الهاتف", "Simu", "手机号", "फ़ोन"],
    ["Country", "Izwe", "Land", "Land", "الدولة", "Nchi", "国家", "देश"],
    ["Select Country", "Khetha izwe", "Kies land", "Land auswählen", "اختر الدولة", "Chagua nchi", "选择国家", "देश चुनें"],
    ["Create Account", "Dala i-akhawunti", "Skep rekening", "Konto erstellen", "إنشاء حساب", "Fungua akaunti", "创建账户", "खाता बनाएं"],
    ["Use at least 8 characters for your password. Your 4-digit PIN authorises withdrawals.", "Sebenzisa okungenani izinhlamvu eziyi-8 kuphasiwedi yakho. I-PIN yakho yezinombolo ezi-4 igunyaza ukukhipha imali.", "Gebruik ten minste 8 karakters vir jou wagwoord. Jou 4-syfer PIN magtig onttrekkings.", "Verwende mindestens 8 Zeichen für dein Passwort. Deine 4-stellige PIN autorisiert Abhebungen.", "استخدم 8 أحرف على الأقل لكلمة المرور. رمز PIN المكوّن من 4 أرقام يسمح بالسحب.", "Tumia angalau herufi 8 kwa nenosiri lako. PIN yako ya tarakimu 4 inaidhinisha utoaji.", "密码至少需要 8 个字符。4 位 PIN 用于授权提现。", "पासवर्ड में कम से कम 8 अक्षर रखें। आपका 4 अंकों का PIN निकासी को अधिकृत करता है।"],
    ["Password must be at least 8 characters.", "Iphasiwedi kufanele ibe nezinhlamvu okungenani eziyi-8.", "Wagwoord moet ten minste 8 karakters wees.", "Das Passwort muss mindestens 8 Zeichen lang sein.", "يجب أن تتكوّن كلمة المرور من 8 أحرف على الأقل.", "Nenosiri lazima liwe na angalau herufi 8.", "密码至少需要 8 个字符。", "पासवर्ड कम से कम 8 अक्षरों का होना चाहिए।"],
    ["PIN must be exactly 4 digits.", "I-PIN kufanele ibe yizinombolo ezi-4 kuphela.", "PIN moet presies 4 syfers wees.", "Die PIN muss genau 4 Ziffern haben.", "يجب أن يتكوّن رمز PIN من 4 أرقام بالضبط.", "PIN lazima iwe tarakimu 4 hasa.", "PIN 必须是 4 位数字。", "PIN ठीक 4 अंकों का होना चाहिए।"],
    ["Good morning", "Sawubona ekuseni", "Goeiemôre", "Guten Morgen", "صباح الخير", "Habari za asubuhi", "早上好", "सुप्रभात"],
    ["Good afternoon", "Sawubona ntambama", "Goeiemiddag", "Guten Tag", "مساء الخير", "Habari za mchana", "下午好", "नमस्कार"],
    ["Good evening", "Sawubona kusihlwa", "Goeienaand", "Guten Abend", "مساء الخير", "Habari za jioni", "晚上好", "शुभ संध्या"],
    ["Total Balance", "Ibhalansi iyonke", "Totale saldo", "Gesamtguthaben", "الرصيد الإجمالي", "Salio jumla", "总余额", "कुल शेष राशि"],
    ["Send", "Thumela", "Stuur", "Senden", "إرسال", "Tuma", "转账", "भेजें"],
    ["Deposit", "Beka imali", "Deponeer", "Einzahlen", "إيداع", "Weka pesa", "存款", "जमा करें"],
    ["Withdraw", "Khipha imali", "Onttrek", "Abheben", "سحب", "Toa pesa", "提现", "निकालें"],
    ["Bills", "Amabhili", "Rekeninge", "Rechnungen", "الفواتير", "Bili", "账单", "बिल"],
    ["Cards", "Amakhadi", "Kaarte", "Karten", "البطاقات", "Kadi", "银行卡", "कार्ड"],
    ["Alerts", "Izexwayiso", "Waarskuwings", "Hinweise", "التنبيهات", "Arifa", "提醒", "अलर्ट"],
    ["Support", "Usizo", "Ondersteuning", "Support", "الدعم", "Msaada", "客服", "सहायता"],
    ["Invest", "Tshala imali", "Belê", "Investieren", "استثمار", "Wekeza", "投资", "निवेश करें"],
    ["Recent Transactions", "Ukuthengiselana kwakamuva", "Onlangse transaksies", "Letzte Transaktionen", "المعاملات الأخيرة", "Miamala ya hivi karibuni", "近期交易", "हाल के लेन-देन"],
    ["See All", "Bona konke", "Sien alles", "Alle anzeigen", "عرض الكل", "Ona zote", "查看全部", "सभी देखें"],
    ["No transactions yet.", "Alukho ukuthengiselana okwamanje.", "Nog geen transaksies nie.", "Noch keine Transaktionen.", "لا توجد معاملات بعد.", "Bado hakuna miamala.", "暂无交易。", "अभी तक कोई लेन-देन नहीं।"],
    ["Home", "Ikhaya", "Tuis", "Start", "الرئيسية", "Mwanzo", "首页", "होम"],
    ["Transactions", "Ukuthengiselana", "Transaksies", "Transaktionen", "المعاملات", "Miamala", "交易", "लेन-देन"],
    ["Profile", "Iphrofayela", "Profiel", "Profil", "الملف الشخصي", "Wasifu", "我的", "प्रोफ़ाइल"],
    ["Send Money", "Thumela imali", "Stuur geld", "Geld senden", "إرسال أموال", "Tuma pesa", "汇款", "पैसे भेजें"],
    ["Recipient", "Umamukeli", "Ontvanger", "Empfänger", "المستلم", "Mpokeaji", "收款人", "प्राप्तकर्ता"],
    ["Amount", "Inani", "Bedrag", "Betrag", "المبلغ", "Kiasi", "金额", "राशि"],
    ["Continue", "Qhubeka", "Gaan voort", "Weiter", "متابعة", "Endelea", "继续", "जारी रखें"],
    ["Notifications", "Izaziso", "Kennisgewings", "Benachrichtigungen", "الإشعارات", "Arifa", "通知", "सूचनाएं"],
    ["Customer Care", "Ukunakekelwa kwamakhasimende", "Kliëntediens", "Kundenservice", "خدمة العملاء", "Huduma kwa wateja", "客户服务", "ग्राहक सेवा"],
    ["Log Out", "Phuma", "Teken uit", "Abmelden", "تسجيل الخروج", "Toka", "退出登录", "लॉग आउट"],
    ["Language", "Ulimi", "Taal", "Sprache", "اللغة", "Lugha", "语言", "भाषा"],
    ["Verification", "Ukuqinisekisa", "Verifikasie", "Verifizierung", "التحقق", "Uthibitishaji", "身份验证", "सत्यापन"],
    ["Pay Bills", "Khokha amabhili", "Betaal rekeninge", "Rechnungen bezahlen", "دفع الفواتير", "Lipa bili", "缴费", "बिल भरें"],
    ["My Cards", "Amakhadi ami", "My kaarte", "Meine Karten", "بطاقاتي", "Kadi zangu", "我的银行卡", "मेरे कार्ड"],
    ["Pending", "Kuyalindwa", "Hangend", "Ausstehend", "قيد الانتظار", "Inasubiri", "待处理", "लंबित"],
    ["Completed", "Kuphelile", "Voltooi", "Abgeschlossen", "مكتمل", "Imekamilika", "已完成", "पूर्ण"],
    ["Verified", "Kuqinisekisiwe", "Geverifieer", "Verifiziert", "تم التحقق", "Imethibitishwa", "已验证", "सत्यापित"],
    ["Rejected", "Kwenqatshiwe", "Afgekeur", "Abgelehnt", "مرفوض", "Imekataliwa", "已拒绝", "अस्वीकृत"],
    ["Available balance", "Ibhalansi etholakalayo", "Beskikbare saldo", "Verfügbares Guthaben", "الرصيد المتاح", "Salio linalopatikana", "可用余额", "उपलब्ध शेष राशि"],
    ["Occupation", "Umsebenzi", "Beroep", "Beruf", "المهنة", "Kazi", "职业", "व्यवसाय"],
    ["Date of Birth", "Usuku lokuzalwa", "Geboortedatum", "Geburtsdatum", "تاريخ الميلاد", "Tarehe ya kuzaliwa", "出生日期", "जन्म तिथि"],
    ["Gender", "Ubulili", "Geslag", "Geschlecht", "الجنس", "Jinsia", "性别", "लिंग"],
    ["Address", "Ikheli", "Adres", "Adresse", "العنوان", "Anwani", "地址", "पता"],
    ["City", "Idolobha", "Stad", "Stadt", "المدينة", "Jiji", "城市", "शहर"],
    ["ZIP", "Ikhodi yeposi", "Poskode", "PLZ", "الرمز البريدي", "Msimbo wa posta", "邮编", "पिन कोड"],
    ["National Identification Number (NIN)", "Inombolo Kazwelonke Yokukhonjwa (NIN)", "Nasionale Identifikasienommer (NIN)", "Nationale Identifikationsnummer (NIN)", "الرقم الوطني للتعريف (NIN)", "Nambari ya Kitambulisho cha Taifa (NIN)", "国民身份证号 (NIN)", "राष्ट्रीय पहचान संख्या (NIN)"],
    ["Bank Verification Number (BVN)", "Inombolo Yokuqinisekisa Ibhange (BVN)", "Bankverifikasienommer (BVN)", "Bankverifizierungsnummer (BVN)", "رقم التحقق المصرفي (BVN)", "Nambari ya Uthibitishaji wa Benki (BVN)", "银行验证号 (BVN)", "बैंक सत्यापन संख्या (BVN)"],
    ["ID Number", "Inombolo ye-ID", "ID-nommer", "Ausweisnummer", "رقم الهوية", "Nambari ya kitambulisho", "证件号码", "आईडी संख्या"],
    ["Means of Identification", "Indlela yokukhonjwa", "Identifikasiemiddel", "Ausweisdokument", "وسيلة التعريف", "Njia ya utambulisho", "证件类型", "पहचान का प्रकार"],
    ["Select document", "Khetha idokhumenti", "Kies dokument", "Dokument auswählen", "اختر المستند", "Chagua hati", "选择证件", "दस्तावेज़ चुनें"],
    ["Male", "Owesilisa", "Manlik", "Männlich", "ذكر", "Mwanaume", "男", "पुरुष"],
    ["Female", "Owesifazane", "Vroulik", "Weiblich", "أنثى", "Mwanamke", "女", "महिला"],
    ["Other", "Okunye", "Ander", "Andere", "آخر", "Nyingine", "其他", "अन्य"],
    ["Prefer not to say", "Angithandi ukusho", "Verkies om nie te sê nie", "Keine Angabe", "أفضّل عدم الإفصاح", "Napendelea kutosema", "不愿透露", "बताना नहीं चाहते"],
    ["Select", "Khetha", "Kies", "Auswählen", "اختر", "Chagua", "请选择", "चुनें"],
    ["Next of Kin Information", "Ulwazi lesihlobo esiseduze", "Naasbestaande inligting", "Angaben zum Angehörigen", "معلومات أقرب الأقارب", "Taarifa za ndugu wa karibu", "紧急联系人信息", "निकटतम रिश्तेदार की जानकारी"],
    ["Personal Information", "Ulwazi lomuntu siqu", "Persoonlike inligting", "Persönliche Angaben", "المعلومات الشخصية", "Taarifa binafsi", "个人信息", "व्यक्तिगत जानकारी"],
    ["Contact Information", "Ulwazi loxhumana naye", "Kontakinligting", "Kontaktangaben", "معلومات الاتصال", "Taarifa za mawasiliano", "联系信息", "संपर्क जानकारी"],
    ["KYC Verification", "Ukuqinisekisa i-KYC", "KYC-verifikasie", "KYC-Verifizierung", "التحقق من الهوية (KYC)", "Uthibitishaji wa KYC", "KYC 验证", "KYC सत्यापन"],
    ["Only the last four characters of these identifiers are stored by the backend.", "Izinhlamvu ezine zokugcina kuphela zalezi zihlonzi ezigcinwayo.", "Slegs die laaste vier karakters van hierdie identifiseerders word gestoor.", "Nur die letzten vier Zeichen dieser Kennungen werden gespeichert.", "يتم حفظ آخر أربعة أحرف فقط من هذه المعرّفات.", "Herufi nne za mwisho tu za vitambulisho hivi ndizo huhifadhiwa.", "系统仅保存这些证件号码的最后四位。", "इन पहचानों के केवल अंतिम चार अंक सहेजे जाते हैं।"]
  ];

  /* New texts, in every language:
     [English, fr, es, pt, yo, ig, ha, zu, af, de, ar, sw, zh, hi] */
  var T3 = [
    ["Just a few details to get started.", "Quelques informations suffisent pour commencer.", "Solo unos pocos datos para empezar.", "Apenas alguns dados para começar.", "Àlàyé díẹ̀ péré láti bẹ̀rẹ̀.", "Naanị obere ozi iji malite.", "Ƙananan bayanai kawai don farawa.", "Imininingwane embalwa nje ukuqala.", "Net 'n paar besonderhede om te begin.", "Nur ein paar Angaben zum Start.", "بضع تفاصيل فقط للبدء.", "Taarifa chache tu za kuanza.", "只需填写几项信息即可开始。", "शुरू करने के लिए बस कुछ जानकारी दें।"],
    ["Verify your account", "Vérifiez votre compte", "Verifica tu cuenta", "Verifique sua conta", "Jẹ́rìísí àkáǹtì rẹ", "Nyochaa akaụntụ gị", "Tabbatar da asusunka", "Qinisekisa i-akhawunti yakho", "Verifieer jou rekening", "Konto verifizieren", "وثّق حسابك", "Thibitisha akaunti yako", "验证您的账户", "अपना खाता सत्यापित करें"],
    ["Add your NIN, BVN and other details to unlock withdrawals.", "Ajoutez votre NIN, BVN et autres informations pour débloquer les retraits.", "Añade tu NIN, BVN y otros datos para activar los retiros.", "Adicione seu NIN, BVN e outros dados para liberar os saques.", "Fi NIN, BVN àti àwọn àlàyé mìíràn kún un láti ṣí yíyọ owó sílẹ̀.", "Tinye NIN, BVN na ozi ndị ọzọ ka e meghee ịwepụ ego.", "Ƙara NIN, BVN da sauran bayanai don buɗe cire kuɗi.", "Faka i-NIN, i-BVN nolunye ulwazi ukuze uvule ukukhipha imali.", "Voeg jou NIN, BVN en ander besonderhede by om onttrekkings oop te maak.", "Füge deine NIN, BVN und weitere Angaben hinzu, um Abhebungen freizuschalten.", "أضف رقم NIN وBVN وبقية بياناتك لتفعيل السحب.", "Ongeza NIN, BVN na taarifa nyingine ili kufungua utoaji wa pesa.", "填写 NIN、BVN 等信息以开通提现。", "निकासी चालू करने के लिए अपना NIN, BVN और अन्य जानकारी जोड़ें।"],
    ["Submit for review", "Envoyer pour vérification", "Enviar para revisión", "Enviar para análise", "Fi ránṣẹ́ fún àyẹ̀wò", "Zipu maka nyocha", "Aika don dubawa", "Thumela ukuze kubuyekezwe", "Dien in vir hersiening", "Zur Prüfung einreichen", "إرسال للمراجعة", "Wasilisha kwa ukaguzi", "提交审核", "समीक्षा के लिए भेजें"],
    ["Your details were submitted for review.", "Vos informations ont été envoyées pour vérification.", "Tus datos se enviaron para revisión.", "Seus dados foram enviados para análise.", "A ti fi àlàyé rẹ ránṣẹ́ fún àyẹ̀wò.", "E zigara ozi gị maka nyocha.", "An aika bayananka don dubawa.", "Imininingwane yakho ithunyelwe ukuze ibuyekezwe.", "Jou besonderhede is ingedien vir hersiening.", "Deine Angaben wurden zur Prüfung eingereicht.", "تم إرسال بياناتك للمراجعة.", "Taarifa zako zimewasilishwa kwa ukaguzi.", "您的信息已提交审核。", "आपकी जानकारी समीक्षा के लिए भेज दी गई है।"],
    ["Your details are being reviewed.", "Vos informations sont en cours de vérification.", "Tus datos están en revisión.", "Seus dados estão em análise.", "À ń ṣàyẹ̀wò àlàyé rẹ.", "A na-enyocha ozi gị.", "Ana duba bayananka.", "Imininingwane yakho iyabuyekezwa.", "Jou besonderhede word hersien.", "Deine Angaben werden geprüft.", "بياناتك قيد المراجعة.", "Taarifa zako zinakaguliwa.", "您的信息正在审核中。", "आपकी जानकारी की समीक्षा की जा रही है।"],
    ["Your account is verified. Withdrawals are unlocked.", "Votre compte est vérifié. Les retraits sont débloqués.", "Tu cuenta está verificada. Los retiros están activados.", "Sua conta está verificada. Os saques estão liberados.", "A ti jẹ́rìísí àkáǹtì rẹ. Yíyọ owó ti ṣí sílẹ̀.", "E nyochaala akaụntụ gị. E meghere ịwepụ ego.", "An tabbatar da asusunka. An buɗe cire kuɗi.", "I-akhawunti yakho iqinisekisiwe. Ukukhipha imali kuvuliwe.", "Jou rekening is geverifieer. Onttrekkings is oop.", "Dein Konto ist verifiziert. Abhebungen sind freigeschaltet.", "تم التحقق من حسابك. السحب متاح الآن.", "Akaunti yako imethibitishwa. Utoaji wa pesa umefunguliwa.", "您的账户已验证，提现已开通。", "आपका खाता सत्यापित हो गया है। निकासी चालू है।"],
    ["Set your PIN", "Définissez votre PIN", "Crea tu PIN", "Defina seu PIN", "Ṣètò PIN rẹ", "Hazie PIN gị", "Saita PIN ɗinka", "Setha i-PIN yakho", "Stel jou PIN", "PIN festlegen", "عيّن رمز PIN", "Weka PIN yako", "设置 PIN", "अपना PIN सेट करें"],
    ["Save PIN", "Enregistrer le PIN", "Guardar PIN", "Salvar PIN", "Fi PIN pamọ́", "Chekwaa PIN", "Ajiye PIN", "Gcina i-PIN", "Stoor PIN", "PIN speichern", "حفظ PIN", "Hifadhi PIN", "保存 PIN", "PIN सहेजें"],
    ["National ID / Tax number", "Numéro d'identité nationale / fiscal", "Número de identidad / fiscal", "Número de identidade / fiscal", "Nọ́ńbà ìdánimọ̀ orílẹ̀-èdè / owó-orí", "Nọmba njirimara mba / ụtụ isi", "Lambar shaidar ƙasa / haraji", "Inombolo ye-ID kazwelonke / yentela", "Nasionale ID- / belastingnommer", "Ausweis- / Steuernummer", "رقم الهوية الوطنية / الضريبي", "Nambari ya kitambulisho / kodi", "身份证 / 税号", "राष्ट्रीय पहचान / कर संख्या"],
    ["Enter a valid phone number.", "Entrez un numéro de téléphone valide.", "Introduce un número de teléfono válido.", "Informe um telefone válido.", "Tẹ nọ́ńbà fóònù tó tọ́ sí.", "Tinye nọmba ekwentị ziri ezi.", "Shigar da lambar waya mai inganci.", "Faka inombolo yocingo evumelekile.", "Voer 'n geldige foonnommer in.", "Gib eine gültige Telefonnummer ein.", "أدخل رقم هاتف صالحًا.", "Weka nambari halali ya simu.", "请输入有效的手机号。", "मान्य फ़ोन नंबर दर्ज करें।"],
    ["Select your country.", "Choisissez votre pays.", "Selecciona tu país.", "Selecione seu país.", "Yan orílẹ̀-èdè rẹ.", "Họrọ mba gị.", "Zaɓi ƙasarka.", "Khetha izwe lakho.", "Kies jou land.", "Wähle dein Land.", "اختر دولتك.", "Chagua nchi yako.", "请选择您的国家。", "अपना देश चुनें।"],
    ["Enter a valid email address.", "Entrez une adresse e-mail valide.", "Introduce un correo válido.", "Informe um e-mail válido.", "Tẹ àdírẹ́sì íméèlì tó tọ́ sí.", "Tinye adreesị email ziri ezi.", "Shigar da adireshin imel mai inganci.", "Faka ikheli le-imeyili elivumelekile.", "Voer 'n geldige e-posadres in.", "Gib eine gültige E-Mail-Adresse ein.", "أدخل بريدًا إلكترونيًا صالحًا.", "Weka barua pepe halali.", "请输入有效的邮箱地址。", "मान्य ईमेल पता दर्ज करें।"],
    ["Account created. Welcome to fynb!", "Compte créé. Bienvenue sur fynb !", "Cuenta creada. ¡Bienvenido a fynb!", "Conta criada. Bem-vindo ao fynb!", "A ti ṣí àkáǹtì. Káàbọ̀ sí fynb!", "E mepụtala akaụntụ. Nnọọ na fynb!", "An buɗe asusu. Barka da zuwa fynb!", "I-akhawunti idaliwe. Siyakwamukela ku-fynb!", "Rekening geskep. Welkom by fynb!", "Konto erstellt. Willkommen bei fynb!", "تم إنشاء الحساب. مرحبًا بك في fynb!", "Akaunti imeundwa. Karibu fynb!", "账户已创建，欢迎使用 fynb！", "खाता बन गया। fynb में आपका स्वागत है!"]
  ];

  function norm(s) { return String(s).replace(/\s+/g, " ").trim(); }
  var dict = {};
  function put(code, en, tr) { (dict[code] = dict[code] || {})[norm(en)] = tr; }
  T2.forEach(function (row) { NEWCODES.forEach(function (c, i) { put(c, row[0], row[i + 1]); }); });
  var T3CODES = OLDCODES.concat(NEWCODES);
  T3.forEach(function (row) { T3CODES.forEach(function (c, i) { put(c, row[0], row[i + 1]); }); });

  function cur() { try { return localStorage.getItem(KEY) || "en"; } catch (e) { return "en"; } }
  function lookup(text, code) { var d = dict[code]; return d ? (d[norm(text)] || null) : null; }

  /* ---------- translating the page ---------- */
  var ATTRS = ["placeholder", "aria-label", "title"];
  function translate(root) {
    var lang = cur();
    if (lang === "en" || !dict[lang]) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode && n.parentNode.nodeName;
        return p === "SCRIPT" || p === "STYLE" || p === "TEXTAREA" ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    var list = [];
    while (walker.nextNode()) list.push(walker.currentNode);
    list.forEach(function (n) {
      var s = n.nodeValue;
      if (!norm(s)) return;
      var tr = lookup(s, lang);
      if (tr !== null) n.nodeValue = s.match(/^\s*/)[0] + tr + s.match(/\s*$/)[0];
    });
    root.querySelectorAll("[placeholder],[aria-label],[title]").forEach(function (el) {
      ATTRS.forEach(function (a) {
        if (!el.hasAttribute(a)) return;
        var tr = lookup(el.getAttribute(a), lang);
        if (tr !== null) el.setAttribute(a, tr);
      });
    });
  }

  function syncPickers() {
    var lang = cur();
    document.querySelectorAll("select.fynb-lang").forEach(function (sel) {
      NEW.forEach(function (x) {
        if (!sel.querySelector('option[value="' + x[0] + '"]')) {
          var o = document.createElement("option");
          o.value = x[0]; o.textContent = x[1];
          sel.appendChild(o);
        }
      });
      if (sel.value !== lang && sel.querySelector('option[value="' + lang + '"]')) sel.value = lang;
    });
  }

  var observer = null;
  function observe() {
    var root = document.getElementById("app");
    if (root && observer) observer.observe(root, { childList: true, subtree: true, characterData: true });
  }
  function refresh() {
    if (observer) observer.disconnect();
    try {
      var root = document.getElementById("app");
      if (root) { translate(root); syncPickers(); }
    } finally { observe(); }
  }

  function setDir(code) {
    document.documentElement.lang = code;
    document.documentElement.dir = code === "ar" ? "rtl" : "ltr";
  }

  /* ---------- hook into i18n.js ---------- */
  function install() {
    var base = window.fynbSetLanguage;
    if (typeof base !== "function") return false;
    if (base.__more) return true;
    var mine = function (code) {
      var isNew = NEWCODES.indexOf(code) > -1;
      base(isNew ? "en" : code);
      try { localStorage.setItem(KEY, code); } catch (e) {}
      setDir(code);
      if (typeof render === "function") render();
      refresh();
    };
    mine.__more = true;
    window.fynbSetLanguage = mine;
    var saved = cur();
    if (NEWCODES.indexOf(saved) > -1) {
      base("en");
      try { localStorage.setItem(KEY, saved); } catch (e) {}
      setDir(saved);
    }
    refresh();
    return true;
  }

  /* toast messages live outside the app container */
  var baseToast = window.toast;
  if (typeof baseToast === "function") {
    window.toast = function (m) {
      var tr = m != null && cur() !== "en" ? lookup(m, cur()) : null;
      return baseToast.call(this, tr === null ? m : tr);
    };
  }

  function init() {
    observer = new MutationObserver(refresh);
    var tries = 0;
    (function wait() {
      if (install() || ++tries > 200) { refresh(); return; }
      setTimeout(wait, 50);
    })();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
