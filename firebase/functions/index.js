// Macro Tracker reminders.
// Runs every 5 minutes, reads each user's reminder settings from userPush/{uid}
// (written by the app), and sends any reminder that is due in that user's time zone.
// Notifications arrive even when the app is closed.

const { onSchedule } = require("firebase-functions/v2/scheduler");
const admin = require("firebase-admin");

admin.initializeApp();

const WINDOW_MIN = 15; // send a reminder if its time passed within the last 15 minutes

// Garmin watches show emoji as boxes, so strip them.
function stripEmoji(s) {
  return String(s)
    .replace(/[\u{1F000}-\u{1FFFF}]|[\u{2600}-\u{27FF}]|[\uD83C-\uDBFF][\uDC00-\uDFFF]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

function bar(pct) {
  const n = Math.max(0, Math.min(Math.floor(pct / 10), 10));
  return "█".repeat(n) + "░".repeat(10 - n);
}

// Current local date, minutes since midnight and weekday in a time zone.
function localNow(tz, now = new Date()) {
  let parts;
  try {
    parts = new Intl.DateTimeFormat("en-US", {
      timeZone: tz || "America/Chicago",
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23",
    }).formatToParts(now);
  } catch (e) {
    return localNow("America/Chicago", now);
  }
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  const days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return {
    date: `${p.year}-${p.month}-${p.day}`,
    minutes: Number(p.hour) * 60 + Number(p.minute),
    weekday: days[p.weekday],
  };
}

function toMinutes(t) {
  if (typeof t !== "string" || !/^\d{1,2}:\d{2}$/.test(t)) return null;
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

// Builds the list of reminders that are due right now for one user.
function dueReminders(user, now = new Date()) {
  const s = user.settings || {};
  const local = localNow(user.tz, now);
  // Numbers are only trusted if the app synced them today.
  const snap = user.snapshot && user.snapshot.date === local.date ? user.snapshot : {};
  const sent = (user.lastSent || {});
  const out = [];

  const isDue = (key, time, dayOk = true) => {
    const t = toMinutes(time);
    if (t === null || !dayOk) return false;
    const diff = local.minutes - t;
    return diff >= 0 && diff < WINDOW_MIN && sent[key] !== local.date;
  };

  if (s.logFood && isDue("food", s.logFoodTime)) {
    const cal = snap.cal || 0, pro = snap.pro || 0, goal = snap.calGoal || 0;
    if (!snap.meals) {
      out.push({ key: "food", title: "Nothing logged yet",
        body: goal ? `Goal: ${goal} cal · ${snap.proGoal || 0}g protein. Tap to log a meal.` : "Tap to log your first meal." });
    } else {
      const pct = goal ? Math.round((cal / goal) * 100) : 0;
      const left = goal - cal;
      const status = left > 0 ? `${Math.round(left)} cal left` : `${Math.round(-left)} cal over`;
      out.push({ key: "food", title: "Meal check-in",
        body: `${bar(pct)} ${pct}% · ${cal} cal · ${pro}g protein · ${status}` });
    }
  }

  if (s.workout && isDue("workout", s.workoutTime)) {
    if (snap.workoutsDone) out.push({ key: "workout", title: "Workout done!", body: "Great work today!" });
    else if (snap.planned) out.push({ key: "workout", title: "Workout planned!", body: `${snap.planned} is planned for today. Time to get after it!` });
    else out.push({ key: "workout", title: "Time to train!", body: "No workout logged yet today. Let's go!" });
  }

  if (s.water) {
    [s.waterTime1, s.waterTime2, s.waterTime3, s.waterTime4].forEach((t, i) => {
      const key = "water" + (i + 1);
      if (!t || !isDue(key, t)) return;
      const oz = snap.oz || 0, goal = snap.waterGoal || 64;
      const pct = Math.round((oz / goal) * 100);
      if (oz >= goal) out.push({ key, title: "Hydration goal hit!", body: `${oz}oz, fully hydrated today!` });
      else out.push({ key, title: "Drink water!", body: `${bar(pct)} ${pct}% · ${oz}oz of ${goal}oz · ${goal - oz}oz to go` });
    });
  }

  if (s.sleep && isDue("sleep", s.sleepTime)) {
    const parts = [];
    if (snap.cal) parts.push(`${snap.cal} cal logged`);
    if (snap.oz) parts.push(`${snap.oz}oz water`);
    const summary = parts.length ? parts.join(" · ") + " today" : "Time to wind down";
    out.push({ key: "sleep", title: "Wind-down time", body: `${summary}. Aim for 7-9 hrs of sleep.` });
  }

  if (s.weekly && isDue("weekly", s.weeklyTime, String(local.weekday) === String(s.weeklyDay ?? "0"))) {
    const u = user.snapshot || {};
    out.push({ key: "weekly", title: "Weekly summary",
      body: `${u.daysLogged || 0}/7 days logged · ${u.daysWorked || 0} workouts · ${u.avgCal || 0} avg cal · ${u.avgPro || 0}g protein` });
  }

  return out.map((r) => ({ ...r, title: stripEmoji(r.title), body: stripEmoji(r.body), date: local.date }));
}

async function sendToUser(uid, user, reminders) {
  const db = admin.database();
  const tokenMap = user.tokens || {};
  const keys = Object.keys(tokenMap);
  if (!keys.length) return { sent: 0, removed: 0 };
  let sent = 0, removed = 0;
  for (const r of reminders) {
    const tokens = keys.map((k) => tokenMap[k]);
    const res = await admin.messaging().sendEachForMulticast({
      tokens,
      data: { title: r.title, body: r.body, tag: r.key },
      webpush: { headers: { Urgency: "high", TTL: "3600" } },
    });
    res.responses.forEach((x, i) => {
      if (x.success) { sent++; return; }
      const code = x.error && x.error.code;
      if (code === "messaging/registration-token-not-registered" || code === "messaging/invalid-registration-token") {
        removed++;
        db.ref(`userPush/${uid}/tokens/${keys[i]}`).remove().catch(() => {});
      } else {
        console.error("Push failed", uid, r.key, code);
      }
    });
    await db.ref(`userPush/${uid}/lastSent/${r.key}`).set(r.date);
  }
  return { sent, removed };
}

exports.sendReminders = onSchedule(
  { schedule: "every 5 minutes", timeZone: "America/Chicago", region: "us-central1" },
  async () => {
    const snap = await admin.database().ref("userPush").get();
    const users = snap.val() || {};
    let total = 0;
    for (const [uid, user] of Object.entries(users)) {
      const due = dueReminders(user);
      if (!due.length) continue;
      try {
        const r = await sendToUser(uid, user, due);
        total += r.sent;
        console.log(`Sent ${due.map((d) => d.key).join(",")} to ${uid}: ${r.sent} ok, ${r.removed} stale tokens removed`);
      } catch (e) {
        console.error("Send failed for", uid, e);
      }
    }
    console.log(`Reminder run done, ${total} notifications sent`);
  }
);

// Exported for local testing.
exports._test = { dueReminders, localNow };
