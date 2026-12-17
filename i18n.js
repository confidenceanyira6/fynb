/* fynb language switcher
 * Lets people pick their language. The choice is remembered on their device.
 * English text in the app is the source; this file swaps it for the chosen language.
 * Anything not listed in the table below simply stays in English.
 */
(function () {
  "use strict";

  var LANGS = [
    ["en", "English"], ["fr", "Français"], ["es", "Español"], ["pt", "Português"],
    ["yo", "Yorùbá"], ["ig", "Igbo"], ["ha", "Hausa"]
  ];
  var ORDER = ["fr", "es", "pt", "yo", "ig", "ha"];

  /* [English, French, Spanish, Portuguese, Yoruba, Igbo, Hausa] */
  var T = [
    /* Welcome / splash */
    ["Banking • Payments", "Banque • Paiements", "Banca • Pagos", "Banco • Pagamentos", "Ìfowópamọ́ • Ìsanwó", "Ụlọ akụ • Ịkwụ ụgwọ", "Banki • Biyan kuɗi"],
    ["Get Started", "Commencer", "Comenzar", "Começar", "Bẹ̀rẹ̀", "Malite", "Fara"],
    ["Already have an account?", "Vous avez déjà un compte ?", "¿Ya tienes una cuenta?", "Já tem uma conta?", "Ṣé o ti ní àkáǹtì?", "Ị nwerela akaụntụ?", "Kana da asusu tuni?"],
    ["Log In", "Se connecter", "Iniciar sesión", "Entrar", "Wọlé", "Banye", "Shiga"],
    ["Welcome to", "Bienvenue sur", "Bienvenido a", "Bem-vindo ao", "Káàbọ̀ sí", "Nnọọ na", "Barka da zuwa"],
    ["Simple · Secure · Convenient", "Simple · Sûr · Pratique", "Simple · Seguro · Cómodo", "Simples · Seguro · Prático", "Rọrùn · Aláàbò · Ìrọ̀rùn", "Dị mfe · Nchekwa · Dị mma", "Sauƙi · Tsaro · Dacewa"],
    ["Manage your money", "Gérez votre argent", "Administra tu dinero", "Gerencie seu dinheiro", "Ṣàkóso owó rẹ", "Jikwaa ego gị", "Sarrafa kuɗinka"],
    ["Send money and withdraw", "Envoyez et retirez de l'argent", "Envía y retira dinero", "Envie e saque dinheiro", "Fi owó ránṣẹ́ kí o sì yọ owó", "Zipu ego ma wepụ ego", "Aika kuɗi kuma cire kuɗi"],
    ["Pay bills and more", "Payez vos factures et plus", "Paga facturas y más", "Pague contas e mais", "Sanwó àwọn bíìlì àti ìyókù", "Kwụọ ụgwọ na ndị ọzọ", "Biya kuɗin lissafi da sauransu"],

    /* Login */
    ["Welcome Back", "Bon retour", "Bienvenido de nuevo", "Bem-vindo de volta", "Káàbọ̀ padà", "Nnọọ ọzọ", "Barka da dawowa"],
    ["Login to your account", "Connectez-vous à votre compte", "Inicia sesión en tu cuenta", "Entre na sua conta", "Wọlé sí àkáǹtì rẹ", "Banye n'akaụntụ gị", "Shiga asusunka"],
    ["Email, Phone or Username", "E-mail, téléphone ou nom d'utilisateur", "Correo, teléfono o usuario", "E-mail, telefone ou usuário", "Íméèlì, fóònù tàbí orúkọ oníṣe", "Email, ekwentị ma ọ bụ aha njirimara", "Imel, waya ko sunan mai amfani"],
    ["Password", "Mot de passe", "Contraseña", "Senha", "Ọ̀rọ̀ aṣínà", "Okwuntughe", "Kalmar sirri"],
    ["Forgot Password?", "Mot de passe oublié ?", "¿Olvidaste tu contraseña?", "Esqueceu a senha?", "Ṣé o gbàgbé ọ̀rọ̀ aṣínà?", "Chefuru okwuntughe?", "Ka manta kalmar sirri?"],
    ["Don't have an account?", "Pas encore de compte ?", "¿No tienes cuenta?", "Não tem uma conta?", "Ṣé o kò ì tíì ní àkáǹtì?", "Enweghị akaụntụ?", "Ba ka da asusu?"],
    ["Sign Up", "S'inscrire", "Registrarse", "Cadastrar-se", "Forúkọsílẹ̀", "Debanye aha", "Yi rajista"],
    ["Invalid login credentials", "Identifiants incorrects", "Credenciales no válidas", "Credenciais inválidas", "Àwọn ìwé ẹ̀rí ìwọlé kò tọ̀", "Nkọwa nbanye adịghị mma", "Bayanan shiga ba daidai ba ne"],
    ["Incorrect email/phone or password.", "E-mail/téléphone ou mot de passe incorrect.", "Correo/teléfono o contraseña incorrectos.", "E-mail/telefone ou senha incorretos.", "Íméèlì/fóònù tàbí ọ̀rọ̀ aṣínà kò tọ̀.", "Email/ekwentị ma ọ bụ okwuntughe ezighi ezi.", "Imel/waya ko kalmar sirri ba daidai ba ne."],

    /* Sign up */
    ["Complete Your Enrollment", "Finalisez votre inscription", "Completa tu registro", "Conclua seu cadastro", "Parí ìforúkọsílẹ̀ rẹ", "Mezue ndebanye aha gị", "Kammala rajistarka"],
    ["Open your fynb account. All fields are required.", "Ouvrez votre compte fynb. Tous les champs sont obligatoires.", "Abre tu cuenta fynb. Todos los campos son obligatorios.", "Abra sua conta fynb. Todos os campos são obrigatórios.", "Ṣí àkáǹtì fynb rẹ. Gbogbo àwọn àyè ni a nílò.", "Mepee akaụntụ fynb gị. Ebe niile dị mkpa.", "Buɗe asusun fynb ɗinka. Ana buƙatar duk filayen."],
    ["Personal Information", "Informations personnelles", "Información personal", "Informações pessoais", "Àlàyé ara ẹni", "Ozi nke onwe", "Bayanan sirri"],
    ["Name", "Nom", "Nombre", "Nome", "Orúkọ", "Aha", "Suna"],
    ["Email", "E-mail", "Correo electrónico", "E-mail", "Íméèlì", "Email", "Imel"],
    ["Phone", "Téléphone", "Teléfono", "Telefone", "Fóònù", "Ekwentị", "Waya"],
    ["Date of Birth", "Date de naissance", "Fecha de nacimiento", "Data de nascimento", "Ọjọ́ ìbí", "Ụbọchị amụrụ", "Ranar haihuwa"],
    ["Gender", "Sexe", "Género", "Gênero", "Ìbálòpọ̀", "Okike", "Jinsi"],
    ["Select", "Choisir", "Seleccionar", "Selecionar", "Yàn", "Họrọ", "Zaɓi"],
    ["Male", "Homme", "Hombre", "Masculino", "Ọkùnrin", "Nwoke", "Namiji"],
    ["Female", "Femme", "Mujer", "Feminino", "Obìnrin", "Nwanyị", "Mace"],
    ["Other", "Autre", "Otro", "Outro", "Òmíràn", "Ndị ọzọ", "Wani"],
    ["Prefer not to say", "Je préfère ne pas le dire", "Prefiero no decirlo", "Prefiro não dizer", "Mo fẹ́ kí n má sọ", "Achọghị ikwu", "Na fi son kada in faɗa"],
    ["National Identification Number (NIN)", "Numéro national d'identification (NIN)", "Número Nacional de Identificación (NIN)", "Número Nacional de Identificação (NIN)", "Nọ́ńbà ìdánimọ̀ orílẹ̀-èdè (NIN)", "Nọmba njirimara mba (NIN)", "Lambar shaidar ɗan ƙasa (NIN)"],
    ["Bank Verification Number (BVN)", "Numéro de vérification bancaire (BVN)", "Número de verificación bancaria (BVN)", "Número de verificação bancária (BVN)", "Nọ́ńbà ìmúdájú báńkì (BVN)", "Nọmba nyocha ụlọ akụ (BVN)", "Lambar tabbatar da banki (BVN)"],
    ["ID Number", "Numéro de pièce d'identité", "Número de identificación", "Número do documento", "Nọ́ńbà ìdánimọ̀", "Nọmba njirimara", "Lambar shaida"],
    ["Only the last four characters of these identifiers are stored by the backend.", "Seuls les quatre derniers caractères de ces identifiants sont conservés par le serveur.", "Solo los últimos cuatro caracteres de estos identificadores se guardan en el servidor.", "Apenas os quatro últimos caracteres desses identificadores são guardados pelo servidor.", "Àwọn ọ̀rọ̀ mẹ́rin ìkẹyìn àwọn ìdánimọ̀ wọ̀nyí nìkan ni a fi pamọ́ sórí ẹ̀rọ.", "Naanị mkpụrụedemede anọ ikpeazụ nke njirimara ndị a ka a na-echekwa.", "Haruffa huɗu na ƙarshe na waɗannan shaidu kawai ake adanawa."],
    ["Occupation", "Profession", "Ocupación", "Profissão", "Iṣẹ́", "Ọrụ", "Sana'a"],
    ["Contact Information", "Coordonnées", "Información de contacto", "Informações de contato", "Àlàyé ìbánisọ̀rọ̀", "Ozi mmekọrịta", "Bayanan tuntuɓa"],
    ["Country", "Pays", "País", "País", "Orílẹ̀-èdè", "Mba", "Ƙasa"],
    ["Select Country", "Choisir un pays", "Selecciona un país", "Selecione o país", "Yan orílẹ̀-èdè", "Họrọ mba", "Zaɓi ƙasa"],
    ["City", "Ville", "Ciudad", "Cidade", "Ìlú", "Obodo", "Birni"],
    ["Select Country First", "Choisissez d'abord le pays", "Selecciona primero el país", "Selecione o país primeiro", "Yan orílẹ̀-èdè ná", "Buru ụzọ họrọ mba", "Fara zaɓar ƙasa tukuna"],
    ["Select City", "Choisir une ville", "Selecciona una ciudad", "Selecione a cidade", "Yan ìlú", "Họrọ obodo", "Zaɓi birni"],
    ["Other (type it in)", "Autre (saisir)", "Otra (escríbela)", "Outra (digite)", "Òmíràn (kọ ọ́)", "Ọzọ (dee ya)", "Wani (rubuta)"],
    ["Type your city", "Saisissez votre ville", "Escribe tu ciudad", "Digite sua cidade", "Kọ ìlú rẹ", "Dee obodo gị", "Rubuta birninka"],
    ["ZIP", "Code postal", "Código postal", "CEP", "Kóòdù ìfìwéránṣẹ́", "Koodu ozi", "Lambar gidan waya"],
    ["Address", "Adresse", "Dirección", "Endereço", "Àdírẹ́sì", "Adreesị", "Adireshi"],
    ["Next of Kin Information", "Informations sur le proche", "Información del familiar", "Informações do parente próximo", "Àlàyé ẹbí tímọ́tímọ́", "Ozi onye ikwu", "Bayanan dangi na kusa"],
    ["Relationship", "Lien de parenté", "Parentesco", "Parentesco", "Ìbátan", "Mmekọrịta", "Dangantaka"],
    ["e.g: Brother", "ex. : Frère", "p. ej.: Hermano", "ex.: Irmão", "àpẹẹrẹ: Ẹ̀gbọ́n", "dịka: Nwanne nwoke", "misali: Ɗan'uwa"],
    ["Account Information", "Informations du compte", "Información de la cuenta", "Informações da conta", "Àlàyé àkáǹtì", "Ozi akaụntụ", "Bayanan asusu"],
    ["Account Currency", "Devise du compte", "Moneda de la cuenta", "Moeda da conta", "Owó àkáǹtì", "Ego akaụntụ", "Kuɗin asusu"],
    ["Repeat Password", "Répéter le mot de passe", "Repetir contraseña", "Repita a senha", "Tún ọ̀rọ̀ aṣínà kọ", "Megharịa okwuntughe", "Maimaita kalmar sirri"],
    ["Use at least 8 characters for your password. Your 4-digit PIN authorises withdrawals.", "Utilisez au moins 8 caractères. Votre code PIN à 4 chiffres autorise les retraits.", "Usa al menos 8 caracteres. Tu PIN de 4 dígitos autoriza los retiros.", "Use pelo menos 8 caracteres. Seu PIN de 4 dígitos autoriza os saques.", "Lo àmì ìdánimọ̀ mẹ́jọ tó kéré jù. PIN oní-nọ́ńbà mẹ́rin rẹ ló ń fàyè gba yíyọ owó.", "Jiri ọkara mkpụrụedemede 8 opekata mpe. PIN gị nke ọnụọgụ 4 na-ekwe ka a wepụ ego.", "Yi amfani da haruffa 8 aƙalla. PIN ɗinka mai lambobi 4 yana ba da izinin cire kuɗi."],
    ["KYC Verification", "Vérification KYC", "Verificación KYC", "Verificação KYC", "Ìmúdájú KYC", "Nyocha KYC", "Tabbatar da KYC"],
    ["Passport Photograph", "Photo d'identité", "Foto tipo pasaporte", "Foto de passaporte", "Fọ́tò ìwé ìrìnnà", "Foto paspọtụ", "Hoton fasfo"],
    ["Choose file", "Choisir un fichier", "Elegir archivo", "Escolher arquivo", "Yan fáìlì", "Họrọ faịlụ", "Zaɓi fayil"],
    ["Accepted file types: PNG, JPG, GIF (max 5 MB)", "Types acceptés : PNG, JPG, GIF (5 Mo max)", "Tipos aceptados: PNG, JPG, GIF (máx. 5 MB)", "Tipos aceitos: PNG, JPG, GIF (máx. 5 MB)", "Irú fáìlì tí a gbà: PNG, JPG, GIF (5 MB tó pọ̀ jù)", "Ụdị faịlụ a nabatara: PNG, JPG, GIF (5 MB kacha)", "Nau'in fayil da aka yarda: PNG, JPG, GIF (iyakar 5 MB)"],
    ["Means of Identification", "Pièce d'identité", "Medio de identificación", "Meio de identificação", "Ọ̀nà ìdánimọ̀", "Ụzọ njirimara", "Hanyar shaida"],
    ["Passport ID", "Passeport", "Pasaporte", "Passaporte", "Ìwé ìrìnnà", "Paspọtụ", "Fasfo"],
    ["National ID", "Carte nationale d'identité", "Documento nacional de identidad", "Documento de identidade nacional", "Káàdì ìdánimọ̀ orílẹ̀-èdè", "Kaadị njirimara mba", "Katin shaidar ɗan ƙasa"],
    ["Bank Statement", "Relevé bancaire", "Extracto bancario", "Extrato bancário", "Ìwé àkọsílẹ̀ báńkì", "Nkwupụta ụlọ akụ", "Bayanin banki"],
    ["Utility Bill", "Facture d'électricité ou d'eau", "Recibo de servicios", "Conta de serviços", "Bíìlì iná tàbí omi", "Ụgwọ ọkụ ma ọ bụ mmiri", "Lissafin wuta ko ruwa"],
    ["Select document", "Choisir un document", "Selecciona un documento", "Selecione um documento", "Yan ìwé", "Họrọ akwụkwọ", "Zaɓi takarda"],
    ["Upload Document", "Téléverser le document", "Subir documento", "Enviar documento", "Gbé ìwé sókè", "Bulite akwụkwọ", "Ɗora takarda"],
    ["Create Account", "Créer un compte", "Crear cuenta", "Criar conta", "Ṣí àkáǹtì", "Mepụta akaụntụ", "Buɗe asusu"],
    ["Password must be at least 8 characters.", "Le mot de passe doit contenir au moins 8 caractères.", "La contraseña debe tener al menos 8 caracteres.", "A senha deve ter pelo menos 8 caracteres.", "Ọ̀rọ̀ aṣínà gbọ́dọ̀ ní ó kéré jù ọ̀rọ̀ mẹ́jọ.", "Okwuntughe ga-enwe opekata mpe mkpụrụedemede 8.", "Dole kalmar sirri ta kasance aƙalla haruffa 8."],
    ["Passwords do not match.", "Les mots de passe ne correspondent pas.", "Las contraseñas no coinciden.", "As senhas não coincidem.", "Àwọn ọ̀rọ̀ aṣínà kò jọra.", "Okwuntughe abụọ adịghị otu.", "Kalmomin sirri ba su yi daidai ba."],
    ["PIN must be exactly 4 digits.", "Le PIN doit comporter exactement 4 chiffres.", "El PIN debe tener exactamente 4 dígitos.", "O PIN deve ter exatamente 4 dígitos.", "PIN gbọ́dọ̀ jẹ́ nọ́ńbà mẹ́rin gẹ́lẹ́.", "PIN ga-abụ ọnụọgụ 4 kpọmkwem.", "Dole PIN ya zama lambobi 4 daidai."],
    ["Account created. Please log in.", "Compte créé. Veuillez vous connecter.", "Cuenta creada. Inicia sesión.", "Conta criada. Faça login.", "A ti ṣí àkáǹtì. Jọ̀wọ́ wọlé.", "E mepụtala akaụntụ. Biko banye.", "An buɗe asusu. Da fatan za ka shiga."],

    /* Home */
    ["Good morning", "Bonjour", "Buenos días", "Bom dia", "Ẹ káàárọ̀", "Ụtụtụ ọma", "Barka da safiya"],
    ["Good afternoon", "Bon après-midi", "Buenas tardes", "Boa tarde", "Ẹ káàsán", "Ehihie ọma", "Barka da rana"],
    ["Good evening", "Bonsoir", "Buenas noches", "Boa noite", "Ẹ káalẹ́", "Mgbede ọma", "Barka da yamma"],
    ["Identity verification is in progress. Withdrawals unlock once your documents are approved.", "La vérification d'identité est en cours. Les retraits seront débloqués dès l'approbation de vos documents.", "La verificación de identidad está en curso. Los retiros se activarán cuando se aprueben tus documentos.", "A verificação de identidade está em andamento. Os saques serão liberados quando seus documentos forem aprovados.", "Ìmúdájú ìdánimọ̀ ń lọ lọ́wọ́. Yíyọ owó yóò ṣí sílẹ̀ nígbà tí a bá fọwọ́ sí àwọn ìwé rẹ.", "Nyocha njirimara na-aga n'ihu. A ga-emeghe ịwepụ ego mgbe a kwadoro akwụkwọ gị.", "Ana ci gaba da tabbatar da shaida. Za a buɗe cire kuɗi da zarar an amince da takardunka."],
    ["Your identity documents were not approved. Please contact customer care.", "Vos documents d'identité n'ont pas été approuvés. Veuillez contacter le service client.", "Tus documentos de identidad no fueron aprobados. Contacta con atención al cliente.", "Seus documentos de identidade não foram aprovados. Entre em contato com o atendimento.", "A kò fọwọ́ sí àwọn ìwé ìdánimọ̀ rẹ. Jọ̀wọ́ kàn sí ìrànlọ́wọ́ oníbàárà.", "Akwadoghị akwụkwọ njirimara gị. Biko kpọtụrụ nlekọta ndị ahịa.", "Ba a amince da takardun shaidarka ba. Da fatan za ka tuntuɓi kulawar abokan ciniki."],
    ["Total Balance", "Solde total", "Saldo total", "Saldo total", "Àpapọ̀ owó tó kù", "Ngụkọta ego fọdụrụ", "Jimillar kuɗi"],
    ["Send", "Envoyer", "Enviar", "Enviar", "Fi ránṣẹ́", "Zipu", "Aika"],
    ["Deposit", "Dépôt", "Depositar", "Depositar", "Fi owó sílẹ̀", "Tinye ego", "Ajiye kuɗi"],
    ["Withdraw", "Retirer", "Retirar", "Sacar", "Yọ owó", "Wepụ ego", "Cire kuɗi"],
    ["Bills", "Factures", "Facturas", "Contas", "Àwọn bíìlì", "Ụgwọ", "Lissafi"],
    ["Cards", "Cartes", "Tarjetas", "Cartões", "Àwọn káàdì", "Kaadị", "Katuna"],
    ["Alerts", "Alertes", "Alertas", "Alertas", "Ìkìlọ̀", "Ọkwa", "Sanarwa"],
    ["Support", "Aide", "Ayuda", "Suporte", "Ìrànlọ́wọ́", "Enyemaka", "Taimako"],
    ["Invest", "Investir", "Invertir", "Investir", "Dókòwò", "Tinye ego n'ọrụ", "Zuba jari"],
    ["Recent Transactions", "Transactions récentes", "Transacciones recientes", "Transações recentes", "Àwọn ìṣòwò àìpẹ́ yìí", "Azụmahịa na-adịbeghị anya", "Mu'amaloli na kwanan nan"],
    ["See All", "Tout voir", "Ver todo", "Ver tudo", "Wo gbogbo rẹ̀", "Lee niile", "Duba duka"],
    ["No transactions yet.", "Aucune transaction pour le moment.", "Aún no hay transacciones.", "Ainda não há transações.", "Kò tíì sí ìṣòwò kankan.", "Enwebeghị azụmahịa ọ bụla.", "Babu mu'amaloli tukuna."],
    ["Home", "Accueil", "Inicio", "Início", "Ilé", "Ụlọ", "Gida"],
    ["Transactions", "Transactions", "Transacciones", "Transações", "Àwọn ìṣòwò", "Azụmahịa", "Mu'amaloli"],
    ["Profile", "Profil", "Perfil", "Perfil", "Àkọọ́lẹ̀ mi", "Profaịlụ", "Bayanan martaba"],

    /* Send money */
    ["Send Money", "Envoyer de l'argent", "Enviar dinero", "Enviar dinheiro", "Fi owó ránṣẹ́", "Zipu ego", "Aika kuɗi"],
    ["Recipient", "Destinataire", "Destinatario", "Destinatário", "Olùgbà", "Onye nata", "Mai karɓa"],
    ["Enter recipient account number", "Numéro de compte du destinataire", "Número de cuenta del destinatario", "Número da conta do destinatário", "Nọ́ńbà àkáǹtì olùgbà", "Tinye nọmba akaụntụ onye nata", "Shigar da lambar asusun mai karɓa"],
    ["Amount", "Montant", "Monto", "Valor", "Iye owó", "Ọnụ ego", "Adadi"],
    ["Note (Optional)", "Note (facultatif)", "Nota (opcional)", "Nota (opcional)", "Àkọsílẹ̀ (àṣàyàn)", "Ndetu (nhọrọ)", "Bayani (na zaɓi)"],
    ["Add a note", "Ajouter une note", "Añade una nota", "Adicione uma nota", "Fi àkọsílẹ̀ kún un", "Tinye ndetu", "Ƙara bayani"],
    ["Continue", "Continuer", "Continuar", "Continuar", "Tẹ̀síwájú", "Gaba n'ihu", "Ci gaba"],
    ["Enter a valid amount.", "Entrez un montant valide.", "Introduce un monto válido.", "Informe um valor válido.", "Tẹ iye owó tó tọ́ sí.", "Tinye ọnụ ego ziri ezi.", "Shigar da adadi mai inganci."],
    ["Insufficient balance.", "Solde insuffisant.", "Saldo insuficiente.", "Saldo insuficiente.", "Owó tó wà kò tó.", "Ego gị ezughị.", "Kuɗin ba su isa ba."],

    /* Withdraw */
    ["Available balance", "Solde disponible", "Saldo disponible", "Saldo disponível", "Owó tó wà", "Ego dị", "Kuɗin da ake da shi"],
    ["Withdrawals unlock once your identity documents are verified.", "Les retraits sont débloqués une fois vos documents d'identité vérifiés.", "Los retiros se activan cuando se verifiquen tus documentos de identidad.", "Os saques são liberados quando seus documentos forem verificados.", "Yíyọ owó yóò ṣí sílẹ̀ nígbà tí a bá ṣàyẹ̀wò àwọn ìwé ìdánimọ̀ rẹ.", "A ga-emeghe ịwepụ ego mgbe a nyochachara akwụkwọ njirimara gị.", "Za a buɗe cire kuɗi da zarar an tabbatar da takardun shaidarka."],
    ["Bank Name", "Nom de la banque", "Nombre del banco", "Nome do banco", "Orúkọ báńkì", "Aha ụlọ akụ", "Sunan banki"],
    ["Account Number / IBAN", "Numéro de compte / IBAN", "Número de cuenta / IBAN", "Número da conta / IBAN", "Nọ́ńbà àkáǹtì / IBAN", "Nọmba akaụntụ / IBAN", "Lambar asusu / IBAN"],
    ["Account Holder Name", "Nom du titulaire du compte", "Nombre del titular", "Nome do titular da conta", "Orúkọ onímọ̀ àkáǹtì", "Aha onye nwe akaụntụ", "Sunan mai asusu"],
    ["Narration (Optional)", "Libellé (facultatif)", "Concepto (opcional)", "Descrição (opcional)", "Àlàyé (àṣàyàn)", "Nkọwa (nhọrọ)", "Bayani (na zaɓi)"],
    ["Withdrawals are reviewed by our team. You will be notified here once yours is processed.", "Les retraits sont examinés par notre équipe. Vous serez informé ici une fois le vôtre traité.", "Nuestro equipo revisa los retiros. Se te avisará aquí cuando se procese el tuyo.", "Os saques são analisados pela nossa equipe. Você será avisado aqui quando o seu for processado.", "Ẹgbẹ́ wa ń ṣàyẹ̀wò yíyọ owó. A ó fi ọ̀rọ̀ ránṣẹ́ sí ọ níbí nígbà tí tìrẹ bá parí.", "Otu anyị na-enyocha ịwepụ ego. A ga-ama gị ozi ebe a ozugbo e mechara nke gị.", "Ƙungiyarmu tana duba cire kuɗi. Za a sanar da kai a nan da zarar an kammala naka."],
    ["Your withdrawal requests", "Vos demandes de retrait", "Tus solicitudes de retiro", "Seus pedidos de saque", "Àwọn ìbéèrè yíyọ owó rẹ", "Arịrịọ ịwepụ ego gị", "Buƙatun cire kuɗinka"],
    ["Pending", "En attente", "Pendiente", "Pendente", "Ń dúró", "Na-eche", "Ana jira"],
    ["Completed", "Terminé", "Completado", "Concluído", "Ti parí", "Emechara", "An kammala"],
    ["Rejected", "Rejeté", "Rechazado", "Rejeitado", "A kọ̀", "A jụrụ", "An ƙi"],
    ["Verified", "Vérifié", "Verificado", "Verificado", "A ti jẹ́rìísí", "Enyochara", "An tabbatar"],
    ["Active", "Actif", "Activo", "Ativo", "Ń ṣiṣẹ́", "Na-arụ ọrụ", "Mai aiki"],
    ["Approved", "Approuvé", "Aprobado", "Aprovado", "A fọwọ́ sí", "Kwadoro", "An amince"],
    ["Open", "Ouvert", "Abierto", "Aberto", "Ṣíṣí", "Meghere", "Buɗe"],
    ["Answered", "Répondu", "Respondido", "Respondido", "A ti dáhùn", "Aza", "An amsa"],

    /* Notifications and customer care */
    ["Notifications", "Notifications", "Notificaciones", "Notificações", "Àwọn ìfitónilétí", "Ọkwa", "Sanarwoyi"],
    ["You have no notifications yet.", "Vous n'avez aucune notification.", "Aún no tienes notificaciones.", "Você ainda não tem notificações.", "O kò tíì ní ìfitónilétí kankan.", "Enweghị ọkwa ọ bụla.", "Ba ka da sanarwa tukuna."],
    ["Customer Care", "Service client", "Atención al cliente", "Atendimento ao cliente", "Ìrànlọ́wọ́ oníbàárà", "Nlekọta ndị ahịa", "Kulawar abokan ciniki"],
    ["Send us a message", "Envoyez-nous un message", "Envíanos un mensaje", "Envie-nos uma mensagem", "Fi ìfiránṣẹ́ ránṣẹ́ sí wa", "Zitere anyị ozi", "Aiko mana da saƙo"],
    ["Our team replies here. Check your notifications for updates.", "Notre équipe répond ici. Consultez vos notifications pour les mises à jour.", "Nuestro equipo responde aquí. Revisa tus notificaciones para ver novedades.", "Nossa equipe responde aqui. Veja suas notificações para atualizações.", "Ẹgbẹ́ wa yóò dáhùn níbí. Ṣàyẹ̀wò àwọn ìfitónilétí rẹ fún ìròyìn tuntun.", "Otu anyị na-aza ebe a. Lelee ọkwa gị maka ihe ọhụrụ.", "Ƙungiyarmu tana amsawa a nan. Duba sanarwoyinka don samun sabbin bayanai."],
    ["Topic", "Sujet", "Tema", "Assunto", "Àkòrí", "Isiokwu", "Batu"],
    ["Select topic", "Choisir un sujet", "Selecciona un tema", "Selecione um assunto", "Yan àkòrí", "Họrọ isiokwu", "Zaɓi batu"],
    ["Account", "Compte", "Cuenta", "Conta", "Àkáǹtì", "Akaụntụ", "Asusu"],
    ["Withdrawal", "Retrait", "Retiro", "Saque", "Yíyọ owó", "Ịwepụ ego", "Cire kuɗi"],
    ["Card", "Carte", "Tarjeta", "Cartão", "Káàdì", "Kaadị", "Kati"],
    ["Verification", "Vérification", "Verificación", "Verificação", "Ìmúdájú", "Nyocha", "Tabbatarwa"],
    ["Message", "Message", "Mensaje", "Mensagem", "Ìfiránṣẹ́", "Ozi", "Saƙo"],
    ["How can we help?", "Comment pouvons-nous vous aider ?", "¿Cómo podemos ayudarte?", "Como podemos ajudar?", "Báwo ni a ṣe lè ràn ọ́ lọ́wọ́?", "Kedu ka anyị ga-esi nyere gị aka?", "Yaya za mu taimake ka?"],
    ["Send Message", "Envoyer le message", "Enviar mensaje", "Enviar mensagem", "Fi ìfiránṣẹ́ ránṣẹ́", "Zipu ozi", "Aika saƙo"],
    ["Your conversations", "Vos conversations", "Tus conversaciones", "Suas conversas", "Àwọn ìjíròrò rẹ", "Mkparịta ụka gị", "Tattaunawarku"],
    ["fynb Support", "Assistance fynb", "Soporte fynb", "Suporte fynb", "Ìrànlọ́wọ́ fynb", "Enyemaka fynb", "Taimakon fynb"],

    /* Bills */
    ["Pay Bills", "Payer les factures", "Pagar facturas", "Pagar contas", "Sanwó àwọn bíìlì", "Kwụọ ụgwọ", "Biya kuɗin lissafi"],
    ["Electricity", "Électricité", "Electricidad", "Eletricidade", "Iná mọ̀nàmọ́ná", "Ọkụ eletrik", "Wutar lantarki"],
    ["Internet", "Internet", "Internet", "Internet", "Íńtánẹ́ẹ̀tì", "Intanet", "Intanet"],
    ["Cable & TV", "Câble et TV", "Cable y TV", "TV a cabo", "Kéèbù àti tẹlifíṣọ̀n", "Kebụl na TV", "Kebul da TV"],
    ["Recent Bills", "Factures récentes", "Facturas recientes", "Contas recentes", "Àwọn bíìlì àìpẹ́", "Ụgwọ ndị na-adịbeghị anya", "Lissafin kwanan nan"],
    ["Power Company", "Compagnie d'électricité", "Compañía eléctrica", "Companhia de energia", "Ilé-iṣẹ́ iná", "Ụlọ ọrụ ọkụ", "Kamfanin wuta"],
    ["Internet Provider", "Fournisseur internet", "Proveedor de internet", "Provedor de internet", "Olùpèsè íńtánẹ́ẹ̀tì", "Onye na-enye intanet", "Mai samar da intanet"],

    /* Cards and deposits */
    ["My Cards", "Mes cartes", "Mis tarjetas", "Meus cartões", "Àwọn káàdì mi", "Kaadị m", "Katunana"],
    ["Save a card once", "Enregistrez une carte une fois", "Guarda una tarjeta una vez", "Salve um cartão uma vez", "Fi káàdì pamọ́ lẹ́ẹ̀kan", "Chekwaa kaadị otu ugboro", "Ajiye kati sau ɗaya"],
    ["Use it for deposits without typing the details again. Your full card number and CVV are never stored by fynb, and administrators only see the last 4 digits.", "Utilisez-la pour vos dépôts sans ressaisir les informations. Le numéro complet et le CVV ne sont jamais conservés par fynb, et les administrateurs ne voient que les 4 derniers chiffres.", "Úsala para depósitos sin volver a escribir los datos. fynb nunca guarda el número completo ni el CVV, y los administradores solo ven los últimos 4 dígitos.", "Use-o para depósitos sem digitar os dados novamente. O número completo e o CVV nunca são guardados pela fynb, e os administradores veem apenas os últimos 4 dígitos.", "Lò ó fún ìfowópamọ́ láìtún tẹ àwọn àlàyé sí i. fynb kì í fi gbogbo nọ́ńbà káàdì àti CVV pamọ́, àwọn alábòójútó sì ń rí nọ́ńbà mẹ́rin ìkẹyìn nìkan.", "Jiri ya na ntinye ego n'enweghị ịtinyeghachi nkọwa. fynb anaghị echekwa nọmba kaadị niile ma ọ bụ CVV, ndị nchịkwa na-ahụ naanị ọnụọgụ 4 ikpeazụ.", "Yi amfani da shi wajen ajiya ba tare da sake rubuta bayanai ba. fynb ba ta taɓa adana cikakken lambar kati ko CVV ba, kuma masu gudanarwa suna ganin lambobi 4 na ƙarshe kawai."],
    ["Default card", "Carte par défaut", "Tarjeta predeterminada", "Cartão padrão", "Káàdì àkọ́kọ́", "Kaadị ndabara", "Katin da aka zaɓa"],
    ["Saved card", "Carte enregistrée", "Tarjeta guardada", "Cartão salvo", "Káàdì tí a fi pamọ́", "Kaadị echekwara", "Katin da aka ajiye"],
    ["Make default", "Définir par défaut", "Predeterminar", "Tornar padrão", "Ṣe é àkọ́kọ́", "Mee ya ndabara", "Sanya a matsayin na farko"],
    ["Remove", "Supprimer", "Eliminar", "Remover", "Yọ kúrò", "Wepụ", "Cire"],
    ["No cards yet. Add your first card.", "Aucune carte pour le moment. Ajoutez votre première carte.", "Aún no hay tarjetas. Añade tu primera tarjeta.", "Ainda não há cartões. Adicione seu primeiro cartão.", "Kò tíì sí káàdì kankan. Fi káàdì àkọ́kọ́ rẹ kún un.", "Enwebeghị kaadị. Tinye kaadị mbụ gị.", "Babu kati tukuna. Ƙara katinka na farko."],
    ["+ Add Card", "+ Ajouter une carte", "+ Añadir tarjeta", "+ Adicionar cartão", "+ Fi káàdì kún", "+ Tinye kaadị", "+ Ƙara kati"],
    ["Add Card", "Ajouter une carte", "Añadir tarjeta", "Adicionar cartão", "Fi káàdì kún", "Tinye kaadị", "Ƙara kati"],
    ["Secure card form", "Formulaire de carte sécurisé", "Formulario de tarjeta seguro", "Formulário de cartão seguro", "Fọ́ọ̀mù káàdì onídáàbòbò", "Fọm kaadị nchekwa", "Fam ɗin kati mai tsaro"],
    ["Card saving is being connected to our secure payment partner and will be available shortly. Until then, please use bank transfer for deposits.", "L'enregistrement des cartes est en cours de connexion à notre partenaire de paiement sécurisé et sera bientôt disponible. D'ici là, utilisez le virement bancaire pour vos dépôts.", "El guardado de tarjetas se está conectando con nuestro socio de pagos seguro y estará disponible pronto. Mientras tanto, usa transferencia bancaria para depositar.", "O salvamento de cartões está sendo conectado ao nosso parceiro de pagamento seguro e estará disponível em breve. Até lá, use transferência bancária para depósitos.", "À ń so ìfipamọ́ káàdì mọ́ alábàáṣiṣẹ́pọ̀ ìsanwó wa tó ní ààbò, yóò sì wà láìpẹ́. Títí di ìgbà náà, lo gbígbé owó láti báńkì fún ìfowópamọ́.", "A na-ejikọta nchekwa kaadị na onye mmekọ ịkwụ ụgwọ anyị nwere nchekwa, ọ ga-adị n'oge na-adịghị anya. Ruo mgbe ahụ, jiri mbufe ego site na ụlọ akụ.", "Ana haɗa ajiyar kati da abokin hulɗar biyan kuɗinmu mai tsaro, kuma zai kasance nan ba da daɗewa ba. Har zuwa lokacin, yi amfani da canja wurin banki wajen ajiya."],
    ["Back to My Cards", "Retour à Mes cartes", "Volver a Mis tarjetas", "Voltar para Meus cartões", "Padà sí Àwọn káàdì mi", "Laghachi na Kaadị m", "Koma zuwa Katunana"],
    ["Pay with", "Payer avec", "Pagar con", "Pagar com", "Fi sanwó", "Kwụọ site na", "Biya da"],
    ["Bank transfer", "Virement bancaire", "Transferencia bancaria", "Transferência bancária", "Gbigbe owó láti báńkì", "Mbufe ego site na ụlọ akụ", "Canja wurin banki"],
    ["Choose card", "Choisir une carte", "Elegir tarjeta", "Escolher cartão", "Yan káàdì", "Họrọ kaadị", "Zaɓi kati"],
    ["You will not need to type your card details again.", "Vous n'aurez plus à saisir les détails de votre carte.", "No tendrás que volver a escribir los datos de tu tarjeta.", "Você não precisará digitar os dados do cartão novamente.", "O kò ní nílò láti tún tẹ àwọn àlàyé káàdì rẹ sí i.", "Ị gaghị achọ itinyeghachi nkọwa kaadị gị.", "Ba za ka sake rubuta bayanan katinka ba."],
    ["Add a card once under My Cards to deposit in one tap next time.", "Ajoutez une carte une fois dans Mes cartes pour déposer en un geste la prochaine fois.", "Añade una tarjeta una vez en Mis tarjetas para depositar con un toque la próxima vez.", "Adicione um cartão uma vez em Meus cartões para depositar com um toque da próxima vez.", "Fi káàdì kún un lẹ́ẹ̀kan nínú Àwọn káàdì mi láti fi owó sílẹ̀ pẹ̀lú ìfọwọ́kan kan lẹ́ẹ̀kan tó ń bọ̀.", "Tinye kaadị otu ugboro n'okpuru Kaadị m ka ị tinye ego site n'otu mmetụ n'oge ọzọ.", "Ƙara kati sau ɗaya a ƙarƙashin Katunana don yin ajiya da taɓawa ɗaya a gaba."],
    ["Card added", "Carte ajoutée", "Tarjeta añadida", "Cartão adicionado", "A ti fi káàdì kún un", "Etinyere kaadị", "An ƙara kati"],
    ["Card removed", "Carte supprimée", "Tarjeta eliminada", "Cartão removido", "A ti yọ káàdì kúrò", "Ewepụrụ kaadị", "An cire kati"],

    /* Investments */
    ["Investments", "Investissements", "Inversiones", "Investimentos", "Àwọn ìdókòwò", "Itinye ego n'ọrụ", "Zuba jari"],
    ["Investment plan", "Plan d'investissement", "Plan de inversión", "Plano de investimento", "Ètò ìdókòwò", "Atụmatụ itinye ego", "Tsarin zuba jari"],
    ["Choose a plan", "Choisir un plan", "Elige un plan", "Escolha um plano", "Yan ètò kan", "Họrọ atụmatụ", "Zaɓi tsari"],
    ["Submit investment request", "Envoyer la demande d'investissement", "Enviar solicitud de inversión", "Enviar pedido de investimento", "Fi ìbéèrè ìdókòwò ránṣẹ́", "Zipu arịrịọ itinye ego", "Aika buƙatar zuba jari"],
    ["Your investment requests", "Vos demandes d'investissement", "Tus solicitudes de inversión", "Seus pedidos de investimento", "Àwọn ìbéèrè ìdókòwò rẹ", "Arịrịọ itinye ego gị", "Buƙatun zuba jarinka"],
    ["No investment requests yet.", "Aucune demande pour le moment.", "Aún no hay solicitudes.", "Ainda não há pedidos.", "Kò tíì sí ìbéèrè kankan.", "Enwebeghị arịrịọ ọ bụla.", "Babu buƙatu tukuna."],

    /* Profile */
    ["Log Out", "Se déconnecter", "Cerrar sesión", "Sair", "Jáde", "Pụọ", "Fita"],
    ["Language", "Langue", "Idioma", "Idioma", "Èdè", "Asụsụ", "Harshe"]
  ];

  var dict = {};
  function norm(s) { return String(s).replace(/\s+/g, " ").trim(); }
  T.forEach(function (row) {
    var o = {};
    ORDER.forEach(function (code, i) { o[code] = row[i + 1]; });
    dict[norm(row[0])] = o;
  });

  function supported(code) { return LANGS.some(function (x) { return x[0] === code; }); }
  function lookup(text, code) {
    var e = dict[norm(text)];
    return e && e[code] ? e[code] : null;
  }

  var KEY = "fynb_lang";
  var lang = "en";
  try {
    var saved = localStorage.getItem(KEY);
    if (saved && supported(saved)) lang = saved;
    else {
      var nav = String(navigator.language || "en").slice(0, 2).toLowerCase();
      if (supported(nav)) lang = nav;
    }
  } catch (e) { /* storage blocked: stay in English */ }

  /* ---------- translating the page ---------- */
  var textRecs = new WeakMap();
  var attrRecs = new WeakMap();
  var ATTRS = ["placeholder", "aria-label", "title"];

  function translateTextNode(n) {
    var cur = n.nodeValue;
    var rec = textRecs.get(n);
    var src = rec && rec.t === cur ? rec.o : cur;
    var out = src;
    if (lang !== "en" && norm(src)) {
      var tr = lookup(src, lang);
      if (tr !== null) out = src.match(/^\s*/)[0] + tr + src.match(/\s*$/)[0];
    }
    if (out !== cur) n.nodeValue = out;
    if (out !== src) textRecs.set(n, { o: src, t: out });
    else textRecs.delete(n);
  }

  function translateText(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode && n.parentNode.nodeName;
        return p === "SCRIPT" || p === "STYLE" || p === "TEXTAREA" ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    var list = [];
    while (walker.nextNode()) list.push(walker.currentNode);
    list.forEach(translateTextNode);
  }

  function translateAttrs(root) {
    root.querySelectorAll("[placeholder],[aria-label],[title]").forEach(function (el) {
      var rec = attrRecs.get(el) || {};
      ATTRS.forEach(function (a) {
        if (!el.hasAttribute(a)) return;
        var cur = el.getAttribute(a);
        var r = rec[a];
        var src = r && r.t === cur ? r.o : cur;
        var out = src;
        if (lang !== "en") {
          var tr = lookup(src, lang);
          if (tr !== null) out = tr;
        }
        if (out !== cur) el.setAttribute(a, out);
        if (out !== src) rec[a] = { o: src, t: out };
        else delete rec[a];
      });
      attrRecs.set(el, rec);
    });
  }

  /* ---------- language pickers ---------- */
  if (typeof IC !== "undefined" && !IC.globe) {
    IC.globe = '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>';
  }
  function globe(size) { return typeof I === "function" ? I("globe", size) : ""; }

  function pickerHTML() {
    var opts = LANGS.map(function (x) {
      return '<option value="' + x[0] + '"' + (x[0] === lang ? " selected" : "") + ">" + x[1] + "</option>";
    }).join("");
    return '<select class="fynb-lang" aria-label="Language" onchange="window.fynbSetLanguage(this.value)">' + opts + "</select>";
  }

  var PUBLIC = ["splash", "welcome", "login", "signup"];
  function injectPickers() {
    var route = (location.hash || "#/splash").slice(2);
    if (PUBLIC.indexOf(route) > -1 && !document.getElementById("fynb-langbar")) {
      var phone = document.querySelector(".phone");
      var screen = document.querySelector(".phone .screen");
      if (phone && screen) {
        var floating = route === "splash" || route === "welcome";
        var html = '<div id="fynb-langbar" class="fynb-langbar' + (floating ? " abs" : "") + '">' + globe(16) + pickerHTML() + "</div>";
        if (floating) phone.insertAdjacentHTML("beforeend", html);
        else screen.insertAdjacentHTML("afterbegin", html);
      }
    }
    if (route === "profile" && !document.getElementById("fynb-langrow")) {
      var rows = document.querySelectorAll(".screen .mrow");
      var last = rows[rows.length - 1];
      if (last) {
        last.insertAdjacentHTML("afterend",
          '<div id="fynb-langrow" class="mrow" style="cursor:default"><span class="ico">' + globe(17) + '</span><span class="grow">Language</span>' + pickerHTML() + "</div>");
      }
    }
  }

  function addStyle() {
    if (document.getElementById("fynb-lang-style")) return;
    var s = document.createElement("style");
    s.id = "fynb-lang-style";
    s.textContent =
      ".fynb-lang{appearance:none;-webkit-appearance:none;border:1px solid rgba(120,130,150,.4);border-radius:10px;padding:6px 26px 6px 10px;font-size:13px;font-family:inherit;color:#101828;cursor:pointer;" +
      "background:#fff url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%23667085' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m1 1.5 5 5 5-5'/%3E%3C/svg%3E\") no-repeat right 8px center}" +
      ".fynb-langbar{display:flex;justify-content:flex-end;align-items:center;gap:6px;margin-bottom:10px;flex:none;color:var(--mut)}" +
      ".fynb-langbar.abs{position:absolute;top:12px;right:14px;z-index:5;margin:0;color:#fff}" +
      "@media(min-width:481px){.fynb-langbar.abs{top:38px}}" +
      "#fynb-langrow .fynb-lang{margin-left:auto}";
    document.head.appendChild(s);
  }

  /* ---------- wiring ---------- */
  var observer = null;
  function observe() {
    var root = document.getElementById("app");
    if (root && observer) observer.observe(root, { childList: true, subtree: true, characterData: true });
  }
  function refresh() {
    if (observer) observer.disconnect();
    try {
      var root = document.getElementById("app");
      if (root) {
        injectPickers();
        translateText(root);
        translateAttrs(root);
      }
    } finally {
      observe();
    }
  }

  window.fynbSetLanguage = function (code) {
    if (!supported(code)) return;
    lang = code;
    try { localStorage.setItem(KEY, code); } catch (e) { /* ignore */ }
    document.documentElement.lang = code;
    refresh();
  };

  /* Toast messages live outside the app container, so translate them on the way in. */
  var originalToast = window.toast;
  if (typeof originalToast === "function") {
    window.toast = function (m) {
      var tr = lang !== "en" && m != null ? lookup(m, lang) : null;
      return originalToast.call(this, tr === null ? m : tr);
    };
  }

  function init() {
    addStyle();
    observer = new MutationObserver(refresh);
    document.documentElement.lang = lang;
    refresh();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
