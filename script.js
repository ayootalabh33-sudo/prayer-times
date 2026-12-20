const NAMES = {
  Fajr: "الفجر",
  Sunrise: "الشروق",
  Dhuhr: "الظهر",
  Asr: "العصر",
  Maghrib: "المغرب",
  Isha: "العشاء"
};

const PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];

let timings = null;
let timer = null;

const cityInput = document.getElementById("city");
const countryInput = document.getElementById("country");

document.getElementById("form").addEventListener("submit", (e) => {
  e.preventDefault();
  loadTimes(cityInput.value.trim(), countryInput.value.trim());
});

async function loadTimes(city, country) {
  const msg = document.getElementById("msg");
  msg.textContent = "جاري التحميل...";

  try {
    const url = "https://api.aladhan.com/v1/timingsByCity?city=" +
      encodeURIComponent(city) + "&country=" +
      encodeURIComponent(country) + "&method=3";

    const res = await fetch(url);
    if (!res.ok) throw new Error("bad response");

    const json = await res.json();
    timings = json.data.timings;

    document.getElementById("date").textContent = json.data.date.readable;
    msg.textContent = "";
    render();
    startTimer();
  } catch (err) {
    msg.textContent = "تعذر جلب المواعيد، تأكد من اسم المدينة والإنترنت";
  }
}

function toDate(hhmm, addDays = 0) {
  const [h, m] = hhmm.split(" ")[0].split(":").map(Number);
  const d = new Date();
  d.setDate(d.getDate() + addDays);
  d.setHours(h, m, 0, 0);
  return d;
}

function nextPrayer() {
  const now = new Date();
  for (const key of PRAYERS) {
    const t = toDate(timings[key]);
    if (t > now) return { key: key, time: t };
  }
  return { key: "Fajr", time: toDate(timings.Fajr, 1) };
}

function render() {
  const list = document.getElementById("list");
  const next = nextPrayer().key;
  list.innerHTML = "";

  for (const key of Object.keys(NAMES)) {
    const li = document.createElement("li");
    if (key === next) li.className = "active";
    li.innerHTML = "<span>" + NAMES[key] + "</span>" +
      '<span dir="ltr">' + timings[key].split(" ")[0] + "</span>";
    list.appendChild(li);
  }
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function tick() {
  const n = nextPrayer();
  const diff = Math.max(0, Math.floor((n.time - new Date()) / 1000));
  const h = Math.floor(diff / 3600);
  const m = Math.floor((diff % 3600) / 60);
  const s = diff % 60;

  document.getElementById("next").innerHTML =
    "باقي على " + NAMES[n.key] + ': <span dir="ltr">' +
    pad(h) + ":" + pad(m) + ":" + pad(s) + "</span>";

  if (diff === 0) render();
}

function startTimer() {
  clearInterval(timer);
  tick();
  timer = setInterval(tick, 1000);
}

loadTimes("Tripoli", "Libya");