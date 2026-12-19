/* fynb onboarding and look: gold/black theme, short signup, profile & settings, and
   identity verification + PIN inside the app (Profile > Verification Status).
   Loaded by care-center.js after it has wrapped render. Uses Supabase for everything. */
(function () {
  "use strict";
  var sb = window.myBankSupabase;
  if (!sb) { console.error("onboarding: Supabase client not found"); return; }
  var baseRender = window.render;

  var ALL_COUNTRIES = ["Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi", "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo (Republic)", "Congo (Democratic Republic)", "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czech Republic", "Denmark", "Djibouti", "Dominica", "Dominican Republic", "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia", "Fiji", "Finland", "France", "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana", "Haiti", "Honduras", "Hungary", "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy", "Ivory Coast", "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati", "Kosovo", "Kuwait", "Kyrgyzstan", "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg", "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar", "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea", "North Macedonia", "Norway", "Oman", "Pakistan", "Palau", "Palestine", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal", "Qatar", "Romania", "Russia", "Rwanda", "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria", "Taiwan", "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu", "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan", "Vanuatu", "Vatican City", "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe"];

  var OB = { key: null, loading: false, profile: null, ident: null, hasPin: null };
  var q = function (s) { return document.querySelector(s); };
  var route = function () { return (location.hash || "#/splash").slice(2); };
  var isUser = function () { return typeof sess !== "undefined" && !!sess && sess.role === "user" && !!sess.user_id; };
  var isNG = function (c) { return /^(nigeria|ng)$/i.test(String(c || "").trim()); };
  var PHONE_RE = /^[+()\d\s-]{7,20}$/;
  var EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  var DOCS = ["Passport ID", "National ID", "Driver License"];
  var GENDERS = [["male", "Male"], ["female", "Female"], ["other", "Other"], ["prefer_not_to_say", "Prefer not to say"]];

  /* The account currency is picked from the country when the account is opened. The short signup has
     no country field, so a Nigerian phone number is used to open a naira account. Anything else gets the default. */
  function guessCountry(phone) {
    var d = String(phone || "").replace(/\D/g, "");
    return /^(234|0)(70|80|81|90|91)\d{8}$/.test(d) ? "Nigeria" : "";
  }

  /* ---------- gold and black theme (customer app only; the admin area is untouched) ---------- */
  var st = document.createElement("style");
  st.id = "fynb-theme";
  st.textContent = [
    ".phone{--blue:#b8860b;--blue2:#9a7009;--navy:#16120a;--line:#e9dfbd;--mut:#7a7261;background:#f7f3e6}",
    ".phone .btn{background:linear-gradient(90deg,#f3d56b,#b8860b);color:#16120a;font-weight:700;box-shadow:0 6px 18px rgba(184,134,11,.25)}",
    ".phone .btn:hover{background:linear-gradient(90deg,#f3d56b,#b8860b);filter:brightness(1.06)}",
    ".phone .btn.out{background:#fbf1cf;color:#7a5a05;box-shadow:none}",
    ".phone .btn.white{background:#fff;color:#7a5a05}",
    ".phone .field:focus{border-color:#c9a227;box-shadow:0 0 0 3px rgba(201,162,39,.18)}",
    ".phone .link{color:#9a7009}",
    ".phone .back{background:#fbf1cf;color:#16120a}",
    ".phone .av{background:#16120a;color:#f3d56b}",
    ".phone .ico,.phone .qa .c{background:#fbf1cf;color:#9a7009}",
    ".phone .qa .c.n{background:#f1ecdc;color:#5b5440}",
    ".phone .qa button:hover{border-color:#e0c870;box-shadow:0 4px 12px rgba(184,134,11,.12)}",
    ".phone .ib{background:#fbf1cf;color:#16120a}",
    ".phone .bal,.phone .vcard{background:linear-gradient(135deg,#1f1809,#0b0a06)}",
    ".phone .bal b{color:#f3d56b}",
    ".phone .nav{background:#0b0a06;border-top:2px solid #c9a227}",
    ".phone .nav button{color:#a89968}",
    ".phone .nav button.on{color:#f3d56b}",
    ".phone .tabs button.on{color:#9a7009;border-color:#c9a227}",
    ".phone .amt{color:#9a7009}",
    ".phone .nt.new{border-color:#e6cf84;background:#fffaea}",
    ".phone .est{background:#fffaea;border-color:#eadfba}",
    ".phone .reply{background:#f6efd5}",
    ".phone .cc-me{background:linear-gradient(90deg,#f3d56b,#d4a62a);color:#16120a}",
    ".phone .cc-them{background:#f1ecdc}",
    ".phone .cc-send{background:#16120a;color:#f3d56b}",
    ".phone .cc-form textarea:focus{border-color:#c9a227}",
    /* dark screens: landing, login, signup */
    ".phone .screen.gd{background:radial-gradient(120% 70% at 85% 0%,#5a4510 0%,#1a1406 45%,#0b0a06 100%);color:#fff;padding:20px 22px 28px}",
    ".phone:has(.screen.gd) .status{background:#0b0a06;color:#cdb774}",
    ".gd h1,.gd h2{color:#fff}",
    ".gd .sub{color:#c9bd98}",
    ".gd .brand{display:flex;align-items:center;gap:12px;margin-bottom:26px}",
    ".gd .brand i{width:46px;height:46px;border-radius:50%;background:linear-gradient(135deg,#f3d56b,#b8860b);display:grid;place-items:center;font-style:normal;font-weight:800;color:#16120a;font-size:22px}",
    ".gd .brand b{color:#e2bd4c;font-size:20px;letter-spacing:1.5px}",
    ".gd .hero{font-size:44px;line-height:1.08;font-weight:800;letter-spacing:-1px;background:linear-gradient(90deg,#f7df85,#c9a227);-webkit-background-clip:text;background-clip:text;color:transparent;margin:8px 0 18px}",
    ".gd .btn{border-radius:99px;padding:17px;font-size:17px}",
    ".gd label.l{color:#d7cba6}",
    ".gd .field{background:#15110a;border:1px solid #4a3d17;color:#f5e9c0;border-radius:14px;padding:15px 16px}",
    ".gd .field::placeholder{color:#7d6f43}",
    ".gd .field:focus{border-color:#d4a62a;box-shadow:0 0 0 3px rgba(212,166,42,.2)}",
    ".gd .link{color:#f3d56b;text-decoration:underline}",
    ".gd .hint{color:#a89968}",
    ".gd .pw-toggle{color:#d9c47a}",
    ".gd .err{color:#ff8a80}",
    ".gd .chk{display:flex;gap:10px;align-items:center;font-size:14px;color:#e6dcc0;margin:2px 0 16px}",
    ".gd .chk input{width:20px;height:20px;accent-color:#d4a62a;flex:none}",
    ".gd .trust{display:flex;justify-content:space-around;margin-top:auto;padding-top:34px;text-align:center;font-size:12.5px;color:#d7cba6}",
    ".gd .trust span{display:block;font-size:30px;margin-bottom:6px}",
    /* gold page header and profile list */
    ".ghead{display:flex;align-items:center;gap:10px;margin:-14px -20px 18px;padding:22px 20px;background:linear-gradient(90deg,#f6dc78,#b8860b);color:#16120a}",
    ".ghead button{background:none;font-size:26px;color:#16120a;line-height:1;padding:0 6px}",
    ".ghead h2{flex:1;text-align:center;margin-right:34px;font-size:21px;font-weight:800;color:#16120a}",
    ".pf-av{width:104px;height:104px;border-radius:50%;background:linear-gradient(135deg,#f3d56b,#b8860b);display:grid;place-items:center;margin:2px auto 12px;font-size:36px;font-weight:800;color:#16120a}",
    ".pf-list{background:#fff;border:1px solid #eadfba;margin:18px 0}",
    ".phone .pf-row{display:flex;align-items:center;gap:16px;width:100%;padding:17px 16px;background:#fff;border-bottom:1px solid #f0e7c8;text-align:left;color:#16120a;font-size:16px;font-weight:400;cursor:pointer}",
    ".phone .pf-row:last-child{border-bottom:0}",
    ".pf-row .e{font-size:22px;width:28px;text-align:center;flex:none}",
    ".pf-row .grow{flex:1}",
    ".pf-row .ch{color:#7a7261;font-size:24px;line-height:1}",
    ".pf-out{width:100%;padding:17px;border-radius:99px;background:#0b0a06;color:#e5392b;border:2px solid #c9a227;font-weight:800;font-size:19px;margin-bottom:8px}"
  ].join("\n");
  document.head.appendChild(st);

  var ghead = function (title, to) {
    return '<div class="ghead"><button type="button" onclick="go(\'' + to + '\')" aria-label="Back">&larr;</button><h2>' + title + "</h2></div>";
  };
  var brandRow = '<div class="brand"><i>F</i><b>FYNB</b></div>';

  /* ---------- landing, login, signup (dark and gold) ---------- */
  R["splash"] = function () {
    return shell('<div class="screen gd">' + brandRow +
      '<div style="margin-top:30px"><div class="hero">Bank Smarter.<br>Live Better.</div>' +
      '<p class="sub" style="font-size:18px;line-height:1.5;margin-bottom:30px">Send money, receive payments, invest and grow, all in one place.</p>' +
      '<button class="btn" onclick="go(\'#/signup\')">Get Started &rarr;</button>' +
      '<div class="sub" style="font-size:16px;margin-top:22px;color:#e6dcc0">Already have an account? <span class="link" onclick="go(\'#/login\')">Sign in</span></div></div>' +
      '<div class="trust"><div><span>&#128184;</span>Send &amp; receive</div><div><span>&#128179;</span>Cards</div><div><span>&#128200;</span>Invest</div></div></div>');
  };
  R["welcome"] = R["splash"];

  R["login"] = function () {
    return shell('<div class="screen gd">' + brandRow +
      '<h2 style="font-size:28px;margin-bottom:6px">Welcome back</h2><div class="sub" style="margin-bottom:22px">Log in to your fynb account.</div>' +
      '<form onsubmit="return doLogin(event)">' +
      F("lg_e", "Email", 'required autocomplete="username" maxlength="120" placeholder="you@example.com"', "email") +
      F("lg_p", "Password", 'required autocomplete="current-password" placeholder="Your password"', "password") +
      '<div style="text-align:right;margin:-4px 0 16px"><span class="link" style="font-size:14px" onclick="resetBankPassword()">Forgot password?</span></div>' +
      '<div id="lg_err" class="err" role="alert"></div><button class="btn">Log in</button></form>' +
      '<div class="center sub" style="margin-top:22px;font-size:15px">Don\'t have an account? <span class="link" onclick="go(\'#/signup\')">Sign up</span></div></div>');
  };

  /* signup: full name, email, phone number and password. Nothing else. */
  R["signup"] = function () {
    return shell('<div class="screen gd">' + brandRow +
      '<h2 style="font-size:28px;margin-bottom:6px">Create account</h2><div class="sub" style="margin-bottom:20px">Open your fynb account in a minute.</div>' +
      '<form id="su_form" onsubmit="return doSignup(event)" autocomplete="off">' +
      F("su_n", "Full name", 'required autocomplete="name" maxlength="80" placeholder="As on your ID"') +
      F("su_e", "Email", 'required autocomplete="email" maxlength="120" placeholder="you@example.com"', "email") +
      F("su_p", "Phone number", 'required autocomplete="tel" inputmode="tel" maxlength="20" placeholder="+234 801 234 5678"', "tel") +
      F("su_pw", "Password", 'required minlength="8" autocomplete="new-password" placeholder="At least 8 characters"', "password") +
      F("su_pw2", "Confirm password", 'required minlength="8" autocomplete="new-password" placeholder="Repeat password"', "password") +
      '<label class="chk"><input type="checkbox" id="su_terms"><span>I agree to the Terms and Privacy Policy</span></label>' +
      '<div id="su_err" class="err" role="alert"></div><button class="btn" id="su_btn">Sign up</button></form>' +
      '<div class="center sub" style="margin-top:22px;font-size:15px">Already have an account? <span class="link" onclick="go(\'#/login\')">Log in</span></div></div>');
  };

  async function doSignupAsync() {
    var v = function (id) { var el = q("#" + id); return el ? (el.value || "").trim() : ""; };
    var errEl = q("#su_err"), btn = q("#su_btn");
    var fail = function (m) { if (errEl) { errEl.textContent = m; errEl.scrollIntoView({ block: "center", behavior: "smooth" }); } return false; };
    var name = v("su_n"), email = v("su_e").toLowerCase(), phone = v("su_p");
    var pw = q("#su_pw").value, pw2 = q("#su_pw2").value;
    if (name.length < 2) return fail("Enter your full name.");
    if (!EMAIL_RE.test(email)) return fail("Enter a valid email address.");
    if (/^admin(@|$)/i.test(email)) return fail("This email is reserved.");
    if (!PHONE_RE.test(phone) || phone.replace(/\D/g, "").length < 7) return fail("Enter a valid phone number.");
    if (pw.length < 8) return fail("Password must be at least 8 characters.");
    if (pw !== pw2) return fail("Passwords do not match.");
    if (!q("#su_terms").checked) return fail("Please agree to the Terms and Privacy Policy.");
    if (errEl) errEl.textContent = "";
    if (btn) btn.disabled = true;
    try {
      var meta = { full_name: name, phone: phone };
      var c = guessCountry(phone);
      if (c) meta.country = c;
      var r = await sb.auth.signUp({ email: email, password: pw, options: { data: meta } });
      if (r.error) throw r.error;
      var u = r.data && r.data.user;
      if (u && Array.isArray(u.identities) && u.identities.length === 0) throw new Error("An account with this email already exists.");
      if (r.data.session) {
        try { sessionStorage.setItem("fynb_welcome", "1"); } catch (e) {}
        location.hash = "#/home";
        location.reload();
      } else {
        toast("Account created. Confirm your email, then log in.");
        go("#/login");
      }
    } catch (err) {
      fail((err && err.message) || "Could not create your account. Please try again.");
      if (btn) btn.disabled = false;
    }
    return false;
  }
  window.doSignup = function (e) { e.preventDefault(); doSignupAsync(); return false; };

  /* ---------- Profile & Settings ---------- */
  var soon = function (title, text) {
    return shell('<div class="screen">' + ghead(title, "#/profile") +
      '<div class="empty"><div style="font-size:40px">&#128679;</div><div style="margin-top:10px"><b>Coming soon</b></div><div class="sub" style="margin-top:6px">' + text + "</div></div></div>" + pnav("profile"));
  };

  R["profile"] = function () {
    var st2 = (OB.profile && OB.profile.enrollment_status) || "not_started";
    var badge = st2 === "approved" ? pill("Verified") : st2 === "pending" ? pill("Pending") : st2 === "rejected" ? pill("Rejected") : '<span class="pill p-wait">Not verified</span>';
    var rows = [
      ["&#128100;", "Personal Information", "#/personal", ""],
      ["&#128737;&#65039;", "Security Settings", "#/security", ""],
      ["&#128272;", "Two-Factor Authentication", "#/twofa", ""],
      ["&#128276;", "Notification Preferences", "#/notifprefs", ""],
      ["&#128177;", "Currency Preferences", "#/currency", ""],
      ["&#9989;", "Verification Status", "#/verification", badge],
      ["&#128450;&#65039;", "All Services", "#/services", ""],
      ["&#128172;", "Help &amp; Support", "#/care", ""]
    ];
    return shell('<div class="screen">' + ghead("Profile &amp; Settings", "#/home") +
      '<div class="center"><div class="pf-av">' + esc(initials(sess.name)) + "</div>" +
      '<h2 style="font-size:24px">' + esc(sess.name) + '</h2><div class="sub" style="font-size:16px;margin-top:4px">' + esc(sess.email) + "</div></div>" +
      '<div class="pf-list">' + rows.map(function (r) {
        return '<button class="pf-row mrow" onclick="go(\'' + r[2] + '\')"><span class="e">' + r[0] + '</span><span class="grow">' + r[1] + "</span>" + r[3] + '<span class="ch">&rsaquo;</span></button>';
      }).join("") + "</div>" +
      '<button class="pf-out" onclick="logout()">Log Out</button></div>' + pnav("profile"));
  };

  R["personal"] = function () {
    var p = OB.profile || {};
    var g = GENDERS.filter(function (x) { return x[0] === p.gender; })[0];
    var d = function (l, v) { return '<div class="row"><div class="grow"><small>' + l + "</small><b>" + (v ? esc(v) : "&mdash;") + "</b></div></div>"; };
    return shell('<div class="screen">' + ghead("Personal Information", "#/profile") +
      d("Full name", sess.name) + d("Email", sess.email) + d("Phone", p.phone) + d("Country", p.country) +
      d("Date of birth", p.date_of_birth) + d("Gender", g ? g[1] : "") + d("Occupation", p.occupation) +
      d("Address", [p.address_line, p.city, p.postal_code].filter(Boolean).join(", ")) +
      '<div class="hint" style="margin-top:14px">Add or update these details under <span class="link" onclick="go(\'#/verification\')">Verification Status</span>.</div></div>' + pnav("profile"));
  };

  R["security"] = function () {
    return shell('<div class="screen">' + ghead("Security Settings", "#/profile") +
      '<button class="mrow" onclick="go(\'#/setpin\')"><span class="ico">' + I("lock", 17) + '</span><span class="grow">' + (OB.hasPin ? "Change your PIN" : "Set your PIN") + "</span>" + I("chev", 16) + "</button>" +
      '<button class="mrow" onclick="obResetPw()"><span class="ico">' + I("shield", 17) + '</span><span class="grow">Reset password by email</span>' + I("chev", 16) + "</button></div>" + pnav("profile"));
  };
  window.obResetPw = async function () {
    if (!confirm("Email a password reset link to " + sess.email + "?")) return;
    var r = await sb.auth.resetPasswordForEmail(sess.email, { redirectTo: window.location.origin });
    toast(r.error ? (r.error.message || "Could not send the email.") : "Password reset email sent.");
  };

  R["twofa"] = function () { return soon("Two-Factor Authentication", "Extra sign-in protection is not available yet."); };
  R["notifprefs"] = function () { return soon("Notification Preferences", "Choosing which alerts you get is not available yet. Your alerts are under the bell on the home screen."); };
  R["currency"] = function () {
    return shell('<div class="screen">' + ghead("Currency Preferences", "#/profile") +
      '<div class="row"><div class="grow"><small>Account currency</small><b>' + esc(curCode()) + "</b></div></div>" +
      '<div class="hint" style="margin-top:12px">Your account currency is set when the account is opened. Changing it is not available yet.</div></div>' + pnav("profile"));
  };

  var SERVICES = [["&#128228;", "Send Money", "#/send"], ["&#128229;", "Deposit", "#/deposit"], ["&#128184;", "Withdraw", "#/withdraw"], ["&#129534;", "Pay Bills", "#/bills"],
    ["&#128179;", "Cards", "#/cards"], ["&#128200;", "Investments", "#/investments"], ["&#128276;", "Notifications", "#/notifications"], ["&#128172;", "Customer Care", "#/care"]];
  R["services"] = function () {
    return shell('<div class="screen">' + ghead("All Services", "#/profile") + '<div class="pf-list">' + SERVICES.map(function (s) {
      return '<button class="pf-row mrow" onclick="go(\'' + s[2] + '\')"><span class="e">' + s[0] + '</span><span class="grow">' + s[1] + '</span><span class="ch">&rsaquo;</span></button>';
    }).join("") + "</div></div>" + pnav("profile"));
  };

  /* ---------- Profile > Verification Status ---------- */
  R["verification"] = function () {
    var p = OB.profile || {}, st2 = p.enrollment_status || "not_started";
    var banner = st2 === "approved"
      ? '<div class="note" style="background:#ecfdf3;border-color:#abefc6;color:#067647">' + I("shield", 18) + "<div>Your account is verified. Withdrawals are unlocked.</div></div>"
      : st2 === "pending" ? '<div class="note">' + I("shield", 18) + "<div>Your details are being reviewed.</div></div>"
      : st2 === "rejected" ? '<div class="note red">' + I("shield", 18) + "<div>We could not approve your details. Please check them and submit again.</div></div>"
      : '<div class="note">' + I("shield", 18) + "<div>Add your NIN, BVN and other details to unlock withdrawals. You can do this any time.</div></div>";
    var val = function (x) { return x ? ' value="' + esc(x) + '"' : ""; };
    var form =
      '<form id="vf_form" onsubmit="return obVerify(event)" autocomplete="off"><fieldset style="border:0;min-width:0" ' + (st2 === "approved" ? "disabled" : "") + ">" +
      '<div class="sec"><div class="sech">' + I("user", 17) + "Personal Information</div>" +
      F("vf_dob", "Date of Birth", 'required min="1900-01-01" max="' + maxDob() + '"' + val(p.date_of_birth), "date") +
      SEL("vf_g", "Gender", GENDERS, "Select") +
      F("vf_occ", "Occupation", 'required maxlength="60"' + val(p.occupation)) +
      SEL("vf_country", "Country", ALL_COUNTRIES, "Select Country", 'onchange="obCountry()"') + "</div>" +
      '<div class="sec"><div class="sech">' + I("id", 17) + "KYC Verification</div>" +
      F("vf_nin", "National Identification Number (NIN)", 'required autocomplete="off" maxlength="30"', "password") +
      '<div id="vf_bvn_box">' + F("vf_bvn", "Bank Verification Number (BVN)", 'autocomplete="off" maxlength="20"', "password") + "</div>" +
      SEL("vf_idt", "Means of Identification", DOCS, "Select document") +
      F("vf_id", "ID Number", 'required autocomplete="off" maxlength="30"', "password") +
      '<div class="hint">Only the last four characters of these identifiers are stored by the backend.</div></div>' +
      '<div class="sec"><div class="sech">' + I("home", 17) + "Contact Information</div>" +
      F("vf_addr", "Address", 'required maxlength="160" autocomplete="street-address"' + val(p.address_line)) +
      F("vf_city", "City", 'required maxlength="60"' + val(p.city)) +
      '<div class="two"><div>' + F("vf_zip", "ZIP", 'required maxlength="12" autocomplete="postal-code"' + val(p.postal_code)) + "</div><div></div></div></div>" +
      '<div class="sec"><div class="sech">' + I("users", 17) + "Next of Kin Information</div>" +
      F("vf_kn", "Name", 'required maxlength="80"' + val(p.next_of_kin_name)) +
      F("vf_kp", "Phone", 'required inputmode="tel" maxlength="20"' + val(p.next_of_kin_phone), "tel") +
      F("vf_ke", "Email", 'maxlength="120"' + val(p.next_of_kin_email), "email") + "</div>" +
      '<div id="vf_err" class="err" role="alert"></div>' +
      (st2 === "approved" ? "" : '<button class="btn" id="vf_btn">Submit for review</button>') + "</fieldset></form>";
    return shell('<div class="screen">' + ghead("Verification Status", "#/profile") + banner + form + "</div>" + pnav("profile"));
  };

  window.obCountry = function () {
    var c = q("#vf_country"), ng = isNG(c && c.value);
    var box = q("#vf_bvn_box"), bvn = q("#vf_bvn"), lab = q('label[for="vf_nin"]');
    if (box) box.style.display = ng ? "" : "none";
    if (bvn) bvn.required = ng;
    if (lab) lab.textContent = ng ? "National Identification Number (NIN)" : "National ID / Tax number";
  };

  async function verifyAsync() {
    var v = function (id) { var el = q("#" + id); return el ? el.value.trim() : ""; };
    var errEl = q("#vf_err"), btn = q("#vf_btn");
    var fail = function (m) { if (errEl) { errEl.textContent = m; errEl.scrollIntoView({ block: "center", behavior: "smooth" }); } };
    var country = v("vf_country"), ng = isNG(country);
    var dob = new Date(v("vf_dob") + "T00:00:00"), lim = new Date();
    lim.setFullYear(lim.getFullYear() - 18);
    if (isNaN(dob) || dob.getFullYear() < 1900) return fail("Enter a valid date of birth.");
    if (dob > lim) return fail("You must be at least 18 years old.");
    if (!country) return fail("Select your country.");
    if (v("vf_nin").length < 4 || (ng && v("vf_bvn").length < 4)) return fail("Enter your ID details.");
    if (!v("vf_idt")) return fail("Select your means of identification.");
    if (v("vf_id").length < 4) return fail("Enter your ID details.");
    if (!PHONE_RE.test(v("vf_kp")) || v("vf_kp").replace(/\D/g, "").length < 7) return fail("Enter a valid phone number.");
    if (v("vf_ke") && !EMAIL_RE.test(v("vf_ke"))) return fail("Enter a valid email address.");
    if (errEl) errEl.textContent = "";
    if (btn) btn.disabled = true;
    var cu = await sb.from("profiles").update({ country: country }).eq("id", sess.user_id);
    if (cu.error) console.warn("country not saved", cu.error);
    var r = await sb.rpc("submit_verification", {
      p_date_of_birth: v("vf_dob"), p_gender: v("vf_g"), p_occupation: v("vf_occ"), p_address_line: v("vf_addr"),
      p_city: v("vf_city"), p_postal_code: v("vf_zip"), p_nok_name: v("vf_kn"), p_nok_phone: v("vf_kp"), p_nok_email: v("vf_ke"),
      p_nin: v("vf_nin"), p_bvn: ng ? v("vf_bvn") : "", p_id_type: v("vf_idt"), p_id_number: v("vf_id")
    });
    if (btn) btn.disabled = false;
    if (r.error) return fail(r.error.message || "Could not submit. Please try again.");
    OB.profile = Object.assign({}, OB.profile, {
      enrollment_status: "pending", country: country, date_of_birth: v("vf_dob"), gender: v("vf_g"), occupation: v("vf_occ"), address_line: v("vf_addr"),
      city: v("vf_city"), postal_code: v("vf_zip"), next_of_kin_name: v("vf_kn"), next_of_kin_phone: v("vf_kp"), next_of_kin_email: v("vf_ke")
    });
    OB.ident = { verification_status: "pending", id_type: v("vf_idt") };
    toast("Your details were submitted for review.");
    go("#/profile");
  }
  window.obVerify = function (e) { e.preventDefault(); verifyAsync(); return false; };

  /* ---------- PIN ---------- */
  R["setpin"] = function () {
    var has = OB.hasPin;
    return shell('<div class="screen">' + ghead(has ? "Change your PIN" : "Set your PIN", "#/security") +
      '<form onsubmit="return obSavePin(event)" autocomplete="off">' +
      (has ? F("pn_old", "Current PIN", 'required inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off"', "password") : "") +
      F("pn_new", "PIN", 'required inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off"', "password") +
      '<div class="hint">Your 4-digit PIN authorises withdrawals.</div>' +
      '<div id="pn_err" class="err" role="alert"></div><button class="btn" id="pn_btn">Save PIN</button></form></div>' + pnav("profile"));
  };
  async function savePinAsync() {
    var errEl = q("#pn_err"), btn = q("#pn_btn");
    var np = q("#pn_new").value, op = q("#pn_old") ? q("#pn_old").value : null;
    if (!/^\d{4}$/.test(np)) { errEl.textContent = "PIN must be exactly 4 digits."; return; }
    if (btn) btn.disabled = true;
    var r = await sb.rpc("set_pin", { p_pin: np, p_old_pin: op });
    if (btn) btn.disabled = false;
    if (r.error) { errEl.textContent = r.error.message; return; }
    if (!r.data || !r.data.ok) { errEl.textContent = (r.data && r.data.error) || "Could not save your PIN."; return; }
    OB.hasPin = true;
    toast("PIN saved");
    go("#/profile");
  }
  window.obSavePin = function (e) { e.preventDefault(); savePinAsync(); return false; };

  /* withdrawals ask for the PIN, which the server checks (hashed, with lockout) */
  var baseWithdraw = window.doWithdraw;
  if (typeof baseWithdraw === "function") {
    window.doWithdraw = function (e) {
      e.preventDefault();
      var er = q("#wd_err"), pin = (q("#wd_p") || {}).value || "";
      var fail = function (m) { if (er) er.textContent = m; };
      if (!/^\d{4}$/.test(pin)) { fail("PIN must be exactly 4 digits."); return false; }
      sb.rpc("verify_pin", { p_pin: pin }).then(function (r) {
        if (r.error) { fail(r.error.message); return; }
        if (!r.data || !r.data.ok) { fail((r.data && r.data.error) || "Incorrect PIN."); return; }
        baseWithdraw(e);
      });
      return false;
    };
  }

  /* ---------- keeping the app's verification state honest ---------- */
  function ensureKycEntry() {
    if (typeof kyc === "undefined" || !isUser()) return;
    if (!kyc.some(function (k) { return k.e === sess.email; })) {
      kyc.push({ id: "self", user_id: sess.user_id, e: sess.email, u: sess.name, t: "", s: "Pending" });
    }
  }

  function postRender() {
    var r = route(), st2 = (OB.profile && OB.profile.enrollment_status) || "not_started";
    if (r === "home") {
      var note = q(".screen .note");
      if (st2 === "not_started" && note && !note.dataset.obv) {
        note.dataset.obv = "1"; note.style.cursor = "pointer";
        note.setAttribute("onclick", "go('#/verification')");
        note.innerHTML = I("shield", 18) + "<div><b>Verify your account</b><br>Add your NIN, BVN and other details to unlock withdrawals.</div>";
      }
      if (OB.hasPin === false && !q("#ob-pin-note")) {
        var hd = q(".screen .hd");
        if (hd) hd.insertAdjacentHTML("afterend", '<div class="note" id="ob-pin-note" style="cursor:pointer" onclick="go(\'#/setpin\')">' + I("lock", 18) + "<div><b>Set your PIN</b></div></div>");
      }
    }
    if (r === "withdraw") {
      var err = q("#wd_err");
      if (err && !q("#wd_p")) {
        err.insertAdjacentHTML("beforebegin", '<label class="l" for="wd_p">PIN</label><input class="field" id="wd_p" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required>');
      }
      var wn = q(".screen .note");
      if (wn && st2 !== "approved" && !wn.dataset.obv) {
        wn.dataset.obv = "1";
        wn.insertAdjacentHTML("beforeend", "<div style=\"margin-left:4px\"><span class=\"link\" onclick=\"go('#/verification')\">Verify your account</span></div>");
      }
    }
    if (r === "verification" && OB.profile) {
      var g = q("#vf_g"); if (g && OB.profile.gender && !g.dataset.set) { g.value = OB.profile.gender; g.dataset.set = "1"; }
      var t = q("#vf_idt"); if (t && OB.ident && OB.ident.id_type && !t.dataset.set) { t.value = OB.ident.id_type; t.dataset.set = "1"; }
      var c = q("#vf_country"); if (c && !c.dataset.set) { if (OB.profile.country) c.value = OB.profile.country; c.dataset.set = "1"; }
      window.obCountry();
    }
  }

  async function bootstrap(k) {
    OB.key = k; OB.loading = true;
    try {
      var pr = await sb.from("profiles")
        .select("full_name,phone,country,date_of_birth,gender,occupation,address_line,city,postal_code,next_of_kin_name,next_of_kin_phone,next_of_kin_email,enrollment_status")
        .eq("id", k).maybeSingle();
      OB.profile = pr.data || {};
      var ir = await sb.from("identity_checks").select("verification_status,id_type").eq("user_id", k).maybeSingle();
      OB.ident = ir.data || null;
      var hp = await sb.rpc("has_pin");
      OB.hasPin = !!hp.data;
      try { if (sessionStorage.getItem("fynb_welcome")) { sessionStorage.removeItem("fynb_welcome"); toast("Account created. Welcome to fynb!"); } } catch (e) {}
    } catch (e) { console.error("onboarding load", e); }
    OB.loading = false;
    render();
  }

  window.render = function (keepFocus) {
    ensureKycEntry();
    baseRender(keepFocus);
    if (!isUser()) { if (OB.key) { OB.key = null; OB.profile = null; OB.ident = null; OB.hasPin = null; } return; }
    if (OB.key !== sess.user_id && !OB.loading) bootstrap(sess.user_id);
    postRender();
  };

  window.render();
})();
