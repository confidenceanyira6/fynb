/* fynb onboarding: a short signup, then identity verification and PIN inside the app.
   Loaded by care-center.js. Uses Supabase for everything (PIN is stored hashed on the server). */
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

  /* ---------- signup: only the essentials ---------- */
  R["signup"] = function () {
    return shell('<div class="screen"><div class="center" style="margin:6px 0 18px"><h2>Create Account</h2><div class="sub">Just a few details to get started.</div></div>' +
      '<form id="su_form" onsubmit="return doSignup(event)" autocomplete="off">' +
      F("su_n", "Name", 'required autocomplete="name" maxlength="80"') +
      F("su_e", "Email", 'required autocomplete="email" maxlength="120" placeholder="you@gmail.com"', "email") +
      F("su_p", "Phone", 'required autocomplete="tel" inputmode="tel" maxlength="20" placeholder="+234 801 234 5678"', "tel") +
      SEL("su_country", "Country", ALL_COUNTRIES, "Select Country") +
      F("su_pw", "Password", 'required minlength="8" autocomplete="new-password"', "password") +
      F("su_pin", "PIN", 'required inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off"', "password") +
      '<div class="hint">Use at least 8 characters for your password. Your 4-digit PIN authorises withdrawals.</div>' +
      '<div id="su_err" class="err" role="alert"></div><button class="btn" id="su_btn">Create Account</button></form>' +
      '<div class="center sub" style="margin:14px 0 4px">Already have an account? <span class="link" onclick="go(\'#/login\')">Log In</span></div></div>');
  };

  async function doSignupAsync() {
    var v = function (id) { return (q("#" + id).value || "").trim(); };
    var errEl = q("#su_err"), btn = q("#su_btn");
    var fail = function (m) { if (errEl) { errEl.textContent = m; errEl.scrollIntoView({ block: "center", behavior: "smooth" }); } return false; };
    var name = v("su_n"), email = v("su_e").toLowerCase(), phone = v("su_p"), country = v("su_country");
    var pw = q("#su_pw").value, pin = q("#su_pin").value;
    if (name.length < 2) return fail("Enter your name.");
    if (!EMAIL_RE.test(email)) return fail("Enter a valid email address.");
    if (/^admin(@|$)/i.test(email)) return fail("This email is reserved.");
    if (!PHONE_RE.test(phone) || phone.replace(/\D/g, "").length < 7) return fail("Enter a valid phone number.");
    if (ALL_COUNTRIES.indexOf(country) < 0) return fail("Select your country.");
    if (pw.length < 8) return fail("Password must be at least 8 characters.");
    if (!/^\d{4}$/.test(pin)) return fail("PIN must be exactly 4 digits.");
    if (errEl) errEl.textContent = "";
    if (btn) btn.disabled = true;
    try {
      var r = await sb.auth.signUp({ email: email, password: pw, options: { data: { full_name: name, phone: phone, country: country } } });
      if (r.error) throw r.error;
      var u = r.data && r.data.user;
      if (u && Array.isArray(u.identities) && u.identities.length === 0) throw new Error("An account with this email already exists.");
      if (r.data.session) {
        var p = await sb.rpc("set_pin", { p_pin: pin });
        if (p.error || !(p.data && p.data.ok)) console.warn("PIN not saved at signup; the app will ask for it.", p.error || p.data);
        try { sessionStorage.setItem("fynb_welcome", "1"); } catch (e) {}
        location.hash = "#/home";
        location.reload();
      } else {
        try { sessionStorage.setItem("fynb_pin_" + email, pin); } catch (e) {}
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

  /* ---------- Profile > Verification ---------- */
  var DOCS = ["Passport ID", "National ID", "Driver License"];
  var GENDERS = [["male", "Male"], ["female", "Female"], ["other", "Other"], ["prefer_not_to_say", "Prefer not to say"]];

  R["verification"] = function () {
    var p = OB.profile || {}, st = p.enrollment_status || "not_started", ng = isNG(p.country);
    var banner = st === "approved"
      ? '<div class="note" style="background:#ecfdf3;border-color:#abefc6;color:#067647">' + I("shield", 18) + "<div>Your account is verified. Withdrawals are unlocked.</div></div>"
      : st === "pending" ? '<div class="note">' + I("shield", 18) + "<div>Your details are being reviewed.</div></div>"
      : st === "rejected" ? '<div class="note red">' + I("shield", 18) + "<div>We could not approve your details. Please check them and submit again.</div></div>"
      : '<div class="note">' + I("shield", 18) + "<div>Add your NIN, BVN and other details to unlock withdrawals.</div></div>";
    var val = function (x) { return x ? ' value="' + esc(x) + '"' : ""; };
    var form =
      '<form id="vf_form" onsubmit="return obVerify(event)" autocomplete="off"><fieldset style="border:0;min-width:0" ' + (st === "approved" ? "disabled" : "") + ">" +
      '<div class="sec"><div class="sech">' + I("user", 17) + "Personal Information</div>" +
      F("vf_dob", "Date of Birth", 'required min="1900-01-01" max="' + maxDob() + '"' + val(p.date_of_birth), "date") +
      SEL("vf_g", "Gender", GENDERS, "Select") +
      F("vf_occ", "Occupation", 'required maxlength="60"' + val(p.occupation)) + "</div>" +
      '<div class="sec"><div class="sech">' + I("id", 17) + "KYC Verification</div>" +
      (ng
        ? F("vf_nin", "National Identification Number (NIN)", 'required autocomplete="off" maxlength="20"', "password") +
          F("vf_bvn", "Bank Verification Number (BVN)", 'required autocomplete="off" maxlength="20"', "password")
        : F("vf_nin", "National ID / Tax number", 'required autocomplete="off" maxlength="30"', "password")) +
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
      (st === "approved" ? "" : '<button class="btn" id="vf_btn">Submit for review</button>') + "</fieldset></form>";
    return shell('<div class="screen">' + back("Verification", "#/profile") + banner + form + "</div>" + pnav("profile"));
  };

  async function verifyAsync() {
    var v = function (id) { var el = q("#" + id); return el ? el.value.trim() : ""; };
    var errEl = q("#vf_err"), btn = q("#vf_btn");
    var fail = function (m) { if (errEl) { errEl.textContent = m; errEl.scrollIntoView({ block: "center", behavior: "smooth" }); } };
    var ng = isNG((OB.profile || {}).country);
    var dob = new Date(v("vf_dob") + "T00:00:00"), lim = new Date();
    lim.setFullYear(lim.getFullYear() - 18);
    if (isNaN(dob) || dob.getFullYear() < 1900) return fail("Enter a valid date of birth.");
    if (dob > lim) return fail("You must be at least 18 years old.");
    if (v("vf_nin").length < 4 || (ng && v("vf_bvn").length < 4)) return fail("Enter your ID details.");
    if (!v("vf_idt")) return fail("Select your means of identification.");
    if (v("vf_id").length < 4) return fail("Enter your ID details.");
    if (!PHONE_RE.test(v("vf_kp")) || v("vf_kp").replace(/\D/g, "").length < 7) return fail("Enter a valid phone number.");
    if (v("vf_ke") && !EMAIL_RE.test(v("vf_ke"))) return fail("Enter a valid email address.");
    if (errEl) errEl.textContent = "";
    if (btn) btn.disabled = true;
    var r = await sb.rpc("submit_verification", {
      p_date_of_birth: v("vf_dob"), p_gender: v("vf_g"), p_occupation: v("vf_occ"), p_address_line: v("vf_addr"),
      p_city: v("vf_city"), p_postal_code: v("vf_zip"), p_nok_name: v("vf_kn"), p_nok_phone: v("vf_kp"), p_nok_email: v("vf_ke"),
      p_nin: v("vf_nin"), p_bvn: ng ? v("vf_bvn") : "", p_id_type: v("vf_idt"), p_id_number: v("vf_id")
    });
    if (btn) btn.disabled = false;
    if (r.error) return fail(r.error.message || "Could not submit. Please try again.");
    OB.profile = Object.assign({}, OB.profile, {
      enrollment_status: "pending", date_of_birth: v("vf_dob"), gender: v("vf_g"), occupation: v("vf_occ"), address_line: v("vf_addr"),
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
    return shell('<div class="screen">' + back("Set your PIN", "#/profile") +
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

  /* ---------- profile screen: Verification + PIN rows ---------- */
  var baseProfile = R["profile"];
  R["profile"] = function () {
    var html = baseProfile();
    var st = (OB.profile && OB.profile.enrollment_status) || "not_started";
    var badge = st === "approved" ? pill("Verified") : st === "pending" ? pill("Pending") : st === "rejected" ? pill("Rejected") : '<span class="pill p-wait">!</span>';
    var rows =
      '<button class="mrow" onclick="go(\'#/verification\')"><span class="ico">' + I("id", 17) + '</span><span class="grow">Verification</span>' + badge + I("chev", 16) + "</button>" +
      '<button class="mrow" onclick="go(\'#/setpin\')"><span class="ico">' + I("lock", 17) + '</span><span class="grow">Set your PIN</span>' + I("chev", 16) + "</button>";
    if (st === "not_started") html = html.replace('<span class="pill p-wait">Pending</span>', '<span class="pill p-wait">Not verified</span>');
    return html.replace("<button class=\"mrow\" onclick=\"go('#/notifications')\">", rows + "<button class=\"mrow\" onclick=\"go('#/notifications')\">");
  };

  /* ---------- keeping the app's verification state honest ---------- */
  function ensureKycEntry() {
    if (typeof kyc === "undefined" || !isUser()) return;
    if (!kyc.some(function (k) { return k.e === sess.email; })) {
      kyc.push({ id: "self", user_id: sess.user_id, e: sess.email, u: sess.name, t: "", s: "Pending" });
    }
  }

  function postRender() {
    var r = route(), st = (OB.profile && OB.profile.enrollment_status) || "not_started";
    if (r === "home") {
      var note = q(".screen .note");
      if (st === "not_started" && note && !note.dataset.obv) {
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
      if (wn && st !== "approved" && !wn.dataset.obv) {
        wn.dataset.obv = "1";
        wn.insertAdjacentHTML("beforeend", "<div style=\"margin-left:4px\"><span class=\"link\" onclick=\"go('#/verification')\">Verify your account</span></div>");
      }
    }
    if (r === "verification" && OB.profile) {
      var g = q("#vf_g"); if (g && OB.profile.gender && !g.dataset.set) { g.value = OB.profile.gender; g.dataset.set = "1"; }
      var t = q("#vf_idt"); if (t && OB.ident && OB.ident.id_type && !t.dataset.set) { t.value = OB.ident.id_type; t.dataset.set = "1"; }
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
      var pk = "fynb_pin_" + String(sess.email).toLowerCase(), pend = null;
      try { pend = sessionStorage.getItem(pk); } catch (e) {}
      if (pend) { await sb.rpc("set_pin", { p_pin: pend }); try { sessionStorage.removeItem(pk); } catch (e) {} }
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
