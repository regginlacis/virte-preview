(() => {
  const offer = {"seconds":3,"ends":"2027-01-31T23:59:59+02:00","now":{"big":"2600 €","title":"Kanalizācijas komplekts par 2026. gada cenu līdz 31. janvārim","button":"Rezervēt komplektu","about":"Komplekts par 2026. gada cenu, līgums līdz 31.01.2027."},"kits":[{"model":"BioVRT-3N","people":"2–4 cilvēkiem","price":"2600 €","facts":[["Attīra dienā","600 l"],["Tilpums","1,5 m³"],["Iekārtas diametrs","1,27 m"],["Nosēdakas diametrs","50 cm"]]},{"model":"BioVRT-5N","people":"4–6 cilvēkiem","price":"3090 €","facts":[["Attīra dienā","1000 l"],["Tilpums","2,1 m³"],["Iekārtas diametrs","1,5 m"],["Nosēdakas diametrs","60 cm"]]}],"after":{"big":"0 €","title":"Bezmaksas konsultācija: kura iekārta der tavai mājai","button":"Saņemt konsultāciju","about":"Uznirstošais logs: bezmaksas konsultācija"}};
  const box = document.querySelector(".offer"), q = (s) => box.querySelector(s);
  const left = Math.ceil((new Date(offer.ends) - Date.now()) / 864e5);
  if (left <= 0) {
    box.classList.add("is-later");
    q(".offer-big").textContent = offer.after.big;
    q("h2").textContent = offer.after.title;
    q("[type=submit]").textContent = offer.after.button;
    q("[name=piedavajums]").value = offer.after.about;
    document.querySelectorAll("[data-later]").forEach((p) => { p.textContent = p.dataset.later; });
    q(".offer-kits").disabled = true;
    document.querySelectorAll("[data-until]").forEach((p) => p.remove());
  } else {
    q(".offer-days").textContent = left === 1 ? "Šodien pēdējā diena" : left <= 10 ? "Atlikušas " + left + " dienas" : "";
    q(".offer-days").hidden = left > 10;
  }
  // The kit photo names a part when the mouse is over it. On a phone a tap does the same.
  const kit = document.querySelector(".kit-photo"), name = (n) => kit.querySelectorAll("[data-part]").forEach((p) => p.classList.toggle("is-on", p.dataset.part === n));
  const part = (e) => e.target.closest("[data-part]")?.dataset.part;
  kit.addEventListener("pointerover", (e) => { if (e.pointerType === "mouse") name(part(e)); });
  kit.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") name(); });
  kit.addEventListener("click", (e) => name(part(e)));
  kit.addEventListener("focusin", (e) => name(part(e)));
  if (matchMedia("(hover: none)").matches) name("0");
  const seen = { get: () => { try { return Number(localStorage.getItem("offer")); } catch { return 0; } }, set: () => { try { localStorage.setItem("offer", Date.now()); } catch {} } };
  let sent = false, opened = false;
  document.querySelectorAll("[data-offer]").forEach((b) => b.addEventListener("click", () => {
    const kit = box.querySelector("#o-kit-" + b.dataset.offer);
    if (kit) kit.checked = true;
    box.showModal();
  }));
  // After closing, a small button stays so the visitor can open the offer again. It steps aside
  // where it would cover a form or the kit prices, and is gone once a number has been left.
  const tab = document.querySelector(".offer-tab"), clear = [".quiz", ".enquire .enquiry", ".plan-row"].map((s) => document.querySelector(s)).filter(Boolean);
  let left_number = false, waiting = false;
  if (left <= 0) tab.textContent = "Bezmaksas konsultācija";
  const settle = () => { waiting = false; if (tab.hidden) return; const a = tab.getBoundingClientRect();
    tab.classList.toggle("is-away", clear.some((f) => { const b = f.getBoundingClientRect(); return b.top < a.bottom + 4 && b.bottom > a.top - 4 && b.left < a.right && b.right > a.left; })); };
  const soon = () => { if (!waiting) { waiting = true; requestAnimationFrame(settle); } };
  const keep = () => { if (left_number) return; tab.hidden = false; settle(); };
  tab.addEventListener("click", () => box.showModal());
  addEventListener("scroll", soon, { passive: true }); addEventListener("resize", soon);
  addEventListener("lead", () => { left_number = true; tab.hidden = true; });
  box.addEventListener("close", () => { seen.set(); keep(); });
  if (Date.now() - seen.get() < 3 * 864e5) keep();
  box.addEventListener("click", (e) => { if (e.target === box || e.target.closest("[data-close]")) box.close(); });
  // The two questions. The answer follows what VIRTE itself advises: a septic tank is enough where
  // the ground takes water well, clay needs the biological unit, and the kit with its drain field only suits ground that takes water.
  const quiz = document.querySelector(".quiz"), steps = [...quiz.querySelectorAll("[data-step]")], set = (n, v) => { quiz.elements[n].value = v; };
  const go = (i) => { steps.forEach((s, n) => { s.hidden = n !== i; }); steps[i].querySelector(".ask").focus({ preventScroll: true });
    const top = quiz.getBoundingClientRect().top; if (top < 70 || quiz.getBoundingClientRect().bottom > innerHeight) quiz.scrollIntoView({ block: "center" }); };
  const answer = () => {
    const people = quiz.elements.cilveki.value, soil = quiz.elements.zeme.value, on = left > 0;
    const n = people === "2–4" ? 0 : 1, unit = ["no 1840 €", "no 2220 €"][n], price = on ? offer.kits[n].price : unit;
    const kit = on ? "Ar PVN un piegādi." : "Pati iekārta, ar PVN.";
    if (people === "7+") return ["Tev vajag lielāku iekārtu", "", "Cenu pateiksim pa tālruni."];
    if (soil.startsWith("Smilts")) return [on ? "Tev der mūsu komplekts" : "Tev der bioloģiskā iekārta", price, kit + " Attīrītais ūdens iesūcas tavā pagalmā."];
    if (soil.startsWith("Māls")) return ["Tev der bioloģiskā iekārta", unit, "Pati iekārta, ar PVN. Kur novadīt ūdeni, izrunāsim zvanā."];
    return ["Tavas mājas izmēram", price, kit + " Zemi izrunāsim zvanā."];
  };
  quiz.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || b.type === "submit") return;
    opened = true;
    const i = steps.findIndex((s) => s.contains(b));
    if (b.matches(".back")) return go(i === 2 && quiz.elements.cilveki.value === "7+" ? 0 : i - 1);
    set(b.dataset.name, b.dataset.value);
    if (i === 0 && b.dataset.value !== "7+") return go(1);
    if (i === 0) set("zeme", "");
    const [title, cost, why] = answer(), last = steps[2];
    last.querySelector(".ask").textContent = title; last.querySelector(".cost").textContent = cost; last.querySelector(".why").textContent = why;
    const people = quiz.elements.cilveki.value, soil = quiz.elements.zeme.value, yard = last.querySelector(".yard");
    yard.dataset.ground = people === "7+" ? "plain" : soil.startsWith("Smilts") ? "sand" : soil.startsWith("Māls") ? "clay" : "plain";
    yard.dataset.size = people === "2–4" ? "s" : people === "4–6" ? "m" : "l";
    yard.setAttribute("aria-label", yard.dataset.ground === "sand" ? "Zīmējums: māja, iekārta zem zāles, un ūdens iesūcas zemē" : "Zīmējums: māja un iekārta zem zāles, ūdens novadīšana vēl jāizrunā");
    // The kit that fits the answers is marked further down. Clay or 7+ people: none of them.
    const fits = people === "7+" || soil.startsWith("Māls") ? -1 : people === "2–4" ? 0 : 1;
    document.querySelectorAll(".plan").forEach((p, n) => { p.classList.toggle("is-yours", n === fits); p.querySelector(".yours").hidden = n !== fits; });
    set("atbilde", title + (cost ? ", " + cost : ""));
    go(2);
  });
  new ResizeObserver(soon).observe(quiz);
  // The bottom bar rests while a form is already on the screen.
  const bar = document.querySelector(".phone-bar"), shown = new Set();
  const watch = new IntersectionObserver((list) => { list.forEach((x) => shown[x.isIntersecting ? "add" : "delete"](x.target)); bar.classList.toggle("is-away", shown.size > 0); soon(); }, { rootMargin: "0px 0px -80px" });
  [quiz, document.querySelector(".enquire .enquiry")].forEach((f) => watch.observe(f));
  // The preview on this computer shows it on every load. Real visitors get it once in three days.
  const force = location.protocol === "file:" || location.port === "8752" || new URLSearchParams(location.search).has("piedavajums");
  if (!force && Date.now() - seen.get() < 3 * 864e5) return;
  // Never interrupts somebody who is already writing or has the menu open.
  const busy = () => document.body.classList.contains("menu-open") || document.activeElement?.closest("form");
  document.addEventListener("click", (e) => { if (e.target.closest("[data-offer]")) opened = true; });
  addEventListener("lead", () => { sent = true; seen.set(); });
  const open = () => { if (sent || box.open || opened) return; if (busy()) return setTimeout(open, 5000); box.showModal(); };
  setTimeout(open, offer.seconds * 1000);
})();
