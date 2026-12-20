/* fynb: customer care chat, stored notifications (credited/debited notices) and admin tools.
   Loaded by supabase-integration.js after the Supabase client exists. All data lives in Supabase. */
(function () {
  "use strict";
  var sb = window.myBankSupabase;
  if (!sb) { console.error("care-center: Supabase client not found"); return; }
  var baseRender = window.render;

  var CC = { key: null, loading: false, ready: false, threads: [], msgs: {}, sel: null, agent: "Service 1", chan: null };

  /* ---------- styles ---------- */
  var st = document.createElement("style");
  st.textContent = [
    /* keep the balance card and quick actions from being squashed on small screens */
    ".screen>*{flex-shrink:0}",
    ".cc-chat{flex:1 1 auto;min-height:180px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding:4px 2px 12px}",
    ".cc-b{max-width:82%;padding:9px 12px;border-radius:14px;font-size:14px;line-height:1.45;white-space:pre-wrap;word-break:break-word}",
    ".cc-b small{display:block;font-size:11px;margin-top:4px;opacity:.7}",
    ".cc-b .who{font-weight:600;font-size:11.5px;margin-bottom:3px;opacity:.9}",
    ".cc-me{align-self:flex-end;background:var(--blue);color:#fff;border-bottom-right-radius:4px}",
    ".cc-me.cc-adm{background:var(--green)}",
    ".cc-them{align-self:flex-start;background:#eef3ff;color:var(--txt);border-bottom-left-radius:4px}",
    ".cc-form{display:flex;gap:8px;align-items:flex-end;padding-top:10px;border-top:1px solid var(--line)}",
    ".cc-form textarea{flex:1;border:1px solid var(--line);border-radius:12px;padding:11px 12px;resize:none;max-height:120px;font-family:inherit;font-size:15px}",
    ".cc-form textarea:focus{border-color:var(--blue)}",
    ".cc-send{width:44px;height:44px;border-radius:12px;background:var(--blue);color:#fff;display:grid;place-items:center;flex:none}",
    ".cc-send.green{background:var(--green)}.cc-send:disabled{opacity:.5}",
    ".cc-grid{display:grid;grid-template-columns:340px 1fr;gap:18px;align-items:start}",
    ".cc-list{padding:0!important;overflow:hidden}",
    "#cc_items{max-height:calc(100vh - 230px);overflow:auto}",
    ".cc-new{display:flex;gap:8px;padding:12px;border-bottom:1px solid var(--line)}",
    ".cc-new select{margin:0;flex:1;min-width:0;padding:9px 10px}",
    ".cc-item{display:flex;gap:10px;align-items:center;padding:12px 14px;border-bottom:1px solid var(--line);cursor:pointer;width:100%;background:none;text-align:left;color:var(--txt)}",
    ".cc-item:hover,.cc-item.on{background:#eef7f1}",
    ".cc-meta{flex:1;min-width:0}.cc-meta b{display:block;font-size:14px}",
    ".cc-meta small{display:block;color:var(--mut);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".cc-side{display:flex;flex-direction:column;align-items:flex-end;gap:4px}.cc-side small{color:var(--mut);font-size:11px;white-space:nowrap}",
    ".cnt2{background:var(--red);color:#fff;font-size:11px;font-weight:700;border-radius:99px;min-width:19px;height:19px;padding:0 5px;display:grid;place-items:center}",
    ".cc-pane{min-height:420px;display:flex;flex-direction:column}",
    ".cc-pane .cc-chat{height:calc(100vh - 360px);min-height:240px;flex:none}",
    ".cc-headrow{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding-bottom:12px;border-bottom:1px solid var(--line);margin-bottom:12px}",
    ".cc-headrow .grow{flex:1;min-width:160px}",
    ".cc-backbtn{display:none}",
    "@media(max-width:820px){.cc-grid{grid-template-columns:1fr}.cc-grid.has-sel .cc-list{display:none}.cc-grid:not(.has-sel) .cc-pane{display:none}.cc-backbtn{display:inline-block}}"
  ].join("\n");
  document.head.appendChild(st);

  /* ---------- helpers ---------- */
  var q = function (s) { return document.querySelector(s); };
  var route = function () { return (location.hash || "#/splash").slice(2); };
  var meKey = function () { return (typeof sess !== "undefined" && sess && sess.user_id) || null; };
  var isAdminSess = function () { return typeof sess !== "undefined" && !!sess && sess.role === "admin"; };
  var userById = function (id) { return (typeof users !== "undefined" ? users : []).find(function (u) { return u.user_id === id; }) || null; };
  var nameOf = function (id) { var u = userById(id); return u ? (u.n || u.e || "Customer") : "Customer"; };
  var emailOf = function (id) { var u = userById(id); return u ? u.e : ""; };
  var rpcErr = function (e) { return (e && e.message) || "Something went wrong. Please try again."; };
  var threadOf = function (k) { return CC.threads.find(function (t) { return t.user_id === k; }) || null; };
  var mineCounter = function () { return isAdminSess() ? "unread_for_admin" : "unread_for_user"; };
  var fmtTime = function (iso) {
    var d = new Date(iso); if (isNaN(d)) return "";
    return d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  };
  var shortTime = function (iso) {
    var d = new Date(iso); if (isNaN(d)) return "";
    var now = new Date();
    return d.toDateString() === now.toDateString()
      ? d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
      : d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  /* Show readable dates and labels in transaction lists (the app stores raw timestamps). */
  function prettyWallets() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || k.indexOf("mb_wallet:") !== 0) continue;
        var w = JSON.parse(localStorage.getItem(k));
        if (!w || !w.tx) continue;
        var changed = false;
        w.tx.forEach(function (t) {
          if (/^\d{4}-\d\d-\d\dT/.test(t.d)) { t.d = fmtTime(t.d); changed = true; }
          if (/^Admin dashboard balance adjustment/.test(t.n)) { t.n = t.a > 0 ? "Credited by fynb" : "Debited by fynb"; changed = true; }
        });
        if (changed) localStorage.setItem(k, JSON.stringify(w));
      }
    } catch (e) {}
  }

  /* ---------- data loading ---------- */
  function noteRow(x) {
    var admin = isAdminSess();
    return {
      id: x.id,
      uid: x.user_id,
      to: x.user_id ? (admin ? (emailOf(x.user_id) || x.user_id) : sess.email) : "all",
      title: x.title, body: x.body,
      from: (x.created_by && x.kind === "info") ? "Admin" : "fynb",
      kind: x.kind, date: x.created_at
    };
  }

  async function loadNotifications() {
    var res = await Promise.all([
      sb.from("notifications").select("id,user_id,kind,title,body,created_by,created_at").order("created_at", { ascending: false }).limit(300),
      sb.from("notification_reads").select("notification_id")
    ]);
    if (res[0].error) throw res[0].error;
    notes = (res[0].data || []).map(noteRow);
    if (!isAdminSess() && !res[1].error) {
      try { localStorage.setItem("mb_read:" + sess.email, JSON.stringify((res[1].data || []).map(function (x) { return x.notification_id; }))); } catch (e) {}
    }
  }

  async function loadThreadMsgs(key) {
    var m = await sb.from("support_messages").select("*").eq("user_id", key).order("created_at", { ascending: true }).limit(500);
    if (!m.error) CC.msgs[key] = m.data || [];
  }

  async function loadSupport() {
    var t = await sb.from("support_threads").select("*").order("last_message_at", { ascending: false }).limit(300);
    if (t.error) throw t.error;
    CC.threads = t.data || [];
    if (!isAdminSess()) {
      await loadThreadMsgs(meKey());
    } else {
      var p = await sb.from("profiles").select("support_agent_label").eq("id", meKey()).maybeSingle();
      if (p.data && p.data.support_agent_label) CC.agent = p.data.support_agent_label;
      if (CC.sel) await loadThreadMsgs(CC.sel);
    }
    syncCare();
  }

  /* keeps the existing sidebar badge (which reads the global `care` list) in step with the database */
  function syncCare() {
    if (!isAdminSess()) return;
    care = CC.threads.map(function (t) {
      return { id: t.user_id, e: emailOf(t.user_id), u: nameOf(t.user_id), subject: "Chat", msg: t.last_message_preview || "", date: t.last_message_at, s: t.unread_for_admin > 0 ? "Open" : "Answered", reply: "" };
    });
  }

  function mapTx(x) {
    return {
      n: x.description || String(x.entry_type || "Transaction").replace(/_/g, " "),
      d: fmtTime(x.created_at),
      a: (x.direction === "debit" ? -1 : 1) * Number(x.amount || 0),
      i: x.entry_type === "deposit" ? "deposit" : x.entry_type === "withdrawal" ? "withdraw" : String(x.entry_type).indexOf("transfer") === 0 ? "send" : "swap",
      s: x.status === "pending" ? "Pending" : undefined
    };
  }

  async function refreshWallet() {
    try {
      var a = await sb.from("accounts").select("id,balance,currency").eq("user_id", meKey());
      var accts = a.data || [];
      var acct = accts.find(function (x) { return x.currency === sess.currency; }) || accts[0];
      if (!acct) return;
      var l = await sb.from("ledger_entries").select("*").eq("account_id", acct.id).order("created_at", { ascending: false }).limit(1000);
      wallet = { balance: Number(acct.balance || 0), tx: (l.data || []).map(mapTx) };
      saveWalletOf(sess.email, wallet);
    } catch (e) { console.warn("wallet refresh", e); }
  }

  /* ---------- realtime ---------- */
  function unsubscribe() { if (CC.chan) { try { sb.removeChannel(CC.chan); } catch (e) {} CC.chan = null; } }
  function subscribe() {
    unsubscribe();
    CC.chan = sb.channel("fynb-care-" + meKey())
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "support_messages" }, function (p) { onMsg(p.new); })
      .on("postgres_changes", { event: "*", schema: "public", table: "support_threads" }, function (p) { onThread(p); })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications" }, function (p) { onNotif(p.new); })
      .subscribe();
  }

  function addMsg(m) {
    var list = CC.msgs[m.user_id];
    if (!list || list.some(function (x) { return x.id === m.id; })) return false;
    list.push(m);
    list.sort(function (a, b) { return String(a.created_at).localeCompare(String(b.created_at)); });
    return true;
  }
  function upsertThread(t) {
    var i = CC.threads.findIndex(function (x) { return x.user_id === t.user_id; });
    if (i >= 0) CC.threads[i] = t; else CC.threads.push(t);
    CC.threads.sort(function (a, b) { return String(b.last_message_at).localeCompare(String(a.last_message_at)); });
  }
  function viewing(k) {
    if (document.hidden) return false;
    return isAdminSess() ? (route() === "admin/support" && CC.sel === k) : route() === "care";
  }

  function onMsg(m) {
    var mine = isAdminSess() ? m.sender_role === "admin" : m.sender_role === "customer";
    if (addMsg(m)) paintChat();
    if (!mine) {
      if (viewing(m.user_id)) markRead(m.user_id);
      else toast(isAdminSess() ? "New message from " + nameOf(m.user_id) : "New message from customer care");
    }
  }
  function onThread(p) {
    if (p.eventType === "DELETE") {
      var id = p.old && p.old.id;
      CC.threads = CC.threads.filter(function (t) { return t.id !== id; });
    } else if (p.new) upsertThread(p.new);
    afterThreads();
  }
  function afterThreads() {
    syncCare(); paintBadges(); paintList(); paintHead();
    var k = isAdminSess() ? CC.sel : meKey();
    if (k && viewing(k)) { var t = threadOf(k); if (t && t[mineCounter()] > 0) markRead(k); }
  }
  function onNotif(x) {
    if (notes.some(function (n) { return n.id === x.id; })) return;
    notes.unshift(noteRow(x));
    if (isAdminSess()) {
      /* admins: show withdrawal alerts and refresh the pages that list them */
      if (x.kind === "withdrawal" && x.user_id === meKey()) {
        toast(x.title + ": " + x.body);
        if (route() === "admin/dashboard" || route() === "admin/withdrawals") setTimeout(function () { location.reload(); }, 1800);
      }
      return;
    }
    if (x.kind === "credit" || x.kind === "debit") {
      toast(x.title);
      refreshWallet().then(function () { if (route() === "home" || route() === "transactions") render(); });
    } else if (x.kind !== "support") toast(x.title);
    if (route() === "home" || route() === "notifications") render();
  }

  async function markRead(k) {
    var t = threadOf(k);
    if (!t || !t[mineCounter()]) return;
    t[mineCounter()] = 0; syncCare(); paintBadges(); paintList();
    var r = await sb.rpc("support_mark_read", { p_user_id: k });
    if (r.error) console.warn("mark read", r.error);
  }

  /* ---------- views ---------- */
  function bubbles(list, viewerAdmin) {
    if (!list || !list.length) {
      return '<div class="empty">' + (viewerAdmin ? "No messages yet. Write the first one below." : "Hi " + esc(first(sess.name)) + ", send us a message and our team will reply right here.") + "</div>";
    }
    return list.map(function (m) {
      var mine = viewerAdmin ? m.sender_role === "admin" : m.sender_role === "customer";
      var who = m.sender_role === "admin" ? m.sender_label : (viewerAdmin ? nameOf(m.user_id) : "");
      return '<div class="cc-b ' + (mine ? "cc-me" : "cc-them") + (viewerAdmin && mine ? " cc-adm" : "") + '">' +
        (who ? '<div class="who">' + esc(who) + "</div>" : "") + esc(m.body) + "<small>" + esc(fmtTime(m.created_at)) + "</small></div>";
    }).join("");
  }

  R["care"] = function () {
    var list = CC.msgs[meKey()] || [];
    return shell('<div class="screen" style="padding-bottom:12px">' + back("Customer Care", "#/home") +
      '<div class="cc-chat" id="cc_msgs">' + (CC.ready ? bubbles(list, false) : '<div class="empty">Loading…</div>') + "</div>" +
      '<form class="cc-form" onsubmit="return ccSend(event)"><textarea id="cc_m" rows="1" maxlength="2000" placeholder="Type your message" onkeydown="ccKey(event)" oninput="ccGrow(this)"></textarea>' +
      '<button class="cc-send" aria-label="Send message">' + I("send", 18) + "</button></form></div>" + pnav("home"));
  };

  function listHtml() {
    if (!CC.ready) return '<div class="empty">Loading…</div>';
    if (!CC.threads.length) return '<div class="empty">No customer messages yet.</div>';
    return CC.threads.map(function (t) {
      var n = nameOf(t.user_id);
      return '<button class="cc-item' + (CC.sel === t.user_id ? " on" : "") + '" onclick="ccOpen(\'' + t.user_id + '\')">' +
        '<span class="av" style="width:38px;height:38px;border-radius:12px;font-size:13px">' + esc(initials(n)) + "</span>" +
        '<span class="cc-meta"><b>' + esc(n) + "</b><small>" + esc((t.last_sender_role === "admin" ? "You: " : "") + (t.last_message_preview || "")) + "</small></span>" +
        '<span class="cc-side"><small>' + esc(shortTime(t.last_message_at)) + "</small>" + (t.unread_for_admin > 0 ? '<span class="cnt2">' + t.unread_for_admin + "</span>" : "") + "</span></button>";
    }).join("");
  }

  function statusPill(t) {
    if (!t) return "";
    if (t.status === "closed") return '<span class="pill" style="background:#eef0f4;color:#475467">Closed</span>';
    return pill(t.status === "answered" ? "Answered" : "Open");
  }

  function headHtml(k) {
    var t = threadOf(k);
    return '<div class="cc-headrow"><button class="mini cc-backbtn" onclick="ccClose()">← Inbox</button>' +
      '<div class="grow"><b>' + esc(nameOf(k)) + '</b><div class="sub">' + esc(emailOf(k)) + " · replying as <b>" + esc(CC.agent) + '</b> <button class="ulink" onclick="ccRename()">change</button></div></div>' +
      statusPill(t) + '<button class="mini" onclick="ccCustomer()">Customer</button>' +
      (t ? '<button class="mini" onclick="ccToggle()">' + (t.status === "closed" ? "Reopen" : "Close") + "</button>" : "") + "</div>";
  }

  function paneHtml() {
    var k = CC.sel;
    if (!k) return '<div class="empty">Select a conversation to read and reply.</div>';
    return '<div id="cc_head">' + headHtml(k) + "</div>" +
      '<div class="cc-chat" id="cc_msgs">' + bubbles(CC.msgs[k] || [], true) + "</div>" +
      '<form class="cc-form" onsubmit="return ccReply(event)"><textarea id="cc_m" rows="2" maxlength="2000" placeholder="Reply as ' + esc(CC.agent) + '" onkeydown="ccKey(event)"></textarea>' +
      '<button class="cc-send green" aria-label="Send reply">' + I("send", 18) + "</button></form>";
  }

  R["admin/support"] = function () {
    var customers = (typeof users !== "undefined" ? users : []).filter(function (u) { return u.role === "customer" && u.user_id; });
    return ashell("support", "Customer Care Message Center",
      '<div class="cc-grid' + (CC.sel ? " has-sel" : "") + '"><div class="panel cc-list">' +
      '<div class="cc-new"><select class="field" id="cc_new"><option value="">Message a customer…</option>' +
      customers.map(function (u) { return '<option value="' + u.user_id + '">' + esc(u.n || u.e) + " (" + esc(u.e) + ")</option>"; }).join("") +
      '</select><button class="gbtn" onclick="ccNew()">Open</button></div><div id="cc_items">' + listHtml() + "</div></div>" +
      '<div class="panel cc-pane" id="cc_pane">' + paneHtml() + "</div></div>");
  };

  /* admin dashboard: recent withdrawal alerts (amount the customer tried to withdraw) */
  var baseDash = R["admin/dashboard"];
  R["admin/dashboard"] = function () {
    var html = baseDash();
    var alerts = (typeof notes !== "undefined" ? notes : []).filter(function (n) { return n.kind === "withdrawal" && n.uid === meKey(); }).slice(0, 8);
    if (!alerts.length) return html;
    var panel = '<div class="panel"><div class="ptitle">' + I("withdraw", 18) + 'Withdrawal alerts</div>' +
      alerts.map(function (n) {
        return '<div class="nt new"><div class="ntt"><b>' + esc(n.title) + '</b><small>' + esc(fmtTime(n.date)) + '</small></div><p>' + esc(n.body) + '</p></div>';
      }).join("") +
      '<button class="gbtn" onclick="go(\'#/admin/withdrawals\')">Review withdrawals</button></div>';
    return html.replace(/<\/div><\/div>$/, panel + "</div></div>");
  };

  /* ---------- partial repaint (never wipes what someone is typing) ---------- */
  function scrollChat() { var b = q("#cc_msgs"); if (b) b.scrollTop = b.scrollHeight; }
  function paintChat() {
    var b = q("#cc_msgs"); if (!b) return;
    var r = route(), list = null, adminView = false;
    if (r === "care" && !isAdminSess()) list = CC.msgs[meKey()] || [];
    else if (r === "admin/support" && isAdminSess() && CC.sel) { list = CC.msgs[CC.sel] || []; adminView = true; }
    else return;
    var stick = b.scrollHeight - b.scrollTop - b.clientHeight < 80;
    b.innerHTML = bubbles(list, adminView);
    if (stick) scrollChat();
  }
  function paintList() { var l = q("#cc_items"); if (l && route() === "admin/support") l.innerHTML = listHtml(); }
  function paintHead() { var h = q("#cc_head"); if (h && CC.sel && route() === "admin/support") h.innerHTML = headHtml(CC.sel); }
  function paintBadges() {
    if (!meKey()) return;
    if (isAdminSess()) {
      var btn = q('.side button[onclick*="admin/support"]');
      if (!btn) return;
      var n = CC.threads.filter(function (t) { return t.unread_for_admin > 0; }).length;
      var c = btn.querySelector(".cnt");
      if (n) { if (!c) { c = document.createElement("span"); c.className = "cnt"; btn.appendChild(c); } c.textContent = n; }
      else if (c) c.remove();
    } else {
      var t = CC.threads[0], un = t ? t.unread_for_user : 0;
      document.querySelectorAll("button[onclick=\"go('#/care')\"]").forEach(function (b) {
        if (b.classList.contains("mrow")) return;
        var bd = b.querySelector(".cc-badge");
        if (un) { if (!bd) { bd = document.createElement("span"); bd.className = "badge cc-badge"; b.appendChild(bd); } bd.textContent = un > 9 ? "9+" : un; }
        else if (bd) bd.remove();
      });
    }
  }

  /* ---------- actions exposed to the page ---------- */
  window.ccKey = function (e) {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (e.target.form) e.target.form.requestSubmit(); }
  };
  window.ccGrow = function (el) { el.style.height = "auto"; el.style.height = Math.min(el.scrollHeight, 120) + "px"; };

  async function sendCustomer() {
    var ta = q("#cc_m"), btn = q(".cc-send"); if (!ta) return;
    var body = ta.value.trim(); if (!body) return;
    if (btn) btn.disabled = true;
    var r = await sb.rpc("support_send_message", { p_body: body });
    if (btn) btn.disabled = false;
    if (r.error) { toast(rpcErr(r.error)); return; }
    ta.value = ""; ta.style.height = "";
    if (r.data.thread) upsertThread(r.data.thread);
    if (!CC.msgs[meKey()]) CC.msgs[meKey()] = [];
    addMsg(r.data.message); paintChat(); scrollChat(); ta.focus();
  }
  window.ccSend = function (e) { e.preventDefault(); sendCustomer(); return false; };

  async function sendAdmin() {
    var k = CC.sel, ta = q("#cc_m"), btn = q(".cc-send"); if (!k || !ta) return;
    var body = ta.value.trim(); if (!body) return;
    if (btn) btn.disabled = true;
    var r = await sb.rpc("support_admin_send", { p_user_id: k, p_body: body });
    if (btn) btn.disabled = false;
    if (r.error) { toast(rpcErr(r.error)); return; }
    ta.value = "";
    if (r.data.thread) upsertThread(r.data.thread);
    if (!CC.msgs[k]) CC.msgs[k] = [];
    addMsg(r.data.message);
    syncCare(); paintList(); paintHead(); paintBadges(); paintChat(); scrollChat(); ta.focus();
  }
  window.ccReply = function (e) { e.preventDefault(); sendAdmin(); return false; };

  window.ccOpen = async function (key) {
    CC.sel = key;
    var grid = q(".cc-grid"); if (grid) grid.classList.add("has-sel");
    var pane = q("#cc_pane"); if (pane) pane.innerHTML = paneHtml();
    paintList(); scrollChat();
    if (!CC.msgs[key]) { await loadThreadMsgs(key); if (CC.sel === key) { paintChat(); scrollChat(); } }
    markRead(key);
  };
  window.ccClose = function () {
    CC.sel = null;
    var grid = q(".cc-grid"); if (grid) grid.classList.remove("has-sel");
    var pane = q("#cc_pane"); if (pane) pane.innerHTML = paneHtml();
    paintList();
  };
  window.ccNew = function () { var s = q("#cc_new"); if (s && s.value) window.ccOpen(s.value); };
  window.ccCustomer = function () { var e = emailOf(CC.sel); if (e) openUser(e); };
  window.ccMessageUser = function (id) { CC.sel = id; go("#/admin/support"); };
  window.replyCare = function (id) { CC.sel = id; go("#/admin/support"); };
  window.doCare = function (e) { if (e && e.preventDefault) e.preventDefault(); return false; };
  window.ccRename = async function () {
    var v = prompt("Name customers see when you reply", CC.agent);
    if (v === null) return;
    v = v.trim();
    if (!v) { toast("Enter a name"); return; }
    var r = await sb.rpc("set_support_agent_label", { p_label: v });
    if (r.error) { toast(rpcErr(r.error)); return; }
    CC.agent = v; paintHead();
    var ta = q("#cc_m"); if (ta) ta.placeholder = "Reply as " + v;
    toast("Customers will now see replies from " + v);
  };
  window.ccToggle = async function () {
    var t = threadOf(CC.sel); if (!t) return;
    var next = t.status === "closed" ? "open" : "closed";
    var r = await sb.rpc("support_set_status", { p_user_id: CC.sel, p_status: next });
    if (r.error) { toast(rpcErr(r.error)); return; }
    t.status = next; paintHead(); paintList();
  };

  /* ---------- customer: withdrawal message ---------- */
  var baseWithdraw = window.doWithdraw;
  if (typeof baseWithdraw === "function") {
    window.doWithdraw = async function (e) {
      var res = await baseWithdraw(e);
      var er = q("#wd_err");
      if (!er || !er.textContent) toast("Please update your account");
      return res;
    };
  }

  /* ---------- admin: password tools (passwords can never be read; admins can reset) ---------- */
  async function callAdmin(action, id, extra) {
    try {
      var r = await sb.functions.invoke("admin-user-actions", { body: Object.assign({ action: action, user_id: id }, extra || {}) });
      if (r.error) {
        var msg = r.error.message;
        try { var j = await r.error.context.json(); if (j && j.error) msg = j.error; } catch (e) {}
        return { ok: false, error: msg };
      }
      if (r.data && r.data.error) return { ok: false, error: r.data.error };
      return { ok: true };
    } catch (e) { return { ok: false, error: rpcErr(e) }; }
  }
  window.ccSetPassword = async function (id) {
    var el = q("#cc_np"), pw = (el && el.value) || "";
    if (pw.length < 8) { toast("Password must be at least 8 characters"); return; }
    if (!confirm("Set a new password for this customer? They will be notified.")) return;
    var r = await callAdmin("set_password", id, { password: pw });
    if (r.ok) { el.value = ""; toast("Password updated. The customer was notified."); } else toast(r.error);
  };
  window.ccSendReset = async function (id) {
    if (!confirm("Email this customer a password reset link?")) return;
    var r = await callAdmin("send_reset_email", id);
    toast(r.ok ? "Reset link sent" : r.error);
  };

  function pwPanel(id) {
    return '<div class="panel" id="cc-pw-panel"><div class="ptitle">' + I("lock", 18) + "Password and customer care</div>" +
      '<p class="sub" style="margin-bottom:12px">Passwords are stored as one-way hashes, so nobody, including admins, can view a customer\'s password. You can set a new temporary password or email the customer a reset link.</p>' +
      '<div style="max-width:380px"><label class="l" for="cc_np">New temporary password</label><input class="field" id="cc_np" type="password" minlength="8" maxlength="72" autocomplete="new-password" placeholder="At least 8 characters"></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="gbtn" onclick="ccSetPassword(\'' + id + '\')">Set password</button>' +
      '<button type="button" class="mini" style="padding:10px 14px" onclick="ccSendReset(\'' + id + '\')">Email reset link</button>' +
      '<button type="button" class="mini" style="padding:10px 14px" onclick="ccMessageUser(\'' + id + '\')">Message customer</button></div></div>';
  }

  function decorateUserPage() {
    var f = q("#uf"); if (!f) return;
    ["uf_pw", "uf_pin"].forEach(function (id) {
      var el = document.getElementById(id), box = el && el.closest("div");
      if (box && box.parentNode && box.parentNode.classList.contains("eg")) box.remove();
    });
    var bn = document.getElementById("uf_bn");
    if (bn && bn.closest("label")) bn.closest("label").remove();
    f.querySelectorAll(".sub").forEach(function (s) {
      if (/plain text/.test(s.textContent)) s.textContent = "Changing the balance adds a \"Credited by fynb\" or \"Debited by fynb\" entry to the customer's history and notifies them automatically.";
    });

    /* Save balance button with a live credit/debit preview, right under the balance field */
    var bal = document.getElementById("uf_bal");
    if (bal && !document.getElementById("cc-balbtn")) {
      var start = Number(bal.defaultValue || bal.value) || 0;
      var wrap = bal.closest("div");
      if (wrap && wrap.parentNode) {
        wrap.parentNode.insertAdjacentHTML("afterend",
          '<div id="cc-balbox" style="margin:4px 0 12px"><div class="sub" id="cc-baltxt" style="margin-bottom:8px"></div>' +
          '<button class="gbtn" id="cc-balbtn" type="submit" form="uf">Save balance</button></div>');
        var txt = document.getElementById("cc-baltxt");
        var upd = function () {
          var cur = (document.getElementById("uf_cur") || {}).value || "USD";
          var v = Number(bal.value);
          var d = Math.round((v - start) * 100) / 100;
          txt.textContent = !(v >= 0) ? "Enter a valid balance"
            : !d ? "No change to the balance"
            : d > 0 ? "Saving will credit " + fmt(d, cur) + " (Credited by fynb)"
            : "Saving will debit " + fmt(-d, cur) + " (Debited by fynb)";
        };
        bal.addEventListener("input", upd); upd();
      }
    }

    var u = (typeof users !== "undefined" ? users : []).find(function (x) { return x.e === ui.uemail; });
    if (u && u.user_id && !document.getElementById("cc-pw-panel")) f.insertAdjacentHTML("afterend", pwPanel(u.user_id));
  }

  /* ---------- admin: notifications ---------- */
  async function adminNote(to, title, body) {
    title = (title || "").trim(); body = (body || "").trim();
    if (!title || !body) return;
    var target = null;
    if (to !== "all") {
      var u = users.find(function (x) { return x.e === to; });
      if (!u || !u.user_id) { toast("Customer not found"); return; }
      target = u.user_id;
    }
    var r = await sb.rpc("admin_send_notification", { p_user_id: target, p_title: title, p_body: body });
    if (r.error) { toast(rpcErr(r.error)); return; }
    notes.unshift({ id: r.data, to: to, title: title, body: body, from: "Admin", kind: "info", date: new Date().toISOString() });
    toast("Notification sent"); render();
  }
  window.sendNote = function (e) { e.preventDefault(); adminNote(q("#nt_to").value, q("#nt_t").value, q("#nt_m").value); return false; };
  window.sendUserNote = function (e, email) { e.preventDefault(); adminNote(email, q("#un_t").value, q("#un_m").value); return false; };
  window.delNote = function (id) {
    if (!confirm("Delete this notification?")) return;
    sb.rpc("admin_delete_notification", { p_id: id }).then(function (r) {
      if (r.error) { toast(rpcErr(r.error)); return; }
      notes = notes.filter(function (n) { return n.id !== id; }); render();
    });
  };

  /* ---------- customer: mark notifications read in the database ---------- */
  var baseNotif = R["notifications"];
  R["notifications"] = function () {
    var had = unread() > 0;
    var html = baseNotif();
    if (had) sb.rpc("mark_all_notifications_read").then(function () {});
    return html;
  };

  /* ---------- lifecycle ---------- */
  function teardown() {
    unsubscribe();
    CC.key = null; CC.ready = false; CC.threads = []; CC.msgs = {}; CC.sel = null; CC.agent = "Service 1";
    notes = []; care = [];
    try { localStorage.removeItem("mb_notes"); localStorage.removeItem("mb_care"); } catch (e) {}
  }

  async function bootstrap(k) {
    CC.key = k; CC.loading = true;
    try {
      await Promise.all([loadNotifications(), loadSupport()]);
      subscribe();
    } catch (e) { console.error("care-center load", e); }
    CC.loading = false; CC.ready = true;
    render();
  }

  function postRender() {
    var k = meKey(); if (!k) return;
    var r = route();
    paintBadges();
    if (r === "care" && !isAdminSess()) { scrollChat(); markRead(k); }
    if (r === "admin/support" && isAdminSess() && CC.ready) {
      scrollChat();
      if (CC.sel) {
        var sel = CC.sel;
        if (!CC.msgs[sel]) loadThreadMsgs(sel).then(function () { if (CC.sel === sel) { paintChat(); scrollChat(); } });
        markRead(sel);
      }
    }
    if (r === "admin/user" && isAdminSess()) decorateUserPage();
  }

  window.render = function (keepFocus) {
    prettyWallets();
    baseRender(keepFocus);
    var k = meKey();
    if (!k) { if (CC.key) teardown(); return; }
    if (CC.key !== k && !CC.loading) bootstrap(k);
    postRender();
  };

  document.addEventListener("visibilitychange", function () {
    if (document.hidden || !meKey() || !CC.ready) return;
    loadSupport().then(function () { afterThreads(); paintChat(); }).catch(function () {});
  });

  window.render();
})();

/* Short signup, gold theme, profile and verification: loads onboarding.js after this file has wrapped render */
(function () {
  var s = document.createElement("script");
  s.src = "./onboarding.js?v=20261219";
  document.head.appendChild(s);
})();
