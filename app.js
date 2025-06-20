const baseDateTimeInput = document.getElementById("baseDateTime");
const baseZoneInput = document.getElementById("baseZone");
const durationInput = document.getElementById("duration");
const durationValue = document.getElementById("durationValue");
const nowBtn = document.getElementById("nowBtn");
const meetingWindow = document.getElementById("meetingWindow");
const rows = document.getElementById("rows");

const hubs = [
  { city: "San Francisco", offset: -7 },
  { city: "New York", offset: -4 },
  { city: "London", offset: 0 },
  { city: "Berlin", offset: 1 },
  { city: "Dubai", offset: 4 },
  { city: "Bengaluru", offset: 5.5 },
  { city: "Tokyo", offset: 9 },
  { city: "Sydney", offset: 10 }
];

function pad(v) {
  return String(v).padStart(2, "0");
}

function formatLocalFromUtcMs(utcMs, offset) {
  const ms = utcMs + offset * 60 * 60 * 1000;
  const d = new Date(ms);
  return {
    date: `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`,
    time: `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`,
    hour: d.getUTCHours(),
    dayName: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getUTCDay()]
  };
}

function parseBaseToUtcMs() {
  const raw = baseDateTimeInput.value;
  if (!raw) return null;

  const [datePart, timePart] = raw.split("T");
  if (!datePart || !timePart) return null;

  const [year, month, day] = datePart.split("-").map(Number);
  const [hour, minute] = timePart.split(":").map(Number);
  const zoneOffset = Number(baseZoneInput.value);

  return Date.UTC(year, month - 1, day, hour - zoneOffset, minute, 0);
}

function statusForHour(hour) {
  if (hour >= 9 && hour < 18) return { text: "Great", className: "good" };
  if ((hour >= 7 && hour < 9) || (hour >= 18 && hour < 20)) return { text: "Borderline", className: "ok" };
  return { text: "Off Hours", className: "bad" };
}

function render() {
  const utcMs = parseBaseToUtcMs();
  if (utcMs === null) {
    rows.innerHTML = "";
    meetingWindow.textContent = "Pick a base date/time to see schedule comparisons.";
    return;
  }

  const duration = Number(durationInput.value);
  durationValue.textContent = String(duration);

  const baseHub = hubs.find((h) => Number(baseZoneInput.value) === h.offset);
  const baseLocal = formatLocalFromUtcMs(utcMs, baseHub.offset);

  meetingWindow.textContent = `Base window: ${baseHub.city} ${baseLocal.dayName} ${baseLocal.date} ${baseLocal.time} (UTC${baseHub.offset >= 0 ? "+" : ""}${baseHub.offset}) for ${duration} minutes`;

  rows.innerHTML = "";

  hubs.forEach((hub) => {
    const local = formatLocalFromUtcMs(utcMs, hub.offset);
    const status = statusForHour(local.hour);

    const row = document.createElement("div");
    row.className = "row";

    const city = document.createElement("div");
    city.className = "city";
    city.textContent = `${hub.city} (UTC${hub.offset >= 0 ? "+" : ""}${hub.offset})`;

    const time = document.createElement("div");
    time.className = "time";
    time.textContent = `${local.dayName} ${local.date} ${local.time}`;

    const badge = document.createElement("div");
    badge.className = `badge ${status.className}`;
    badge.textContent = status.text;

    row.append(city, time, badge);
    rows.append(row);
  });
}

hubs.forEach((hub) => {
  const opt = document.createElement("option");
  opt.value = String(hub.offset);
  opt.textContent = `${hub.city} (UTC${hub.offset >= 0 ? "+" : ""}${hub.offset})`;
  baseZoneInput.append(opt);
});

baseZoneInput.value = String(-7);

nowBtn.addEventListener("click", () => {
  const now = new Date();
  const localString = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
  baseDateTimeInput.value = localString;
  render();
});

[baseDateTimeInput, baseZoneInput, durationInput].forEach((el) => el.addEventListener("input", render));

nowBtn.click();
