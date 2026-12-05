"use strict";

// ---------------------------------------------------------------------------
// گزارش هفتگی برای پدر و مادر (پشت سؤال بزرگ‌ترها، از صفحه‌ی «امتحان»)
// از دفترچه‌ی روزانه‌ی kwLog (X().kidsLog) و کارنامه‌های امتحان (X().kidsExams) ساخته می‌شود.
// ---------------------------------------------------------------------------
const KW_DAY_FA = ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"];

function kwWeekData() {
  const log = X().kidsLog || {};
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = nowDate();
    d.setDate(d.getDate() - i);
    const e = log[dateKey(d)] || { n: 0, m: 0, g: {}, w: [] };
    days.push({ date: d, ...e });
  }
  const from = days[0].date;
  from.setHours(0, 0, 0, 0);
  const n = days.reduce((a, d) => a + d.n, 0);
  const m = days.reduce((a, d) => a + d.m, 0);
  const words = [...new Set(days.flatMap((d) => d.w))];
  const games = {};
  days.forEach((d) => Object.entries(d.g).forEach(([g, k]) => (games[g] = (games[g] || 0) + k)));
  const fav = Object.entries(games).sort((a, b) => b[1] - a[1])[0];
  const exams = (Array.isArray(X().kidsExams) ? X().kidsExams : []).filter((r) => r.at >= from.getTime());
  const weak = {};
  exams.forEach((r) => (r.weak || []).forEach((c) => (weak[c] = (weak[c] || 0) + 1)));
  return {
    days, n, m, words, fav: fav ? KW_GAMES.find((g) => g[0] === fav[0]) : null,
    active: days.filter((d) => d.n || d.m).length,
    acc: n + m ? Math.round((n / (n + m)) * 100) : 0,
    exams, weak: Object.keys(weak).sort((a, b) => weak[b] - weak[a]).slice(0, 5),
  };
}

function kwWeekTip(w) {
  if (!w.active) return "این هفته هنوز بازی نکرده. روزی ده دقیقه کافیه تا کلمه‌ها توی ذهنش بمونن.";
  if (w.active <= 2) return "روزهای بیشتری بازی کنه بهتره؛ کم ولی هر روز، از زیاد و یک‌روزه بهتر جواب میده.";
  if (w.weak.length) return `با هم کلمه‌هایی پیدا کنید که «${w.weak.slice(0, 2).join("» و «")}» دارن و بلند بخونید.`;
  if (w.acc < 70) return "اشتباه‌ها زیاده؛ شاید سختی بازی‌ها رو یه پله پایین بیارید (آسون).";
  if (w.acc >= 90 && w.n >= 20) return "خیلی خوب پیش رفته! وقتشه سختی بازی‌ها رو یه پله بالا ببرید.";
  return "عالیه، همین‌طور ادامه بده! بعد از هر بازی ازش بخواید یکی از کلمه‌ها رو بلند بخونه.";
}

function kwWeek() {
  kwStop();
  kwIn = "exam";
  const w = kwWeekData();
  const max = Math.max(1, ...w.days.map((d) => d.n));
  $("kwStage").innerHTML = `
    <div class="kx-head"><span>📊</span><b>گزارش این هفته</b></div>
    <div class="kx-card kww">
      <div class="kww-stats">
        <div><b>${faDigits(w.active)}</b><small>روز از ۷ روز بازی کرده</small></div>
        <div><b>${faDigits(w.n)}</b><small>جواب درست</small></div>
        <div><b>${w.n + w.m ? faDigits(w.acc) + "٪" : "—"}</b><small>درست از بار اول</small></div>
      </div>
      <div class="kww-bars">${w.days.map((d) => `<div class="kww-day${d.n ? "" : " off"}">
        <small>${KW_DAY_FA[d.date.getDay()]}</small><i style="height:${Math.round((d.n / max) * 70)}%"></i><b>${d.n ? faDigits(d.n) : ""}</b></div>`).join("")}</div>
      ${w.words.length ? `<div class="kww-sec">کلمه‌هایی که این هفته کار کرده (${faDigits(w.words.length)})</div>
        <div class="kww-words">${w.words.slice(0, 30).map((x) => `<span>${x}</span>`).join("")}${w.words.length > 30 ? `<span>…</span>` : ""}</div>` : ""}
      ${w.fav ? `<div class="kww-row"><span>بازی محبوبش</span><b>${w.fav[1]} ${w.fav[2]}</b></div>` : ""}
      <div class="kww-row"><span>امتحان‌های این هفته</span><b>${w.exams.length ? `${faDigits(w.exams.length)} تا · بهترین: ${faDigits(Math.max(...w.exams.map((r) => r.ok)))} از ${faDigits(w.exams.find((r) => r.ok === Math.max(...w.exams.map((q) => q.ok))).n)}` : "هنوز نداده"}</b></div>
      ${w.weak.length ? `<div class="kx-weak">حرف‌هایی که تمرین لازم دارن:<div>${w.weak.map((c) => `<i>${c}</i>`).join("")}</div></div>` : ""}
      <div class="kww-tip">💡 ${kwWeekTip(w)}</div>
    </div>
    <div class="kx-actions">
      ${w.weak.length ? `<button class="kw-next" type="button" id="kwwPractice">تمرین همین حرف‌ها</button>` : ""}
      <button class="card-link" type="button" id="kwwBack">برگشت</button>
    </div>`;
  if ($("kwwPractice")) $("kwwPractice").onclick = () => kxPractice(w.weak);
  $("kwwBack").onclick = kxHome;
}
