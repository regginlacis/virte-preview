(() => {
  const offer = {"wait":{"kit":2,"prices":4,"latest":15},"ends":"2027-01-31T23:59:59+02:00","now":{"big":"2600 €","title":"Kanalizācijas komplekts par 2026. gada cenu","button":"Rezervēt komplektu","about":"Komplekts par 2026. gada cenu, līgums līdz 31.01.2027."},"kits":[{"model":"BioVRT-3N","wide":"1,27 m","name":"Mazais komplekts","price":"2600 €","facts":[["Attīra dienā","600 l"]]},{"model":"BioVRT-5N","wide":"1,5 m","name":"Lielais komplekts","price":"3090 €","facts":[["Attīra dienā","1000 l"]]}],"after":{"big":"0 €","title":"Bezmaksas konsultācija: kura iekārta der tavai mājai","button":"Saņemt konsultāciju","about":"Uznirstošais logs: bezmaksas konsultācija"}};
  const box = document.querySelector(".offer"), q = (s) => box.querySelector(s);
  const left = Math.ceil((new Date(offer.ends) - Date.now()) / 864e5);
  if (left <= 0) {
    box.classList.add("is-later");
    q(".offer-big").textContent = offer.after.big;
    q("h2").textContent = offer.after.title;
    q("[type=submit]").textContent = offer.after.button;
    q("[name=piedavajums]").value = offer.after.about;
    document.querySelectorAll("[data-later]").forEach((p) => { p.textContent = p.dataset.later; });
    document.querySelectorAll("[data-until]").forEach((p) => p.remove());
  } else {
    q(".offer-days").textContent = left === 1 ? "Šodien pēdējā diena" : "Vēl " + left + (left % 10 === 1 && left % 100 !== 11 ? " diena" : " dienas") + ", līdz 31. janvārim";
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
  const pick = (n) => { const k = kits[n]; q("[name=komplekts]").value = k ? k.name + ", " + k.model + ", " + k.price : "Nav izvēlēts";
    if (left <= 0) return; big.innerHTML = k ? k.price : start.big; title.innerHTML = k ? k.name + " par 2026.&nbsp;gada cenu" : start.title; };
  let sent = false, opened = false;
  document.querySelectorAll("[data-offer]").forEach((b) => b.addEventListener("click", () => {
    pick(b.dataset.offer);
    box.showModal();
  }));
  document.querySelectorAll("form.enquiry").forEach((form) => {
    const status = form.querySelector("[role=status]");
    new MutationObserver(() => {
      if (![form.dataset.preview, form.dataset.sent].includes(status.textContent) || form.classList.contains("is-done")) return;
      // A sent form goes to its own page, so ads can count it there. The name and number stay in this tab, never in the address.
      if (!document.documentElement.dataset.single) {
        const v = (n) => form.elements[n]?.value?.trim() || "", kit = kits.find((k) => v("komplekts").includes(k.model));
        try { sessionStorage.setItem("paldies", JSON.stringify({ name: v("name"), phone: v("phone"), kit: left > 0 && kit ? kit.name + ", " + kit.price : "", test: status.textContent === form.dataset.preview ? status.textContent : "" })); } catch {}
        seen.set(); box.close(); form.reset(); status.textContent = "";
        return location.assign("paldies.html");
      }
      const thanks = document.createElement("div"), h = document.createElement("h2"), p = document.createElement("p"), name = form.elements.name?.value?.trim();
      thanks.className = "thanks"; thanks.tabIndex = -1;
      h.textContent = name ? "Paldies, " + name + "!" : "Paldies!"; p.textContent = "Mēs piezvanīsim uz " + form.elements.phone.value + ".";
      thanks.append(h, p); form.prepend(thanks); form.classList.add("is-done"); thanks.focus();
      const no = form.querySelector(".offer-no"); if (no) no.textContent = "Aizvērt";
      if (status.textContent === form.dataset.sent) status.hidden = true;
    }).observe(status, { childList: true });
  });
  // After closing, a small button stays so the visitor can open the offer again. It steps aside
  // where it would cover a form, the kit prices or the footer, and is gone once a number has been left.
  const tab = document.querySelector(".offer-tab"), clear = [".go", ".pits", ".site-footer"].map((s) => document.querySelector(s)).filter(Boolean);
  let left_number = false, waiting = false;
  if (left <= 0) tab.textContent = "Bezmaksas konsultācija";
  const settle = () => { waiting = false; if (tab.hidden) return; const a = tab.getBoundingClientRect();
    tab.classList.toggle("is-away", clear.some((f) => { const b = f.getBoundingClientRect(); return b.top < a.bottom + 4 && b.bottom > a.top - 4 && b.left < a.right && b.right > a.left; })); };
  const soon = () => { if (!waiting) { waiting = true; requestAnimationFrame(settle); } };
  const keep = () => { if (left_number) return; tab.hidden = false; settle(); };
  tab.addEventListener("click", () => { pick(); box.showModal(); });
  addEventListener("scroll", soon, { passive: true }); addEventListener("resize", soon);
  addEventListener("lead", () => { left_number = true; tab.hidden = true; });
  box.addEventListener("close", () => { seen.set(); keep(); });
  if (Date.now() - seen.get() < 3 * 864e5) keep();
  box.addEventListener("click", (e) => { if (e.target === box || e.target.closest("[data-close]")) box.close(); });
  // The bottom bar rests while a form is already on the screen.
  const bar = document.querySelector(".phone-bar"), shown = new Set();
  const watch = new IntersectionObserver((list) => { list.forEach((x) => shown[x.isIntersecting ? "add" : "delete"](x.target)); bar.classList.toggle("is-away", shown.size > 0); soon(); }, { rootMargin: "0px 0px -80px" });
  [".go", ".site-footer"].map((s) => document.querySelector(s)).forEach((f) => watch.observe(f));
  bar.querySelector("a:last-child").addEventListener("click", (e) => { e.preventDefault(); document.querySelector(".go [data-offer]").click(); });
  // The previews (this computer and the github.io link) show it on every load. Real visitors get it once in three days.
  const force = location.protocol === "file:" || ["8752", "8753"].includes(location.port) || location.hostname.endsWith(".github.io") || new URLSearchParams(location.search).has("piedavajums");
  if (!force && Date.now() - seen.get() < 3 * 864e5) return;
  // Never interrupts somebody who is already writing or has the menu open.
  const busy = () => document.body.classList.contains("menu-open") || document.activeElement?.closest("form");
  document.addEventListener("click", (e) => { if (e.target.closest("[data-offer]")) opened = true; });
  addEventListener("lead", () => { sent = true; seen.set(); });
  const open = () => { if (sent || box.open || opened) return; if (busy()) return setTimeout(open, 5000); box.showModal(); };
  // First the page, then the question: time counts only while the kit or the prices are on the screen.
  const looked = { kit: 0, prices: 0, latest: 0 }, places = { kit: document.querySelector(".kit-photo"), prices: document.querySelector(".pits") };
  const inView = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return Math.min(r.bottom, innerHeight) - Math.max(r.top, 0) > Math.min(r.height, innerHeight) * .5; };
  // Never in the middle of scrolling: it waits until the page has stood still for a moment.
  let moved = 0;
  addEventListener("scroll", () => { moved = performance.now(); }, { passive: true });
  const clock = setInterval(() => {
    if (document.hidden || box.open) return;
    looked.latest += .25;
    for (const k in places) if (inView(places[k])) looked[k] += .25;
    if (performance.now() - moved > 700 && Object.keys(looked).some((k) => looked[k] >= offer.wait[k])) { clearInterval(clock); open(); }
  }, 250);
})();
