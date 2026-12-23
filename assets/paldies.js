window.paldies = (root) => {
  const one = (s) => root.querySelector(s);
  let d = window.said; if (!d) try { d = JSON.parse(sessionStorage.getItem("paldies")); } catch {}
  if (!d) return;
  // The first name, the way it is said when speaking to somebody: Jānis, Jāni. Mārtiņš, Mārtiņ.
  let name = (d.name || "").trim().split(/\s+/)[0];
  if (name) name = name[0].toLocaleUpperCase("lv") + name.slice(1);
  if (name.length > 4 && /[^s]is$/.test(name)) name = name.slice(0, -1); else if (/ņš$/.test(name)) name = name.slice(0, -1);
  const intime = Date.now() <= new Date("2027-01-31T23:59:59+02:00");
  one("h1,h2").textContent = (intime ? "Tu paspēji" : "Paldies") + (name ? ", " + name : "") + "!";
  one(".prize").hidden = true;
  if (intime) { one(".prize b").textContent = d.kit ? d.kit.name + " par " + d.kit.price.replace(" ", "\u00a0") : "Komplekts par 2026.\u00a0gada cenu"; one(".prize span").innerHTML = (d.kit ? "2026.&nbsp;gada cena" : "Tā") + " ir tava, ja&nbsp;līgumu noslēdzam līdz 31.&nbsp;janvārim."; one(".prize").hidden = false; }
  if (d.phone) one(".heard").textContent = "Pieteikums ir saņemts. Piezvanīsim*.".replace("*", " uz " + d.phone.replaceAll(" ", "\u00a0"));
  one(".test").textContent = d.test ? "Šis ir priekšskatījums, tāpēc numurs nekur netika nosūtīts." : "";
};
if (document.body.classList.contains("thank")) window.paldies(document);
