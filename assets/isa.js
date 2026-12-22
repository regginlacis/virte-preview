(() => {
  const box = document.querySelector(".ask"), q = (s) => box.querySelector(s), phone = q("#a-phone"), error = q("#a-phone-error");
  const step = (n) => { q(".ask-1").hidden = n !== 1; q(".ask-2").hidden = n !== 2; box.setAttribute("aria-labelledby", "ask-title"); (n === 1 ? phone : q(".ask-2 h2")).focus(); };
  document.querySelectorAll("[data-open]").forEach((b) => b.addEventListener("click", () => { box.showModal(); step(1); }));
  q("[data-close]").addEventListener("click", () => box.close());
  box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
  const next = () => { const ok = phone.value.trim() !== "" && phone.checkValidity(); phone.setAttribute("aria-invalid", String(!ok)); error.hidden = ok; ok ? step(2) : phone.focus(); };
  q("[data-next]").addEventListener("click", next);
  q("[data-back]").addEventListener("click", () => step(1));
  phone.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); next(); } });
  // After the offer ends the old price is not shown any more.
  if (Date.now() > new Date("2027-01-31T23:59:59+02:00")) {
    document.querySelectorAll("[data-price]").forEach((p) => p.remove());
    document.querySelector(".isa-lead").textContent = "Iekārta, caurules un piegāde. Cenu pateiksim pa tālruni.";
    box.querySelectorAll("[name=komplekts]").forEach((r) => { r.value = r.value.replace(/, \d+ €$/, ""); });
  }
})();
