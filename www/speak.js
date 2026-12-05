"use strict";

// ---------------------------------------------------------------------------
// صدای کلمه‌ها برای بچه‌ها: روی نقاشی بزنند، اسمش خوانده می‌شود.
// ۱) اگر فایل صدای ضبط‌شده‌ی آن کلمه در audio/kids/ باشد (فهرستش در KIDS_AUDIO)، همان پخش می‌شود؛
// ۲) وگرنه در اپ اندروید با صدای فارسی خود گوشی، در مرورگر با speechSynthesis.
// اگر هیچ‌کدام نباشد، دکمه‌ی صدا اصلاً دیده نمی‌شود.
// ---------------------------------------------------------------------------
const KidsVoice = (() => {
  const plugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Speak;
  const recorded = new Set(typeof KIDS_AUDIO === "string" ? KIDS_AUDIO.split(" ").filter(Boolean) : []);
  let phone = false; // صدای فارسی گوشی یا مرورگر آماده است؟
  let player = null;

  const webVoice = () => (window.speechSynthesis ? speechSynthesis.getVoices().find((v) => /^fa/i.test(v.lang)) : null);
  if (plugin) {
    plugin.status().then((r) => { phone = !!(r && r.ok); document.body.classList.toggle("kw-can-say", can()); }).catch(() => {});
  } else if (window.speechSynthesis) {
    const check = () => { phone = !!webVoice(); document.body.classList.toggle("kw-can-say", can()); };
    check();
    speechSynthesis.addEventListener && speechSynthesis.addEventListener("voiceschanged", check);
  }

  const file = (w) => "audio/kids/" + hashText(w).toString(36) + ".mp3";
  const soundOn = () => !(typeof settings === "object" && settings && settings.sound === false);
  function can(w) {
    return w ? recorded.has(w) || phone : recorded.size > 0 || phone;
  }
  function stop() {
    if (player) { player.pause(); player = null; }
    if (plugin) plugin.stop().catch(() => {});
    else if (window.speechSynthesis) speechSynthesis.cancel();
  }
  function say(w) {
    if (!w || !soundOn() || !can(w)) return false;
    stop();
    if (recorded.has(w)) {
      player = new Audio(file(w));
      player.play().catch(() => {});
      return true;
    }
    if (plugin) {
      plugin.say({ text: w }).catch(() => {});
    } else {
      const u = new SpeechSynthesisUtterance(w);
      u.voice = webVoice();
      u.lang = "fa-IR";
      u.rate = 0.85;
      speechSynthesis.speak(u);
    }
    return true;
  }
  document.body.classList.toggle("kw-can-say", can());
  return { say, stop, can, file };
})();
