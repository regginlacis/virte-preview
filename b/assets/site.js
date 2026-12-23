const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const online = location.protocol.startsWith("http");
const sendTo = "", sendKey = "";
const preview = !sendTo || !online || (["localhost", "127.0.0.1"].includes(location.hostname) && !sendTo.startsWith("http://localhost"));
// Which advert or page the visitor came from. It is read from the address, nothing is stored.
function cameFrom() {
  const asked = new URLSearchParams(location.search), named = ["utm_source", "utm_medium", "utm_campaign"].map((k) => asked.get(k)).filter(Boolean).join(" / ");
  if (named) return named;
  if (asked.has("gclid")) return "Google reklāma";
  if (asked.has("fbclid")) return "Facebook vai Instagram";
  try { return new URL(document.referrer).hostname; } catch { return "Tieši"; }
}
// Sends one enquiry. A broken connection or a busy server gets a second try; a refusal does not.
async function send(form) {
  const v = (n) => form.elements[n]?.value.trim() || "", phone = "+371 " + v("phone").replace(/\D/g, "");
  const body = new URLSearchParams({ "Vārds": v("name"), "Telefons": phone, "Komplekts": v("komplekts"), "Piedāvājums": v("piedavajums"), "Avots": cameFrom(), "Lapa": location.origin + location.pathname });
  if (sendKey) { body.set("access_key", sendKey); body.set("from_name", "VIRTE lapa"); body.set("subject", "Jauns pieteikums: " + v("name") + ", " + phone); }
  for (let turn = 1; ; turn++) {
    let answer, status = 0;
    try {
      const response = await fetch(sendTo, { method: "POST", headers: { Accept: "application/json" }, body, signal: AbortSignal.timeout?.(15000) });
      status = response.status;
      answer = await response.json();
      if (response.ok && (answer.success === true || answer.ok === true)) return;
    } catch {}
    if (turn === 2 || (status >= 400 && status < 500) || answer?.success === false) throw new Error("Form returned " + status);
    await new Promise((r) => setTimeout(r, 1500));
  }
}

// Menu
const menuButton = one(".menu-button");
function setMenu(open) {
  menuButton.setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("menu-open", open);
}
if (menuButton) {
  menuButton.addEventListener("click", () => setMenu(menuButton.getAttribute("aria-expanded") !== "true"));
  one(".site-nav").addEventListener("click", (event) => event.target.closest("a") && setMenu(false));
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !document.body.classList.contains("menu-open")) return;
    setMenu(false);
    menuButton.focus();
  });
}

// The phone bar steps aside while a form is on screen.
const bar = one(".phone-bar");
const enquiry = one("#enquire");
if (bar && enquiry) {
  new IntersectionObserver(([entry]) => { bar.hidden = entry.isIntersecting; }).observe(enquiry);
}

// A moving row loops over a second, hidden copy of itself.
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
all("[data-moving]").forEach((track) => {
  if (still || track.children[0].children.length < 4) return;
  const copy = track.children[0].cloneNode(true);
  copy.setAttribute("aria-hidden", "true");
  all("a", copy).forEach((link) => { link.tabIndex = -1; });
  track.append(copy);
  track.classList.add("is-moving");
});

// YouTube loads only when somebody presses play.
all("a[data-video]").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (!online || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    const player = document.createElement("iframe");
    player.src = `https://www.youtube-nocookie.com/embed/${link.dataset.video}?autoplay=1&rel=0`;
    player.title = link.getAttribute("aria-label");
    player.allow = "autoplay; encrypted-media; fullscreen";
    link.replaceWith(player);
    player.focus();
  });
});

// Booking calendar loads when it is nearly on screen.
all("[data-calendar]").forEach((place) => {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    const frame = document.createElement("iframe");
    frame.src = place.dataset.calendar;
    frame.title = place.dataset.title;
    frame.addEventListener("load", () => one("[role=status]", place)?.remove());
    place.append(frame);
  }, { rootMargin: "400px" });
  observer.observe(place);
});

// Product groups
all(".filters").forEach((filters) => {
  const items = all("[data-group]", filters.parentElement);
  filters.addEventListener("click", (event) => {
    const chosen = event.target.closest("button");
    if (!chosen) return;
    all("button", filters).forEach((button) => button.setAttribute("aria-pressed", String(button === chosen)));
    items.forEach((item) => { item.hidden = chosen.value !== "" && item.dataset.group !== chosen.value; });
  });
});

// What the visitor was looking at travels with the enquiry.
const about = one("[name=about]");
const aboutLine = one(".about-line");
function carry(text) {
  if (!about) return;
  about.value = text;
  aboutLine.textContent = text;
  aboutLine.hidden = !text;
}
document.addEventListener("click", (event) => {
  const link = event.target.closest("[data-about]");
  if (!link) return;
  if (about) carry(link.dataset.about);
  else if (link.dataset.about) link.href = `index.html?about=${encodeURIComponent(link.dataset.about)}#enquire`;
});
const asked = new URLSearchParams(location.search).get("about");
if (asked) carry(asked.slice(0, 200));

// Calculator. The formulas are written into calculators.js by the builder.
all("[data-calculator]").forEach((form) => {
  const formula = window.calculators[form.dataset.calculator];
  const fields = all("input, select", form);
  const output = one("output", form);
  const format = new Intl.NumberFormat(document.documentElement.lang, form.dataset.currency
    ? { style: "currency", currency: form.dataset.currency, maximumFractionDigits: 0 }
    : { maximumFractionDigits: 1 });
  const link = one("a", form);
  const show = () => {
    const valid = fields.every((field) => field.checkValidity());
    const values = Object.fromEntries(fields.map((field) => [field.name, Number(field.value)]));
    const numbers = valid ? formula(values) : [];
    const ready = valid && numbers.every(Number.isFinite);
    output.textContent = ready ? numbers.map((number) => format.format(number)).join(" – ") : form.dataset.invalid;
    output.classList.toggle("is-invalid", !ready);
    const inputs = fields.map((field) => `${field.labels[0].textContent.trim()}: ${field.selectedOptions?.[0].textContent ?? field.value}`);
    link.dataset.about = ready ? `${inputs.join(", ")}. ${form.dataset.answer} ${output.textContent}` : "";
  };
  form.addEventListener("input", show);
  form.addEventListener("submit", (event) => event.preventDefault());
  show();
});

// Enquiry form
all("form.enquiry").forEach((form) => {
  form.noValidate = true;
  const required = all("[required]", form);
  const submit = one("[type=submit]", form);
  const status = one("[role=status]", form);
  const label = submit.textContent;
  const check = (field) => {
    const valid = field.value.trim() !== "" && field.checkValidity();
    field.setAttribute("aria-invalid", String(!valid));
    document.getElementById(field.getAttribute("aria-describedby")).hidden = valid;
    return valid;
  };
  required.forEach((field) => field.addEventListener("input", () => field.hasAttribute("aria-invalid") && check(field)));
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const invalid = required.filter((field) => !check(field));
    if (invalid.length) return invalid[0].focus();
    if (preview) {
      status.textContent = form.dataset.preview;
      return;
    }
    one("[name=page]", form).value = location.href;
    if (submit.disabled) return;
    submit.disabled = true;
    submit.textContent = form.dataset.sending;
    status.textContent = "";
    try {
      await send(form);
      form.classList.add("is-sent");
      status.textContent = form.dataset.sent;
      dispatchEvent(new CustomEvent("lead", { detail: { form: form.name } }));
    } catch {
      const call = document.createElement("a");
      call.href = "tel:+37129620679"; call.textContent = "29 620 679";
      status.replaceChildren(form.dataset.failed + " ", call, ".");
      submit.disabled = false;
      submit.textContent = label;
    }
  });
});
