(() => {
  // Exactly 8 digits, first one 2 or 6. A pasted or autofilled +371 is taken off.
  function read(text) {
    let digits = text.replace(/\D/g, "");
    if (/^\s*(\+|00)/.test(text) || digits.length > 8) digits = digits.replace(/^(00)?371/, "");
    digits = digits.slice(0, 8);
    const valid = /^[26]\d{7}$/.test(digits) && !/^(\d)\1+$/.test(digits);
    return { shown: digits.replace(/^(\d{2})(\d{1,3})?(\d{1,3})?$/, (m, a, b, c) => [a, b, c].filter(Boolean).join(" ")), valid };
  }
  document.querySelectorAll("input[type=tel]").forEach((field) => {
    const update = () => {
      const before = field.value.slice(0, field.selectionStart).replace(/\D/g, "").length;
      const { shown, valid } = read(field.value);
      const atEnd = field.selectionStart === field.value.length;
      if (shown !== field.value) {
        field.value = shown;
        let place = shown.length;
        if (!atEnd) for (let i = 0, n = 0; i <= shown.length; i++) { if (n >= before) { place = i; break; } if (/\d/.test(shown[i])) n++; }
        if (document.activeElement === field) field.setSelectionRange(place, place);
      }
      field.setCustomValidity(valid || !field.value ? "" : "x");
    };
    field.addEventListener("input", update);
    update();
  });
})();
