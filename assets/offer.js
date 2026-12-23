(() => {
  const offer = {"wait":{"kit":2,"prices":4,"latest":15},"ends":"2027-01-31T23:59:59+02:00","now":{"big":"2600 €","title":"Paspēj par 2026. gada cenu","button":"Rezervēt komplektu","about":"Komplekts par 2026. gada cenu, līgums līdz 31.01.2027."},"kits":[{"model":"BioVRT-3N","wide":"1,27 m","name":"Mazais komplekts","price":"2600 €","facts":[["Attīra dienā","600 l"]]},{"model":"BioVRT-5N","wide":"1,5 m","name":"Lielais komplekts","price":"3090 €","facts":[["Attīra dienā","1000 l"]]}],"after":{"title":"Bezmaksas konsultācija: kura iekārta der tavai mājai","button":"Saņemt konsultāciju","about":"Uznirstošais logs: bezmaksas konsultācija"}};
  const box = document.querySelector(".offer"), q = (s) => box.querySelector(s);
  const left = Math.ceil((new Date(offer.ends) - Date.now()) / 864e5);
  if (left <= 0) {
    q(".offer-big").hidden = true;
    q("h2").textContent = offer.after.title;
    q("[type=submit]").textContent = offer.after.button;
    q("[name=piedavajums]").value = offer.after.about;
    document.querySelectorAll("[data-later]").forEach((p) => { p.textContent = p.dataset.later; p.removeAttribute("aria-label"); });
    document.querySelectorAll("[data-until]").forEach((p) => p.remove());
  } else {
    q(".offer-days").textContent = left === 1 ? "Šodien pēdējā diena" : "Vēl " + left + (left % 10 === 1 && left % 100 !== 11 ? " diena" : " dienas");
    q(".offer-days").hidden = false;
  }
  // The kit photo names a part when the mouse is over it. On a phone a tap does the same.
  const kit = document.querySelector("section.kit"), name = (n) => kit.querySelectorAll("[data-part]").forEach((p) => p.classList.toggle("is-on", p.dataset.part === n));
  const part = (e) => e.target.closest("[data-part]")?.dataset.part;
  kit.addEventListener("pointerover", (e) => { if (e.pointerType === "mouse") name(part(e)); });
  kit.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") name(); });
  kit.addEventListener("click", (e) => name(part(e)));
  kit.addEventListener("focusin", (e) => name(part(e)));
  if (matchMedia("(hover: none)").matches) name("0");
  const seen = { get: () => { try { return Number(localStorage.getItem("offer")); } catch { return 0; } }, set: () => { try { localStorage.setItem("offer", Date.now()); } catch {} } };
  // A price card names its kit in the pop-up, so there is nothing to choose there.
  const kits = offer.kits, title = q("h2"), big = q(".offer-big"), start = { title: title.innerHTML, big: big.innerHTML };
  const pick = (n) => { const k = kits[n]; q("[name=komplekts]").value = k ? k.name + ", " + k.model + (left > 0 ? ", " + k.price : "") : "Nav izvēlēts";
    if (left <= 0) return; big.innerHTML = k ? k.price.replace(" ", "&nbsp;") : start.big; title.innerHTML = k ? k.name + " par 2026.&nbsp;gada cenu" : start.title; };
  let sent = false, opened = false;
  document.querySelectorAll("[data-offer]").forEach((b) => b.addEventListener("click", () => {
    pick(b.dataset.offer);
    box.showModal();
  }));
  // A tap made before this file had loaded was kept by the small script in the head: answer it now.
  window.offerReady = true;
  // The tanks sink into the ground as the page is scrolled. Browsers with scroll timelines do it in css alone; the rest get the same position from here.
  const ground = document.querySelector(".ground");
  if (!CSS.supports("animation-timeline: view()") && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const sink = () => ground.style.setProperty("--sunk", Math.min(1, Math.max(0, ((innerHeight - ground.getBoundingClientRect().top) / innerHeight - .1) / .5)));
    ground.classList.add("by-hand"); sink(); addEventListener("scroll", sink, { passive: true }); addEventListener("resize", sink);
  }
  if (window.early) setTimeout(() => window.early.click());
  // A sent form opens the thank-you over the page and the address becomes paldies.html, so ads can count it there.
  // Reloading that address shows the same thank-you as a page. The name and number stay in this tab, never in the address.
  const done = document.querySelector(".done"), online = location.protocol.startsWith("http") && !document.documentElement.dataset.single, was = document.title;
  let water;
  const fetchWater = () => water ||= window.udens ? Promise.resolve() : new Promise((r) => { const s = document.createElement("script"); s.onload = s.onerror = r; s.src = "assets/udens.js"; document.head.append(s); });
  new MutationObserver(() => box.open && fetchWater()).observe(box, { attributeFilter: ["open"] });
  function thank() {
    sent = true; window.paldies(done); box.close(); done.showModal();
    fetchWater().then(() => window.udens?.(done.querySelector(".water")));
    if (online) { history.pushState({ paldies: 1 }, "", "paldies.html"); document.title = "Paldies | VIRTE Tehnoloģijas"; }
    dispatchEvent(new Event("paldies"));
  }
  done.addEventListener("click", (e) => { if (e.target === done || e.target.closest("[data-close]")) done.close(); });
  done.addEventListener("close", () => { document.title = was; if (history.state?.paldies) history.back(); });
  addEventListener("popstate", () => { if (done.open && !history.state?.paldies) done.close(); });
  document.querySelectorAll("form.enquiry").forEach((form) => {
    const status = form.querySelector("[role=status]"), send = form.querySelector("[type=submit]"), says = send.textContent;
    new MutationObserver(() => {
      if (![form.dataset.preview, form.dataset.sent].includes(status.textContent)) return;
      const v = (n) => form.elements[n]?.value?.trim() || "", kit = kits.find((k) => v("komplekts").includes(k.model));
      const said = { name: v("name"), phone: v("phone"), kit: kit ? { name: kit.name, model: kit.model, price: kit.price } : null, test: status.textContent === form.dataset.preview };
      window.said = said;
      try { sessionStorage.setItem("paldies", JSON.stringify(said)); } catch {}
      form.reset(); form.classList.remove("is-sent"); send.disabled = false; send.textContent = says; status.textContent = "";
      thank();
    }).observe(status, { childList: true });
  });
  // Once the price buttons have gone past, one way to reserve always stays on the screen: a bar at the bottom
  // of a phone, a button in the corner of wider screens (after the offer has been closed). It rests on the footer.
  const tab = document.querySelector(".offer-tab"), bar = document.querySelector(".phone-bar"), foot = document.querySelector(".site-footer"), sign = document.querySelector(".factory figcaption");
  const prices = document.querySelector(".pit .button") || document.querySelector(".pits");
  let left_number = false, waiting = false;
  if (left <= 0) tab.textContent = "Bezmaksas konsultācija";
  const settle = () => { waiting = false; const away = prices.getBoundingClientRect().bottom > 0;
    bar.classList.toggle("is-away", away);
    tab.style.marginBottom = Math.max(0, innerHeight - foot.getBoundingClientRect().top) / (parseFloat(getComputedStyle(tab).zoom) || 1) + "px";
    const a = tab.getBoundingClientRect(), b = sign.getBoundingClientRect(), over = b.right > a.left && b.left < a.right && b.top < a.bottom + 6 && b.bottom > a.top - 6;
    tab.classList.toggle("is-away", away || over); };
  const soon = () => { if (!waiting) { waiting = true; requestAnimationFrame(settle); } };
  const keep = () => { if (left_number) return; tab.hidden = false; settle(); };
  tab.addEventListener("click", () => { pick(); box.showModal(); });
  addEventListener("scroll", soon, { passive: true }); addEventListener("resize", soon);
  addEventListener("lead", () => { left_number = true; tab.hidden = true; });
  box.addEventListener("close", () => { seen.set(); keep(); });
  if (Date.now() - seen.get() < 3 * 864e5) keep();
  box.addEventListener("click", (e) => { if (e.target === box || e.target.closest("[data-close]")) box.close(); });
  settle();
  bar.querySelector(".book").addEventListener("click", (e) => { e.preventDefault(); document.querySelector(".go [data-offer]").click(); });
  // The previews (this computer and the github.io link) show it on every load. Real visitors get it once in three days.
  const force = location.protocol === "file:" || ["8752", "8753"].includes(location.port) || location.hostname.endsWith(".github.io") || new URLSearchParams(location.search).has("piedavajums");
  if (!force && Date.now() - seen.get() < 3 * 864e5) return;
  // Never interrupts somebody who is already writing or has the menu open.
  const busy = () => document.body.classList.contains("menu-open") || document.activeElement?.closest("form");
  document.addEventListener("click", (e) => { if (e.target.closest("[data-offer]")) opened = true; });
  addEventListener("lead", () => { sent = true; seen.set(); });
  const open = () => { if (sent || box.open || done.open || opened) return; if (busy()) return setTimeout(open, 5000); box.showModal(); };
  // First the page, then the question: time counts only while the kit or the prices are on the screen.
  const looked = { kit: 0, prices: 0, latest: 0 }, places = { kit: document.querySelector(".kit-photo"), prices: document.querySelector(".pits") };
  const inView = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return Math.min(r.bottom, innerHeight) - Math.max(r.top, 0) > Math.min(r.height, innerHeight) * .5; };
  // Never in the middle of scrolling: it waits until the page has stood still for a moment.
  let moved = 0;
  addEventListener("scroll", () => { moved = performance.now(); }, { passive: true });
  const clock = setInterval(() => {
    if (document.hidden || box.open || done.open) return;
    looked.latest += .25;
    for (const k in places) if (inView(places[k])) looked[k] += .25;
    if (performance.now() - moved > 700 && Object.keys(looked).some((k) => looked[k] >= offer.wait[k])) { clearInterval(clock); open(); }
  }, 250);
})();
