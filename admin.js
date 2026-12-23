            (function () {
              const CFG_KEY = "sitekur_cfg_atolyenova";
              const USERS_KEY = "sitekur_users_atolyenova";
              const SESSION_KEY = "sitekur_session_atolyenova";
              const DEFAULT_CFG = {
  "brandName": "AtolyeNova",
  "ownerName": "Orhan Arslan",
  "tagline": "Krem\/fildişi zemin, kömür siyahı tipografi ve yanık kehribar vurgularla Claude\/Anthropic tarzı seçkin marka sitesi.",
  "slug": "atolyenova",
  "themeKey": "sunset",
  "accentHex": "#EA580C",
  "footerText": "Orhan Arslan tarafından SiteKur ile yayınlandı.",
  "customDomain": "",
  "githubOwner": "orhanarslan009-create",
  "githubRepo": "atolyenova",
  "home": {
    "badge": "Tasarım & Ürün Stüdyosu",
    "title": "Markanıza karakter katan dijital deneyimler tasarlıyoruz",
    "subtitle": "Stratejiden arayüz tasarımına, özel domainli web yayınından içerik yönetimine kadar uçtan uca premium çözüm.",
    "ctaText": "Projeyi Başlat",
    "metric1Value": "140+",
    "metric1Label": "Mutlu Marka",
    "metric2Value": "18",
    "metric2Label": "Tasarım Ödülü",
    "metric3Value": "7 gün",
    "metric3Label": "Teslim Süresi"
  },
  "features": {
    "title": "Zanaat ve teknolojinin buluşma noktası",
    "subtitle": "Sıradan şablonlardan uzak, müşterilerinizin aklında kalacak detaylar.",
    "feat1Title": "Editöryal Tipografi",
    "feat1Desc": "Okunabilirliği yüksek, markanızın duruşunu yansıtan modern başlık hiyerarşisi.",
    "feat2Title": "Müşteri Admin Paneli",
    "feat2Desc": "Teslim sonrası kendi ekibiniz web admin panelinden metin ve domain güncelleyebilir.",
    "feat3Title": "Dönüşüm Odaklı Akış",
    "feat3Desc": "Her sayfa ziyaretçiyi güvenle aksiyona yönlendiren net çağrılarla kurgulandı.",
    "feat4Title": "Sıcak & Özgün Renkler",
    "feat4Desc": "Göz yormayan krem zemin ve güçlü kontrastlı kehribar aksanlarla fark yaratın."
  },
  "pricing": {
    "title": "Yatırımınıza değer katan paketler",
    "subtitle": "Şeffaf kapsam, sürpriz maliyet olmadan zamanında teslim.",
    "plan1Name": "Vitrin",
    "plan1Price": "₺1.450",
    "plan2Name": "Marka Pro",
    "plan2Price": "₺2.950",
    "plan3Name": "Partner",
    "plan3Price": "Özel"
  },
  "about": {
    "title": "Detaylarda gizli kalite",
    "subtitle": "Her pikselin ve her kelimenin bir amacı olduğuna inanıyoruz.",
    "story": "AtölyeNova, dijital dünyada gürültüden sıyrılmak isteyen markalar için kurulan butik bir tasarım stüdyosudur.",
    "missionTitle": "Felsefemiz",
    "missionText": "Az ama öz: kalıcı, zamansız ve kullanıcıyı yormayan web ürünleri üretmek."
  },
  "contact": {
    "title": "Yeni hikayenizi birlikte yazalım",
    "subtitle": "Markanız için özel bir teklif hazırlamamızı ister misiniz?",
    "contactEmail": "atolye@atolye-nova.app",
    "location": "İstanbul, Karaköy",
    "hours": "Pzt - Cum, 09:30 - 18:30"
  }
};

              let memoryToken = "";
              let stateCfg = loadJson(CFG_KEY, DEFAULT_CFG);
              let users = loadJson(USERS_KEY, []);

              function loadJson(key, fallback) {
                try {
                  const raw = localStorage.getItem(key);
                  return raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(fallback));
                } catch (_) {
                  return JSON.parse(JSON.stringify(fallback));
                }
              }

              function saveCfg() {
                localStorage.setItem(CFG_KEY, JSON.stringify(stateCfg));
                if (stateCfg.accentHex) document.documentElement.style.setProperty("--accent", stateCfg.accentHex);
              }

              function saveUsers() {
                localStorage.setItem(USERS_KEY, JSON.stringify(users));
              }

              function cleanDomain(raw) {
                return String(raw || "")
                  .trim().toLowerCase()
                  .replace(/^https?:\/\//, "")
                  .split("/")[0].split("?")[0].split("#")[0]
                  .replace(/\.+$/, "").replace(/\s+/g, "");
              }

              function isValidDomain(d) {
                return d.length <= 120 && /^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/.test(d);
              }

              function showAlert(id, msg, ok) {
                const el = document.getElementById(id);
                if (!el) return;
                el.style.display = "block";
                el.className = "alert-box " + (ok ? "alert-ok" : "alert-err");
                el.textContent = msg;
              }

              async function hashPassword(password, salt) {
                const data = new TextEncoder().encode(salt + ":" + password);
                if (window.crypto && window.crypto.subtle) {
                  const buf = await window.crypto.subtle.digest("SHA-256", data);
                  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
                }
                let h = 0;
                const s = salt + ":" + password;
                for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
                return "fb_" + Math.abs(h).toString(16);
              }

              function makeSalt() {
                const arr = new Uint8Array(12);
                if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(arr);
                else for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
                return Array.from(arr).map(b => b.toString(16).padStart(2, "0")).join("");
              }

              function getCurrentUser() {
                const email = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
                return users.find(u => u.email === email) || null;
              }

              function setSession(email) {
                sessionStorage.setItem(SESSION_KEY, email);
                localStorage.setItem(SESSION_KEY, email);
              }

              function clearSession() {
                sessionStorage.removeItem(SESSION_KEY);
                localStorage.removeItem(SESSION_KEY);
                memoryToken = "";
              }

              // Auth tabs
              const tabLogin = document.getElementById("tabLoginBtn");
              const tabReg = document.getElementById("tabRegisterBtn");
              const loginForm = document.getElementById("loginForm");
              const regForm = document.getElementById("registerForm");
              tabLogin?.addEventListener("click", () => {
                tabLogin.classList.add("active"); tabReg.classList.remove("active");
                loginForm.style.display = "block"; regForm.style.display = "none";
              });
              tabReg?.addEventListener("click", () => {
                tabReg.classList.add("active"); tabLogin.classList.remove("active");
                regForm.style.display = "block"; loginForm.style.display = "none";
              });

              regForm?.addEventListener("submit", async (e) => {
                e.preventDefault();
                const name = document.getElementById("regName").value.trim();
                const email = document.getElementById("regEmail").value.trim().toLowerCase();
                const pass = document.getElementById("regPass").value;
                const rawDom = document.getElementById("regDomain").value;
                const dom = cleanDomain(rawDom);
                if (!name || !email || pass.length < 6) {
                  return showAlert("authAlert", "Lütfen ad, geçerli e-posta ve en az 6 karakterli şifre girin.", false);
                }
                if (dom && !isValidDomain(dom)) {
                  return showAlert("authAlert", "Özel domain geçersiz (örn. markam.com).", false);
                }
                if (users.some(u => u.email === email)) {
                  return showAlert("authAlert", "Bu e-posta ile zaten bir hesap var. Giriş yapın.", false);
                }
                const salt = makeSalt();
                const hash = await hashPassword(pass, salt);
                const role = users.length === 0 ? "Site Yöneticisi" : "Üye (Domain Sahibi)";
                users.push({ name, email, salt, hash, role, domain: dom, createdAt: new Date().toISOString() });
                saveUsers();
                if (dom && !stateCfg.customDomain) {
                  stateCfg.customDomain = dom;
                  saveCfg();
                }
                setSession(email);
                renderApp();
              });

              loginForm?.addEventListener("submit", async (e) => {
                e.preventDefault();
                const email = document.getElementById("loginEmail").value.trim().toLowerCase();
                const pass = document.getElementById("loginPass").value;
                const user = users.find(u => u.email === email);
                if (!user) return showAlert("authAlert", "Kullanıcı bulunamadı. Önce Kayıt Ol sekmesinden hesap oluşturun.", false);
                const hash = await hashPassword(pass, user.salt);
                if (hash !== user.hash) return showAlert("authAlert", "Şifre hatalı.", false);
                setSession(email);
                renderApp();
              });

              document.getElementById("logoutBtn")?.addEventListener("click", () => {
                clearSession();
                renderApp();
              });

              // Panel navigation
              document.querySelectorAll(".admin-tab[data-panel]").forEach(btn => {
                btn.addEventListener("click", () => {
                  const target = btn.getAttribute("data-panel");
                  document.querySelectorAll(".admin-tab[data-panel]").forEach(b => b.classList.toggle("active", b === btn));
                  document.querySelectorAll(".admin-panel").forEach(p => p.classList.toggle("active", p.id === target));
                });
              });

              document.getElementById("jumpDomainBtn")?.addEventListener("click", () => {
                document.querySelector('[data-panel="panelDomain"]')?.click();
              });

              function renderMembers() {
                const wrap = document.getElementById("membersList");
                if (!wrap) return;
                wrap.textContent = "";
                if (users.length === 0) {
                  const p = document.createElement("p");
                  p.style.color = "var(--text-muted)";
                  p.textContent = "Henüz kayıtlı kullanıcı yok.";
                  wrap.appendChild(p);
                  return;
                }
                users.forEach(u => {
                  const row = document.createElement("div");
                  row.className = "member-row";
                  const left = document.createElement("div");
                  const nm = document.createElement("div");
                  nm.style.fontWeight = "700";
                  nm.textContent = u.name;
                  const em = document.createElement("div");
                  em.style.fontSize = "12px";
                  em.style.color = "var(--text-muted)";
                  em.textContent = u.email + " • " + (u.role || "Üye");
                  left.appendChild(nm); left.appendChild(em);
                  const badge = document.createElement("span");
                  badge.className = "status-pill mono";
                  badge.textContent = u.domain ? u.domain : "Domain yok";
                  row.appendChild(left); row.appendChild(badge);
                  wrap.appendChild(row);
                });
              }

              function renderApp() {
                const user = getCurrentUser();
                const authView = document.getElementById("adminAuthView");
                const appView = document.getElementById("adminAppView");
                if (!user) {
                  authView.style.display = "block";
                  appView.style.display = "none";
                  return;
                }
                authView.style.display = "none";
                appView.style.display = "block";
                document.getElementById("activeUserName").textContent = user.name;
                document.getElementById("activeUserRole").textContent = user.role || "Üye";
                document.getElementById("ovBrand").textContent = stateCfg.brandName || "";
                const activeDom = user.domain || stateCfg.customDomain || "Henüz bağlı değil";
                document.getElementById("ovDomain").textContent = activeDom;
                document.getElementById("ovMembers").textContent = String(users.length);
                document.getElementById("domainInput").value = user.domain || stateCfg.customDomain || "";

                document.getElementById("edBrand").value = stateCfg.brandName || "";
                document.getElementById("edTagline").value = stateCfg.tagline || "";
                document.getElementById("edHeroTitle").value = (stateCfg.home && stateCfg.home.title) || "";
                document.getElementById("edHeroSub").value = (stateCfg.home && stateCfg.home.subtitle) || "";
                document.getElementById("edContactEmail").value = (stateCfg.contact && stateCfg.contact.contactEmail) || "";
                document.getElementById("edFooter").value = stateCfg.footerText || "";
                document.querySelectorAll(".swatch-btn").forEach(b => {
                  b.classList.toggle("active", (b.getAttribute("data-hex") || "").toLowerCase() === (stateCfg.accentHex || "").toLowerCase());
                });
                renderMembers();
              }

              // Domain save
              document.getElementById("saveDomainBtn")?.addEventListener("click", () => {
                const user = getCurrentUser();
                if (!user) return;
                const d = cleanDomain(document.getElementById("domainInput").value);
                if (!isValidDomain(d)) {
                  return showAlert("domainAlert", "Lütfen geçerli bir domain girin (örn. markam.com veya www.markam.com).", false);
                }
                user.domain = d;
                saveUsers();
                stateCfg.customDomain = d;
                saveCfg();
                renderApp();
                showAlert("domainAlert", "Domain kaydedildi: " + d + " — Şimdi DNS kayıtlarını ekleyin veya GitHub'a canlı bağlayın.", true);
              });

              document.getElementById("downloadCnameBtn")?.addEventListener("click", () => {
                const d = cleanDomain(document.getElementById("domainInput").value);
                if (!isValidDomain(d)) return showAlert("domainAlert", "İndirmek için geçerli bir domain girin.", false);
                const blob = new Blob([d + "\n"], { type: "text/plain" });
                const a = document.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = "CNAME";
                a.click();
                URL.revokeObjectURL(a.href);
                showAlert("domainAlert", "CNAME dosyası indirildi. GitHub deponuzun ana dizinine ekleyebilirsiniz.", true);
              });

              // Content editor save
              document.querySelectorAll(".swatch-btn").forEach(btn => {
                btn.addEventListener("click", () => {
                  stateCfg.accentHex = btn.getAttribute("data-hex") || "#6366F1";
                  document.querySelectorAll(".swatch-btn").forEach(b => b.classList.toggle("active", b === btn));
                });
              });

              document.getElementById("saveContentBtn")?.addEventListener("click", () => {
                stateCfg.brandName = document.getElementById("edBrand").value.trim() || stateCfg.brandName;
                stateCfg.tagline = document.getElementById("edTagline").value.trim();
                stateCfg.footerText = document.getElementById("edFooter").value.trim();
                stateCfg.home = Object.assign({}, stateCfg.home, {
                  title: document.getElementById("edHeroTitle").value.trim(),
                  subtitle: document.getElementById("edHeroSub").value.trim()
                });
                stateCfg.contact = Object.assign({}, stateCfg.contact, {
                  contactEmail: document.getElementById("edContactEmail").value.trim()
                });
                saveCfg();
                renderApp();
                showAlert("contentAlert", "İçerik ve tema değişiklikleri kaydedildi! Sitenizde anında görünecektir.", true);
              });

              // Export backup
              document.getElementById("exportJsonBtn")?.addEventListener("click", () => {
                const payload = { siteConfig: stateCfg, users: users.map(u => ({ name: u.name, email: u.email, role: u.role, domain: u.domain })) };
                const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
                const a = document.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = "site-yedek.json";
                a.click();
                URL.revokeObjectURL(a.href);
              });

              // GitHub API Live Push (CNAME + site-config.json + Pages cname)
              async function pushToGitHub(targetAlertId) {
                const repoRaw = document.getElementById("ghRepoInput").value.trim();
                const tokField = document.getElementById("ghTokenInput").value.trim();
                if (tokField) memoryToken = tokField;
                if (!repoRaw.includes("/") || !memoryToken) {
                  document.querySelector('[data-panel="panelGitHub"]')?.click();
                  return showAlert("ghAlert", "Önce GitHub depo (kullanici/depo) ve Token bilgisini girin.", false);
                }
                const [owner, repo] = repoRaw.split("/").map(s => s.trim());
                const headers = {
                  "Authorization": "Bearer " + memoryToken,
                  "Accept": "application/vnd.github+json",
                  "Content-Type": "application/json"
                };
                const base = "https://api.github.com/repos/" + encodeURIComponent(owner) + "/" + encodeURIComponent(repo);

                async function upsert(path, content, msg) {
                  let sha = null;
                  const g = await fetch(base + "/contents/" + path, { headers });
                  if (g.ok) { const j = await g.json(); sha = j.sha || null; }
                  const body = { message: msg, content: btoa(unescape(encodeURIComponent(content))), branch: "main" };
                  if (sha) body.sha = sha;
                  const p = await fetch(base + "/contents/" + path, { method: "PUT", headers, body: JSON.stringify(body) });
                  if (!p.ok) throw new Error(path + " yüklenemedi (" + p.status + ")");
                }

                try {
                  showAlert(targetAlertId, "GitHub'a bağlanılıyor ve dosyalar güncelleniyor...", true);
                  const d = cleanDomain(document.getElementById("domainInput").value || stateCfg.customDomain);
                  if (d && isValidDomain(d)) {
                    stateCfg.customDomain = d;
                    await upsert("CNAME", d + "\n", "SiteKur Admin: CNAME domain bağlandı");
                    await fetch(base + "/pages", { method: "PUT", headers, body: JSON.stringify({ cname: d, source: { branch: "main", path: "/" } }) });
                  }
                  await upsert("site-config.json", JSON.stringify(stateCfg, null, 2), "SiteKur Admin: site-config.json güncellendi");
                  saveCfg();
                  document.getElementById("dnsCnameTarget").textContent = owner + ".github.io";
                  showAlert(targetAlertId, "Başarılı! Domain ve site ayarları GitHub Pages deposuna işlendi.", true);
                } catch (err) {
                  showAlert(targetAlertId, "Hata: " + (err.message || err), false);
                }
              }

              document.getElementById("ghPushConfigBtn")?.addEventListener("click", () => pushToGitHub("ghAlert"));
              document.getElementById("pushDomainGhBtn")?.addEventListener("click", () => pushToGitHub("domainAlert"));

              renderApp();
            })();