const { useState, useEffect, useRef } = React;
const STORAGE_KEY = "macro-tracker-data-v2";
const urlParams = new URLSearchParams(window.location.search);
const initialTab = urlParams.get("tab") || "dash";
const MEAL_TYPES = ["Breakfast", "Lunch", "Dinner", "Snack"];
const MEAL_ICONS = { Breakfast: "🌅", Lunch: "☀️", Dinner: "🌙", Snack: "🍎" };
const CARDIO_META = {
  Running: { icon: "🏃", fields: ["duration", "distance", "calories"], extra: [] },
  Treadmill: { icon: "🏃", fields: ["duration", "distance", "calories"], extra: ["speed", "incline"] },
  Walking: { icon: "🚶", fields: ["duration", "distance", "calories"], extra: [] },
  Hiking: { icon: "🥾", fields: ["duration", "distance", "calories"], extra: ["elevation"] },
  "Cycling - Indoor": { icon: "🚴", fields: ["duration", "distance", "calories"], extra: ["speed", "watts"] },
  "Cycling - Outdoor": {
    icon: "🚴",
    fields: ["duration", "distance", "calories"],
    extra: ["speed", "elevation"],
  },
  "Mountain Biking": {
    icon: "🚵",
    fields: ["duration", "distance", "calories"],
    extra: ["speed", "elevation"],
  },
  "Indoor Rowing": {
    icon: "🚣",
    fields: ["duration", "distance", "calories"],
    extra: ["split", "spm"],
    distLabel: "Distance (m)",
    distPlaceholder: "2000",
  },
  Elliptical: { icon: "⚡", fields: ["duration", "distance", "calories"], extra: [] },
  Swimming: { icon: "🏊", fields: ["duration", "distance", "calories"], extra: [] },
  "Jump Rope": { icon: "🪢", fields: ["duration", "calories"], extra: [] },
  "Stair Climber": { icon: "🪜", fields: ["duration", "calories"], extra: [] },
  Boxing: { icon: "🥊", fields: ["duration", "calories"], extra: ["rounds"] },
  HIIT: { icon: "🔥", fields: ["duration", "calories"], extra: [] },
  "Circuit Training": { icon: "💪", fields: ["duration", "calories"], extra: [] },
  Other: { icon: "🏅", fields: ["duration", "distance", "calories"], extra: [] },
};
const WORKOUT_PLAN_DATA = {
  "8wk-fat-loss-run": {
    id: "8wk-fat-loss-run",
    name: "8-Week Fat Loss + Run Plan",
    description: "TRX · Dumbbells · Kettlebells (12, 25, 53 lb) · 5 days/week · 45–60 min",
    totalWeeks: 8,
    phases: [
      { weeks: [1, 2], name: "Foundation", color: "#4a9eff" },
      { weeks: [3, 4, 5, 6], name: "Build", color: "#e8521a" },
      { weeks: [7, 8], name: "Peak", color: "#4caf50" },
    ],
    weekFocus: {
      1: "Establish baselines · Build movement patterns · Easy evening running",
      2: "Solidify form · Add volume · Increase evening run duration",
      3: "Raise intensity · Introduce run intervals in circuit · Push evening runs",
      4: "Heavier loads · Longer evening runs · Build lactate threshold",
      5: "Deload — reduce volume 20%, maintain intensity",
      6: "Peak circuits · Race-pace evening intervals · Max run volume",
      7: "Sharpen speed · Hard evening efforts · Maintain strength",
      8: "Peak week · Race-pace confidence · Taper into test day",
    },
    baseDays: [
      {
        label: "MON",
        name: "Strength A — Lower + Pull",
        tag: "strength",
        duration: "50 min",
        warmup: "5 min: jump rope or brisk walk, leg swings, hip circles",
        sections: [
          {
            title: "Main Lifts",
            exercises: [
              { name: "KB Goblet Squat", sets: "4", reps: "12", note: "25 lb KB · 60s rest" },
              {
                name: "KB Romanian Deadlift",
                sets: "3",
                reps: "12",
                note: "53 lb KB · hip hinge · slow eccentric",
              },
              { name: "TRX Row", sets: "4", reps: "12", note: "Full retraction at top" },
              { name: "KB Single-Leg Deadlift", sets: "3", reps: "10 ea", note: "12 lb KB · balance focus" },
              { name: "KB Sumo Squat", sets: "3", reps: "12", note: "53 lb KB · wide stance · chest up" },
            ],
          },
          {
            title: "Core Finisher",
            exercises: [
              {
                name: "Dead Bug",
                sets: "3",
                reps: "10 ea",
                note: "Slow and controlled · lower back flat",
                timed: false,
              },
              {
                name: "Plank Hold",
                sets: "3",
                reps: "45 sec",
                note: "Brace core · neutral spine",
                timed: true,
                duration: 45,
              },
            ],
          },
        ],
        tip: "No running today — pure strength. Focus on full range of motion and controlled tempo.",
      },
      {
        label: "TUE",
        name: "Strength B — Upper + Core",
        tag: "strength",
        duration: "50 min",
        warmup: "5 min: arm circles, band pull-aparts, shoulder rolls",
        sections: [
          {
            title: "Main Lifts",
            exercises: [
              {
                name: "DB Overhead Press",
                sets: "4",
                reps: "10",
                note: "Full extension overhead · neutral spine",
              },
              {
                name: "TRX Chest Press",
                sets: "4",
                reps: "12",
                note: "Body plank · more horizontal = easier",
              },
              { name: "KB Single-Arm Row", sets: "4", reps: "10 ea", note: "53 lb KB · brace core hard" },
              { name: "TRX Bicep Curl", sets: "3", reps: "12", note: "Keep elbows high · full range" },
              { name: "TRX Tricep Extension", sets: "3", reps: "12", note: "Body angle controls difficulty" },
            ],
          },
          {
            title: "Core",
            exercises: [
              { name: "TRX Fallout", sets: "3", reps: "10", note: "Anti-extension · hips don't sag" },
              {
                name: "Side Plank",
                sets: "3",
                reps: "35 sec ea",
                note: "Stack feet · drive hip up",
                timed: true,
                duration: 35,
              },
            ],
          },
        ],
        evening: {
          name: "Evening Run — Zone 2 Build",
          sections: [
            {
              title: "Evening Run",
              exercises: [
                {
                  name: "Easy Zone 2 Run",
                  sets: "45",
                  reps: "min",
                  note: "Conversational pace throughout · ~60–70% max HR",
                },
              ],
            },
          ],
          tip: "First evening run of the week — keep it easy. You lifted this morning.",
        },
        tip: "No running this morning — legs are fresh for tonight's run.",
      },
      {
        label: "WED",
        name: "KB Circuit + Run Intervals",
        tag: "circuit",
        duration: "55 min",
        warmup: "5 min: jumping jacks, hip circles, arm swings",
        sections: [
          {
            title: "Circuit — 3 Rounds",
            exercises: [
              {
                name: "KB Swing",
                sets: "45s",
                reps: "×3",
                note: "25 lb · explosive hip drive",
                timed: true,
                duration: 45,
              },
              {
                name: "400m Run",
                sets: "1",
                reps: "lap",
                note: "Moderate-hard pace · recover 90s before next exercise",
              },
              {
                name: "KB Goblet Squat",
                sets: "45s",
                reps: "×3",
                note: "25 lb · full depth",
                timed: true,
                duration: 45,
              },
              {
                name: "TRX Row",
                sets: "45s",
                reps: "×3",
                note: "Full retraction · body plank",
                timed: true,
                duration: 45,
              },
              { name: "400m Run", sets: "1", reps: "lap", note: "Same pace as first · recover 90s" },
              {
                name: "KB Lateral Lunge",
                sets: "45s",
                reps: "×3",
                note: "25 lb KB · push knee out",
                timed: true,
                duration: 45,
              },
              {
                name: "TRX Chest Press",
                sets: "45s",
                reps: "×3",
                note: "Body plank throughout",
                timed: true,
                duration: 45,
              },
            ],
          },
          {
            title: "Core Finisher",
            exercises: [
              { name: "KB Russian Twist", sets: "3", reps: "20", note: "12 lb · feet off floor" },
              {
                name: "Mountain Climbers",
                sets: "3",
                reps: "30 sec",
                note: "Fast feet · hips level",
                timed: true,
                duration: 30,
              },
            ],
          },
        ],
        tip: "The 400m runs are the key — don't jog them. Push the pace and let the strength work feel harder because of it.",
      },
      {
        label: "THU",
        name: "Strength A2 — Lower + Pull",
        tag: "strength",
        duration: "50 min",
        warmup: "5 min: leg swings, glute bridges, lateral band walks",
        sections: [
          {
            title: "Main Lifts",
            exercises: [
              { name: "KB Front Squat", sets: "4", reps: "10", note: "Two 25 lb KBs racked · elbows high" },
              { name: "KB Deadlift", sets: "4", reps: "10", note: "53 lb KB · drive through floor" },
              { name: "TRX Row", sets: "4", reps: "12", note: "Vary grip — wide one set, narrow next" },
              {
                name: "KB Hip Thrust",
                sets: "3",
                reps: "15",
                note: "53 lb KB on hips · squeeze glutes at top",
              },
              { name: "DB Lateral Raise", sets: "3", reps: "12", note: "Light DB · slow eccentric" },
            ],
          },
          {
            title: "Core",
            exercises: [
              {
                name: "Plank to Downdog",
                sets: "3",
                reps: "8",
                note: "Slow and deliberate · thoracic extension",
              },
              {
                name: "Hollow Hold",
                sets: "3",
                reps: "30 sec",
                note: "Lower back pressed flat · arms overhead",
                timed: true,
                duration: 30,
              },
            ],
          },
        ],
        evening: {
          name: "Evening Run — Tempo",
          sections: [
            {
              title: "Evening Run",
              exercises: [
                { name: "Warm-up jog", sets: "10", reps: "min", note: "Easy pace · Zone 2" },
                {
                  name: "Tempo Run",
                  sets: "25",
                  reps: "min",
                  note: "Comfortably hard · ~80–85% max HR · can speak short sentences",
                },
                { name: "Cool-down jog", sets: "10", reps: "min", note: "Easy pace · bring HR down" },
              ],
            },
          ],
          tip: "45 min total. The tempo block builds lactate threshold — the key to running faster.",
        },
        tip: "Second strength day — push the load a bit heavier than Monday if form holds.",
      },
      {
        label: "FRI",
        name: "Full Body Strength + Sprint Finisher",
        tag: "strength",
        duration: "60 min",
        warmup: "5 min: jump rope, dynamic leg swings, arm circles",
        sections: [
          {
            title: "Main Lifts",
            exercises: [
              { name: "KB Goblet Squat", sets: "4", reps: "12", note: "53 lb KB · heavy day" },
              { name: "TRX Chest Press", sets: "4", reps: "12", note: "Slow eccentric · 3 count down" },
              { name: "KB Single-Arm Row", sets: "4", reps: "10 ea", note: "53 lb KB · full ROM" },
              { name: "DB Arnold Press", sets: "3", reps: "10", note: "Rotate through full range" },
              {
                name: "KB Romanian Deadlift",
                sets: "3",
                reps: "12",
                note: "53 lb · feel the hamstring stretch",
              },
            ],
          },
          {
            title: "Sprint Finisher",
            exercises: [
              {
                name: "100m Sprint",
                sets: "4",
                reps: "× 100m",
                note: "All out effort · 90s full rest between",
              },
              { name: "200m Run", sets: "2", reps: "× 200m", note: "95% effort · 2 min rest between" },
            ],
          },
        ],
        evening: {
          name: "Evening Run — Medium Long Run",
          sections: [
            {
              title: "Evening Run",
              exercises: [
                { name: "Easy Warm-up", sets: "5", reps: "min", note: "Walk to easy jog" },
                {
                  name: "Medium Long Run",
                  sets: "45",
                  reps: "min",
                  note: "Zone 2 pace · steady and controlled",
                },
              ],
            },
          ],
          tip: "50 min total. You sprinted this morning — keep the evening run easy and aerobic.",
        },
        tip: "Sprints at the end when glycogen is low = maximum fat burn. Push them hard.",
      },
      {
        label: "SAT",
        name: "Long Run",
        tag: "run",
        duration: "60–75 min",
        warmup: null,
        sections: [
          {
            title: "Long Run",
            exercises: [
              { name: "Easy Warm-up Walk", sets: "5", reps: "min", note: "Get blood flowing" },
              {
                name: "Long Run",
                sets: "55",
                reps: "min",
                note: "Zone 2 · longest run of the week · conversational",
              },
              { name: "Cool-down Walk", sets: "5", reps: "min", note: "Bring HR down naturally" },
            ],
          },
        ],
        evening: {
          name: "Evening Strides",
          sections: [
            {
              title: "Optional Strides",
              exercises: [
                {
                  name: "Strides",
                  sets: "4–6",
                  reps: "× 80m",
                  note: "Smooth acceleration to 90% · not sprints · keeps legs sharp",
                },
              ],
            },
          ],
          tip: "Optional. If legs are tired from the long run, skip it. If you feel good, 10 min of strides does wonders.",
        },
        tip: "Saturday is your long run day. No strength work. Just easy miles and time on feet.",
      },
      {
        label: "SUN",
        name: "Full Rest",
        tag: "rest",
        duration: "",
        warmup: null,
        sections: [],
        tip: "Sleep 7–8 hours. Eat well. Prep food for the week.",
      },
    ],
  },

  "8wk-fat-loss-run-v2": {
    id: "8wk-fat-loss-run-v2",
    name: "8-Week Fat Loss + Strength + Run (v2)",
    description: "TRX · Dumbbells · Kettlebells · Bosu Ball · Bands · 5 days/week · 45–60 min",
    totalWeeks: 8,
    phases: [
      { weeks: [1, 2], name: "Foundation", color: "#4a9eff" },
      { weeks: [3, 4, 5, 6], name: "Build", color: "#e8521a" },
      { weeks: [7, 8], name: "Peak", color: "#4caf50" },
    ],
    weekFocus: {
      1: "Build base movement patterns · No foot-cradle TRX · Easy evening running",
      2: "Solidify form · Introduce bosu stability · Add evening run volume",
      3: "Raise intensity · Band resistance work · Push evening runs",
      4: "Heavier loads · Bosu balance challenges · Longer evening runs",
      5: "Deload — reduce volume 20%, maintain intensity",
      6: "Peak circuits · Race-pace evening intervals · Max run volume",
      7: "Sharpen speed · Hard evening efforts · Maintain strength",
      8: "Peak week · Race-pace confidence · Taper into test day",
    },
    baseDays: [
      {
        label: "MON",
        name: "Strength A — Lower + Pull",
        tag: "strength",
        duration: "50 min",
        warmup: "5 min: bosu balance holds, leg swings, hip circles",
        sections: [
          {
            title: "Main Lifts",
            exercises: [
              {
                name: "KB Goblet Squat on Bosu",
                sets: "4",
                reps: "12",
                note: "25 lb KB · heels on flat side of bosu",
              },
              {
                name: "KB Romanian Deadlift",
                sets: "3",
                reps: "12",
                note: "53 lb KB · slow eccentric · hip hinge",
              },
              {
                name: "TRX Row",
                sets: "4",
                reps: "12",
                note: "Full retraction · body plank · no foot cradles",
              },
              {
                name: "Band Pull-Apart",
                sets: "3",
                reps: "15",
                note: "Medium band · arms straight · squeeze shoulder blades",
              },
              {
                name: "KB Single-Leg Deadlift",
                sets: "3",
                reps: "10 ea",
                note: "12 lb KB · stand on flat side of bosu",
              },
            ],
          },
          {
            title: "Core Finisher",
            exercises: [
              {
                name: "Dead Bug",
                sets: "3",
                reps: "10 ea",
                note: "Lower back pressed flat · slow and controlled",
              },
              {
                name: "Plank on Bosu",
                sets: "3",
                reps: "40 sec",
                note: "Hands on flat side · brace hard",
                timed: true,
                duration: 40,
              },
            ],
          },
        ],
        tip: "No running today — pure strength. The bosu adds instability — start conservative.",
      },
      {
        label: "TUE",
        name: "Strength B — Upper + Core",
        tag: "strength",
        duration: "50 min",
        warmup: "5 min: band shoulder circles, TRX scap retractions, bosu balance",
        sections: [
          {
            title: "Main Lifts",
            exercises: [
              {
                name: "DB Overhead Press on Bosu",
                sets: "4",
                reps: "10",
                note: "Stand on flat side · reduces load significantly",
              },
              { name: "TRX Chest Press", sets: "4", reps: "12", note: "Body plank · no foot cradles needed" },
              { name: "KB Single-Arm Row", sets: "4", reps: "10 ea", note: "53 lb KB · brace core hard" },
              {
                name: "Band Face Pull",
                sets: "3",
                reps: "15",
                note: "Medium band · external rotation · elbows high",
              },
              {
                name: "TRX Tricep Extension",
                sets: "3",
                reps: "12",
                note: "Body angle controls difficulty · no foot cradles",
              },
            ],
          },
          {
            title: "Core",
            exercises: [
              {
                name: "TRX Fallout",
                sets: "3",
                reps: "10",
                note: "Anti-extension · hips don't sag · no foot cradles",
              },
              {
                name: "Bosu Side Plank",
                sets: "3",
                reps: "30 sec ea",
                note: "Hip on dome side · drive hip up",
                timed: true,
                duration: 30,
              },
            ],
          },
        ],
        evening: {
          name: "Evening Run — Zone 2 Build",
          sections: [
            {
              title: "Evening Run",
              exercises: [
                {
                  name: "Easy Zone 2 Run",
                  sets: "45",
                  reps: "min",
                  note: "Conversational pace · ~60–70% max HR · you lifted this morning",
                },
              ],
            },
          ],
          tip: "First evening run of the week — keep it easy. You lifted this morning.",
        },
        tip: "No running this morning — legs are fresh for tonight.",
      },
      {
        label: "WED",
        name: "Bosu + KB Circuit + Run Intervals",
        tag: "circuit",
        duration: "55 min",
        warmup: "5 min: lateral band walks, arm circles, bosu step-overs",
        sections: [
          {
            title: "Circuit — 3 Rounds",
            exercises: [
              {
                name: "KB Swing",
                sets: "45s",
                reps: "×3",
                note: "25 lb · explosive hip drive",
                timed: true,
                duration: 45,
              },
              {
                name: "400m Run",
                sets: "1",
                reps: "lap",
                note: "Moderate-hard pace · recover 90s before next exercise",
              },
              {
                name: "Bosu Squat Jump",
                sets: "45s",
                reps: "×3",
                note: "Jump onto dome side · stick the landing",
                timed: true,
                duration: 45,
              },
              {
                name: "TRX Row",
                sets: "45s",
                reps: "×3",
                note: "Full retraction · no foot cradles",
                timed: true,
                duration: 45,
              },
              { name: "400m Run", sets: "1", reps: "lap", note: "Same pace as first · recover 90s" },
              {
                name: "Band Lateral Walk",
                sets: "45s",
                reps: "×3",
                note: "Medium band above knees · stay low",
                timed: true,
                duration: 45,
              },
              {
                name: "TRX Chest Press",
                sets: "45s",
                reps: "×3",
                note: "Body plank · no foot cradles",
                timed: true,
                duration: 45,
              },
            ],
          },
          {
            title: "Core Finisher",
            exercises: [
              {
                name: "Band Pallof Press",
                sets: "3",
                reps: "12 ea",
                note: "Light band · anti-rotation · brace hard",
              },
              {
                name: "Mountain Climbers",
                sets: "3",
                reps: "30 sec",
                note: "Fast feet · hips level",
                timed: true,
                duration: 30,
              },
            ],
          },
        ],
        tip: "The 400m runs are the key — push the pace. Let the strength work feel harder because of it.",
      },
      {
        label: "THU",
        name: "Strength A2 — Lower + Pull",
        tag: "strength",
        duration: "50 min",
        warmup: "5 min: glute bridges, leg swings, lateral band walks",
        sections: [
          {
            title: "Main Lifts",
            exercises: [
              { name: "KB Front Squat", sets: "4", reps: "10", note: "Two 25 lb KBs racked · elbows high" },
              { name: "KB Deadlift", sets: "4", reps: "10", note: "53 lb KB · drive through floor" },
              { name: "TRX Row", sets: "4", reps: "12", note: "Vary grip each set · no foot cradles" },
              {
                name: "KB Hip Thrust",
                sets: "3",
                reps: "15",
                note: "53 lb KB on hips · squeeze glutes hard",
              },
              {
                name: "Band Woodchop",
                sets: "3",
                reps: "12 ea",
                note: "Light band · rotate from core · tall posture",
              },
            ],
          },
          {
            title: "Core",
            exercises: [
              {
                name: "Hollow Hold",
                sets: "3",
                reps: "30 sec",
                note: "Lower back pressed flat · arms overhead",
                timed: true,
                duration: 30,
              },
              {
                name: "Bosu Dead Bug",
                sets: "3",
                reps: "10 ea",
                note: "Lay on dome side · slow and controlled",
              },
            ],
          },
        ],
        evening: {
          name: "Evening Run — Tempo",
          sections: [
            {
              title: "Evening Run",
              exercises: [
                { name: "Warm-up jog", sets: "10", reps: "min", note: "Easy pace · Zone 2" },
                { name: "Tempo Run", sets: "25", reps: "min", note: "Comfortably hard · ~80–85% max HR" },
                { name: "Cool-down jog", sets: "10", reps: "min", note: "Easy pace · bring HR down" },
              ],
            },
          ],
          tip: "45 min total. The tempo block builds lactate threshold — key to running faster longer.",
        },
        tip: "Push the load a bit heavier than Monday if form holds.",
      },
      {
        label: "FRI",
        name: "Full Body Strength + Sprint Finisher",
        tag: "strength",
        duration: "60 min",
        warmup: "5 min: jump rope, dynamic leg swings, arm circles",
        sections: [
          {
            title: "Main Lifts",
            exercises: [
              {
                name: "KB Goblet Squat on Bosu",
                sets: "4",
                reps: "12",
                note: "53 lb KB · heavy day · full depth",
              },
              {
                name: "TRX Chest Press",
                sets: "4",
                reps: "12",
                note: "Slow eccentric · 3 count down · no foot cradles",
              },
              { name: "KB Single-Arm Row", sets: "4", reps: "10 ea", note: "53 lb KB · full ROM" },
              { name: "DB Arnold Press", sets: "3", reps: "10", note: "Rotate through full range" },
              {
                name: "KB Romanian Deadlift",
                sets: "3",
                reps: "12",
                note: "53 lb · feel the hamstring stretch",
              },
            ],
          },
          {
            title: "Sprint Finisher",
            exercises: [
              {
                name: "100m Sprint",
                sets: "4",
                reps: "× 100m",
                note: "All out effort · 90s full rest between",
              },
              { name: "200m Run", sets: "2", reps: "× 200m", note: "95% effort · 2 min rest between" },
            ],
          },
        ],
        evening: {
          name: "Evening Run — Medium Long Run",
          sections: [
            {
              title: "Evening Run",
              exercises: [
                { name: "Easy Warm-up", sets: "5", reps: "min", note: "Walk to easy jog" },
                {
                  name: "Medium Long Run",
                  sets: "45",
                  reps: "min",
                  note: "Zone 2 pace · steady and controlled",
                },
              ],
            },
          ],
          tip: "50 min total. You sprinted this morning — keep the evening run easy and aerobic.",
        },
        tip: "Sprints at the end when glycogen is low = maximum fat burn. Push them hard.",
      },
      {
        label: "SAT",
        name: "Long Run",
        tag: "run",
        duration: "60–75 min",
        warmup: null,
        sections: [
          {
            title: "Long Run",
            exercises: [
              { name: "Easy Warm-up Walk", sets: "5", reps: "min", note: "Get blood flowing" },
              {
                name: "Long Run",
                sets: "55",
                reps: "min",
                note: "Zone 2 · longest run of the week · conversational",
              },
              { name: "Cool-down Walk", sets: "5", reps: "min", note: "Bring HR down naturally" },
            ],
          },
        ],
        evening: {
          name: "Evening Strides",
          sections: [
            {
              title: "Optional Strides",
              exercises: [
                {
                  name: "Strides",
                  sets: "4–6",
                  reps: "× 80m",
                  note: "Smooth acceleration to 90% · not sprints · keeps legs sharp",
                },
              ],
            },
          ],
          tip: "Optional. If legs are tired skip it. If you feel good, 10 min of strides does wonders.",
        },
        tip: "Saturday is your long run day. No strength work. Just easy miles and time on feet.",
      },
      {
        label: "SUN",
        name: "Full Rest",
        tag: "rest",
        duration: "",
        warmup: null,
        sections: [],
        tip: "Sleep 7–8 hours. Eat well. Prep food for the week.",
      },
    ],
  },
};

// ============================================================
// 16-WEEK CONDITIONING PLANS: treadmill + rower + strength
// 4 morning sessions per week. Movements rotate every 4 weeks.
// Tokens in notes: {H} heavy KB, {M} medium KB, {L} light KB
// ============================================================
const P16_PHASES = [
  { weeks: [1, 2, 3, 4], name: "Foundation", color: "#4a9eff" },
  { weeks: [5, 6, 7, 8], name: "Build", color: "#e8521a" },
  { weeks: [9, 10, 11, 12], name: "Intensify", color: "#9b59b6" },
  { weeks: [13, 14, 15, 16], name: "Peak", color: "#4caf50" },
];

const P16_FOCUS = {
  1: "Benchmark week: 2000m row and 1 mile test. Learn the new movements",
  2: "Find your rhythm. Same moves, a few more reps",
  3: "Add a set. Longer run intervals",
  4: "Deload: fewer sets, stay smooth and fresh",
  5: "New movement block. Unilateral work, hill repeats, 500m rowing",
  6: "Add a set. Pyramid row and a tempo finish on the treadmill",
  7: "Hardest week of the Build block",
  8: "Deload: back off before the next phase",
  9: "New movement block. Speed intervals and sprint rows",
  10: "More speed volume. Hold form when it gets hard",
  11: "Longer hard efforts, 40 on and 20 off",
  12: "Deload: easy week before the Peak phase",
  13: "Peak phase. Complexes, ladders, and 2000m pieces",
  14: "Race pace work on the rower and a 20 minute tempo",
  15: "Hardest week of the plan. Keep your form when tired",
  16: "Retest week: 2000m row and 1 mile, compare to week 1",
};

// strength: [name, reps, unit, note]     timed: [name, null, null, note, seconds]
const P16_MOVES = {
  lower: [
    [
      // Phase 1
      [
        "Cossack Squat",
        8,
        " ea",
        "Hold a {L} KB at your chest. Sit into one side, keep the straight leg's heel down",
      ],
      ["Kickstand RDL", 10, " ea", "{M} KB, back foot resting lightly for balance. Hinge with a flat back"],
      ["KB Zercher Squat", 10, "", "{H} KB in the crook of your elbows. Chest tall, sit between the hips"],
      ["Single-Leg Glute Bridge", 12, " ea", "Drive through the heel, pause 1 sec at the top"],
      ["Standing Calf Raise", 15, "", "Hold a {M} KB at your side. Slow lower, full stretch at the bottom"],
    ],
    [
      // Phase 2
      [
        "TRX-Assisted Pistol Squat to Chair",
        6,
        " ea",
        "Hold the TRX handles for balance. Sit to a chair, stand without bouncing",
      ],
      [
        "Banded Good Morning",
        12,
        "",
        "Band under the feet and over the shoulders. Hinge until the hamstrings load",
      ],
      [
        "KB Clean (Reset Each Rep)",
        8,
        " ea",
        "{M} KB. Set it down between reps and clean from the floor, keep it close",
      ],
      [
        "Hamstring Towel Slides",
        10,
        "",
        "Towel under the heels on a smooth floor. Slide out slowly, curl back with control",
      ],
      ["Tibialis Wall Raise", 15, "", "Back on a wall, heels out front, pull the toes up toward your shins"],
    ],
    [
      // Phase 3
      [
        "Banded Monster Walk",
        12,
        " steps ea",
        "Band above the knees. Stay low in a quarter squat, no knee cave",
      ],
      ["KB High Pull", 12, "", "{M} KB between the feet. Drive the hips, pull to chest height, elbows high"],
      ["Wall Sit with KB Hold", null, null, "Hold a {M} KB at your chest, thighs parallel to the floor", 30],
      ["Frog Pump", 15, "", "Soles of the feet together, drive the hips up, squeeze the glutes"],
      ["Single-Leg Calf Raise", 12, " ea", "Hold a wall for balance. Full range, 2 sec lower"],
    ],
    [
      // Phase 4
      [
        "KB Jefferson Deadlift",
        8,
        " ea",
        "{H} KB between the legs, straddle stance. Stand tall without twisting",
      ],
      ["KB Turkish Get-Up", 3, " ea", "{M} KB. Go slow and keep your eyes on the bell. Quality over reps"],
      ["Hamstring Walkouts", 8, "", "Bridge position. Walk the heels out and back, hips stay high"],
      [
        "Sissy Squat (TRX Handle Assist)",
        8,
        "",
        "Hold a TRX handle, lean back, knees travel forward. Control the descent",
      ],
      ["KB Rack Carry", null, null, "{M} KB in the rack position, tall posture. Switch arms each round", 40],
    ],
  ],
  upper: [
    [
      // Phase 1
      ["DB Floor Press", 10, "", "Elbows touch the floor each rep, pause 1 sec. Pick a DB you can control"],
      [
        "Half-Kneeling Single-Arm Press",
        8,
        " ea",
        "KB or DB. Squeeze the glute on the kneeling side, ribs down",
      ],
      ["TRX Y-Raise", 10, "", "Walk the feet forward to make it harder. Arms form a Y, shoulder blades down"],
      [
        "DB Bent-Over Reverse Fly",
        12,
        "",
        "Light DBs. Hinge, lead with the elbows, squeeze the shoulder blades",
      ],
      ["Cross-Body Hammer Curl", 10, " ea", "Curl across the body toward the opposite shoulder, slow lower"],
    ],
    [
      // Phase 2
      [
        "Archer Push-Up",
        6,
        " ea",
        "Wide hands, shift to one side while the other arm stays straight. Knees down to scale",
      ],
      ["TRX T-Fly", 10, "", "Body at an angle, arms out wide in a T, thumbs up"],
      [
        "Seated Z-Press",
        8,
        "",
        "Sit on the floor with legs out. Press the DBs overhead without leaning back",
      ],
      [
        "KB Gorilla Row",
        8,
        " ea",
        "Two KBs on the floor, wide stance. Row one then the other, hips stay level",
      ],
      [
        "DB Floor Skull Crusher",
        10,
        "",
        "Lying on the floor, lower the DBs toward your forehead, elbows point up",
      ],
    ],
    [
      // Phase 3
      ["Spiderman Push-Up", 8, " ea", "Bring the knee toward the elbow on the way down, hips stay low"],
      ["TRX Single-Arm Rotational Row", 8, " ea", "Rotate the chest open as you row, slow return"],
      ["KB Bottoms-Up Press", 6, " ea", "{L} KB held upside down by the handle. Wrist stacked, press slowly"],
      [
        "Floor DB Pullover",
        12,
        "",
        "Lying on the floor, one DB held overhead with both hands. Arc to the chest",
      ],
      ["TRX Chest Fly", 10, "", "Arms wide, soft elbows, squeeze the handles together at the top"],
    ],
    [
      // Phase 4
      ["Pike Push-Up", 8, "", "Hips high, head travels between the hands, feet stay flat"],
      ["KB Windmill", 6, " ea", "{L} KB overhead. Push the hip out, eyes on the bell"],
      ["DB High Pull", 10, "", "Hip drive, elbows lead high, control the lower"],
      ["TRX Archer Row", 8, " ea", "Pull to one side while the other arm stays long, rotate slightly"],
      [
        "KB Turkish Get-Up",
        2,
        " ea",
        "{L} KB. Second get-up day of the week, so keep it light and focus on every position",
      ],
    ],
  ],
  core: [
    [
      ["Bird Dog", 10, " ea", "Pause 2 sec at full extension, hips level"],
      ["Reverse Crunch", 12, "", "Lift the hips off the floor slowly, no momentum"],
      ["Side Plank with Reach", 8, " ea", "Thread the top arm under the body and open back up"],
    ],
    [
      ["Flutter Kicks", null, null, "Lower back pressed down, small fast kicks", 30],
      ["Tall-Kneeling Band Chop", 10, " ea", "Band anchored high. Chop down and across, ribs stay stacked"],
      ["Plank Shoulder Taps", 20, " total", "Feet wide, hips do not rock"],
    ],
    [
      ["V-Ups", 12, "", "Reach hands to toes, lower slowly"],
      ["KB Halo", 8, " ea direction", "{L} KB around the head, ribs down, slow circles"],
      ["Bear Crawl Hold", null, null, "Knees an inch off the floor, flat back", 30],
    ],
    [
      ["Suitcase Carry", null, null, "{H} KB in one hand, walk tall, switch hands each round", 40],
      ["Bicycle Crunch", 20, " total", "Slow and controlled, elbow to opposite knee"],
      ["Hollow Rocks", 12, "", "Lower back pressed down, rock as one piece"],
    ],
  ],
  circuit: [
    [
      ["KB Clean and Press", null, null, "{M} KB. Alternate arms each round, smooth and powerful", 35],
      ["Bear Crawl", null, null, "Forward and back across the room, hips low", 35],
      ["Lateral Shuffle", null, null, "Low athletic stance, quick feet, stay on the balls of the feet", 35],
    ],
    [
      ["KB High Pull", null, null, "{M} KB. Drive the hips, pull high, elbows lead", 35],
      ["Crab Walk", null, null, "Hips up, move forward and back", 35],
      ["DB Push Press", null, null, "Dip and drive with the legs, feet stay planted", 35],
    ],
    [
      ["Inchworm to Push-Up", null, null, "Walk out, do a push-up, walk back, stand tall", 35],
      ["KB Clean to Rack Carry", null, null, "{M} KB. Clean it, then walk tall in the rack position", 35],
      [
        "DB Devil's Press",
        null,
        null,
        "Two DBs. Push-up on the DBs, then drive both overhead with the hips. Feet stay on the floor",
        35,
      ],
    ],
    [
      [
        "KB Clean-Press-Carry Complex",
        null,
        null,
        "{M} KB. Clean, press, then carry for the last 10 sec. Switch arms each round",
        35,
      ],
      [
        "DB Man Maker",
        null,
        null,
        "Push-up, row each side, stand and press. Step the feet back and up, stay on the floor",
        35,
      ],
      [
        "KB Plank Drag",
        null,
        null,
        "High plank, drag a {L} KB under the body side to side, hips stay level",
        35,
      ],
    ],
  ],
};

const P16_PROFILES = {
  "16wk-conditioning": { H: "53 lb", M: "25 lb", L: "12 lb", swap: {} },
  "16wk-conditioning-v2": {
    H: "25 lb",
    M: "12 lb",
    L: "12 lb",
    swap: {
      "Single-Leg Glute Bridge": [
        "Banded Single-Leg Glute Bridge",
        "Band above the knees. Drive through the heel, pause 1 sec at the top",
      ],
      "Standing Calf Raise": [
        "Bosu Calf Raise",
        "Stand on the dome of a Bosu, hold a wall. Slow lower, full stretch at the bottom",
      ],
      "Hamstring Towel Slides": [
        "Banded Glute Bridge March",
        "Band above the knees. Hold the bridge and march the feet slowly, hips level",
      ],
      "Tibialis Wall Raise": [
        "Banded Tibialis Raise",
        "Seated, band around the forefoot. Pull the toes toward your shins slowly",
      ],
      "Wall Sit with KB Hold": [
        "Wall Sit with Band Press-Out",
        "Band above the knees, press the knees out into the band, thighs parallel",
      ],
      "Frog Pump": [
        "Banded Frog Pump",
        "Band above the knees, soles together. Drive the hips up and squeeze",
      ],
      "Hamstring Walkouts": [
        "Banded Hamstring Walkouts",
        "Band above the knees. Walk the heels out and back, hips stay high",
      ],
      "Single-Leg Calf Raise": [
        "Bosu Single-Leg Calf Raise",
        "Dome of the Bosu, hold a wall. Full range, 2 sec lower",
      ],
      "DB Bent-Over Reverse Fly": [
        "Banded Reverse Fly",
        "Band held in both hands, hinge, pull the band apart and squeeze the shoulder blades",
      ],
      "Bird Dog": ["Bosu Bird Dog", "Hands on the flat side of a Bosu, dome down. Pause 2 sec, hips level"],
    },
  },
};

function p16Ex(def, idx, pw, weekNum, prof, kind) {
  const sw = prof.swap[def[0]];
  const name = sw ? sw[0] : def[0];
  const note = (sw && sw[1] ? sw[1] : def[3])
    .replace(/\{H\}/g, prof.H)
    .replace(/\{M\}/g, prof.M)
    .replace(/\{L\}/g, prof.L)
    .replace(/\{P\}/g, prof.P || "10 lb");
  let sets;
  if (weekNum === 16) sets = kind === "circuit" ? 4 : 3;
  else if (kind === "circuit") sets = [4, 4, 5, 4][pw];
  else if (kind === "main" && idx < 3) sets = [3, 3, 4, 3][pw];
  else if (kind === "core") sets = [3, 3, 3, 3][pw];
  else sets = [3, 3, 3, 2][pw];
  if (def[4]) {
    const dur = def[4] + [0, 5, 10, 0][pw];
    return {
      name,
      sets: String(sets),
      reps: dur + " sec",
      note,
      timed: true,
      duration: dur,
      est: (sets * (dur + 25)) / 60,
    };
  }
  const bump = pw === 1 && def[1] >= 8 ? 2 : 0;
  return { name, sets: String(sets), reps: def[1] + bump + def[2], note, est: sets * 1.3 };
}

function p16Cardio(w) {
  const X = (name, sets, reps, note, est) => ({ name, sets, reps, note, est });
  const cool = X(
    "Cool-down Walk",
    "1",
    "3 min easy walk at 0% incline",
    "Bring the heart rate down before the core work",
    3,
  );

  const T = {
    1: [
      X(
        "1 Mile Treadmill Test",
        "1",
        "1 mile for time",
        "Pick a pace you can hold for the whole mile, 1% incline. Log your time and speed. You repeat this in week 16",
        11,
      ),
      X("Easy Run/Walk", "4", "1 min run + 1 min walk", "Easy effort after the test, RPE 5", 8),
    ],
    2: [
      X("Run/Walk Intervals", "8", "1 min run + 1 min walk", "Run at RPE 6, walk at 3.0 mph, 1% incline", 16),
    ],
    3: [
      X(
        "Run/Walk Intervals",
        "8",
        "2 min run + 1 min walk",
        "Run at RPE 6 to 7, walk at 3.0 mph, 1% incline",
        24,
      ),
    ],
    4: [X("Run/Walk Intervals", "6", "1 min run + 1 min walk", "Deload week. Keep it smooth and easy", 12)],
    5: [
      X(
        "Hill Repeats",
        "6",
        "2 min at 4% incline + 90 sec walk",
        "Hard but controlled, RPE 7. Walk at 0% between",
        21,
      ),
    ],
    6: [
      X("Hill Repeats", "6", "2 min at 5% incline + 90 sec walk", "RPE 7. Walk at 0% between", 21),
      X("Tempo Finish", "1", "5 min steady hard", "RPE 7 to 8 at 1% incline", 5),
    ],
    7: [
      X("Hill Repeats", "5", "2 min at 6% incline + 90 sec walk", "RPE 7 to 8", 17.5),
      X("Tempo Finish", "1", "8 min steady hard", "RPE 7 to 8 at 1% incline", 8),
    ],
    8: [X("Hill Repeats", "4", "2 min at 4% incline + 90 sec walk", "Deload week, RPE 6", 14)],
    9: [
      X(
        "Speed Intervals",
        "12",
        "30 sec fast + 30 sec easy",
        "Fast is RPE 8, easy is a walk or slow jog",
        12,
      ),
      X("Easy Jog", "1", "8 min easy", "RPE 5, flush the legs", 8),
    ],
    10: [
      X(
        "Speed Intervals",
        "14",
        "30 sec fast + 30 sec easy",
        "Fast is RPE 8, easy is a walk or slow jog",
        14,
      ),
      X("Easy Jog", "1", "8 min easy", "RPE 5, flush the legs", 8),
    ],
    11: [
      X("Speed Intervals", "12", "40 sec fast + 20 sec easy", "Fast is RPE 8, easy is a walk", 12),
      X("Easy Jog", "1", "8 min easy", "RPE 5, flush the legs", 8),
    ],
    12: [
      X("Speed Intervals", "8", "30 sec fast + 30 sec easy", "Deload week, RPE 7", 8),
      X("Easy Jog", "1", "10 min easy", "RPE 5, keep it relaxed", 10),
    ],
    13: [
      X(
        "Ladder",
        "2",
        "1-2-3-2-1 min hard, 1 min easy between",
        "Hard is RPE 8. Two full rounds, walk 2 min between rounds",
        26,
      ),
    ],
    14: [
      X("Tempo Run", "1", "20 min steady hard", "RPE 7, hold an even pace the whole way", 20),
      X("Easy Jog", "1", "5 min easy", "RPE 5", 5),
    ],
    15: [X("Ladder", "1", "2-3-4-3-2 min hard, 90 sec easy between", "Hard is RPE 8. One full round", 20)],
    16: [
      X(
        "1 Mile Treadmill Retest",
        "1",
        "1 mile for time",
        "Same incline and approach as week 1. Compare your time and speed",
        11,
      ),
      X("Easy Jog", "1", "8 min easy", "RPE 5, flush the legs", 8),
    ],
  };

  const M = {
    1: [
      X(
        "2000m Row Test",
        "1",
        "2000m for time",
        "Damper 4 to 5. Steady hard, even splits. Log your time and average split. You repeat this in week 16",
        10,
      ),
    ],
    2: [
      X(
        "Rower Intervals",
        "4",
        "250m + 90 sec rest",
        "Moderate pace RPE 6, damper 4 to 5, 22 to 24 strokes per minute",
        10,
      ),
    ],
    3: [X("Rower Intervals", "5", "250m + 90 sec rest", "RPE 6 to 7, same damper", 13)],
    4: [X("Rower Intervals", "3", "250m + 90 sec rest", "Deload week. Smooth and relaxed", 8)],
    5: [X("Rower Repeats", "4", "500m + 2 min rest", "RPE 7, hold the same split every rep", 17)],
    6: [
      X(
        "Rower Pyramid",
        "1",
        "250m, 500m, 750m, 500m, 250m with 90 sec rest between",
        "RPE 7. Keep the split steady on the way up and down",
        16,
      ),
    ],
    7: [X("Rower Repeats", "4", "500m + 90 sec rest", "RPE 7 to 8, try to beat last week's split", 14.5)],
    8: [X("Rower Repeats", "3", "500m + 2 min rest", "Deload week, RPE 6", 11)],
    9: [
      X("Rower Pieces", "2", "1000m + 3 min rest", "RPE 7. Even splits, second piece matches the first", 12),
    ],
    10: [
      X(
        "10/10 Sprints",
        "3",
        "8 rounds of 10 sec all out + 10 sec easy, 2 min rest between sets",
        "All out means all out. Easy means keep the handle moving",
        12,
      ),
    ],
    11: [X("Rower Pieces", "3", "750m + 2 min rest", "RPE 7 to 8, hold your pace", 16)],
    12: [X("Steady Row", "1", "10 min steady", "Deload week. RPE 5, smooth strokes", 10)],
    13: [X("2000m Piece", "1", "2000m steady hard", "RPE 7 to 8. Even splits, negative split if you can", 9)],
    14: [X("Race Pace Repeats", "4", "500m + 90 sec rest", "Goal 2000m pace or faster", 14.5)],
    15: [
      X(
        "2000m Piece",
        "1",
        "2000m, last 500m all out",
        "Settle in, then empty the tank over the last 500m",
        9,
      ),
    ],
    16: [
      X(
        "2000m Row Retest",
        "1",
        "2000m for time",
        "Same damper and plan as week 1. Compare your time and split",
        10,
      ),
    ],
  };

  const R = {
    1: [X("Steady Row", "1", "8 min", "Conversational pace, RPE 5, 20 to 22 strokes per minute", 8)],
    2: [X("Steady Row", "1", "10 min", "Conversational pace, RPE 5", 10)],
    3: [X("Steady Row", "1", "12 min", "Conversational pace, RPE 5", 12)],
    4: [X("Steady Row", "1", "8 min", "Deload week. Smooth and easy", 8)],
    5: [X("Hard/Easy Rounds", "6", "1 min hard + 1 min easy", "Hard is RPE 8, easy is light strokes", 12)],
    6: [X("Hard/Easy Rounds", "7", "1 min hard + 1 min easy", "Hard is RPE 8, easy is light strokes", 14)],
    7: [X("Hard/Easy Rounds", "8", "1 min hard + 1 min easy", "Hard is RPE 8, easy is light strokes", 16)],
    8: [X("Hard/Easy Rounds", "5", "1 min hard + 1 min easy", "Deload week, hard is RPE 7", 10)],
    9: [X("30/30 Rounds", "8", "30 sec hard + 30 sec easy", "Hard is RPE 8 to 9", 8)],
    10: [X("30/30 Rounds", "10", "30 sec hard + 30 sec easy", "Hard is RPE 8 to 9", 10)],
    11: [X("30/30 Rounds", "12", "30 sec hard + 30 sec easy", "Hard is RPE 8 to 9", 12)],
    12: [X("30/30 Rounds", "8", "30 sec hard + 30 sec easy", "Deload week, hard is RPE 7", 8)],
    13: [
      X(
        "Pyramid",
        "1",
        "1-2-3-2-1 min hard, equal rest",
        "Hard is RPE 8. Rest by rowing light for the same time",
        18,
      ),
    ],
    14: [X("Hard/Easy Rounds", "5", "90 sec hard + 90 sec easy", "Hard is RPE 8 to 9", 15)],
    15: [X("Hard/Easy Rounds", "6", "90 sec hard + 60 sec easy", "Hard is RPE 8 to 9", 15)],
    16: [X("Easy Row", "1", "10 min easy", "RPE 4 to 5. Log how the retest week felt", 10)],
  };

  const pw = (w - 1) % 4;
  const ph = Math.floor((w - 1) / 4);
  let inc;
  if (ph === 0) {
    const m = [14, 15, 18, 14][pw];
    inc = [X("Incline Walk", "1", m + " min at 8% incline", "Brisk walk, no handrails, 3.0 to 3.5 mph", m)];
  } else if (ph === 1) {
    const r = [5, 6, 6, 5][pw];
    const pct = pw === 2 ? 12 : 10;
    inc = [
      X(
        "Incline Rounds",
        String(r),
        "2 min at " + pct + "% incline + 1 min at 3%",
        "Brisk walk, no handrails, RPE 7",
        r * 3,
      ),
    ];
  } else if (ph === 2) {
    const r = [4, 5, 4, 4][pw];
    const top = pw === 2 ? "6, 8, 10, 12, and 14%" : "6, 8, 10, and 12%";
    inc = [
      X(
        "Incline Ladder",
        String(r),
        "1 min each at " + top,
        "Brisk walk, no handrails. Reset to 6% between rounds",
        r * (pw === 2 ? 5 : 4),
      ),
    ];
  } else {
    const o = [
      ["15 min at 12% incline", 15, "Fastest walk you can hold, no handrails"],
      ["16 min at 12% incline", 16, "Fastest walk you can hold, no handrails"],
      ["16 min at 14% incline", 16, "Fastest walk you can hold, no handrails"],
      ["14 min at 4% incline", 14, "Retest week recovery. Easy and relaxed"],
    ][pw];
    inc = [X("Max Incline Walk", "1", o[0], o[2], o[1])];
  }
  return { tread: T[w].concat([cool]), rowMon: M[w], rowThu: R[w], incline: inc };
}

function build16WeekDays(planId, weekNum) {
  const prof = P16_PROFILES[planId] || P16_PROFILES["16wk-conditioning"];
  const pw = (weekNum - 1) % 4;
  const ph = Math.floor((weekNum - 1) / 4);
  const c = p16Cardio(weekNum);
  const mk = (arr, kind) => arr.map((d, i) => p16Ex(d, i, pw, weekNum, prof, kind));
  const deload = pw === 3 && weekNum !== 16;
  const retest = weekNum === 1 || weekNum === 16;
  const phaseNote = [
    "New movement block for 4 weeks. Learn the patterns before adding load.",
    "New movement block. More single-leg and rotational work.",
    "New movement block. Speed and power, with no jumping.",
    "New movement block. Complexes and heavier carries.",
  ][ph];
  const tipOf = (base) => (deload ? "Deload week: fewer sets, keep the effort smooth. " : "") + base;
  const rest = (label, name, tip) => ({
    label,
    name,
    tag: "rest",
    duration: "",
    warmup: null,
    sections: [],
    tip,
  });

  return [
    {
      label: "MON",
      name: "Lower Body + Rower",
      tag: "strength",
      duration: "40 to 45 min",
      warmup: "5 min: easy rower, hip circles, bodyweight good mornings, cat-cow",
      sections: [
        { title: "Lower Body", exercises: mk(P16_MOVES.lower[ph], "main") },
        { title: retest ? "Rower Benchmark" : "Rower Intervals", exercises: c.rowMon },
      ],
      tip: tipOf(
        retest
          ? "Do the 2000m row at the end and log your time. It is your benchmark for week 16."
          : phaseNote,
      ),
    },
    {
      label: "TUE",
      name: "Treadmill Intervals + Core",
      tag: "cardio",
      duration: "35 to 45 min",
      warmup: "5 min treadmill: walk to an easy jog, leg swings",
      sections: [
        { title: retest ? "Treadmill Benchmark" : "Treadmill", exercises: c.tread },
        { title: "Core", exercises: mk(P16_MOVES.core[ph], "core") },
      ],
      tip: tipOf(
        retest
          ? "The mile test sets your baseline. Run it evenly rather than starting too fast."
          : "RPE 6 is a steady effort you could talk through in short phrases. RPE 8 is hard enough that you only want to say a word or two.",
      ),
    },
    rest(
      "WED",
      "Open Day",
      "Open day. An easy 20 to 30 minute walk is a good use of it if you feel like moving.",
    ),
    {
      label: "THU",
      name: "Upper Body + Rower Finisher",
      tag: "strength",
      duration: "40 to 45 min",
      warmup: "5 min: easy rower, arm circles, band pull-aparts, scap push-ups",
      sections: [
        { title: "Upper Body", exercises: mk(P16_MOVES.upper[ph], "main") },
        { title: "Rower Finisher", exercises: c.rowThu },
      ],
      tip: tipOf(phaseNote),
    },
    rest("FRI", "Open Day", "Open day. Rest, or an easy walk if you want it."),
    {
      label: "SAT",
      name: "Conditioning Circuit + Incline Finisher",
      tag: "circuit",
      duration: "35 to 40 min",
      warmup: "5 min: leg swings, hip circles, arm swings, easy marching",
      sections: [
        { title: "Conditioning Circuit", exercises: mk(P16_MOVES.circuit[ph], "circuit") },
        { title: "Treadmill Incline Finisher", exercises: c.incline },
      ],
      tip: tipOf(
        "Work the timer, rest about 20 sec, then move on. Keep every rep clean even when your heart rate is up.",
      ),
    },
    rest("SUN", "Full Rest", "Full rest. Sleep well and prep food for the week."),
  ];
}

WORKOUT_PLAN_DATA["16wk-conditioning"] = {
  id: "16wk-conditioning",
  name: "16-Week Conditioning: Treadmill + Rower (old)",
  description: "4 morning sessions, 30 to 45 min · TRX · DB · KB (12, 25, 53 lb) · Treadmill · Rower",
  totalWeeks: 16,
  daysPerWeek: 4,
  phases: P16_PHASES,
  weekFocus: P16_FOCUS,
  baseDays: [],
};
WORKOUT_PLAN_DATA["16wk-conditioning-v2"] = {
  id: "16wk-conditioning-v2",
  name: "16-Week Conditioning: Treadmill + Rower (Bosu + Bands) (old)",
  description: "4 morning sessions, 30 to 45 min · TRX · DB · KB · Bosu · Bands · Treadmill · Rower",
  totalWeeks: 16,
  daysPerWeek: 4,
  phases: P16_PHASES,
  weekFocus: P16_FOCUS,
  baseDays: [],
};

// ============================================================
// 16-WEEK PARTNER PLAN: 4 weight-training days, built for two
// Same movements for both people, only the loads differ.
// Cardio is two back-to-back rounds, one on the treadmill and one on the rower.
// Joseph's plan starts on the treadmill, Laura's starts on the rower, so both
// machines are always in use and nobody waits. Swap when the round time is up.
// ============================================================
const PP_FOCUS = {
  1: "Benchmark Friday: 1 mile and 2000m row. Learn the new movements",
  2: "Find your rhythm. A few more reps",
  3: "Add a set. Longer machine rounds",
  4: "Deload: fewer sets, smooth and fresh",
  5: "New movement block. Single-leg work and hill repeats",
  6: "Add a set. Push the pace on the machines",
  7: "Hardest week of the Build block",
  8: "Deload: back off before the next phase",
  9: "New movement block. Speed and sprint rounds",
  10: "More speed volume. Hold form when it gets hard",
  11: "Longer hard efforts. Stay in control",
  12: "Deload: easy week before the Peak phase",
  13: "Peak phase. Heavier carries and race pace work",
  14: "Race pace on the rower, tempo on the treadmill",
  15: "Hardest week of the plan. Keep your form when tired",
  16: "Retest Friday: 1 mile and 2000m row. Compare to week 1",
};

// day order: 0 Lower A (quads, glutes) · 1 Upper A (push + back) · 2 Lower B (hinge, hamstrings) · 3 Upper B (pull, shoulders, arms)
// strength: [name, reps, unit, note]     timed: [name, null, null, note, seconds]
const PP_MOVES = [
  [
    // Lower A
    [
      // Phase 1
      [
        "Cossack Squat",
        8,
        " ea",
        "Hold a {L} KB at your chest. Sit into one side, keep the straight leg's heel down",
      ],
      ["KB Zercher Squat", 10, "", "{H} KB in the crook of your elbows. Chest tall, sit between the hips"],
      [
        "Banded Reverse Lunge",
        8,
        " ea",
        "Mini band above the knees, {M} KB at your chest. Step back, knee an inch off the floor, press through the front heel",
      ],
      [
        "Banded Single-Leg Glute Bridge",
        12,
        " ea",
        "Mini band above the knees. Drive through the heel, pause 1 sec at the top",
      ],
      [
        "Leg Extension (Bench Attachment)",
        15,
        "",
        "Sit tall on the leg developer, pad on the lower shins. Load {P} of bumper plates on the attachment. Extend, squeeze the quads 1 sec, lower in 3 sec",
      ],
    ],
    [
      // Phase 2
      [
        "Banded Goblet Squat",
        12,
        "",
        "Mini band above the knees, {M} KB at your chest. Push the knees out into the band",
      ],
      [
        "Rear-Foot Elevated Split Squat",
        8,
        " ea",
        "Back foot on a chair or bench, {M} KB at your chest. Drop straight down",
      ],
      [
        "Step-Up to Knee Drive",
        10,
        " ea",
        "Sturdy chair, {M} KB at your chest. Drive the opposite knee up, no push off the back foot",
      ],
      [
        "Wall Sit with Band Press-Out",
        null,
        null,
        "Mini band above the knees, press out into the band, thighs parallel to the floor",
        35,
      ],
      [
        "Leg Extension (Bench Attachment)",
        12,
        "",
        "Sit tall on the leg developer, pad on the lower shins. Extend, squeeze the quads 1 sec, lower in 3 sec. Load {P} of bumper plates on the attachment to start, add weight when 12 clean reps feel easy.",
      ],
    ],
    [
      // Phase 3
      [
        "Tempo Goblet Squat",
        8,
        "",
        "{H} KB at your chest. 3 sec down, 1 sec pause at the bottom, stand tall",
      ],
      [
        "Curtsy Lunge",
        8,
        " ea",
        "{M} KB at your chest. Step behind and across, front knee tracks over the toes",
      ],
      [
        "Banded Monster Walk",
        12,
        " steps ea",
        "Mini band above the knees. Stay low in a quarter squat, no knee cave",
      ],
      [
        "Lateral Lunge",
        8,
        " ea",
        "{M} KB at your chest. Sit back into one hip, the other leg stays straight",
      ],
      [
        "Single-Leg Extension (Bench Attachment)",
        10,
        " ea",
        "One leg at a time on the leg developer, squeeze at the top, 3 sec lower. Go light and slow.",
      ],
    ],
    [
      // Phase 4
      [
        "KB Racked Squat",
        8,
        " ea",
        "{M} KB in the rack position on one side. Switch sides each set, stay tall",
      ],
      ["Walking Lunge", 10, " total", "{M} KB at your chest. Long steps, back knee taps down softly"],
      [
        "Sissy Squat (TRX Handle Assist)",
        8,
        "",
        "Hold a TRX handle with your hands. Lean back, knees travel forward. Take turns on the TRX",
      ],
      [
        "Banded Wall Sit",
        null,
        null,
        "Mini band above the knees, {M} KB held at your chest, thighs parallel",
        40,
      ],
      [
        "Leg Extension, 3-Sec Lower",
        12,
        "",
        "Leg developer, extend with both legs, lift with both and lower slowly. Load {P} of bumper plates on the attachment to start and add weight over the weeks.",
      ],
    ],
  ],
  [
    // Upper A
    [
      // Phase 1
      ["DB Bench Press", 10, "", "Flat bench, DBs over the chest. Lower until the elbows pass the bench, pause 1 sec, press up. Pick a DB you can control"],
      [
        "Half-Kneeling Single-Arm Press",
        8,
        " ea",
        "{M} KB or a DB. Squeeze the glute on the kneeling side, ribs down",
      ],
      [
        "TRX Row",
        10,
        "",
        "Hands only in the handles. Walk the feet forward to make it harder. Take turns on the TRX",
      ],
      [
        "Banded Pull-Apart",
        15,
        "",
        "Long band held in front of the chest, pull it apart and squeeze the shoulder blades",
      ],
      ["Banded Push-Up", 8, "", "Band across the upper back, ends under the hands. Knees down to scale"],
    ],
    [
      // Phase 2
      [
        "Archer Push-Up",
        6,
        " ea",
        "Wide hands, shift to one side while the other arm stays straight. Knees down to scale",
      ],
      [
        "KB Gorilla Row",
        8,
        " ea",
        "Two KBs on the floor, wide stance. Row one then the other, hips stay level",
      ],
      [
        "Tall-Kneeling DB Press",
        8,
        "",
        "Kneel tall, squeeze the glutes, ribs down. Press the DBs overhead and lower slowly",
      ],
      [
        "Banded Face Pull",
        12,
        "",
        "Band anchored at chest height. Pull to the face, elbows high, squeeze the back of the shoulders",
      ],
      [
        "Bench Skull Crusher",
        10,
        "",
        "Lie flat on the bench, lower the DBs toward your forehead, elbows point up.",
      ],
    ],
    [
      // Phase 3
      ["Spiderman Push-Up", 8, " ea", "Bring the knee toward the elbow on the way down, hips stay low"],
      [
        "TRX Single-Arm Rotational Row",
        8,
        " ea",
        "Rotate the chest open as you row, slow return. Take turns on the TRX",
      ],
      [
        "Incline DB Press",
        10,
        "",
        "Bench at 30 to 45 degrees, elbows at about 45 degrees from the body. Press up, control the lower.",
      ],
      [
        "Bench Plate Pullover",
        12,
        "",
        "Upper back across the bench, hips low, one bumper plate ({P}) held with both hands. Arc back and over the chest.",
      ],
      ["Banded Straight-Arm Pulldown", 12, "", "Band anchored high, arms straight, sweep down to the thighs"],
    ],
    [
      // Phase 4
      ["Pike Push-Up", 8, "", "Hips high, head travels between the hands, feet stay flat"],
      [
        "Decline Push-Up",
        8,
        "",
        "Feet on the bench, hands on the floor, body in a straight line. Knees down or feet on the floor to scale",
      ],
      ["TRX Archer Row", 8, " ea", "Pull to one side while the other arm stays long. Take turns on the TRX"],
      [
        "Incline DB Press, Tempo",
        8,
        "",
        "Bench at 30 to 45 degrees. 3 sec lower, 1 sec pause, press up.",
      ],
      [
        "Banded Triceps Pushdown",
        12,
        "",
        "Band anchored high, elbows pinned to the ribs, squeeze at the bottom",
      ],
    ],
  ],
  [
    // Lower B
    [
      // Phase 1
      ["Kickstand RDL", 10, " ea", "{M} KB, back foot resting lightly for balance. Hinge with a flat back"],
      [
        "Banded Good Morning",
        12,
        "",
        "Band under the feet and over the shoulders. Hinge until the hamstrings load",
      ],
      [
        "Leg Curl (Bench Attachment)",
        12,
        "",
        "Lie face down on the leg developer, pad above the heels. Load {P} of bumper plates on the attachment. Curl, squeeze 1 sec, lower in 3 sec",
      ],
      [
        "Banded Frog Pump",
        15,
        "",
        "Mini band above the knees, soles of the feet together. Drive the hips up and squeeze",
      ],
      [
        "Banded Clamshell",
        15,
        " ea",
        "Side-lying, mini band above the knees, feet together. Open the top knee, hips stay stacked",
      ],
    ],
    [
      // Phase 2
      [
        "KB Clean (Reset Each Rep)",
        8,
        " ea",
        "{M} KB. Set it down between reps and clean from the floor, keep it close",
      ],
      [
        "Banded Sumo Deadlift",
        12,
        "",
        "Stand on a long band, {H} KB between the feet. Wide stance, drive the floor away",
      ],
      ["Hamstring Walkouts", 8, "", "Bridge position. Walk the heels out and back, hips stay high"],
      ["Plate Hip Thrust", 12, "", "Upper back on the flat bench, bumper plates on the hips (start at {P}, add a {H} KB on top later). Drive up, squeeze 1 sec at the top"],
      [
        "Leg Curl (Bench Attachment)",
        12,
        "",
        "Lie face down on the leg developer, pad above the heels. Curl, squeeze 1 sec, lower in 3 sec. Load {P} of bumper plates on the attachment to start and add weight over the weeks.",
      ],
    ],
    [
      // Phase 3
      [
        "KB Swing",
        null,
        null,
        "{H} KB. Hinge and snap the hips, the arms just guide the bell to chest height",
        30,
      ],
      ["KB High Pull", 12, "", "{M} KB between the feet. Drive the hips, pull to chest height, elbows high"],
      [
        "Banded Glute Bridge March",
        12,
        " ea",
        "Mini band above the knees. Hold the bridge and march slowly, hips level",
      ],
      ["KB Sumo Squat to High Pull", 10, "", "{M} KB. Squat wide, stand and pull to the chest, elbows lead"],
      [
        "Single-Leg Curl (Bench Attachment)",
        10,
        " ea",
        "One leg at a time on the leg developer, curl and squeeze, 3 sec lower. Go light and slow.",
      ],
    ],
    [
      // Phase 4
      [
        "KB Jefferson Deadlift",
        8,
        " ea",
        "{H} KB between the legs, straddle stance. Stand tall without twisting",
      ],
      [
        "KB Turkish Get-Up",
        3,
        " ea",
        "{M} KB. Go slow and keep your eyes on the bell. Stop at tall kneeling and reverse, so the bell is only overhead while you are lying or kneeling",
      ],
      [
        "Leg Curl, 3-Sec Lower",
        12,
        "",
        "Lie face down on the leg developer, curl up with both legs and lower slowly. Load {P} of bumper plates on the attachment to start and add weight over the weeks.",
      ],
      [
        "Banded Stiff-Leg Deadlift",
        10,
        "",
        "Stand on a long band, DBs in hand. Soft knees, hinge until the hamstrings load",
      ],
      ["KB Rack Carry", null, null, "{M} KB in the rack position, tall posture. Switch arms each round", 40],
    ],
  ],
  [
    // Upper B
    [
      // Phase 1
      [
        "TRX Y-Raise",
        10,
        "",
        "Walk the feet forward to make it harder. Arms form a Y, shoulder blades down. Take turns on the TRX",
      ],
      [
        "DB Bent-Over Reverse Fly",
        12,
        "",
        "Light DBs. Hinge, lead with the elbows, squeeze the shoulder blades",
      ],
      [
        "Bench-Supported Single-Arm DB Row",
        10,
        " ea",
        "Hand and knee on the flat bench, flat back, pull the elbow to the hip",
      ],
      ["Banded Lateral Raise", 12, "", "Stand on the band, raise to shoulder height, slow lower"],
      [
        "Preacher Curl (Bench Pad)",
        10,
        "",
        "Arms on the preacher pad, curl the DBs up and take 3 sec to lower",
      ],
    ],
    [
      // Phase 2
      ["TRX T-Fly", 10, "", "Body at an angle, arms out wide in a T, thumbs up. Take turns on the TRX"],
      [
        "Renegade Row",
        6,
        " ea",
        "Two DBs, plank with the feet wide. Row one side then the other, hips stay level",
      ],
      [
        "Chest-Supported DB Row",
        10,
        "",
        "Bench at 30 to 45 degrees, chest on the pad, DBs hang. Row the elbows to the ribs and squeeze.",
      ],
      [
        "Preacher Curl (Bench Pad)",
        10,
        "",
        "Arms on the preacher pad, curl the DBs up and take 3 sec to lower.",
      ],
      [
        "Bench Dip",
        12,
        "",
        "Hands on the bench edge, legs out in front. Lower until the elbows reach 90 degrees, press up. Bend the knees to scale.",
      ],
    ],
    [
      // Phase 3
      [
        "TRX Chest Fly",
        10,
        "",
        "Arms wide, soft elbows, squeeze the handles together at the top. Take turns on the TRX",
      ],
      [
        "Banded Kneeling Lat Pulldown",
        12,
        "",
        "Band anchored high, kneel tall, pull the elbows down to the ribs",
      ],
      [
        "Incline Bench Prone Y-T-W",
        6,
        " each",
        "Chest down on a bench set to 30 to 45 degrees, light DBs. Raise into a Y, then a T, then a W.",
      ],
      ["KB Upright Row", 10, "", "{M} KB held with both hands. Elbows lead, pull to the chest, slow lower"],
      [
        "Incline DB Curl",
        10,
        "",
        "Bench at 60 degrees, arms hang straight down and curl up, slow lower.",
      ],
    ],
    [
      // Phase 4
      ["DB High Pull", 10, "", "Hip drive, elbows lead high, control the lower"],
      ["Banded Single-Arm Row", 10, " ea", "Band anchored at chest height, row to the ribs, rotate slightly"],
      [
        "Single-Arm DB Floor Press",
        8,
        " ea",
        "Lying on the floor, press one DB up, other hand on the belly. Pause at the top",
      ],
      [
        "KB Turkish Get-Up",
        2,
        " ea",
        "{L} KB. Second get-up day of the week. Stop at tall kneeling and reverse, keep it light and focus on every position",
      ],
      ["Banded Curl, Slow Lower", 12, "", "Stand on the band, curl up, take 3 sec to lower"],
    ],
  ],
];

// optional core finishers. 4 moves each, two versions per phase.
const PP_CORE = [
  [
    // Phase 1
    [
      ["Dead Bug", 10, " ea", "Lower back pressed down, opposite arm and leg lower slowly"],
      ["Reverse Crunch", 12, "", "Lift the hips off the floor slowly, no momentum"],
      ["Side Plank with Reach", 8, " ea", "Thread the top arm under the body and open back up"],
      [
        "Banded Pallof Press",
        10,
        " ea",
        "Band anchored at chest height to your side. Press out, resist the pull",
      ],
    ],
    [
      ["Bird Dog", 10, " ea", "Pause 2 sec at full extension, hips level"],
      ["Plank Shoulder Taps", 20, " total", "Feet wide, hips do not rock"],
      ["Hollow Hold", null, null, "Lower back pressed down, arms overhead, legs low", 25],
      ["Tall-Kneeling Band Chop", 10, " ea", "Band anchored high. Chop down and across, ribs stay stacked"],
    ],
  ],
  [
    // Phase 2
    [
      ["Flutter Kicks", null, null, "Lower back pressed down, small fast kicks", 30],
      ["Bicycle Crunch", 20, " total", "Slow and controlled, elbow to opposite knee"],
      ["Banded Dead Bug", 10, " ea", "Hold the band in both hands and press out as the opposite leg lowers"],
      ["Side Plank Hip Dips", 10, " ea", "Elbow under the shoulder, lower the hip and lift it back up"],
    ],
    [
      ["Hollow Rocks", 12, "", "Lower back pressed down, rock as one piece"],
      ["Bear Crawl Hold", null, null, "Knees an inch off the floor, flat back", 30],
      ["Banded Woodchop", 10, " ea", "Band anchored low, pull up and across, pivot the back foot"],
      ["Plank Reach-Outs", 10, " ea", "High plank, reach one arm forward, hips stay level"],
    ],
  ],
  [
    // Phase 3
    [
      ["V-Ups", 12, "", "Reach hands to toes, lower slowly"],
      ["Suitcase Carry", null, null, "{H} KB in one hand, walk tall, switch hands each round", 40],
      ["KB Halo", 8, " ea direction", "{L} KB around the head, ribs down, slow circles"],
      ["Slow Mountain Climber", 20, " total", "High plank, drive each knee in slowly, hips level"],
    ],
    [
      ["Plank with Leg Lift", 10, " ea", "Forearm plank, lift one leg, squeeze the glute, no rocking"],
      ["Plate Russian Twist", 20, " total", "Hold one bumper plate ({P}) at the chest, feet down, rotate from the ribs"],
      ["Hollow Body Hold", null, null, "Lower back pressed down, arms and legs long", 30],
      ["Reverse Crunch", 12, "", "Lift the hips off the floor slowly, no momentum"],
    ],
  ],
  [
    // Phase 4
    [
      ["KB Plank Drag", 8, " ea", "High plank, drag a {L} KB under the body side to side, hips stay level"],
      [
        "Leg Lowers",
        10,
        "",
        "Lying on your back, legs straight up, lower slowly and stop an inch off the floor",
      ],
      [
        "Forearm Plank Saw",
        null,
        null,
        "Feet on a towel on a smooth floor, rock back and forward a few inches",
        30,
      ],
      ["Weighted Sit-Up", 10, "", "{L} KB held at the chest, sit up tall, lower with control"],
    ],
    [
      [
        "Banded Pallof Press",
        10,
        " ea",
        "Band anchored at chest height to your side. Press out, resist the pull",
      ],
      ["Superman Pulse", 15, "", "Face down, lift the arms and legs and pulse small. Keep the neck long"],
      ["Side Plank", null, null, "Hold one side, then switch each round. Hips stacked, long line", 30],
      ["Bicycle Crunch", 20, " total", "Slow and controlled, elbow to opposite knee"],
    ],
  ],
];

// Saturday: total body circuit. Overhead work only while kneeling. Bench moves start in week 5.
const PP_SAT = [
  [
    // Phase 1 (bench moves are 1 and 3, bench stays flat)
    [
      "DB Bench Press",
      10,
      "",
      "Flat bench, DBs over the chest. Lower until the elbows pass the bench, pause 1 sec, press up",
    ],
    [
      "Plate Sit-Up",
      10,
      "",
      "Lie on the floor, knees bent, hold a bumper plate ({P} to start) at the chest. Sit up tall, lower with control",
    ],
    [
      "Plate Hip Thrust",
      12,
      "",
      "Upper back on the flat bench, bumper plates on the hips ({P} to start). Drive up, squeeze 1 sec at the top",
    ],
    [
      "Squat to Banded Row",
      10,
      "",
      "Long band anchored at chest height, hold it in both hands. Sit into a squat with straight arms, stand and row to the ribs",
    ],
    [
      "Plate Dead Bug",
      8,
      " ea",
      "Lie on your back, hold a bumper plate ({P} to start) over the chest with straight arms. Lower the opposite leg slowly, lower back stays pressed down",
    ],
  ],
  [
    // Phase 2
    [
      "Bench-Supported Single-Arm DB Row",
      10,
      " ea",
      "Hand and knee on the flat bench, flat back, pull the elbow to the hip",
    ],
    [
      "Plate Reverse Lunge",
      8,
      " ea",
      "Hold a bumper plate ({P} to start) at the chest. Step back, knee an inch off the floor, press through the front heel",
    ],
    [
      "Rear-Foot Elevated Split Squat",
      8,
      " ea",
      "Back foot on the flat bench, {M} KB at your chest. Drop straight down",
    ],
    [
      "Plate Pull-Through",
      8,
      " ea",
      "High plank, feet wide, bumper plate on the floor. Drag it across under the body, hips stay level",
    ],
    [
      "Half-Kneeling DB Clean and Press",
      6,
      " ea",
      "Half-kneel, one DB. Clean it to the shoulder, press overhead, lower slowly. Squeeze the kneeling glute",
    ],
  ],
  [
    // Phase 3
    [
      "Decline Push-Up",
      10,
      "",
      "Feet on the flat bench, hands on the floor, body in a straight line. Knees down or feet on the floor to scale",
    ],
    [
      "Plate Cossack Squat",
      8,
      " ea",
      "Hold a bumper plate ({P} to start) at the chest. Sit into one side, keep the straight leg's heel down",
    ],
    [
      "Bench Plate Pullover",
      12,
      "",
      "Upper back across the flat bench, hips low, one bumper plate ({P}) held with both hands. Arc back and over the chest",
    ],
    [
      "Plate Bear Crawl Drag",
      6,
      " ea",
      "Knees an inch off the floor, bumper plate on the floor in front of you. Push it forward with one hand, then drag it back, hips level",
    ],
    [
      "Tall-Kneeling Plate Halo",
      8,
      " each way",
      "Kneel tall, bumper plate ({P}) held at the chest. Circle it around the head, ribs down, glutes tight",
    ],
  ],
  [
    // Phase 4
    [
      "DB Bench Press, Tempo",
      8,
      "",
      "Flat bench. 3 sec lower, 1 sec pause, press up",
    ],
    [
      "Plate Sit-Up with Twist",
      10,
      "",
      "Lie on the floor, knees bent, hold a bumper plate at the chest. Sit up, twist to one side, lower slowly, alternate sides",
    ],
    [
      "Single-Leg Plate Hip Thrust",
      8,
      " ea",
      "Upper back on the flat bench, one foot planted, bumper plate ({P}) on the hips. Drive up, hips level",
    ],
    [
      "Plate Front Raise",
      12,
      "",
      "Stand tall, bumper plate held with both hands. Raise to shoulder height only, slow lower, ribs down",
    ],
    [
      "Single-Leg Plate RDL",
      8,
      " ea",
      "Hold a bumper plate ({P} to start) at the chest. Hinge on one leg with a flat back, squeeze the glute to stand",
    ],
  ],
];

const PP_PROFILES = {
  "16wk-pair": { H: "53 lb", M: "25 lb", L: "12 lb", P: "20 lb", swap: {}, first: "tread" },
  "16wk-pair-v2": { H: "25 lb", M: "12 lb", L: "12 lb", P: "10 lb", swap: {}, first: "row" },
};

function ppMachines(d, ph, pw, w, deload) {
  const L =
    w === 1 || w === 16
      ? 10
      : [
          [6, 7, 7, 6],
          [7, 7, 8, 6],
          [7, 8, 8, 6],
          [8, 8, 8, 6],
        ][ph][pw];
  const R = (cycle) => String(Math.max(1, Math.round(L / cycle)));
  const X = (name, sets, reps, note) => ({
    name,
    sets,
    reps,
    note: note + (deload ? " Deload week: ease off one notch." : ""),
    est: L,
  });
  const Lm = String(L);
  const tr = [
    [
      [
        X("Run/Walk Intervals", R(2), "1 min run + 1 min walk", "Run at RPE 6, walk at 3.0 mph, 1% incline"),
        X("Incline Walk", "1", Lm + " min at 8% incline", "Brisk walk, no handrails, 3.0 to 3.5 mph"),
        X(
          "Run/Walk Intervals",
          R(3),
          "2 min run + 1 min walk",
          "Run at RPE 6 to 7, walk at 3.0 mph, 1% incline",
        ),
        X("Easy Jog", "1", Lm + " min easy", "RPE 5, relaxed breathing, 1% incline"),
      ],
      [
        X(
          "Hill Repeats",
          R(2),
          "1 min at 6% incline + 1 min walk",
          "Hard but controlled, RPE 7. Walk at 0% between",
        ),
        X("Incline Rounds", R(3), "2 min at 10% incline + 1 min at 3%", "Brisk walk, no handrails, RPE 7"),
        X("Tempo Run", "1", Lm + " min steady hard", "RPE 7. Hold an even pace the whole way"),
        X("Run/Walk Intervals", R(3), "2 min run + 1 min walk", "Run at RPE 7, walk at 3.0 mph"),
      ],
      [
        X("Speed Intervals", Lm, "30 sec fast + 30 sec easy", "Fast is RPE 8, easy is a walk or slow jog"),
        X("Incline Climb", "1", Lm + " min, start at 4% and add 1% every minute", "Brisk walk, no handrails"),
        X("Tempo Run", "1", Lm + " min steady hard", "RPE 7 to 8, even pace"),
        X("Speed Intervals", Lm, "40 sec fast + 20 sec easy", "Fast is RPE 8, easy is a walk"),
      ],
      [
        X("Hard Hill Repeats", R(2), "1 min fast at 8% incline + 1 min walk", "RPE 8. Walk at 0% between"),
        X("Max Incline Walk", "1", Lm + " min at 12% incline", "Fastest walk you can hold, no handrails"),
        X("Tempo Run", "1", Lm + " min steady hard", "RPE 8, last minute all out"),
        X("Race Pace Repeats", R(3), "2 min hard + 1 min easy", "Hard is RPE 8, easy is a walk"),
      ],
    ],
  ][0][ph][d];
  const rw = [
    [
      X(
        "Rower Intervals",
        R(2.7),
        "250m + 90 sec rest",
        "Moderate pace RPE 6, damper 4 to 5, 22 to 24 strokes per minute",
      ),
      X("Steady Row", "1", Lm + " min", "Conversational pace, RPE 5, 20 to 22 strokes per minute"),
      X("Hard/Easy Rounds", R(2), "1 min hard + 1 min easy", "Hard is RPE 7, easy is light strokes"),
      X("30/30 Rounds", Lm, "30 sec hard + 30 sec easy", "Hard is RPE 7, easy is light strokes"),
    ],
    [
      X("Rower Repeats", R(3.3), "500m + 60 sec rest", "RPE 7, hold the same split every rep"),
      X("Steady Row", "1", Lm + " min", "RPE 6. Every 2 minutes, take 10 hard strokes"),
      X("Hard/Easy Rounds", R(2), "1 min hard + 1 min easy", "Hard is RPE 8, easy is light strokes"),
      X("30/30 Rounds", Lm, "30 sec hard + 30 sec easy", "Hard is RPE 8"),
    ],
    [
      X(
        "10/10 Sprints",
        "2",
        "8 rounds of 10 sec all out + 10 sec easy, 60 sec rest between sets",
        "All out means all out. Easy means keep the handle moving",
      ),
      X("Steady Row", "1", Lm + " min", "RPE 6, smooth strokes"),
      X("Rower Repeats", R(3.3), "500m + 60 sec rest", "RPE 8, try to beat last week's split"),
      X("30/30 Rounds", Lm, "30 sec hard + 30 sec easy", "Hard is RPE 9"),
    ],
    [
      X("Race Pace Repeats", R(3.3), "500m + 60 sec rest", "Goal 2000m pace or faster"),
      X("Steady Row", "1", Lm + " min", "RPE 6, smooth and relaxed"),
      X("Hard/Easy Rounds", R(3), "90 sec hard + 90 sec easy", "Hard is RPE 8 to 9"),
      X("All-Out 250s", R(2.7), "250m all out + 90 sec rest", "Empty the tank every rep, then recover fully"),
    ],
  ][ph][d];
  const bk = [
    {
      1: X(
        "Steady Ride",
        "1",
        Lm + " min",
        "RPE 5, light to medium resistance, smooth pedaling, seated. Put tape on the resistance knob at light, medium and hard so you can repeat the same settings each week",
      ),
      3: X(
        "Easy Intervals",
        R(2),
        "1 min harder + 1 min easy",
        "Harder is RPE 7 at your medium tape mark, easy is the light mark and spinning freely",
      ),
    },
    {
      1: X(
        "Steady Ride",
        "1",
        Lm + " min",
        "RPE 6 at your medium tape mark. You can say a short sentence but not chat",
      ),
      3: X(
        "Hard/Easy Rounds",
        R(2),
        "1 min hard + 1 min easy",
        "Hard is RPE 8 at your hard tape mark, easy is the light mark",
      ),
    },
    {
      1: X(
        "Tempo Ride",
        "1",
        Lm + " min",
        "RPE 7 at medium to hard resistance, keep the pedal strokes smooth and even",
      ),
      3: X(
        "30/30 Rounds",
        Lm,
        "30 sec hard + 30 sec easy",
        "Hard is RPE 8 to 9 at medium resistance and fast legs, easy is the light mark",
      ),
    },
    {
      1: X(
        "Resistance Climb",
        "1",
        Lm + " min, add a notch of resistance every 2 min",
        "Start at your light mark, finish near your hard mark. RPE 6 rising to 8, stay seated",
      ),
      3: X(
        "Race Pace Rounds",
        R(3),
        "2 min hard + 1 min easy",
        "Hard is RPE 8 at your medium to hard mark, easy is the light mark",
      ),
    },
  ][ph];
  const bike = bk[d] || null;
  if (d === 3 && (w === 1 || w === 16)) {
    const re = w === 16;
    return {
      tread: {
        name: re ? "1 Mile Treadmill Retest" : "1 Mile Treadmill Test",
        sets: "1",
        reps: "1 mile for time",
        est: 10,
        note: re
          ? "Same incline and approach as week 1. Compare your time and speed"
          : "Pick a pace you can hold for the whole mile, 1% incline. Log your time and speed. You repeat this in week 16",
      },
      row: {
        name: re ? "2000m Row Retest" : "2000m Row Test",
        sets: "1",
        reps: "2000m for time",
        est: 10,
        note: re
          ? "Same damper and plan as week 1. Compare your time and split"
          : "Damper 4 to 5. Steady hard, even splits. Log your time and average split. You repeat this in week 16",
      },
      L: 10,
    };
  }
  return { tread: tr, row: rw, bike, L };
}

function build16PairDays(planId, weekNum) {
  const prof = PP_PROFILES[planId] || PP_PROFILES["16wk-pair"];
  const pw = (weekNum - 1) % 4;
  const ph = Math.floor((weekNum - 1) / 4);
  const deload = pw === 3 && weekNum !== 16;
  const retest = weekNum === 1 || weekNum === 16;
  const mk = (arr, kind) => arr.map((d, i) => p16Ex(d, i, pw, weekNum, prof, kind));
  const tipOf = (base) => (deload ? "Deload week: fewer sets, keep the effort smooth. " : "") + base;
  const second = (m) => (m.bike ? { ex: m.bike, label: "Bike" } : { ex: m.row, label: "Rower" });
  const order = (m) => {
    const sc = second(m);
    return prof.first === "tread" ? [m.tread, sc.ex] : [sc.ex, m.tread];
  };
  const swapNote =
    "Both of you do the same moves. One of you starts on the treadmill and the other on the second machine (rower or bike), then swap when the round time is up.";
  const rest = (label, name, tip) => ({
    label,
    name,
    tag: "rest",
    duration: "",
    warmup: null,
    sections: [],
    tip,
  });

  const strengthDay = (label, name, d, warm, tip) => {
    const m = ppMachines(d, ph, pw, weekNum, deload);
    const moves = PP_MOVES[d][ph];
    const useMoves = d === 3 && retest ? moves.slice(0, 3) : moves;
    const sl = second(m).label;
    const firstTitle = prof.first === "tread" ? "Round 1: Treadmill" : "Round 1: " + sl;
    const secondTitle = prof.first === "tread" ? "Round 2: " + sl : "Round 2: Treadmill";
    const core = PP_CORE[ph][d % 2];
    const [a, b] = order(m);
    return {
      label,
      name,
      tag: "strength",
      duration: "40 to 45 min",
      warmup: warm,
      sections: [
        { title: "Strength (same moves, your own weights)", exercises: mk(useMoves, "main") },
        { title: firstTitle + " (" + m.L + " min)", exercises: [a] },
        { title: secondTitle + " (" + m.L + " min)", exercises: [b] },
        { title: "Optional Core Finisher (about 5 min)", exercises: mk(core, "core") },
      ],
      tip: tipOf(tip + " " + swapNote),
    };
  };

  const satDay = () => {
    const rpe = deload
      ? "RPE 5 to 6, easy week"
      : ["RPE 6", "RPE 7", "RPE 7 to 8, push the last 30 sec", "RPE 8, push the last 30 sec"][ph];
    const order3 = prof.first === "tread" ? ["Treadmill", "Bike", "Rower"] : ["Bike", "Rower", "Treadmill"];
    const seq = order3.concat(order3).join(", ");
    const game = {
      name: "Cardio Swap Game",
      sets: "6",
      reps: "2 min each",
      note:
        "Your order: " +
        seq +
        ". " +
        rpe +
        ". About 15 sec to switch machines. Treadmill: jog or fast walk at 1% incline. Rower: smooth strokes, damper 4 to 5. Bike: your medium tape mark. You and your partner are always on different machines.",
      est: 13.5,
    };
    return {
      label: "SAT",
      name: "Bench Mix + Cardio Swap",
      tag: "circuit",
      duration: "40 to 45 min",
      warmup: "5 min: inchworms, hip circles, arm swings, bodyweight squats, cat-cow",
      sections: [
        { title: "Total Body Circuit (one set of each, then repeat)", exercises: mk(PP_SAT[ph], "core") },
        { title: "Cardio Swap Game (about 13 min)", exercises: [game] },
        { title: "Optional Core Finisher (about 5 min)", exercises: mk(PP_CORE[ph][1], "core") },
      ],
      tip: tipOf(
        "Total body with a bench mixed in. The bench stays flat the whole time. Bench moves and floor moves alternate, so one of you is on the bench while the other does the floor move, then swap. Keep the weights moderate and the pace steady. Swap machines every 2 minutes in the swap game.",
      ),
    };
  };

  return [
    strengthDay(
      "MON",
      "Lower A: Quads + Glutes",
      0,
      "5 min: hip circles, bodyweight squats, glute bridges, leg swings",
      "Take turns on shared gear like the TRX. Pick loads that leave 2 reps in the tank.",
    ),
    strengthDay(
      "TUE",
      "Upper A: Push + Back",
      1,
      "5 min: arm circles, band pull-aparts, scap push-ups, cat-cow",
      "Control the lowering on every rep. Share the TRX, one of you works while the other rests.",
    ),
    rest(
      "WED",
      "Open Day",
      "Open day. An easy 20 to 30 minute walk is a great use of it if you feel like moving.",
    ),
    strengthDay(
      "THU",
      "Lower B: Hinge + Hamstrings",
      2,
      "5 min: good mornings, hip hinges with a band, glute bridges, leg swings",
      "Flat back on every hinge. Stop a set when your form slips.",
    ),
    strengthDay(
      "FRI",
      "Upper B: Pull + Shoulders + Arms",
      3,
      "5 min: arm circles, band pull-aparts, thoracic rotations, scap push-ups",
      retest
        ? "Benchmark day: a shorter strength block, then the 1 mile and 2000m tests. Log both times, you repeat them in week 16."
        : "Squeeze at the top of every pull. Keep the shoulders down away from the ears.",
    ),
    satDay(),
    rest("SUN", "Full Rest", "Full rest. Sleep well and prep food for the week."),
  ];
}

WORKOUT_PLAN_DATA["16wk-pair"] = {
  id: "16wk-pair",
  name: "16-Week Partner Plan · Joseph (treadmill first)",
  description:
    "5 training days, 40 to 45 min · same moves as Laura · KB · DB · TRX · Bands · Bench · Treadmill · Rower · Bike",
  totalWeeks: 16,
  daysPerWeek: 5,
  phases: P16_PHASES,
  weekFocus: PP_FOCUS,
  baseDays: [],
};
WORKOUT_PLAN_DATA["16wk-pair-v2"] = {
  id: "16wk-pair-v2",
  name: "16-Week Partner Plan · Laura (rower first)",
  description:
    "5 training days, 40 to 45 min · same moves as Joseph · KB · DB · TRX · Bands · Bench · Treadmill · Rower · Bike",
  totalWeeks: 16,
  daysPerWeek: 5,
  phases: P16_PHASES,
  weekFocus: PP_FOCUS,
  baseDays: [],
};

// Builds a specific week's days with progressive overload applied
function buildWeekDays(planId, weekNum) {
  const plan = WORKOUT_PLAN_DATA[planId];
  if (!plan) return [];
  if (planId.indexOf("16wk-pair") === 0) return build16PairDays(planId, weekNum);
  if (planId.indexOf("16wk-") === 0) return build16WeekDays(planId, weekNum);
  const base = JSON.parse(JSON.stringify(plan.baseDays));

  // ── Deload week 5 ─────────────────────────────────────────
  if (weekNum === 5) {
    [0, 1, 3, 4].forEach((di) => {
      base[di].sections[0].exercises.forEach((ex) => {
        ex.sets = ex.sets === "4" ? "3" : "2";
      });
    });
    base[0].tip = "Deload week. Drop one set per exercise, keep weight and intensity.";
  }

  // ── Progressive KB load (weeks 3+) ───────────────────────
  if (weekNum >= 3 && weekNum !== 5) {
    // Heavier goblet squat
    base[0].sections[0].exercises[0].note = "53 lb KB · full depth · control the descent";
    // More circuit rounds
    base[2].sections[0].exercises.forEach((ex) => {
      if (ex.reps === "×3") ex.reps = weekNum >= 6 ? "×4" : "×3";
    });
  }

  // ── Evening run progressions ──────────────────────────────
  // TUE evening — Zone 2 build
  if (base[1].evening) {
    const ev = base[1].evening.sections[0].exercises[0];
    if (weekNum <= 2) {
      ev.sets = "45";
      ev.note = "Easy Zone 2 · conversational · build the base";
    } else if (weekNum <= 4) {
      ev.sets = "50";
      ev.note = "Zone 2 · push to 50 min · still conversational";
    } else if (weekNum === 5) {
      ev.sets = "35";
      ev.note = "Deload — shorter easy run · don't push it";
    } else if (weekNum <= 6) {
      ev.sets = "55";
      ev.note = "Zone 2 · 55 min continuous · strong aerobic base";
    } else {
      ev.sets = "60";
      ev.note = "Zone 2 · 60 min · longest Tuesday yet · you've got this";
    }
  }

  // THU evening — Tempo progression
  if (base[3].evening) {
    const runs = base[3].evening.sections[0].exercises;
    if (weekNum <= 2) {
      runs[1].sets = "20";
      runs[1].note = "Tempo · comfortably hard · 80–85% max HR";
    } else if (weekNum <= 4) {
      runs[1].sets = "25";
      runs[1].note = "Tempo · push the pace · 80–85% max HR";
    } else if (weekNum === 5) {
      runs[1].sets = "15";
      runs[1].note = "Deload — easy jog only · no tempo effort";
    } else if (weekNum <= 6) {
      runs[1].sets = "30";
      runs[1].note = "Tempo · 30 min strong · 80–85% max HR";
    } else {
      runs[1].sets = "30";
      runs[1].note = "Race pace · controlled and confident · peak fitness";
    }
  }

  // FRI evening — Medium long run progression
  if (base[4].evening) {
    const ev = base[4].evening.sections[0].exercises[1];
    if (weekNum <= 2) {
      ev.sets = "40";
      ev.note = "Zone 2 · easy after sprint work this morning";
    } else if (weekNum <= 4) {
      ev.sets = "45";
      ev.note = "Zone 2 · 45 min steady · building long run endurance";
    } else if (weekNum === 5) {
      ev.sets = "30";
      ev.note = "Deload — short easy run only";
    } else if (weekNum <= 6) {
      ev.sets = "50";
      ev.note = "Zone 2 · 50 min · strong medium long run";
    } else {
      ev.sets = "55";
      ev.note = "Zone 2 · 55 min · peak medium long run";
    }
  }

  // SAT evening — Strides (optional, no progression needed)

  // SAT long run progression
  if (base[5].sections[0]) {
    const lr = base[5].sections[0].exercises[1];
    if (weekNum <= 2) {
      lr.sets = "50";
      lr.note = "Zone 2 · steady · longest run of the week";
    } else if (weekNum <= 4) {
      lr.sets = "60";
      lr.note = "Zone 2 · 60 min · building long run base";
    } else if (weekNum === 5) {
      lr.sets = "40";
      lr.note = "Deload — shorter long run · keep it very easy";
    } else if (weekNum <= 6) {
      lr.sets = "70";
      lr.note = "Zone 2 · 70 min · half marathon prep";
    } else if (weekNum === 7) {
      lr.sets = "75";
      lr.note = "Zone 2 · 75 min · peak long run · you're ready";
    } else {
      lr.sets = "50";
      lr.note = "Taper long run · easy and fresh · race week coming";
    }
  }

  // ── Week 8 taper ─────────────────────────────────────────
  if (weekNum === 8) {
    base[0].tip = "Taper week — reduce effort. Stay sharp but don't crush yourself.";
    base[4].sections[1].exercises[0].sets = "3";
    base[4].sections[1].exercises[0].note = "Taper sprints — 3 only · stay sharp not tired";
  }

  return base;
}

const todayKey = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};
const dateKey = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};
const emptyGoals = { calories: 2000, protein: 150, carbs: 200, fat: 65 };
const LIGHT = {
  blue: "#d63c1a",
  blueDark: "#142033",
  blueLight: "#ffe9e3",
  green: "#00796b",
  greenLight: "#ddf6f2",
  orange: "#b37400",
  orangeLight: "#fff3d1",
  red: "#c62828",
  redLight: "#fde8e8",
  purple: "#1d5fbf",
  purpleLight: "#e2efff",
  bg: "#f3f6fa",
  card: "#ffffff",
  border: "#e3e8ef",
  text: "#142033",
  textMid: "#3c475a",
  textLight: "#5a6578",
  navy: "#142033",
  coral: "#ff5a36",
  sun: "#ffc233",
  teal: "#00b39f",
  sky: "#2f8cff",
  shadow: "0 4px 20px rgba(20,32,51,0.06)",
};
const DARK = {
  blue: "#e8502d",
  blueDark: "#0a101c",
  blueLight: "#3a1d16",
  green: "#2fd1bd",
  greenLight: "#0f2e2b",
  orange: "#ffc233",
  orangeLight: "#33290f",
  red: "#ff6b6b",
  redLight: "#3a1515",
  purple: "#6fb1ff",
  purpleLight: "#14284a",
  bg: "#0e1522",
  card: "#18223a",
  border: "#26344d",
  text: "#f1f4f9",
  textMid: "#c9d1de",
  textLight: "#9aa6ba",
  navy: "#0a101c",
  coral: "#ff6a48",
  sun: "#ffc233",
  teal: "#2fd1bd",
  sky: "#6fb1ff",
  shadow: "0 4px 20px rgba(0,0,0,0.25)",
};
const inputStyle = {
  width: "100%",
  background: "#f0f5f0",
  border: "1.5px solid #ddeadd",
  borderRadius: 12,
  padding: "13px 16px",
  color: "#1a2e1e",
  fontSize: 17,
  outline: "none",
  boxSizing: "border-box",
  fontFamily: "inherit",
  transition: "border-color 0.2s",
};
function MacroCircle({ value, goal, color, label, unit = "", textColor, C }) {
  const pct = Math.min((value / goal) * 100, 100);
  const over = value > goal;
  const r = 26,
    circ = 2 * Math.PI * r;
  const tc = textColor || (C ? C.text : "#1a2e1e");
  const tcLight = textColor ? "rgba(255,255,255,0.7)" : C ? C.textLight : "#7a9a7e";
  const tcMid = textColor ? "rgba(255,255,255,0.9)" : C ? C.textMid : "#4a6a50";
  const trackColor = textColor ? "rgba(255,255,255,0.2)" : C ? C.border : "#ddeadd";
  const red = C ? C.red : "#b84040";
  return React.createElement(
    "div",
    { style: { display: "flex", flexDirection: "column", alignItems: "center", gap: 4 } },
    React.createElement(
      "div",
      { style: { position: "relative", width: 64, height: 64 } },
      React.createElement(
        "svg",
        { width: 64, height: 64, viewBox: "0 0 64 64" },
        React.createElement("circle", {
          cx: 32,
          cy: 32,
          r: r,
          fill: "none",
          stroke: trackColor,
          strokeWidth: 5,
        }),
        React.createElement("circle", {
          cx: 32,
          cy: 32,
          r: r,
          fill: "none",
          stroke: over ? red : color,
          strokeWidth: 5,
          strokeDasharray: `${(pct / 100) * circ} ${circ}`,
          strokeDashoffset: circ * 0.25,
          strokeLinecap: "round",
          style: { transition: "stroke-dasharray 0.5s ease" },
        }),
      ),
      React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          },
        },
        React.createElement(
          "div",
          { style: { fontSize: 15, fontWeight: 800, color: over ? "#ffcdd2" : tc, lineHeight: 1 } },
          Math.round(value),
        ),
        React.createElement("div", { style: { fontSize: 12, color: tcLight, fontWeight: 600 } }, unit || "g"),
      ),
    ),
    React.createElement(
      "div",
      {
        style: {
          fontSize: 12,
          fontWeight: 800,
          color: tcMid,
          textTransform: "uppercase",
          letterSpacing: 0.5,
        },
      },
      label,
    ),
    React.createElement("div", { style: { fontSize: 13, color: tcLight } }, goal, unit || "g"),
  );
}
function ExerciseTimer({ C, duration, onDone }) {
  const [timeLeft, setTimeLeft] = React.useState(duration);
  const [running, setRunning] = React.useState(false);
  const [finished, setFinished] = React.useState(false);
  const intervalRef = React.useRef(null);

  React.useEffect(() => {
    setTimeLeft(duration);
    setRunning(false);
    setFinished(false);
  }, [duration]);

  React.useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            clearInterval(intervalRef.current);
            setRunning(false);
            setFinished(true);
            if (onDone) onDone();
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  const pct = Math.round((timeLeft / duration) * 100);
  const mins = Math.floor(timeLeft / 60);
  const secs = String(timeLeft % 60).padStart(2, "0");
  const color = finished ? C.green : timeLeft <= 5 ? "#e8521a" : C.blue;

  return React.createElement(
    "div",
    {
      style: {
        marginTop: 10,
        background: C.bg,
        borderRadius: 12,
        padding: "12px 14px",
        border: "1.5px solid " + color + "44",
      },
    },
    React.createElement(
      "div",
      { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 } },
      React.createElement(
        "div",
        { style: { fontSize: 28, fontWeight: 800, color, fontFamily: "monospace", letterSpacing: 1 } },
        finished ? "✓ Done!" : mins > 0 ? mins + ":" + secs : secs + "s",
      ),
      React.createElement(
        "div",
        { style: { display: "flex", gap: 8 } },
        !finished &&
          React.createElement(
            "button",
            {
              onClick: () => setRunning((r) => !r),
              style: {
                padding: "8px 16px",
                borderRadius: 10,
                border: "none",
                background: running ? "#e8521a" : color,
                color: "#fff",
                fontWeight: 800,
                fontSize: 14,
                cursor: "pointer",
                fontFamily: "inherit",
              },
            },
            running ? "Pause" : timeLeft === duration ? "Start" : "Resume",
          ),
        React.createElement(
          "button",
          {
            onClick: () => {
              setTimeLeft(duration);
              setRunning(false);
              setFinished(false);
            },
            style: {
              padding: "8px 12px",
              borderRadius: 10,
              border: "1.5px solid " + C.border,
              background: C.card,
              color: C.textMid,
              fontWeight: 700,
              fontSize: 13,
              cursor: "pointer",
              fontFamily: "inherit",
            },
          },
          "↺",
        ),
      ),
    ),
    React.createElement(
      "div",
      { style: { height: 6, background: C.border, borderRadius: 99, overflow: "hidden" } },
      React.createElement("div", {
        style: {
          height: "100%",
          width: pct + "%",
          background: color,
          borderRadius: 99,
          transition: "width 1s linear",
        },
      }),
    ),
  );
}

function PlanEditModal({ C, editingEx, editForm, setEditForm, onSave, onReset, onClose, isCustomized }) {
  if (!editingEx) return null;
  return React.createElement(
    "div",
    {
      style: {
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0,0,0,0.6)",
        zIndex: 1000,
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
      },
      onClick: (e) => {
        if (e.target === e.currentTarget) onClose();
      },
    },
    React.createElement(
      "div",
      {
        style: {
          background: C.card,
          borderRadius: "20px 20px 0 0",
          padding: 24,
          width: "100%",
          maxWidth: 480,
          maxHeight: "85vh",
          overflowY: "auto",
        },
      },
      React.createElement(
        "div",
        {
          style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
        },
        React.createElement(
          "div",
          { style: { fontSize: 16, fontWeight: 800, color: C.text } },
          "Edit Exercise",
        ),
        React.createElement(
          "button",
          {
            onClick: onClose,
            style: {
              background: C.border,
              border: "none",
              color: C.textMid,
              width: 32,
              height: 32,
              borderRadius: 99,
              fontSize: 16,
              cursor: "pointer",
              fontFamily: "inherit",
            },
          },
          "✕",
        ),
      ),
      React.createElement(
        "div",
        { style: { marginBottom: 14 } },
        React.createElement(
          "div",
          {
            style: {
              fontSize: 11,
              fontWeight: 800,
              color: C.textLight,
              textTransform: "uppercase",
              letterSpacing: 1,
              marginBottom: 6,
            },
          },
          "Exercise Name",
        ),
        React.createElement("input", {
          value: editForm.name || "",
          onChange: (e) => setEditForm((p) => ({ ...p, name: e.target.value })),
          style: {
            width: "100%",
            background: C.bg,
            border: "1.5px solid " + C.border,
            borderRadius: 10,
            padding: "10px 14px",
            color: C.text,
            fontSize: 14,
            outline: "none",
            boxSizing: "border-box",
            fontFamily: "inherit",
          },
        }),
      ),
      React.createElement(
        "div",
        { style: { display: "flex", gap: 10, marginBottom: 14 } },
        React.createElement(
          "div",
          { style: { flex: 1 } },
          React.createElement(
            "div",
            {
              style: {
                fontSize: 11,
                fontWeight: 800,
                color: C.textLight,
                textTransform: "uppercase",
                letterSpacing: 1,
                marginBottom: 6,
              },
            },
            "Sets",
          ),
          React.createElement("input", {
            value: editForm.sets || "",
            onChange: (e) => setEditForm((p) => ({ ...p, sets: e.target.value })),
            style: {
              width: "100%",
              background: C.bg,
              border: "1.5px solid " + C.border,
              borderRadius: 10,
              padding: "10px 14px",
              color: C.text,
              fontSize: 14,
              outline: "none",
              boxSizing: "border-box",
              fontFamily: "inherit",
            },
          }),
        ),
        React.createElement(
          "div",
          { style: { flex: 1 } },
          React.createElement(
            "div",
            {
              style: {
                fontSize: 11,
                fontWeight: 800,
                color: C.textLight,
                textTransform: "uppercase",
                letterSpacing: 1,
                marginBottom: 6,
              },
            },
            "Reps / Duration",
          ),
          React.createElement("input", {
            value: editForm.reps || "",
            onChange: (e) => setEditForm((p) => ({ ...p, reps: e.target.value })),
            style: {
              width: "100%",
              background: C.bg,
              border: "1.5px solid " + C.border,
              borderRadius: 10,
              padding: "10px 14px",
              color: C.text,
              fontSize: 14,
              outline: "none",
              boxSizing: "border-box",
              fontFamily: "inherit",
            },
          }),
        ),
      ),
      React.createElement(
        "div",
        { style: { marginBottom: 14 } },
        React.createElement(
          "div",
          {
            style: {
              fontSize: 11,
              fontWeight: 800,
              color: C.textLight,
              textTransform: "uppercase",
              letterSpacing: 1,
              marginBottom: 6,
            },
          },
          "Notes / Weight",
        ),
        React.createElement("input", {
          value: editForm.note || "",
          onChange: (e) => setEditForm((p) => ({ ...p, note: e.target.value })),
          placeholder: "e.g. 53 lb KB · slow eccentric",
          style: {
            width: "100%",
            background: C.bg,
            border: "1.5px solid " + C.border,
            borderRadius: 10,
            padding: "10px 14px",
            color: C.text,
            fontSize: 14,
            outline: "none",
            boxSizing: "border-box",
            fontFamily: "inherit",
          },
        }),
      ),
      React.createElement(
        "div",
        { style: { display: "flex", gap: 8, marginTop: 8 } },
        isCustomized &&
          React.createElement(
            "button",
            {
              onClick: onReset,
              style: {
                flex: 1,
                padding: 12,
                borderRadius: 12,
                border: "1.5px solid " + C.border,
                background: C.bg,
                color: C.textLight,
                fontWeight: 700,
                fontSize: 13,
                cursor: "pointer",
                fontFamily: "inherit",
              },
            },
            "Reset to Default",
          ),
        React.createElement(
          "button",
          {
            onClick: onSave,
            style: {
              flex: 2,
              padding: 12,
              borderRadius: 12,
              border: "none",
              background: C.blue,
              color: "#fff",
              fontWeight: 800,
              fontSize: 14,
              cursor: "pointer",
              fontFamily: "inherit",
            },
          },
          "Save Changes",
        ),
      ),
    ),
  );
}

function WorkoutPlanTab({
  C,
  userId,
  userName,
  googleUser,
  showToast,
  haptic,
  saveWorkout,
  workoutDate,
  challenges,
  logChallengeProgress,
}) {
  // ── State ─────────────────────────────────────────────────
  const [assignedPlanId, setAssignedPlanId] = React.useState(null);
  const [activeTimer, setActiveTimer] = React.useState(null);
  const [planProgress, setPlanProgress] = React.useState({});
  const [customExercises, setCustomExercises] = React.useState({});
  const [editingEx, setEditingEx] = React.useState(null);
  const [editForm, setEditForm] = React.useState({ name: "", sets: "", reps: "", note: "" });
  const [selectedWeek, setSelectedWeek] = React.useState(1);
  const [progressLoaded, setProgressLoaded] = React.useState(false);
  const weekInitRef = React.useRef(null);
  const [expandedDay, setExpandedDay] = React.useState(null);
  const [guidedDay, setGuidedDay] = React.useState(null);
  const [guidedStep, setGuidedStep] = React.useState(0);
  const [completedSets, setCompletedSets] = React.useState({});
  const [loading, setLoading] = React.useState(true);

  // Admin state (only visible to you)
  const [adminView, setAdminView] = React.useState(false);
  const [allUsers, setAllUsers] = React.useState({}); // {uid: {name, email, planId, progress}}
  const [assignEmail, setAssignEmail] = React.useState("");
  const [assignPlanId, setAssignPlanId] = React.useState("8wk-fat-loss-run");

  // Your UID — replace with your actual Firebase UID
  // Find it in Firebase console > Authentication, or add a console.log(userId) temporarily
  const ADMIN_UID = "Zb0aByrvCMSlff0JjCU2Lz6nz1P2";
  const isAdmin = userId === ADMIN_UID;

  // ── Firebase sync ─────────────────────────────────────────
  React.useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    // Load this user's assigned plan
    const assignRef = db.ref("userPlanAssignments/" + userId);
    assignRef.on("value", (snap) => {
      const planId = snap.val();
      setAssignedPlanId(planId || null);
      setLoading(false);
    });

    // Load this user's progress
    const progressRef = db.ref("userPlanProgress/" + userId);
    progressRef.on("value", (snap) => {
      setPlanProgress(snap.val() || {});
      setProgressLoaded(true);
    });

    return () => {
      assignRef.off();
      progressRef.off();
    };
  }, [userId]);

  // Open on the week you were last working on (once per plan, so manual week changes are never overridden)
  React.useEffect(() => {
    if (!progressLoaded || !assignedPlanId || weekInitRef.current === assignedPlanId) return;
    const pl = WORKOUT_PLAN_DATA[assignedPlanId];
    if (!pl) return;
    const prog = planProgress[assignedPlanId] || {};
    const doneIn = (w) => Object.entries(prog[w] || {}).filter(([, v]) => v).map(([k]) => Number(k));
    const weeks = Object.keys(prog).map(Number).filter((w) => w >= 1 && doneIn(w).length > 0);
    let target = 1;
    if (weeks.length) {
      target = Math.max(...weeks);
      try {
        const days = buildWeekDays(assignedPlanId, target);
        const training = days.map((d, i) => (d.tag !== "rest" ? i : -1)).filter((i) => i >= 0);
        const done = doneIn(target);
        if (training.length && training.every((i) => done.includes(i)) && target < pl.totalWeeks) target += 1;
      } catch (e) {}
    }
    weekInitRef.current = assignedPlanId;
    setSelectedWeek(target);
  }, [progressLoaded, assignedPlanId, planProgress]);

  // Admin: load all user assignments + progress
  React.useEffect(() => {
    if (!isAdmin) return;

    const assignmentsRef = db.ref("userPlanAssignments");
    assignmentsRef.on("value", async (snap) => {
      const assignments = snap.val() || {};
      const users = {};
      for (const [uid, planId] of Object.entries(assignments)) {
        users[uid] = { planId };
      }

      // Also pull progress summaries
      const progressSnap = await db.ref("userPlanProgress").get();
      const allProgress = progressSnap.val() || {};
      for (const uid of Object.keys(users)) {
        users[uid].progress = allProgress[uid] || {};
      }

      // Pull names from challenges/players if available (best-effort)
      const namesSnap = await db.ref("userNames").get();
      const names = namesSnap.val() || {};
      for (const uid of Object.keys(users)) {
        users[uid].name = names[uid]?.name || uid.slice(0, 8) + "...";
        users[uid].email = names[uid]?.email || "";
      }

      setAllUsers(users);
    });

    return () => db.ref("userPlanAssignments").off();
  }, [isAdmin]);

  // Save user's display name to Firebase so admin can see it
  React.useEffect(() => {
    if (!userId || !googleUser) return;
    db.ref("userNames/" + userId).set({
      name: googleUser.displayName || googleUser.email,
      email: googleUser.email || "",
    });
  }, [userId, googleUser]);

  // ── Progress helpers ──────────────────────────────────────
  const dayProgressKey = (planId, weekNum, dayIdx) => `${planId}/${weekNum}/${dayIdx}`;

  const isDayDone = (planId, weekNum, dayIdx) => !!planProgress[planId]?.[weekNum]?.[dayIdx];

  const markDayDone = async (planId, weekNum, dayIdx, doneOnly) => {
    await db.ref(`userPlanProgress/${userId}/${planId}/${weekNum}/${dayIdx}`).set(Date.now());
    // Save to localStorage so it shows in History and counts in Challenges
    try {
      const plan = WORKOUT_PLAN_DATA[planId];
      const dayData = plan ? buildWeekDays(planId, weekNum)[dayIdx] : null;
      if (dayData) {
        const d = new Date();
        const todayStr =
          d.getFullYear() +
          "-" +
          String(d.getMonth() + 1).padStart(2, "0") +
          "-" +
          String(d.getDate()).padStart(2, "0");
        const phaseName = plan.phases?.find((p) => p.weeks.includes(weekNum))?.name || "";
        const isRun = dayData.tag === "run";
        let newWorkout;
        if (isRun) {
          newWorkout = {
            id: Date.now(),
            type: "cardio",
            cardioType: "Running",
            name: "Week " + weekNum + " · " + dayData.name,
            date: todayStr,
            duration: 45,
            calories: "",
            distance: "",
            notes: "8-Week Plan · " + phaseName,
          };
        } else {
          const exercises = [];
          dayData.sections.forEach((sec, si) => {
            sec.exercises.forEach((ex, ei) => {
              const customEx = getExercise(planId, weekNum, dayIdx, si, ei, ex);
              const setCount = customEx.timed ? 1 : parseInt(customEx.sets) || 3;
              // Finishing early: only log what was actually checked off
              let keep = Array.from({ length: setCount }, (_, i) => i);
              if (doneOnly) keep = keep.filter((i) => doneOnly[`${dayIdx}-${si}-${ei}-${i}`]);
              if (!keep.length) return;
              exercises.push({
                name: customEx.name,
                sets: keep.map(() => ({
                  weight: "",
                  reps: customEx.timed ? customEx.sets + "s" : customEx.reps || "",
                  done: true,
                })),
              });
            });
          });
          newWorkout = {
            id: Date.now(),
            type: "workout",
            date: todayStr,
            name: "Week " + weekNum + " · " + dayData.name,
            exercises,
            startTime: Date.now() - 50 * 60 * 1000,
            endTime: Date.now(),
            notes: (doneOnly ? "Finished early · " : "") + "8-Week Plan · " + phaseName,
            editing: false,
          };
        }
        const stored = JSON.parse(localStorage.getItem("macro-tracker-data-v2") || "{}");
        const dw = stored.workouts || {};
        dw[todayStr] = [...(dw[todayStr] || []), newWorkout];
        stored.workouts = dw;
        localStorage.setItem("macro-tracker-data-v2", JSON.stringify(stored));
        if (saveWorkout) saveWorkout(newWorkout);
        // Auto-log progress for all active workout challenges
        if (logChallengeProgress && challenges) {
          Object.values(challenges).forEach((ch) => {
            if (!ch || !ch.players || !ch.endsAt) return;
            if (Date.now() > ch.endsAt) return; // ended
            if (!ch.players[userId]) return; // not in this challenge
            if (ch.type === "workout") {
              logChallengeProgress(ch.id, 1);
            }
          });
        }
      }
    } catch (e) {
      console.error("Plan log error:", e);
    }
    showToast("Day marked complete! 💪");
    haptic("success");
  };

  const clearDayDone = async (planId, weekNum, dayIdx) => {
    await db.ref(`userPlanProgress/${userId}/${planId}/${weekNum}/${dayIdx}`).remove();
    haptic("light");
  };

  // ── Custom exercises ──────────────────────────────────────
  const customKey = (planId, weekNum, dayIdx, si, ei) => `${planId}__${weekNum}__${dayIdx}__${si}__${ei}`;

  const getExercise = (planId, weekNum, dayIdx, si, ei, fallback) => {
    const key = customKey(planId, weekNum, dayIdx, si, ei);
    const exact = customExercises[key];
    if (exact) return { ...fallback, ...exact, orig: exact.orig || fallback.name };
    // Name/note edits carry forward to later weeks for the same original exercise
    let best = null;
    Object.values(customExercises).forEach((v) => {
      if (
        v &&
        v.orig &&
        fallback &&
        v.orig === fallback.name &&
        (v.fromWeek || 0) <= weekNum &&
        (!best || (v.fromWeek || 0) > (best.fromWeek || 0))
      )
        best = v;
    });
    if (best) return { ...fallback, name: best.name, note: best.note, orig: best.orig };
    return fallback;
  };

  // Load custom exercises from Firebase when plan is assigned
  React.useEffect(() => {
    if (!userId || !assignedPlanId) return;
    const ref = db.ref(`userPlanCustom/${userId}`);
    ref.on("value", (snap) => {
      const val = snap.val() || {};
      // Only load keys for this plan
      const filtered = {};
      Object.entries(val).forEach(([k, v]) => {
        if (k.startsWith(assignedPlanId + "__")) filtered[k] = v;
      });
      setCustomExercises(filtered);
    });
    return () => ref.off();
  }, [userId, assignedPlanId]);

  const saveEdit = () => {
    if (!editingEx) return;
    const { dayIdx, si, ei } = editingEx;
    const key = customKey(assignedPlanId, selectedWeek, dayIdx, si, ei);
    const val = {
      name: editForm.name || "",
      sets: editForm.sets || "",
      reps: editForm.reps || "",
      note: editForm.note || "",
      orig: (editingEx.ex && (editingEx.ex.orig || editingEx.ex.name)) || editForm.name || "",
      fromWeek: selectedWeek,
    };
    db.ref(`userPlanCustom/${userId}/${key}`)
      .set(val)
      .catch((err) => {
        console.error("save edit failed", err);
        showToast("Save failed: " + (err && err.message), "error");
      });
    setCustomExercises((prev) => ({ ...prev, [key]: val }));
    setEditingEx(null);
    showToast("Exercise updated ✓");
  };

  const resetEdit = (dayIdx, si, ei) => {
    const key = customKey(assignedPlanId, selectedWeek, dayIdx, si, ei);
    const orig = (editingEx && editingEx.ex && (editingEx.ex.orig || editingEx.ex.name)) || null;
    setCustomExercises((prev) => {
      const n = { ...prev };
      Object.keys(n).forEach((k) => {
        const v = n[k];
        if (k === key || (orig && v && v.orig === orig && (v.fromWeek || 0) <= selectedWeek)) {
          delete n[k];
          db.ref(`userPlanCustom/${userId}/${k}`).remove();
        }
      });
      return n;
    });
    setEditingEx(null);
    showToast("Reset to default ✓");
  };

  // ── Admin actions ─────────────────────────────────────────
  const assignPlan = async () => {
    const q = assignEmail.trim().toLowerCase();
    if (!q) {
      showToast("Enter an email or UID first", "error");
      return;
    }
    try {
      let uid = null,
        name = q;
      if (q.indexOf("@") === -1 && assignEmail.trim().length > 20) {
        uid = assignEmail.trim();
      } else {
        const snap = await db.ref("userNames").once("value");
        const all = snap.val() || {};
        const hit = Object.keys(all).find((k) => String((all[k] && all[k].email) || "").toLowerCase() === q);
        if (!hit) {
          showToast("User not found. They need to sign in once, or paste their UID", "error");
          return;
        }
        uid = hit;
        name = all[hit].name || q;
      }
      await db.ref("userPlanAssignments/" + uid).set(assignPlanId);
      showToast("Plan assigned to " + name + " ✓");
      setAssignEmail("");
      haptic("success");
    } catch (err) {
      console.error("assignPlan failed", err);
      showToast("Assign failed: " + (err && err.message ? err.message : err), "error");
    }
  };

  const removePlan = async (uid) => {
    await db.ref("userPlanAssignments/" + uid).remove();
    showToast("Plan removed");
  };

  // ── Computed values ───────────────────────────────────────
  const plan = assignedPlanId ? WORKOUT_PLAN_DATA[assignedPlanId] : null;
  const days = plan ? buildWeekDays(assignedPlanId, selectedWeek) : [];

  const getPhase = (w) => {
    if (!plan) return plan?.phases?.[0];
    return plan.phases.find((p) => p.weeks.includes(w)) || plan.phases[0];
  };

  const phase = getPhase(selectedWeek);

  const totalDone = plan
    ? Object.values(planProgress[assignedPlanId] || {})
        .flatMap((w) => Object.values(w))
        .filter(Boolean).length
    : 0;

  const weekDone = plan ? days.filter((_, i) => isDayDone(assignedPlanId, selectedWeek, i)).length : 0;

  const tagColors = {
    strength: { bg: "rgba(245,166,35,0.15)", color: "#d4944a", label: "Strength" },
    run: { bg: "rgba(76,175,80,0.15)", color: "#4caf50", label: "Run" },
    circuit: { bg: "rgba(232,82,26,0.15)", color: "#e8521a", label: "Circuit" },
    cardio: { bg: "rgba(74,158,255,0.12)", color: "#4a9eff", label: "Cardio" },
    active: { bg: "rgba(74,158,255,0.12)", color: "#4a9eff", label: "Recovery" },
    rest: { bg: C.border, color: C.textLight, label: "Rest" },
  };

  const toggleSet = (key) => {
    setCompletedSets((prev) => ({ ...prev, [key]: !prev[key] }));
    haptic("light");
  };

  // ════════════════════════════════════════════════════════
  // NOT SIGNED IN
  // ════════════════════════════════════════════════════════
  if (!googleUser) {
    return React.createElement(
      "div",
      { style: { textAlign: "center", padding: "60px 20px", color: C.textLight } },
      React.createElement("div", { style: { fontSize: 48, marginBottom: 12 } }, "📋"),
      React.createElement(
        "div",
        { style: { fontSize: 18, fontWeight: 800, color: C.textMid, marginBottom: 6 } },
        "Sign in to access your plan",
      ),
      React.createElement(
        "div",
        { style: { fontSize: 14 } },
        "Your coach will assign a plan to your account",
      ),
    );
  }

  // ════════════════════════════════════════════════════════
  // LOADING
  // ════════════════════════════════════════════════════════
  if (loading) {
    return React.createElement(
      "div",
      { style: { textAlign: "center", padding: "60px 20px", color: C.textLight } },
      React.createElement("div", { style: { fontSize: 36, marginBottom: 10 } }, "⏳"),
      React.createElement("div", { style: { fontSize: 15, fontWeight: 700 } }, "Loading your plan..."),
    );
  }

  // ════════════════════════════════════════════════════════
  // NO PLAN ASSIGNED
  // ════════════════════════════════════════════════════════
  if (!assignedPlanId && !isAdmin) {
    return React.createElement(
      "div",
      { style: { textAlign: "center", padding: "60px 20px", color: C.textLight } },
      React.createElement("div", { style: { fontSize: 48, marginBottom: 12 } }, "🏋️"),
      React.createElement(
        "div",
        { style: { fontSize: 18, fontWeight: 800, color: C.textMid, marginBottom: 6 } },
        "No plan assigned yet",
      ),
      React.createElement(
        "div",
        { style: { fontSize: 14 } },
        "Your coach will assign your plan — check back soon",
      ),
    );
  }

  // ════════════════════════════════════════════════════════
  // ADMIN VIEW
  // ════════════════════════════════════════════════════════
  if (isAdmin && adminView) {
    const daysInWeek = 7;
    const totalWeeks = 8;
    const maxDays = totalWeeks * daysInWeek; // rough ceiling

    return React.createElement(
      "div",
      { style: { animation: "fadeIn 0.2s ease" } },

      // Admin header
      React.createElement(
        "div",
        {
          style: {
            background: C.blue,
            borderRadius: 14,
            padding: "14px 16px",
            marginBottom: 14,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          },
        },
        React.createElement(
          "div",
          null,
          React.createElement(
            "div",
            {
              style: {
                fontSize: 12,
                color: "rgba(255,255,255,0.7)",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: 1,
              },
            },
            "Admin",
          ),
          React.createElement(
            "div",
            { style: { fontSize: 18, fontWeight: 800, color: "#fff" } },
            "Plan Management",
          ),
        ),
        React.createElement(
          "button",
          {
            onClick: () => setAdminView(false),
            style: {
              background: "rgba(255,255,255,0.2)",
              border: "none",
              color: "#fff",
              padding: "8px 14px",
              borderRadius: 10,
              fontWeight: 700,
              fontSize: 13,
              cursor: "pointer",
              fontFamily: "inherit",
            },
          },
          "← My Plan",
        ),
      ),

      // Assign plan
      React.createElement(
        "div",
        {
          style: {
            background: C.card,
            border: "none",
            borderRadius: 22,
            padding: 16,
            marginBottom: 14,
          },
        },
        React.createElement(
          "div",
          { style: { fontSize: 14, fontWeight: 800, color: C.text, marginBottom: 12 } },
          "Assign Plan to User",
        ),
        React.createElement("input", {
          placeholder: "their email or UID",
          value: assignEmail,
          onChange: (e) => setAssignEmail(e.target.value),
          style: {
            width: "100%",
            background: C.bg,
            border: `1.5px solid ${C.border}`,
            borderRadius: 10,
            padding: "10px 14px",
            color: C.text,
            fontSize: 14,
            outline: "none",
            boxSizing: "border-box",
            fontFamily: "inherit",
            marginBottom: 10,
          },
        }),
        React.createElement(
          "div",
          { style: { fontSize: 12, color: C.textLight, marginBottom: 8 } },
          "Plan to assign:",
        ),
        React.createElement(
          "div",
          { style: { display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 } },
          Object.values(WORKOUT_PLAN_DATA).map((p) =>
            React.createElement(
              "button",
              {
                key: p.id,
                onClick: () => setAssignPlanId(p.id),
                style: {
                  padding: "8px 14px",
                  borderRadius: 10,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                  fontFamily: "inherit",
                  border: assignPlanId === p.id ? `2px solid ${C.blue}` : `1.5px solid ${C.border}`,
                  background: assignPlanId === p.id ? `${C.blue}15` : C.bg,
                  color: assignPlanId === p.id ? C.blue : C.textMid,
                },
              },
              p.name,
            ),
          ),
        ),
        React.createElement(
          "button",
          {
            onClick: assignPlan,
            style: {
              width: "100%",
              padding: "12px",
              borderRadius: 12,
              border: "none",
              background: C.blue,
              color: "#fff",
              fontWeight: 800,
              fontSize: 14,
              cursor: "pointer",
              fontFamily: "inherit",
            },
          },
          "Assign Plan →",
        ),
      ),

      // Users with plans
      React.createElement(
        "div",
        { style: { fontSize: 14, fontWeight: 800, color: C.text, marginBottom: 10 } },
        `Active Users (${Object.keys(allUsers).length})`,
      ),
      Object.keys(allUsers).length === 0
        ? React.createElement(
            "div",
            { style: { textAlign: "center", padding: "24px 0", color: C.textLight, fontSize: 14 } },
            "No plans assigned yet",
          )
        : Object.entries(allUsers).map(([uid, user]) => {
            const userPlan = WORKOUT_PLAN_DATA[user.planId];
            // Count completed days for this user
            const doneCount = Object.values(user.progress[user.planId] || {})
              .flatMap((w) => Object.values(w))
              .filter(Boolean).length;
            const pct = userPlan
              ? Math.round((doneCount / (userPlan.totalWeeks * (userPlan.daysPerWeek || 5))) * 100)
              : 0; // 5 active days/week

            return React.createElement(
              "div",
              {
                key: uid,
                style: {
                  background: C.card,
                  border: "none",
                  borderRadius: 22,
                  padding: "14px 16px",
                  marginBottom: 10,
                },
              },
              React.createElement(
                "div",
                {
                  style: {
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: 8,
                  },
                },
                React.createElement(
                  "div",
                  null,
                  React.createElement(
                    "div",
                    { style: { fontSize: 15, fontWeight: 800, color: C.text } },
                    user.name,
                  ),
                  React.createElement("div", { style: { fontSize: 12, color: C.textLight } }, user.email),
                  React.createElement(
                    "div",
                    { style: { fontSize: 12, color: C.blue, fontWeight: 700, marginTop: 3 } },
                    userPlan?.name || user.planId,
                  ),
                ),
                React.createElement(
                  "button",
                  {
                    onClick: () => removePlan(uid),
                    style: {
                      background: C.border,
                      border: "none",
                      color: C.textLight,
                      width: 28,
                      height: 28,
                      borderRadius: 8,
                      fontSize: 14,
                      cursor: "pointer",
                      fontFamily: "inherit",
                    },
                  },
                  "×",
                ),
              ),
              React.createElement(
                "div",
                { style: { display: "flex", alignItems: "center", gap: 10 } },
                React.createElement(
                  "div",
                  {
                    style: { flex: 1, height: 6, background: C.border, borderRadius: 99, overflow: "hidden" },
                  },
                  React.createElement("div", {
                    style: {
                      height: "100%",
                      width: `${pct}%`,
                      background: C.green,
                      borderRadius: 99,
                      transition: "width 0.4s",
                    },
                  }),
                ),
                React.createElement(
                  "div",
                  { style: { fontSize: 12, fontWeight: 800, color: C.textMid, whiteSpace: "nowrap" } },
                  `${doneCount} days done`,
                ),
              ),
            );
          }),
    );
  }

  // ════════════════════════════════════════════════════════
  // GUIDED MODE
  // ════════════════════════════════════════════════════════
  if (guidedDay !== null && plan) {
    const day = days[guidedDay];
    const allExercises = day.sections.flatMap((sec, si) =>
      sec.exercises.map((ex, ei) => ({
        ...getExercise(assignedPlanId, selectedWeek, guidedDay, si, ei, ex),
        secTitle: sec.title,
        si,
        ei,
      })),
    );
    const current = allExercises[guidedStep];
    const isLast = guidedStep >= allExercises.length - 1;
    const isRun = day.tag === "run";
    const setCount = isRun
      ? 1
      : (() => {
          if (!current?.timed) return parseInt(current?.sets) || 3;
          const r = (current?.reps || "").toLowerCase();
          const s = (current?.sets || "").toLowerCase();
          // If reps contains a time unit (sec, s, min) → reps is duration, sets is round count
          if (/sec|min|\ds$/.test(r)) return parseInt(s) || 1;
          // If sets contains a time unit → sets is duration, reps is round count
          if (/sec|min|\ds$/.test(s)) return parseInt(r.replace(/[^\d]/g, "")) || 1;
          // Fallback: sets is round count
          return parseInt(s) || 1;
        })();
    const doneCount = Array.from(
      { length: setCount },
      (_, i) => completedSets[`${guidedDay}-${current?.si}-${current?.ei}-${i}`],
    ).filter(Boolean).length;
    const allSetsDone = doneCount >= setCount;

    return React.createElement(
      "div",
      { style: { animation: "fadeIn 0.2s ease" } },

      // Header
      React.createElement(
        "div",
        {
          style: {
            background: phase.color,
            borderRadius: 16,
            padding: 16,
            marginBottom: 14,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          },
        },
        React.createElement(
          "div",
          null,
          React.createElement(
            "div",
            {
              style: {
                fontSize: 11,
                color: "rgba(255,255,255,0.7)",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: 1,
              },
            },
            `Week ${selectedWeek} · ${phase.name}`,
          ),
          React.createElement(
            "div",
            { style: { fontSize: 19, fontWeight: 800, color: "#fff", marginTop: 2 } },
            day.name,
          ),
        ),
        React.createElement(
          "button",
          {
            onClick: () => {
              setGuidedDay(null);
              setGuidedStep(0);
              setCompletedSets({});
            },
            style: {
              background: "rgba(255,255,255,0.2)",
              border: "none",
              color: "#fff",
              width: 36,
              height: 36,
              borderRadius: 99,
              fontSize: 18,
              cursor: "pointer",
              fontFamily: "inherit",
            },
          },
          "✕",
        ),
      ),

      // Progress bar across exercises
      React.createElement(
        "div",
        { style: { display: "flex", gap: 4, marginBottom: 20 } },
        allExercises.map((_, i) =>
          React.createElement("div", {
            key: i,
            style: {
              flex: 1,
              height: 5,
              borderRadius: 99,
              background: i < guidedStep ? phase.color : i === guidedStep ? C.blue : C.border,
              transition: "background 0.2s",
            },
          }),
        ),
      ),

      React.createElement(
        "div",
        {
          style: {
            fontSize: 11,
            fontWeight: 800,
            color: C.textLight,
            textTransform: "uppercase",
            letterSpacing: 2,
            marginBottom: 8,
          },
        },
        current.secTitle,
      ),

      // Exercise card
      React.createElement(
        "div",
        {
          style: {
            background: C.card,
            border: `2px solid ${allSetsDone ? C.green : C.blue}33`,
            borderRadius: 18,
            padding: 20,
            marginBottom: 14,
          },
        },
        React.createElement(
          "div",
          { style: { fontSize: 11, color: C.textLight, fontWeight: 700, marginBottom: 4 } },
          `${guidedStep + 1} of ${allExercises.length}`,
        ),
        React.createElement(
          "div",
          {
            style: {
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              marginBottom: 4,
            },
          },
          React.createElement(
            "div",
            { style: { fontSize: 22, fontWeight: 800, color: C.text } },
            current.name,
          ),
          React.createElement(
            "button",
            {
              onClick: () => {
                setEditingEx({
                  dayIdx: guidedDay,
                  si: current.si,
                  ei: current.ei,
                  weekNum: selectedWeek,
                  ex: current,
                });
                setEditForm({
                  name: current.name,
                  sets: current.sets,
                  reps: current.reps,
                  note: current.note || "",
                });
              },
              style: {
                fontSize: 12,
                padding: "4px 10px",
                borderRadius: 8,
                border: "1px solid " + C.border,
                background: C.card,
                color: C.textMid,
                cursor: "pointer",
                fontFamily: "inherit",
                flexShrink: 0,
                marginLeft: 8,
                marginTop: 4,
              },
            },
            "Edit",
          ),
        ),
        React.createElement(
          "div",
          { style: { fontSize: 14, color: C.textMid, marginBottom: current.note ? 10 : 16 } },
          isRun
            ? `${current.sets} ${current.reps}`
            : current.timed
              ? `${current.duration}s × ${setCount} rounds`
              : `${current.sets} sets × ${current.reps}`,
        ),
        current.note &&
          React.createElement(
            "div",
            {
              style: {
                fontSize: 13,
                color: C.blue,
                fontWeight: 700,
                background: `${C.blue}15`,
                borderRadius: 10,
                padding: "8px 12px",
                marginBottom: 16,
              },
            },
            "💡 " + current.note,
          ),

        // Set trackers
        !isRun &&
          React.createElement(
            "div",
            null,
            React.createElement(
              "div",
              { style: { fontSize: 12, color: C.textLight, fontWeight: 700, marginBottom: 8 } },
              current?.timed
                ? `Round ${doneCount + (doneCount < setCount ? 1 : 0)} / ${setCount} · ${current.duration}s`
                : `${doneCount} / ${setCount} sets done`,
            ),
            React.createElement(
              "div",
              { style: { display: "flex", gap: 8, flexWrap: "wrap" } },
              Array.from({ length: setCount }, (_, i) => {
                const k = `${guidedDay}-${current.si}-${current.ei}-${i}`;
                const done = !!completedSets[k];
                return React.createElement(
                  "button",
                  {
                    key: i,
                    onClick: () => toggleSet(k),
                    style: {
                      width: 56,
                      height: 56,
                      borderRadius: 14,
                      cursor: "pointer",
                      fontFamily: "inherit",
                      fontWeight: 800,
                      fontSize: 18,
                      transition: "all 0.15s",
                      background: done ? C.green : C.bg,
                      color: done ? "#fff" : C.textMid,
                      border: done ? "none" : `2px solid ${C.border}`,
                    },
                  },
                  done ? "✓" : `${i + 1}`,
                );
              }),
            ),
            current.timed &&
              current.duration &&
              React.createElement(ExerciseTimer, {
                C,
                duration: current.duration,
                key: `guided-${guidedStep}`,
              }),
          ),

        isRun &&
          React.createElement(
            "button",
            {
              onClick: () => toggleSet(`${guidedDay}-${current.si}-${current.ei}-0`),
              style: {
                width: "100%",
                padding: 16,
                borderRadius: 14,
                cursor: "pointer",
                fontFamily: "inherit",
                fontWeight: 800,
                fontSize: 18,
                transition: "all 0.15s",
                background: completedSets[`${guidedDay}-${current.si}-${current.ei}-0`] ? C.green : C.bg,
                color: completedSets[`${guidedDay}-${current.si}-${current.ei}-0`] ? "#fff" : C.textMid,
                border: `2px solid ${completedSets[`${guidedDay}-${current.si}-${current.ei}-0`] ? C.green : C.border}`,
              },
            },
            completedSets[`${guidedDay}-${current.si}-${current.ei}-0`] ? "✓ Done" : "Tap when complete",
          ),
      ),

      // Nav
      React.createElement(
        "div",
        { style: { display: "flex", gap: 10 } },
        guidedStep > 0 &&
          React.createElement(
            "button",
            {
              onClick: () => setGuidedStep((s) => s - 1),
              style: {
                flex: 1,
                padding: 14,
                borderRadius: 22,
                border: "none",
                background: C.card,
                color: C.textMid,
                fontWeight: 800,
                fontSize: 15,
                cursor: "pointer",
                fontFamily: "inherit",
              },
            },
            "← Back",
          ),
        React.createElement(
          "button",
          {
            onClick: () => {
              if (isLast) {
                markDayDone(assignedPlanId, selectedWeek, guidedDay);
                setGuidedDay(null);
                setGuidedStep(0);
                setCompletedSets({});
              } else {
                setGuidedStep((s) => s + 1);
                haptic("light");
              }
            },
            style: {
              flex: 2,
              padding: 14,
              borderRadius: 14,
              border: "none",
              background: isLast ? C.green : C.blue,
              color: "#fff",
              fontWeight: 800,
              fontSize: 16,
              cursor: "pointer",
              fontFamily: "inherit",
            },
          },
          isLast ? "✓ Finish Workout" : "Next →",
        ),
      ),

      !isLast &&
        React.createElement(
          "button",
          {
            onClick: () => {
              const anyDone = Object.keys(completedSets).some((k) => completedSets[k]);
              if (!anyDone) {
                if (window.confirm("Nothing is checked off yet. Leave without logging this workout?")) {
                  setGuidedDay(null);
                  setGuidedStep(0);
                  setCompletedSets({});
                }
                return;
              }
              if (!window.confirm("Finish now and log only what you completed?")) return;
              markDayDone(assignedPlanId, selectedWeek, guidedDay, completedSets);
              setGuidedDay(null);
              setGuidedStep(0);
              setCompletedSets({});
            },
            style: {
              width: "100%",
              marginTop: 10,
              padding: 14,
              borderRadius: 14,
              border: `2px solid ${C.green}`,
              background: "transparent",
              color: C.green,
              fontWeight: 800,
              fontSize: 15,
              cursor: "pointer",
              fontFamily: "inherit",
            },
          },
          "✓ Finish Workout Early",
        ),

      day.tip &&
        React.createElement(
          "div",
          {
            style: {
              background: `${C.orange}15`,
              border: `1px solid ${C.orange}25`,
              borderRadius: 12,
              padding: "10px 14px",
              marginTop: 14,
              fontSize: 12,
              color: C.textMid,
            },
          },
          React.createElement("span", { style: { color: C.orange, fontWeight: 800 } }, "Coach tip: "),
          day.tip,
        ),
      React.createElement(PlanEditModal, {
        C,
        editingEx,
        editForm,
        setEditForm,
        onSave: saveEdit,
        onReset: () => editingEx && resetEdit(editingEx.dayIdx, editingEx.si, editingEx.ei),
        onClose: () => setEditingEx(null),
        isCustomized: false,
      }),
    );
  }

  // ════════════════════════════════════════════════════════
  // MAIN PLAN VIEW
  // ════════════════════════════════════════════════════════
  return React.createElement(
    "div",
    { style: { animation: "fadeIn 0.2s ease" } },

    // Plan header + admin toggle
    React.createElement(
      "div",
      {
        style: {
          background: C.card,
          border: "none",
          borderRadius: 22,
          padding: "14px 16px",
          marginBottom: 14,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        },
      },
      React.createElement(
        "div",
        null,
        React.createElement(
          "div",
          {
            style: {
              fontSize: 11,
              color: C.textLight,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: 0.5,
            },
          },
          plan?.name || "Your Plan",
        ),
        React.createElement(
          "div",
          { style: { fontSize: 13, color: C.textMid, marginTop: 2 } },
          `${totalDone} workouts completed`,
        ),
      ),
      isAdmin &&
        React.createElement(
          "button",
          {
            onClick: () => setAdminView(true),
            style: {
              padding: "8px 14px",
              borderRadius: 10,
              border: `1.5px solid ${C.blue}`,
              background: `${C.blue}15`,
              color: C.blue,
              fontWeight: 800,
              fontSize: 12,
              cursor: "pointer",
              fontFamily: "inherit",
            },
          },
          "Manage Users",
        ),
    ),

    // Overall progress bar
    React.createElement(
      "div",
      { style: { display: "flex", gap: 3, marginBottom: 6 } },
      Array.from({ length: plan?.totalWeeks || 8 }, (_, i) => {
        const w = i + 1;
        const p = getPhase(w);
        const done = days.filter((_, di) => isDayDone(assignedPlanId, w, di)).length;
        return React.createElement("div", {
          key: w,
          style: {
            flex: 1,
            height: 6,
            borderRadius: 3,
            background: w < selectedWeek && done > 0 ? p.color : w === selectedWeek ? C.blue : C.border,
          },
        });
      }),
    ),
    React.createElement(
      "div",
      { style: { fontSize: 11, color: C.textLight, fontWeight: 600, marginBottom: 14 } },
      `Week ${selectedWeek} of ${plan?.totalWeeks || 8} · ${phase?.name} Phase`,
    ),

    // Week selector
    React.createElement(
      "div",
      { style: { display: "flex", gap: 5, marginBottom: 14, flexWrap: "wrap" } },
      Array.from({ length: plan?.totalWeeks || 8 }, (_, i) => {
        const w = i + 1;
        const p = getPhase(w);
        const done = [0, 1, 2, 3, 4, 5, 6].filter((di) => isDayDone(assignedPlanId, w, di)).length;
        return React.createElement(
          "button",
          {
            key: w,
            onClick: () => {
              setSelectedWeek(w);
              setExpandedDay(null);
            },
            style: {
              flex: "1 1 calc(12.5% - 5px)",
              padding: "8px 4px",
              borderRadius: 10,
              cursor: "pointer",
              fontFamily: "inherit",
              border: selectedWeek === w ? `2px solid ${p?.color}` : `1px solid ${C.border}`,
              background: selectedWeek === w ? `${p?.color}20` : C.card,
              color: selectedWeek === w ? p?.color : C.textMid,
              fontWeight: 800,
              fontSize: 13,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 3,
            },
          },
          React.createElement("div", null, `W${w}`),
          done > 0 &&
            React.createElement(
              "div",
              { style: { fontSize: 9, color: p?.color, fontWeight: 800 } },
              `${done}/7`,
            ),
        );
      }),
    ),

    // Week header
    React.createElement(
      "div",
      { style: { marginBottom: 12 } },
      React.createElement(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 4 } },
        React.createElement(
          "div",
          { style: { fontSize: 20, fontWeight: 800, color: C.text } },
          `Week ${selectedWeek}`,
        ),
        React.createElement(
          "div",
          {
            style: {
              fontSize: 11,
              fontWeight: 800,
              textTransform: "uppercase",
              letterSpacing: 1,
              padding: "3px 8px",
              borderRadius: 99,
              background: `${phase?.color}20`,
              color: phase?.color,
            },
          },
          phase?.name,
        ),
      ),
      React.createElement(
        "div",
        { style: { fontSize: 13, color: C.textMid } },
        plan?.weekFocus?.[selectedWeek] || "",
      ),
      weekDone > 0 &&
        React.createElement(
          "div",
          { style: { fontSize: 12, color: C.green, fontWeight: 700, marginTop: 4 } },
          `✓ ${weekDone}/7 days complete this week`,
        ),
    ),

    // Day cards
    days.map((day, dayIdx) => {
      const isExpanded = expandedDay === dayIdx;
      const done = isDayDone(assignedPlanId, selectedWeek, dayIdx);
      const tag = tagColors[day.tag] || tagColors.rest;
      const hasContent = day.sections.length > 0;

      return React.createElement(
        "div",
        {
          key: dayIdx,
          style: {
            background: C.card,
            border: `1px solid ${done ? C.green : C.border}`,
            borderRadius: 14,
            marginBottom: 8,
            overflow: "hidden",
            opacity: day.tag === "rest" ? 0.65 : 1,
          },
        },
        React.createElement(
          "div",
          {
            style: {
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "13px 14px",
              cursor: hasContent ? "pointer" : "default",
            },
            onClick: () => hasContent && setExpandedDay(isExpanded ? null : dayIdx),
          },
          React.createElement(
            "div",
            { style: { display: "flex", alignItems: "center", gap: 10 } },
            React.createElement(
              "div",
              {
                style: {
                  fontSize: 11,
                  fontWeight: 800,
                  textTransform: "uppercase",
                  letterSpacing: 1.5,
                  color: C.textLight,
                  minWidth: 28,
                },
              },
              day.label,
            ),
            React.createElement(
              "div",
              null,
              React.createElement(
                "div",
                { style: { fontSize: 15, fontWeight: 800, color: C.text, lineHeight: 1.2 } },
                day.name,
              ),
              day.duration &&
                React.createElement(
                  "div",
                  { style: { fontSize: 12, color: C.textLight, marginTop: 1 } },
                  day.duration,
                ),
            ),
            React.createElement(
              "div",
              {
                style: {
                  fontSize: 11,
                  fontWeight: 700,
                  padding: "2px 8px",
                  borderRadius: 99,
                  background: tag.bg,
                  color: tag.color,
                },
              },
              tag.label,
            ),
          ),
          React.createElement(
            "div",
            { style: { display: "flex", alignItems: "center", gap: 8 } },
            done && React.createElement("div", { style: { fontSize: 16 } }, "✅"),
            hasContent &&
              React.createElement(
                "div",
                {
                  style: {
                    color: C.textLight,
                    fontSize: 12,
                    transition: "transform 0.2s",
                    transform: isExpanded ? "rotate(180deg)" : "none",
                  },
                },
                "▼",
              ),
          ),
        ),

        isExpanded &&
          React.createElement(
            "div",
            { style: { borderTop: `1px solid ${C.border}`, padding: "0 14px 14px" } },

            day.warmup &&
              React.createElement(
                "div",
                null,
                React.createElement(
                  "div",
                  {
                    style: {
                      fontSize: 11,
                      fontWeight: 800,
                      textTransform: "uppercase",
                      letterSpacing: 1.5,
                      color: C.blue,
                      marginTop: 12,
                      marginBottom: 6,
                    },
                  },
                  "Warm-Up",
                ),
                React.createElement(
                  "div",
                  {
                    style: {
                      fontSize: 13,
                      color: C.textMid,
                      background: `${C.blue}10`,
                      borderRadius: 8,
                      padding: "8px 12px",
                    },
                  },
                  day.warmup,
                ),
              ),

            day.sections.map((sec, si) =>
              React.createElement(
                "div",
                { key: si },
                React.createElement(
                  "div",
                  {
                    style: {
                      fontSize: 11,
                      fontWeight: 800,
                      textTransform: "uppercase",
                      letterSpacing: 1.5,
                      color: day.tag === "run" ? C.green : C.orange,
                      marginTop: 12,
                      marginBottom: 6,
                    },
                  },
                  sec.title,
                ),
                sec.exercises.map((ex, ei) =>
                  React.createElement(
                    "div",
                    {
                      key: ei,
                      style: {
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        padding: "9px 10px",
                        background: C.bg,
                        borderRadius: 10,
                        marginBottom: 6,
                        borderLeft: `3px solid ${day.tag === "run" ? C.green : day.tag === "strength" ? C.orange : C.blue}`,
                      },
                    },
                    React.createElement(
                      "div",
                      { style: { flex: 1, minWidth: 0 } },
                      React.createElement(
                        "div",
                        { style: { fontSize: 14, fontWeight: 700, color: C.text } },
                        getExercise(assignedPlanId, selectedWeek, dayIdx, si, ei, ex).name,
                      ),
                      getExercise(assignedPlanId, selectedWeek, dayIdx, si, ei, ex).note &&
                        React.createElement(
                          "div",
                          { style: { fontSize: 11, color: C.textLight, marginTop: 2 } },
                          getExercise(assignedPlanId, selectedWeek, dayIdx, si, ei, ex).note,
                        ),
                    ),
                    React.createElement(
                      "div",
                      {
                        style: {
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "flex-end",
                          gap: 4,
                          marginLeft: 8,
                          flexShrink: 0,
                          maxWidth: "45%",
                          textAlign: "right",
                        },
                      },
                      React.createElement(
                        "div",
                        { style: { fontSize: 14, fontWeight: 800, color: C.text } },
                        (() => {
                          const cx = getExercise(assignedPlanId, selectedWeek, dayIdx, si, ei, ex);
                          return day.tag === "run"
                            ? `${cx.sets} ${cx.reps}`
                            : cx.timed
                              ? /sec|min|\ds$/i.test(String(cx.sets))
                                ? `${String(cx.reps).replace("×", "").trim()} × ${cx.sets}`
                                : `${cx.sets} × ${cx.reps}`
                              : `${cx.sets} × ${cx.reps}`;
                        })(),
                      ),
                      ex.timed &&
                        ex.duration &&
                        React.createElement(
                          "button",
                          {
                            onClick: (e) => {
                              e.stopPropagation();
                              setActiveTimer(
                                activeTimer === `${dayIdx}-${si}-${ei}` ? null : `${dayIdx}-${si}-${ei}`,
                              );
                            },
                            style: {
                              fontSize: 11,
                              fontWeight: 700,
                              padding: "2px 8px",
                              borderRadius: 6,
                              border: "1px solid " + C.blue + "44",
                              background: C.blue + "15",
                              color: C.blue,
                              cursor: "pointer",
                              fontFamily: "inherit",
                            },
                          },
                          activeTimer === `${dayIdx}-${si}-${ei}` ? "Hide ⏱" : "Timer",
                        ),
                      React.createElement(
                        "button",
                        {
                          onClick: (e) => {
                            e.stopPropagation();
                            const cx = getExercise(assignedPlanId, selectedWeek, dayIdx, si, ei, ex);
                            setEditingEx({ dayIdx, si, ei, weekNum: selectedWeek, ex: cx });
                            setEditForm({ name: cx.name, sets: cx.sets, reps: cx.reps, note: cx.note || "" });
                          },
                          style: {
                            fontSize: 11,
                            padding: "2px 8px",
                            borderRadius: 6,
                            border: "1px solid " + C.border,
                            background: C.card,
                            color: C.textMid,
                            cursor: "pointer",
                            fontFamily: "inherit",
                          },
                        },
                        "Edit",
                      ),
                    ),
                  ),
                ),
              ),
            ),

            day.tip &&
              React.createElement(
                "div",
                {
                  style: {
                    background: `${C.orange}12`,
                    border: `1px solid ${C.orange}25`,
                    borderRadius: 10,
                    padding: "9px 12px",
                    marginTop: 10,
                    fontSize: 12,
                    color: C.textMid,
                  },
                },
                React.createElement("span", { style: { color: C.orange, fontWeight: 800 } }, "💡 "),
                day.tip,
              ),

            day.evening &&
              React.createElement(
                "div",
                {
                  style: {
                    marginTop: 14,
                    background: C.bg,
                    borderRadius: 12,
                    border: "1.5px solid " + C.blue + "44",
                    overflow: "hidden",
                  },
                },
                React.createElement(
                  "div",
                  {
                    style: {
                      background: C.blue + "15",
                      padding: "10px 14px",
                      borderBottom: "1px solid " + C.blue + "22",
                    },
                  },
                  React.createElement(
                    "div",
                    { style: { fontSize: 14, color: C.blue, fontWeight: 800 } },
                    "🌙 " + day.evening.name,
                  ),
                ),
                React.createElement(
                  "div",
                  { style: { padding: "10px 14px" } },
                  day.evening.sections.map((sec, si) =>
                    React.createElement(
                      "div",
                      { key: si },
                      sec.exercises.map((ex, ei) =>
                        React.createElement(
                          "div",
                          {
                            key: ei,
                            style: {
                              display: "flex",
                              justifyContent: "space-between",
                              padding: "8px 10px",
                              background: C.card,
                              borderRadius: 8,
                              marginBottom: 5,
                              borderLeft: "3px solid " + C.blue,
                            },
                          },
                          React.createElement(
                            "div",
                            null,
                            React.createElement(
                              "div",
                              { style: { fontSize: 13, fontWeight: 700, color: C.text } },
                              ex.name,
                            ),
                            ex.note &&
                              React.createElement(
                                "div",
                                { style: { fontSize: 11, color: C.textLight, marginTop: 1 } },
                                ex.note,
                              ),
                          ),
                          React.createElement(
                            "div",
                            {
                              style: {
                                fontSize: 13,
                                fontWeight: 800,
                                color: C.text,
                                whiteSpace: "nowrap",
                                marginLeft: 8,
                              },
                            },
                            ex.sets + " " + ex.reps,
                          ),
                        ),
                      ),
                    ),
                  ),
                  day.evening.tip &&
                    React.createElement(
                      "div",
                      { style: { fontSize: 11, color: C.blue, marginTop: 8, fontStyle: "italic" } },
                      day.evening.tip,
                    ),
                ),
              ),

            React.createElement(
              "div",
              { style: { display: "flex", gap: 8, marginTop: 12 } },
              React.createElement(
                "button",
                {
                  onClick: () => {
                    setGuidedDay(dayIdx);
                    setGuidedStep(0);
                    setCompletedSets({});
                  },
                  style: {
                    flex: 2,
                    padding: 12,
                    borderRadius: 12,
                    border: "none",
                    background: C.blue,
                    color: "#fff",
                    fontWeight: 800,
                    fontSize: 14,
                    cursor: "pointer",
                    fontFamily: "inherit",
                  },
                },
                "Start Guided",
              ),
              done
                ? React.createElement(
                    "button",
                    {
                      onClick: () => clearDayDone(assignedPlanId, selectedWeek, dayIdx),
                      style: {
                        flex: 1,
                        padding: 12,
                        borderRadius: 12,
                        border: `1.5px solid ${C.border}`,
                        background: C.bg,
                        color: C.textLight,
                        fontWeight: 700,
                        fontSize: 13,
                        cursor: "pointer",
                        fontFamily: "inherit",
                      },
                    },
                    "Undo ✓",
                  )
                : React.createElement(
                    "button",
                    {
                      onClick: () => markDayDone(assignedPlanId, selectedWeek, dayIdx),
                      style: {
                        flex: 1,
                        padding: 12,
                        borderRadius: 12,
                        border: `1.5px solid ${C.green}`,
                        background: `${C.green}15`,
                        color: C.green,
                        fontWeight: 800,
                        fontSize: 13,
                        cursor: "pointer",
                        fontFamily: "inherit",
                      },
                    },
                    "Mark Done ✓",
                  ),
            ),
          ),
      );
    }),
    React.createElement(PlanEditModal, {
      C,
      editingEx,
      editForm,
      setEditForm,
      onSave: saveEdit,
      onReset: () => editingEx && resetEdit(editingEx.dayIdx, editingEx.si, editingEx.ei),
      onClose: () => setEditingEx(null),
      isCustomized:
        editingEx &&
        !!customExercises[
          customKey(assignedPlanId, selectedWeek, editingEx.dayIdx, editingEx.si, editingEx.ei)
        ],
    }),
  );
}

// ============================================================
// STEP 3 — Add "plan" to the workout sub-tab row
//
// Find:
//   [["log","📅 Today"],["history","📊 History"],["routines","📋 Routines"],["prs","🏆 PRs"]]
//
// Replace with:
//   [["log","Today"],["plan","My Plan"],["history","History"],["routines","Routines"],["prs","PRs"]]
// ============================================================

// ============================================================
// STEP 4 — Render the component inside the workout tab
//
// Find where the other workoutTab === "prs" condition renders,
// and add alongside it:
//
//   workoutTab === "plan" && React.createElement(WorkoutPlanTab, {
//     C,
//     userId,
//     userName,
//     googleUser,
//     showToast,
//     haptic,
//   })
// ============================================================

// ============================================================
// STEP 5 — Find your Firebase UID
//
// Temporarily add this inside your App() function after
// googleUser is set, then sign in and check the console:
//
//   useEffect(() => {
//     if (userId) console.log("MY UID:", userId);
//   }, [userId]);
//
// Copy that UID and replace "REPLACE_WITH_YOUR_FIREBASE_UID"
// in the ADMIN_UID constant near the top of WorkoutPlanTab.
// Then remove the console.log.
// ============================================================

// ---- Redesign helpers: icons, cards, rings ----
const ICONS = {
  home: "M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6h-6v6H4a1 1 0 01-1-1z",
  food: "M7 3v8a3 3 0 006 0V3M10 3v18M17 3c-2 2-2 6 0 8v10",
  train: "M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12",
  compete: "M8 4h8v5a4 4 0 01-8 0zM12 13v4M8 21h8M16 6h3a2 2 0 01-2 4M8 6H5a2 2 0 002 4",
  progress: "M4 19l5-6 4 3 7-9",
  bell: "M6 8a6 6 0 0112 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 004 0",
  plus: "M12 5v14M5 12h14",
  scan: "M4 7V5a1 1 0 011-1h2M17 4h2a1 1 0 011 1v2M20 17v2a1 1 0 01-1 1h-2M7 20H5a1 1 0 01-1-1v-2M8 9v6M11 9v6M14 9v6M17 9v6",
  calendar: "M5 5h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2zM3 10h18M8 3v4M16 3v4",
  flame: "M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z",
  steps: "M7 16c-2 0-3-2-3-4s1-5 3-5 2 2 2 4 0 5-2 5zM7 16v3M17 13c2 0 3-2 3-4s-1-5-3-5-2 2-2 4 0 5 2 5zM17 13v3",
  drop: "M12 3s6 7 6 11a6 6 0 01-12 0c0-4 6-11 6-11z",
  play: "M7 4l13 8-13 8z",
  back: "M15 6l-6 6 6 6",
  chevron: "M9 6l6 6-6 6",
  cardio: "M3 12h4l3-7 4 14 3-7h4",
  list: "M4 6h16M4 12h16M4 18h10",
  check: "M5 12l5 5 9-10",
  close: "M6 6l12 12M18 6L6 18",
  moon: "M20 14A8 8 0 019 3a8 8 0 1011 11z",
  send: "M4 12l16-8-6 16-3-7z",
};
function Icon({ name, d, size = 20, color = "currentColor", sw = 2.2, fill = "none", style }) {
  return React.createElement(
    "svg",
    { width: size, height: size, viewBox: "0 0 24 24", fill: fill, stroke: fill === "none" ? color : "none", strokeWidth: sw, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", style: Object.assign({ flexShrink: 0 }, style || {}) },
    React.createElement("path", { d: d || ICONS[name], fill: fill === "none" ? "none" : color }),
  );
}
function Ring({ size, stroke, pct, color, track, children }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(pct, 1));
  return React.createElement(
    "div",
    { style: { position: "relative", width: size, height: size, flexShrink: 0 } },
    React.createElement(
      "svg",
      { width: size, height: size, viewBox: `0 0 ${size} ${size}`, style: { transform: "rotate(-90deg)" }, "aria-hidden": "true" },
      React.createElement("circle", { cx: size / 2, cy: size / 2, r, fill: "none", stroke: track, strokeWidth: stroke }),
      React.createElement("circle", { cx: size / 2, cy: size / 2, r, fill: "none", stroke: color, strokeWidth: stroke, strokeLinecap: "round", strokeDasharray: circ, strokeDashoffset: circ * (1 - p), style: { transition: "stroke-dashoffset 0.6s ease" } }),
    ),
    React.createElement("div", { style: { position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" } }, children),
  );
}
const SORA = "'Sora', sans-serif";
const eyebrow = (color) => ({ fontSize: 13, fontWeight: 800, letterSpacing: "0.06em", textTransform: "uppercase", color });
const cardStyle = (C, extra) => Object.assign({ background: C.card, borderRadius: 24, padding: 18, boxShadow: C.shadow }, extra || {});
function Segmented({ C, options, value, onChange }) {
  return React.createElement(
    "div",
    { role: "tablist", style: { display: "grid", gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`, background: C.border, borderRadius: 999, padding: 4, marginBottom: 16 } },
    options.map(([id, label]) =>
      React.createElement(
        "button",
        { key: id, role: "tab", "aria-selected": value === id, onClick: () => onChange(id), style: { height: 38, borderRadius: 999, border: "none", background: value === id ? C.card : "transparent", color: value === id ? C.text : C.textMid, fontSize: 14, fontWeight: value === id ? 800 : 700, fontFamily: "inherit", cursor: "pointer", boxShadow: value === id ? "0 1px 3px rgba(20,32,51,0.12)" : "none" } },
        label,
      ),
    ),
  );
}
// ---- Claude features: quick log, chat, weekly check-in ----
function claudeNeedsSignIn(C, onSignIn, what) {
  return React.createElement(
    "div",
    { style: { fontSize: 15, color: C.textMid, lineHeight: 1.4 } },
    "Sign in with Google to " + what + ". ",
    React.createElement("button", { onClick: onSignIn, style: { background: "none", border: "none", padding: 0, color: C.blue, fontWeight: 800, fontSize: 15, cursor: "pointer", fontFamily: "inherit" } }, "Sign in"),
  );
}
const SPARK_PATH = "M12 3l1.9 6.1L20 11l-6.1 1.9L12 19l-1.9-6.1L4 11l6.1-1.9z";
async function shrinkPhoto(file) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1024 / Math.max(bmp.width, bmp.height));
  const cv = document.createElement("canvas");
  cv.width = Math.round(bmp.width * scale);
  cv.height = Math.round(bmp.height * scale);
  cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
  return cv.toDataURL("image/jpeg", 0.82);
}
function ClaudeQuickLog({ C, darkMode, aiCall, signedIn, onSignIn, meal, onAdd }) {
  const [text, setText] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [items, setItems] = React.useState(null);
  const [note, setNote] = React.useState("");
  const [err, setErr] = React.useState("");
  const [listening, setListening] = React.useState(false);
  const [photo, setPhoto] = React.useState(null);
  const fileRef = React.useRef(null);
  const recRef = React.useRef(null);
  const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
  const run = async (payload) => {
    setBusy(true);
    setErr("");
    setItems(null);
    try {
      const r = await aiCall("ai-log", payload);
      setItems(r.items.map((it, i) => ({ ...it, key: i, on: true, qty: 1 })));
      setNote(r.note || "");
      if (!r.items.length) setErr("Claude couldn't find any food in that. Try adding a bit more detail.");
    } catch (e) {
      setErr(e.message);
    }
    setBusy(false);
  };
  const talk = () => {
    if (!SR) return;
    if (listening && recRef.current) {
      recRef.current.stop();
      return;
    }
    const rec = new SR();
    rec.lang = "en-US";
    rec.interimResults = true;
    rec.onresult = (e) => setText(Array.from(e.results).map((r) => r[0].transcript).join(" "));
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  };
  const pick = async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f) return;
    try {
      const img = await shrinkPhoto(f);
      setPhoto(img);
      run({ image: img, text });
    } catch (x) {
      setErr("Couldn't read that photo. Try another.");
    }
  };
  const chosen = (items || []).filter((i) => i.on);
  const sum = chosen.reduce((a, i) => a + i.calories * i.qty, 0);
  const pill = (bg, fg) => ({ height: 48, minWidth: 48, padding: "0 14px", borderRadius: 14, border: "none", background: bg, color: fg, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontWeight: 800, fontSize: 15, cursor: "pointer", fontFamily: "inherit", flexShrink: 0 });
  return React.createElement(
    "section",
    { "aria-label": "Log with Claude", style: { background: C.navy, color: "#fff", borderRadius: 24, padding: 18, marginBottom: 14 } },
    React.createElement(
      "div",
      { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 10 } },
      React.createElement(Icon, { d: SPARK_PATH, size: 18, fill: "#ffc233", color: "#ffc233" }),
      React.createElement("div", { style: { fontFamily: SORA, fontWeight: 800, fontSize: 17 } }, "Log with Claude"),
    ),
    !signedIn
      ? React.createElement("div", { style: { fontSize: 15, color: "#c9d1de" } }, "Sign in with Google to describe or snap your food. ", React.createElement("button", { onClick: onSignIn, style: { background: "none", border: "none", padding: 0, color: "#ffc233", fontWeight: 800, fontSize: 15, cursor: "pointer", fontFamily: "inherit" } }, "Sign in"))
      : React.createElement(
          React.Fragment,
          null,
          React.createElement("label", { htmlFor: "claude-log-text", style: { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" } }, "What did you eat?"),
          React.createElement("textarea", {
            id: "claude-log-text",
            value: text,
            rows: 2,
            placeholder: listening ? "Listening..." : "e.g. Chipotle chicken bowl and a Coke",
            onChange: (e) => setText(e.target.value),
            style: { width: "100%", boxSizing: "border-box", borderRadius: 14, border: "1.5px solid #26344d", background: "#0f1a2c", color: "#fff", padding: "12px 14px", fontSize: 16, fontFamily: "inherit", resize: "none", outline: "none" },
          }),
          React.createElement(
            "div",
            { style: { display: "flex", gap: 8, marginTop: 10 } },
            SR && React.createElement("button", { "aria-label": listening ? "Stop listening" : "Speak", "aria-pressed": listening, onClick: talk, style: pill(listening ? "#ff5a36" : "#26344d", "#fff") }, React.createElement(Icon, { d: "M12 3a3 3 0 013 3v6a3 3 0 01-6 0V6a3 3 0 013-3zM5 11a7 7 0 0014 0M12 18v3", size: 20 })),
            React.createElement("button", { "aria-label": "Snap a photo", onClick: () => fileRef.current && fileRef.current.click(), style: pill("#26344d", "#fff") }, React.createElement(Icon, { d: "M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 100-8 4 4 0 000 8z", size: 20 })),
            React.createElement("input", { ref: fileRef, type: "file", accept: "image/*", capture: "environment", onChange: pick, style: { display: "none" } }),
            React.createElement("button", { onClick: () => text.trim() && run({ text }), disabled: busy || !text.trim(), style: Object.assign(pill("#ffc233", "#142033"), { flex: 1, opacity: busy || !text.trim() ? 0.6 : 1 }) }, busy ? "Thinking..." : "Log it"),
          ),
          photo && busy && React.createElement("img", { src: photo, alt: "Your meal photo", style: { width: "100%", maxHeight: 180, objectFit: "cover", borderRadius: 14, marginTop: 10 } }),
          err && React.createElement("div", { role: "alert", style: { marginTop: 10, fontSize: 14, color: "#ffb3a3" } }, err),
          items &&
            items.length > 0 &&
            React.createElement(
              "div",
              { style: { marginTop: 12, background: C.card, color: C.text, borderRadius: 18, padding: "6px 14px 14px" } },
              items.map((it) =>
                React.createElement(
                  "div",
                  { key: it.key, style: { display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: `1px solid ${C.border}` } },
                  React.createElement("input", { type: "checkbox", checked: it.on, "aria-label": "Include " + it.name, onChange: () => setItems(items.map((x) => (x.key === it.key ? { ...x, on: !x.on } : x))), style: { width: 22, height: 22, accentColor: "#ff5a36", flexShrink: 0 } }),
                  React.createElement(
                    "div",
                    { style: { flex: 1, minWidth: 0, opacity: it.on ? 1 : 0.5 } },
                    React.createElement("div", { style: { fontSize: 15, fontWeight: 700 } }, it.name),
                    React.createElement("div", { style: { fontSize: 13, color: C.textLight } }, it.serving + " · P " + it.protein + "g C " + it.carbs + "g F " + it.fat + "g" + (it.confidence === "low" ? " · rough guess" : "")),
                  ),
                  React.createElement(
                    "div",
                    { style: { display: "flex", alignItems: "center", gap: 4, flexShrink: 0 } },
                    React.createElement("button", { "aria-label": "Less", onClick: () => setItems(items.map((x) => (x.key === it.key ? { ...x, qty: Math.max(0.5, x.qty - 0.5) } : x))), style: { width: 30, height: 30, borderRadius: 8, border: "none", background: C.border, color: C.text, fontWeight: 800, cursor: "pointer" } }, "−"),
                    React.createElement("span", { style: { minWidth: 30, textAlign: "center", fontSize: 14, fontWeight: 800 } }, it.qty + "×"),
                    React.createElement("button", { "aria-label": "More", onClick: () => setItems(items.map((x) => (x.key === it.key ? { ...x, qty: x.qty + 0.5 } : x))), style: { width: 30, height: 30, borderRadius: 8, border: "none", background: C.border, color: C.text, fontWeight: 800, cursor: "pointer" } }, "+"),
                  ),
                ),
              ),
              note && React.createElement("div", { style: { fontSize: 13, color: C.textLight, marginTop: 10 } }, note),
              React.createElement(
                "button",
                {
                  disabled: !chosen.length,
                  onClick: () => {
                    onAdd(chosen);
                    setItems(null);
                    setText("");
                    setPhoto(null);
                  },
                  style: { marginTop: 12, width: "100%", height: 50, borderRadius: 14, border: "none", background: C.blue, color: "#fff", fontWeight: 800, fontSize: 16, cursor: "pointer", fontFamily: "inherit", opacity: chosen.length ? 1 : 0.5 },
                },
                "Add " + chosen.length + (chosen.length === 1 ? " item" : " items") + " to " + (meal === "Snack" ? "Snacks" : meal) + " · " + Math.round(sum) + " cal",
              ),
            ),
        ),
  );
}
// ---- Previous meals: re-log a whole meal from an earlier day ----
const MEAL_DOT = { Breakfast: "#ffc233", Lunch: "#ff5a36", Dinner: "#2f8cff", Snack: "#00b39f" };
function PreviousMeals({ C, entries, selectedDate, onAdd, onClose }) {
  const [filter, setFilter] = React.useState("All");
  const [target, setTarget] = React.useState("Same");
  const [added, setAdded] = React.useState({});
  const today = todayKey();
  const cutoff = (() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return dateKey(d);
  })();
  const meals = React.useMemo(() => {
    const seen = {};
    const out = [];
    Object.keys(entries || {})
      .filter((k) => k !== selectedDate && k <= today && k >= cutoff)
      .sort()
      .reverse()
      .forEach((k) => {
        MEAL_TYPES.forEach((m) => {
          const items = (entries[k] || []).filter((e) => e && e.meal === m);
          if (!items.length) return;
          const sig = m + "|" + items.map((e) => e.name + "x" + e.qty).sort().join(",");
          if (seen[sig]) return;
          seen[sig] = true;
          const cal = items.reduce((a, e) => a + (e.calories || 0) * (e.qty || 1), 0);
          const pro = items.reduce((a, e) => a + (e.protein || 0) * (e.qty || 1), 0);
          out.push({ key: k + "|" + m, date: k, meal: m, items, cal, pro });
        });
      });
    return out.slice(0, 60);
  }, [entries, selectedDate]);
  const shown = filter === "All" ? meals : meals.filter((x) => x.meal === filter);
  const dayLabel = (k) => {
    const y = new Date();
    y.setDate(y.getDate() - 1);
    if (k === today) return "Today";
    if (k === dateKey(y)) return "Yesterday";
    return new Date(k + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  };
  const chip = (on) => ({ height: 36, padding: "0 14px", borderRadius: 999, border: "none", background: on ? C.navy : C.card, color: on ? "#fff" : C.text, fontWeight: 800, fontSize: 14, cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap", flexShrink: 0, boxShadow: on ? "none" : C.shadow });
  return React.createElement(
    "div",
    { role: "dialog", "aria-modal": "true", "aria-label": "Previous meals", style: { position: "fixed", inset: 0, zIndex: 300, background: C.bg, display: "flex", flexDirection: "column", maxWidth: 480, margin: "0 auto" } },
    React.createElement(
      "div",
      { style: { display: "flex", alignItems: "center", gap: 10, padding: "16px 18px 6px" } },
      React.createElement("button", { "aria-label": "Close", onClick: onClose, style: { width: 44, height: 44, borderRadius: 999, border: "none", background: C.card, color: C.text, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: C.shadow, cursor: "pointer" } }, React.createElement(Icon, { name: "back", size: 20 })),
      React.createElement("h2", { style: { margin: 0, fontFamily: SORA, fontWeight: 800, fontSize: 24, color: C.text, flex: 1 } }, "Previous meals"),
      React.createElement("button", { onClick: onClose, style: { background: "none", border: "none", color: C.blue, fontWeight: 800, fontSize: 15, cursor: "pointer", fontFamily: "inherit", padding: 8 } }, "Done"),
    ),
    React.createElement(
      "div",
      { style: { padding: "4px 18px 0" } },
      React.createElement("div", { style: { fontSize: 13, fontWeight: 800, color: C.textLight, margin: "6px 0 8px" } }, "SHOW"),
      React.createElement(
        "div",
        { style: { display: "flex", gap: 8, overflowX: "auto", paddingBottom: 6 } },
        ["All", ...MEAL_TYPES].map((m) => React.createElement("button", { key: m, "aria-pressed": filter === m, onClick: () => setFilter(m), style: chip(filter === m) }, m === "Snack" ? "Snacks" : m)),
      ),
      React.createElement("div", { style: { fontSize: 13, fontWeight: 800, color: C.textLight, margin: "10px 0 8px" } }, "ADD TO " + (selectedDate === today ? "TODAY" : dayLabel(selectedDate).toUpperCase()) + " AS"),
      React.createElement(
        "div",
        { style: { display: "flex", gap: 8, overflowX: "auto", paddingBottom: 6 } },
        ["Same", ...MEAL_TYPES].map((m) => React.createElement("button", { key: m, "aria-pressed": target === m, onClick: () => setTarget(m), style: chip(target === m) }, m === "Same" ? "Same meal" : m)),
      ),
    ),
    React.createElement(
      "div",
      { style: { flex: 1, overflowY: "auto", padding: "10px 18px 24px" } },
      shown.length === 0 &&
        React.createElement("div", { style: { textAlign: "center", padding: "50px 10px", color: C.textLight, fontSize: 15 } }, meals.length === 0 ? "No meals logged in the last 30 days yet." : "No " + (filter === "Snack" ? "snacks" : filter.toLowerCase()) + " in the last 30 days."),
      shown.map((x) => {
        const done = added[x.key];
        return React.createElement(
          "div",
          { key: x.key, style: cardStyle(C, { padding: 16, marginBottom: 12 }) },
          React.createElement(
            "div",
            { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 6 } },
            React.createElement("span", { "aria-hidden": "true", style: { width: 10, height: 10, borderRadius: 99, background: MEAL_DOT[x.meal] || C.textLight, flexShrink: 0 } }),
            React.createElement("span", { style: { fontWeight: 800, fontSize: 16, color: C.text } }, x.meal === "Snack" ? "Snacks" : x.meal),
            React.createElement("span", { style: { fontSize: 14, color: C.textLight, fontWeight: 700 } }, "\u00B7 " + dayLabel(x.date)),
          ),
          React.createElement(
            "div",
            { style: { fontSize: 14, color: C.textMid, lineHeight: 1.45, marginBottom: 12 } },
            x.items.map((e) => e.name + ((e.qty || 1) !== 1 ? " x" + e.qty : "")).join(", "),
          ),
          React.createElement(
            "div",
            { style: { display: "flex", alignItems: "center", gap: 10 } },
            React.createElement("div", { style: { flex: 1, fontSize: 14, fontWeight: 800, color: C.text } }, Math.round(x.cal) + " cal", React.createElement("span", { style: { color: C.textLight, fontWeight: 700 } }, " \u00B7 " + Math.round(x.pro) + "g protein \u00B7 " + x.items.length + (x.items.length === 1 ? " item" : " items"))),
            React.createElement(
              "button",
              {
                onClick: () => {
                  onAdd(x.items, target === "Same" ? x.meal : target);
                  setAdded((a) => ({ ...a, [x.key]: true }));
                },
                style: { height: 42, padding: "0 16px", borderRadius: 14, border: "none", background: done ? C.border : "#ffc233", color: done ? C.textMid : "#142033", fontWeight: 800, fontSize: 15, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 6, flexShrink: 0 },
              },
              React.createElement(Icon, { name: done ? "check" : "plus", size: 15, sw: 2.8 }),
              done ? "Add again" : "Add",
            ),
          ),
        );
      }),
    ),
  );
}
function ClaudeChat({ C, aiCall, getContext, onClose, signedIn, onSignIn }) {
  const [msgs, setMsgs] = React.useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("mt-claude-chat") || "[]");
    } catch (e) {
      return [];
    }
  });
  const [input, setInput] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const endRef = React.useRef(null);
  React.useEffect(() => {
    try {
      sessionStorage.setItem("mt-claude-chat", JSON.stringify(msgs.slice(-20)));
    } catch (e) {}
    if (endRef.current) endRef.current.scrollIntoView({ behavior: "smooth" });
  }, [msgs, busy]);
  const send = async (q) => {
    const text = (q || input).trim();
    if (!text || busy) return;
    const next = [...msgs, { role: "user", content: text }];
    setMsgs(next);
    setInput("");
    setBusy(true);
    try {
      const r = await aiCall("ai-chat", { messages: next, context: getContext() });
      setMsgs([...next, { role: "assistant", content: r.reply }]);
    } catch (e) {
      setMsgs([...next, { role: "assistant", content: e.message, error: true }]);
    }
    setBusy(false);
  };
  const ideas = ["What should I eat for dinner to hit my protein?", "How did I do this week?", "Swap a move in today's workout, my knee is sore"];
  return React.createElement(
    "div",
    { role: "dialog", "aria-modal": "true", "aria-label": "Ask Claude", style: { position: "fixed", inset: 0, zIndex: 300, background: C.bg, display: "flex", flexDirection: "column", maxWidth: 480, margin: "0 auto" } },
    React.createElement(
      "div",
      { style: { display: "flex", alignItems: "center", gap: 10, padding: "16px 18px 10px" } },
      React.createElement("button", { "aria-label": "Close", onClick: onClose, style: { width: 44, height: 44, borderRadius: 999, border: "none", background: C.card, color: C.text, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: C.shadow, cursor: "pointer" } }, React.createElement(Icon, { name: "close", size: 18, sw: 2.6 })),
      React.createElement("h2", { style: { margin: 0, fontFamily: SORA, fontWeight: 800, fontSize: 24, color: C.text, flex: 1 } }, "Ask Claude"),
      msgs.length > 0 && React.createElement("button", { onClick: () => setMsgs([]), style: { background: "none", border: "none", color: C.blue, fontWeight: 800, fontSize: 15, cursor: "pointer", fontFamily: "inherit", padding: 8 } }, "New chat"),
    ),
    React.createElement(
      "div",
      { style: { flex: 1, overflowY: "auto", padding: "6px 18px 12px", display: "flex", flexDirection: "column", gap: 10 } },
      !signedIn && React.createElement("div", { style: cardStyle(C) }, claudeNeedsSignIn(C, onSignIn, "chat with Claude about your data")),
      signedIn &&
        msgs.length === 0 &&
        React.createElement(
          "div",
          { style: { display: "flex", flexDirection: "column", gap: 8 } },
          React.createElement("div", { style: { fontSize: 15, color: C.textMid, margin: "4px 0 6px" } }, "Claude can see your goals, recent food, workouts and weight. Try:"),
          ideas.map((t) => React.createElement("button", { key: t, onClick: () => send(t), style: { textAlign: "left", padding: "14px 16px", borderRadius: 16, border: "none", background: C.card, color: C.text, fontSize: 15, fontWeight: 700, boxShadow: C.shadow, cursor: "pointer", fontFamily: "inherit" } }, t)),
        ),
      msgs.map((m, i) =>
        React.createElement(
          "div",
          { key: i, style: { alignSelf: m.role === "user" ? "flex-end" : "flex-start", maxWidth: "86%", whiteSpace: "pre-wrap", lineHeight: 1.45, fontSize: 15, padding: "11px 14px", borderRadius: m.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px", background: m.role === "user" ? C.navy : m.error ? C.redLight : C.card, color: m.role === "user" ? "#fff" : C.text, boxShadow: m.role === "user" ? "none" : C.shadow } },
          m.content,
        ),
      ),
      busy && React.createElement("div", { "aria-live": "polite", style: { alignSelf: "flex-start", fontSize: 15, color: C.textLight, padding: "6px 4px" } }, "Claude is thinking..."),
      React.createElement("div", { ref: endRef }),
    ),
    signedIn &&
      React.createElement(
        "form",
        { onSubmit: (e) => { e.preventDefault(); send(); }, style: { display: "flex", gap: 8, padding: "10px 18px calc(14px + env(safe-area-inset-bottom))", borderTop: `1px solid ${C.border}`, background: C.bg } },
        React.createElement("label", { htmlFor: "claude-chat-input", style: { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" } }, "Message Claude"),
        React.createElement("input", { id: "claude-chat-input", value: input, onChange: (e) => setInput(e.target.value), placeholder: "Ask about food, training or progress", style: { flex: 1, minWidth: 0, height: 50, borderRadius: 16, border: `1.5px solid ${C.border}`, background: C.card, color: C.text, padding: "0 14px", fontSize: 16, fontFamily: "inherit" } }),
        React.createElement("button", { type: "submit", "aria-label": "Send", disabled: busy || !input.trim(), style: { width: 50, height: 50, borderRadius: 16, border: "none", background: C.blue, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", opacity: busy || !input.trim() ? 0.6 : 1 } }, React.createElement(Icon, { name: "send", size: 20 })),
      ),
  );
}
function weekKeyOf(d) {
  const x = new Date(d);
  x.setHours(12, 0, 0, 0);
  x.setDate(x.getDate() - x.getDay());
  return x.toISOString().slice(0, 10);
}
function CoachCard({ C, aiCall, getContext, signedIn, onSignIn, onAsk }) {
  const wk = weekKeyOf(new Date());
  const [data, setData] = React.useState(() => {
    try {
      const c = JSON.parse(localStorage.getItem("mt-coach-checkin") || "null");
      return c && c.week === wk ? c.data : null;
    } catch (e) {
      return null;
    }
  });
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState("");
  const get = async () => {
    setBusy(true);
    setErr("");
    try {
      const r = await aiCall("ai-coach", { context: getContext() });
      setData(r);
      localStorage.setItem("mt-coach-checkin", JSON.stringify({ week: wk, data: r }));
    } catch (e) {
      setErr(e.message);
    }
    setBusy(false);
  };
  const list = (title, arr, color) =>
    arr.length > 0 &&
    React.createElement(
      "div",
      { style: { marginTop: 14 } },
      React.createElement("div", { style: eyebrow(color) }, title),
      arr.map((t, i) => React.createElement("div", { key: i, style: { display: "flex", gap: 10, marginTop: 8, fontSize: 15, lineHeight: 1.4, color: "#fff" } }, React.createElement("span", { "aria-hidden": "true", style: { width: 6, height: 6, borderRadius: 99, background: color, marginTop: 8, flexShrink: 0 } }), t)),
    );
  return React.createElement(
    "section",
    { "aria-label": "Weekly check-in", style: { background: C.navy, color: "#fff", borderRadius: 28, padding: 22, marginBottom: 14, position: "relative", overflow: "hidden" } },
    React.createElement("div", { "aria-hidden": "true", style: { position: "absolute", right: -30, top: -30, width: 110, height: 110, borderRadius: 999, border: "16px solid #ff5a36", boxSizing: "border-box", opacity: 0.9 } }),
    React.createElement(
      "div",
      { style: { position: "relative" } },
      React.createElement("div", { style: Object.assign(eyebrow("#ffc233"), { display: "flex", alignItems: "center", gap: 6 }) }, React.createElement(Icon, { d: SPARK_PATH, size: 14, fill: "#ffc233", color: "#ffc233" }), "Weekly check-in"),
      data
        ? React.createElement(
            React.Fragment,
            null,
            React.createElement("h2", { style: { margin: "8px 0 0", fontFamily: SORA, fontWeight: 800, fontSize: 22, lineHeight: 1.25, maxWidth: 280 } }, data.headline),
            list("Wins", data.wins, "#5ee3d1"),
            list("For next week", data.tips, "#ffc233"),
          )
        : React.createElement("p", { style: { margin: "8px 0 0", fontSize: 16, color: "#c9d1de", lineHeight: 1.4, maxWidth: 280 } }, "Claude reviews your last 7 days of food, training and weight, and gives you a few specific tips."),
      err && React.createElement("div", { role: "alert", style: { marginTop: 10, fontSize: 14, color: "#ffb3a3" } }, err),
      !signedIn
        ? React.createElement("button", { onClick: onSignIn, style: { marginTop: 16, width: "100%", height: 50, borderRadius: 16, border: "none", background: "#ffc233", color: "#142033", fontWeight: 800, fontSize: 16, cursor: "pointer", fontFamily: "inherit" } }, "Sign in to get your check-in")
        : React.createElement(
            "div",
            { style: { display: "flex", gap: 8, marginTop: 16 } },
            React.createElement("button", { onClick: get, disabled: busy, style: { flex: 1, height: 50, borderRadius: 16, border: "none", background: "#ffc233", color: "#142033", fontWeight: 800, fontSize: 16, cursor: "pointer", fontFamily: "inherit", opacity: busy ? 0.7 : 1 } }, busy ? "Reviewing your week..." : data ? "Refresh" : "Get my check-in"),
            React.createElement("button", { onClick: onAsk, style: { height: 50, padding: "0 16px", borderRadius: 16, border: "1.5px solid #3a4a66", background: "transparent", color: "#fff", fontWeight: 800, fontSize: 15, cursor: "pointer", fontFamily: "inherit" } }, "Ask Claude"),
          ),
    ),
  );
}

function MacroBar({ label, value, goal, color, C }) {
  const pct = Math.min((value / goal) * 100, 100);
  const over = value > goal;
  const left = goal - value;
  const textMid = C ? C.textMid : "#4a6a50";
  const textLight = C ? C.textLight : "#7a9a7e";
  const red = C ? C.red : "#b84040";
  const green = C ? C.green : "#2e6b3a";
  const border = C ? C.border : "#ddeadd";
  return React.createElement(
    "div",
    { style: { marginBottom: 12 } },
    React.createElement(
      "div",
      { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 } },
      React.createElement("span", { style: { fontSize: 13, fontWeight: 700, color: textMid } }, label),
      React.createElement(
        "div",
        { style: { display: "flex", gap: 6, alignItems: "center" } },
        React.createElement("span", { style: { fontSize: 12, color: textLight } }, Math.round(value), "g"),
        React.createElement("span", { style: { fontSize: 11, color: textLight } }, "\xB7"),
        React.createElement(
          "span",
          { style: { fontSize: 12, fontWeight: 700, color: over ? red : green } },
          over ? `${Math.round(Math.abs(left))}g over` : `${Math.round(left)}g left`,
        ),
      ),
    ),
    React.createElement(
      "div",
      { style: { height: 7, background: border, borderRadius: 99, overflow: "hidden" } },
      React.createElement("div", {
        style: {
          height: "100%",
          width: `${pct}%`,
          borderRadius: 99,
          background: over ? red : color,
          transition: "width 0.5s ease",
        },
      }),
    ),
  );
}
function App() {
  var _googleUser$email;
  const [tab, setTab] = useState(initialTab);
  const [googleUser, setGoogleUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [challenges, setChallenges] = useState({});
  const [pendingInvites, setPendingInvites] = useState([]);
  const [challengeTab, setChallengeTab] = useState("browse");
  const [newChallenge, setNewChallenge] = useState({
    type: "workout",
    goal: "",
    unit: "sessions",
    duration: 7,
    customDuration: "",
    name: "",
  });
  const [inviteEmail, setInviteEmail] = useState("");
  const challengeListeners = useRef({});
  const [garminActivities, setGarminActivities] = useState([]);
  const [activitiesSyncing, setActivitiesSyncing] = useState(false);
  const [fitConnected, setFitConnected] = useState(() => !!localStorage.getItem("mt-fit-token"));
  const [fitToken, setFitToken] = useState(() => localStorage.getItem("mt-fit-token") || "");
  const [fitTokenExpiry, setFitTokenExpiry] = useState(() =>
    parseInt(localStorage.getItem("mt-fit-expiry") || "0"),
  );
  const fitTokenRef = React.useRef(localStorage.getItem("mt-fit-token") || "");
  const fitRefreshTimer = React.useRef(null);
  const [fitSteps, setFitSteps] = useState(null);
  const [fitSyncing, setFitSyncing] = useState(false);
  const [fitHealth, setFitHealth] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mt-fit-health") || "null");
    } catch {
      return null;
    }
  });
  const fitClientId = "675487262600-mrkuhk2sg3rc9i1jladv930uteoph9qb.apps.googleusercontent.com";
  const [goals, setGoals] = useState(() => {
    try {
      const d = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return d.goals || emptyGoals;
    } catch {
      return emptyGoals;
    }
  });
  const [entries, setEntries] = useState(() => {
    try {
      const d = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return d.entries || {};
    } catch {
      return {};
    }
  });
  const [form, setForm] = useState({
    name: "",
    calories: "",
    protein: "",
    carbs: "",
    fat: "",
    meal: "Breakfast",
    qty: 1,
  });
  const [weightMode, setWeightMode] = useState(false);
  const [weightUnit, setWeightUnit] = useState("g");
  const [weightAmount, setWeightAmount] = useState("");
  const [per100, setPer100] = useState({ calories: "", protein: "", carbs: "", fat: "" });
  const [searchQuery, setSearchQuery] = useState("");
  const [showPresets, setShowPresets] = useState(false);
  const [addSession, setAddSession] = useState([]);
  const [addTrayOpen, setAddTrayOpen] = useState(false);
  const [showPrevMeals, setShowPrevMeals] = useState(false);
  const foodSearchRef = React.useRef(null);
  React.useEffect(() => {
    if (tab !== "add") {
      setAddSession([]);
      setAddTrayOpen(false);
    }
  }, [tab]);
  const [editGoals, setEditGoals] = useState(false);
  const [goalDraft, setGoalDraft] = useState(emptyGoals);
  const [selectedDate, setSelectedDate] = useState(todayKey());
  const [toast, setToast] = useState(null);
  const [customFoods, setCustomFoods] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mt-custom-foods") || "[]");
    } catch {
      return [];
    }
  });
  const [showCustomFoodForm, setShowCustomFoodForm] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [foodDBResults, setFoodDBResults] = useState([]);
  const [scannerLoading, setScannerLoading] = useState(false);
  const [scannerError, setScannerError] = useState("");
  const videoRef = React.useRef(null);
  const scannerRef = React.useRef(null);
  const [customFoodForm, setCustomFoodForm] = useState({
    name: "",
    calories: "",
    protein: "",
    carbs: "",
    fat: "",
    serving: "",
  });
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("mt-dark-mode") === "true");
  const C = darkMode ? DARK : LIGHT;
  const inputStyle = {
    width: "100%",
    background: C.bg,
    border: `1.5px solid ${C.border}`,
    borderRadius: 12,
    padding: "13px 16px",
    color: C.text,
    fontSize: 17,
    outline: "none",
    boxSizing: "border-box",
    fontFamily: "inherit",
    transition: "border-color 0.2s",
  };
  const [showPlanner, setShowPlanner] = useState(false);
  const [plannerInput, setPlannerInput] = useState("");
  const [plannerDate, setPlannerDate] = useState(todayKey());
  const [challengeHistoryTab, setChallengeHistoryTab] = useState("active");
  const [prNotified, setPrNotified] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mt-pr-notified") || "{}");
    } catch {
      return {};
    }
  });
  const [waterLog, setWaterLog] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mt-water") || "{}");
    } catch {
      return {};
    }
  });
  const [waterGoal] = useState(64);
  const [bodyComp, setBodyComp] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mt-bodycomp") || "[]");
    } catch {
      return [];
    }
  });
  const [mealTemplates, setMealTemplates] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mt-meal-templates") || "[]");
    } catch {
      return [];
    }
  });
  const [showSaveTemplate, setShowSaveTemplate] = useState(false);
  const [templateName, setTemplateName] = useState("");
  const [bodyForm, setBodyForm] = useState({
    date: todayKey(),
    weight: "",
    bodyFat: "",
    muscle: "",
    notes: "",
  });
  const [progressPhotos, setProgressPhotos] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mt-progress-photos") || "[]");
    } catch {
      return [];
    }
  });
  const [showPhotoTab, setShowPhotoTab] = useState(false);
  const [workoutPlan, setWorkoutPlan] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mt-workout-plan") || "{}");
    } catch {
      return {};
    }
  });
  const [challengeHistory, setChallengeHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mt-challenge-history") || "[]");
    } catch {
      return [];
    }
  });
  const [taunts, setTaunts] = useState({});
  const [wellnessAwarded, setWellnessAwarded] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mt-wellness-awarded") || "{}");
    } catch {
      return {};
    }
  });
  const [weeklyAwarded, setWeeklyAwarded] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mt-wellness-weekly-awarded") || "{}");
    } catch {
      return {};
    }
  });
  const [tauntInput, setTauntInput] = useState("");
  const [notifPermission, setNotifPermission] = useState(() =>
    typeof Notification !== "undefined" ? Notification.permission : "default",
  );
  const [notifSettings, setNotifSettings] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem("mt-notif-settings") || "null") || {
          logFood: true,
          logFoodTime: "08:00",
          workout: true,
          workoutTime: "07:00",
          steps: true,
          challenges: true,
          sleep: true,
          sleepTime: "21:30",
          weekly: true,
          weeklyDay: "0",
          weeklyTime: "09:00",
          water: true,
          waterTime1: "10:00",
          waterTime2: "13:00",
          waterTime3: "16:00",
          waterTime4: "19:00",
        }
      );
    } catch {
      return {};
    }
  });
  const [notifLog, setNotifLog] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mt-notif-log") || "[]");
    } catch {
      return [];
    }
  });
  const [showNotifCenter, setShowNotifCenter] = useState(false);
  const notifTimers = useRef([]);
  const [goalsSubTab, setGoalsSubTab] = useState("view");
  const [weightLog, setWeightLog] = useState(() => {
    try {
      const d = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return d.weightLog || {};
    } catch {
      return {};
    }
  });
  const [weightEntry, setWeightEntry] = useState("");
  const [bodyWeightUnit, setBodyWeightUnit] = useState(() => {
    try {
      const d = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return d.bodyWeightUnit || "lbs";
    } catch {
      return "lbs";
    }
  });
  const [editingWeightDate, setEditingWeightDate] = useState(null);
  const [editingWeightVal, setEditingWeightVal] = useState("");
  const [workoutTab, setWorkoutTab] = useState("log");
  const [progSeg, setProgSeg] = useState("weight");
  const [showChat, setShowChat] = useState(false);
  const [homePlan, setHomePlan] = useState({ planId: null, progress: {} });
  const [workouts, setWorkouts] = useState(() => {
    try {
      const d = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return d.workouts || {};
    } catch {
      return {};
    }
  });
  const [routines, setRoutines] = useState(() => {
    try {
      const d = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return d.routines || [];
    } catch {
      return [];
    }
  });
  const [activeWorkout, setActiveWorkout] = useState(null);
  const [workoutDate, setWorkoutDate] = useState(todayKey());
  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [exerciseSearch, setExerciseSearch] = useState("");
  const [showRoutineBuilder, setShowRoutineBuilder] = useState(false);
  const [routineDraft, setRoutineDraft] = useState({ name: "", exercises: [] });
  const [showCardioForm, setShowCardioForm] = useState(false);
  const [cardioForm, setCardioForm] = useState({
    type: "Running",
    duration: "",
    distance: "",
    calories: "",
    notes: "",
  });
  const [editingWorkout, setEditingWorkout] = useState(null);
  const [editingCardio, setEditingCardio] = useState(null);
  const [calc, setCalc] = useState({
    sex: "male",
    age: "",
    unit: "imperial",
    heightFt: "",
    heightIn: "",
    heightCm: "",
    currentWeight: "",
    goalWeight: "",
    bodyFat: "",
    activity: "moderate",
    macroSplit: "balanced",
    customCarbs: "",
    customProtein: "",
    customFat: "",
  });
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ goals, entries, workouts, routines, weightLog, bodyWeightUnit }),
      );
    } catch {}
  }, [goals, entries, workouts, routines, weightLog, bodyWeightUnit]);
  const saveNotifSettings = (s) => {
    setNotifSettings(s);
    localStorage.setItem("mt-notif-settings", JSON.stringify(s));
  };
  const addNotifLog = (title, body) => {
    const entry = { id: Date.now(), title, body, at: Date.now(), read: false };
    setNotifLog((prev) => {
      const updated = [entry, ...prev].slice(0, 50);
      localStorage.setItem("mt-notif-log", JSON.stringify(updated));
      return updated;
    });
  };
  const markAllRead = () => {
    setNotifLog((prev) => {
      const updated = prev.map((n) => ({ ...n, read: true }));
      localStorage.setItem("mt-notif-log", JSON.stringify(updated));
      return updated;
    });
  };
  const clearNotifLog = () => {
    setNotifLog([]);
    localStorage.removeItem("mt-notif-log");
  };
  const stripEmoji = (str) =>
    str
      .replace(
        /[\u{1F000}-\u{1FFFF}]|[\u{2600}-\u{27FF}]|[\u{1F300}-\u{1F9FF}]|[\u{1F600}-\u{1F64F}]|[\uD83C-\uDBFF][\uDC00-\uDFFF]/gu,
        "",
      )
      .replace(/\s+/g, " ")
      .trim();
  const fireNotif = (title, body, tag) => {
    addNotifLog(title, body);
    if (notifPermission === "granted") {
      try {
        const pushTitle = stripEmoji(title);
        const pushBody = stripEmoji(body);
        navigator.serviceWorker.ready.then((reg) => {
          reg.showNotification(pushTitle, {
            body: pushBody,
            icon: "/icon-192.png",
            badge: "/icon-192.png",
            tag: tag || title,
            vibrate: [100, 50, 100],
          });
        });
      } catch (e) {
        console.log("Notif error:", e);
      }
    }
  };
  const requestNotifPermission = async () => {
    if (typeof Notification === "undefined") {
      showToast("Notifications not supported on this device", "error");
      return;
    }
    const result = await Notification.requestPermission();
    setNotifPermission(result);
    if (result === "granted") {
      showToast("Notifications enabled! 🔔");
      fireNotif(
        "Macro Tracker 🌿",
        "Notifications enabled! You'll get reminders and challenge updates.",
        "welcome",
      );
      scheduleAllNotifs();
    } else {
      showToast("Notifications blocked — enable in browser settings", "error");
    }
  };
  const [pushActive, setPushActive] = useState(false);
  const scheduleAllNotifs = () => {
    notifTimers.current.forEach(clearTimeout);
    notifTimers.current = [];
    if (notifPermission !== "granted" || pushActive) return;
    const s = notifSettings;
    const now = new Date();
    const scheduleDaily = (timeStr, callback) => {
      const [h, m] = timeStr.split(":").map(Number);
      const target = new Date();
      target.setHours(h, m, 0, 0);
      if (target <= now) target.setDate(target.getDate() + 1);
      const ms = target - now;
      const t = setTimeout(() => {
        callback();
        scheduleDaily(timeStr, callback);
      }, ms);
      notifTimers.current.push(t);
    };
    if (s.logFood)
      scheduleDaily(s.logFoodTime, () => {
        const today = todayKey();
        const todayEntries = entries[today] || [];
        const cal = todayEntries.reduce((a, e) => a + e.calories * e.qty, 0);
        const pro = todayEntries.reduce((a, e) => a + e.protein * e.qty, 0);
        const calLeft = goals.calories - cal;
        if (todayEntries.length === 0) {
          fireNotif(
            "Nothing logged yet",
            `Goal: ${goals.calories} cal · ${goals.protein}g protein — tap to log breakfast!`,
            "food",
          );
        } else {
          const status =
            calLeft > 0 ? `${Math.round(calLeft)} cal left` : `${Math.round(Math.abs(calLeft))} cal over`;
          const calPctN = Math.round((cal / goals.calories) * 100);
          const calBar =
            "█".repeat(Math.min(Math.floor(calPctN / 10), 10)) +
            "░".repeat(Math.max(10 - Math.floor(calPctN / 10), 0));
          fireNotif(
            "Meal check-in",
            `${calBar} ${calPctN}% · ${Math.round(cal)} cal · ${Math.round(pro)}g protein · ${status}`,
            "food",
          );
        }
      });
    if (s.workout)
      scheduleDaily(s.workoutTime, () => {
        const today = todayKey();
        const todayWorkouts = workouts[today] || [];
        const planned = workoutPlan[today] || [];
        if (todayWorkouts.length === 0 && planned.length > 0) {
          fireNotif(
            "Workout planned!",
            `${planned[0].name} is planned for today — time to get after it!`,
            "workout",
          );
        } else if (todayWorkouts.length === 0) {
          fireNotif("Time to train!", "No workout logged yet today. Let's go!", "workout");
        } else {
          const sets = todayWorkouts
            .filter((w) => w.type === "workout" || w.type === "lifting")
            .reduce(
              (a, w) =>
                a +
                (w.exercises || [])
                  .filter((e) => !e.isCardio)
                  .reduce((b, e) => b + e.sets.filter((s) => s.done).length, 0),
              0,
            );
          const cardio = todayWorkouts.filter((w) => w.type === "cardio");
          const parts = [];
          if (sets > 0) parts.push(`${sets} sets`);
          if (cardio.length > 0)
            parts.push(cardio.map((c) => `${c.duration || "?"}min ${c.cardioType || "cardio"}`).join(", "));
          fireNotif(
            "Workout done!",
            parts.length ? parts.join(" · ") : "Great work today!",
            "workout-done",
          );
        }
      });
    if (s.sleep)
      scheduleDaily(s.sleepTime, () => {
        const today = todayKey();
        const cal = (entries[today] || []).reduce((a, e) => a + e.calories * e.qty, 0);
        const oz = waterLog[today] || 0;
        const parts = [];
        if (cal > 0) parts.push(`${Math.round(cal)} cal logged`);
        if (oz > 0) parts.push(`${oz}oz water`);
        const summary = parts.length ? parts.join(" · ") + " today" : "Time to wind down";
        fireNotif("Wind-down time", summary + " — aim for 7–9hrs sleep", "sleep");
      });
    if (s.water) {
      const waterTimes = [s.waterTime1, s.waterTime2, s.waterTime3, s.waterTime4].filter(Boolean);
      waterTimes.forEach((timeStr, idx) => {
        scheduleDaily(timeStr, () => {
          const oz = waterLog[todayKey()] || 0;
          const pct = Math.round((oz / waterGoal) * 100);
          if (oz >= waterGoal) {
            fireNotif("Hydration goal hit!", `${oz}oz — fully hydrated today! 🎉`, "water-done");
          } else {
            const remaining = waterGoal - oz;
            const waterBar =
              "█".repeat(Math.min(Math.floor(pct / 10), 10)) +
              "░".repeat(Math.max(10 - Math.floor(pct / 10), 0));
            fireNotif(
              "Drink Water!",
              `${waterBar} ${pct}% · ${oz}oz of ${waterGoal}oz · ${remaining}oz to go`,
              "water-" + idx,
            );
          }
        });
      });
    }
    if (s.weekly) {
      const scheduleWeekly = () => {
        const [h, m] = s.weeklyTime.split(":").map(Number);
        const target = new Date();
        const targetDay = parseInt(s.weeklyDay);
        target.setHours(h, m, 0, 0);
        const daysUntil = (targetDay - now.getDay() + 7) % 7 || 7;
        target.setDate(target.getDate() + daysUntil);
        const ms = target - now;
        const t = setTimeout(() => {
          const last7 = Array.from({ length: 7 }, (_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - i);
            return dateKey(d);
          });
          const totalCal = last7.reduce(
            (a, d) => a + (entries[d] || []).reduce((s, e) => s + e.calories * e.qty, 0),
            0,
          );
          const totalPro = last7.reduce(
            (a, d) => a + (entries[d] || []).reduce((s, e) => s + e.protein * e.qty, 0),
            0,
          );
          const daysLogged = last7.filter((d) => (entries[d] || []).length > 0).length;
          const daysWorked = last7.filter((d) => (workouts[d] || []).length > 0).length;
          const avgCal = daysLogged > 0 ? Math.round(totalCal / daysLogged) : 0;
          const avgPro = daysLogged > 0 ? Math.round(totalPro / daysLogged) : 0;
          const streak = (() => {
            let s = 0;
            for (let i = 0; i < 7; i++) {
              const d = new Date();
              d.setDate(d.getDate() - i);
              if ((entries[dateKey(d)] || []).length > 0) s++;
              else break;
            }
            return s;
          })();
          fireNotif(
            "Weekly Summary",
            `${daysLogged}/7 logged · ${daysWorked} workouts · ${avgCal} avg cal · ${avgPro}g protein${streak > 1 ? " · " + streak + "-day streak 🔥" : ""}`,
            "weekly",
          );
          scheduleWeekly();
        }, ms);
        notifTimers.current.push(t);
      };
      scheduleWeekly();
    }
  };
  const VAPID_KEY = "BJy_WskgKxz-YVR6n6sk4uK1DpbrS3hGqWs56ufYLpaCo83wRMmwHg9ZJySWhGyU-c_oVgIJdTIRVHm8SYf8WTw";
  const registerPush = async () => {
    try {
      if (
        !googleUser ||
        !userId ||
        notifPermission !== "granted" ||
        !("serviceWorker" in navigator) ||
        VAPID_KEY.indexOf("PASTE") === 0
      )
        return;
      if (!firebase.messaging) {
        await new Promise((res, rej) => {
          const sc = document.createElement("script");
          sc.src =
            "https://www.gstatic.com/firebasejs/" + firebase.SDK_VERSION + "/firebase-messaging-compat.js";
          sc.onload = res;
          sc.onerror = rej;
          document.head.appendChild(sc);
        });
      }
      const reg = await navigator.serviceWorker.ready;
      const token = await firebase
        .messaging()
        .getToken({ vapidKey: VAPID_KEY, serviceWorkerRegistration: reg });
      if (token) {
        await db.ref("userPush/" + userId + "/tokens/" + token.replace(/[.#$\/\[\]]/g, "_")).set(token);
        setPushActive(true);
      }
    } catch (e) {
      console.log("Push register failed:", e);
    }
  };
  useEffect(() => {
    registerPush();
  }, [googleUser, notifPermission]);
  useEffect(() => {
    if (!googleUser || !userId) return;
    try {
      const t = todayKey();
      const te = entries[t] || [];
      const tw = workouts[t] || [];
      const pl = workoutPlan[t] || [];
      const last7 = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        return dateKey(d);
      });
      const daysLogged = last7.filter((d) => (entries[d] || []).length > 0).length;
      const daysWorked = last7.filter((d) => (workouts[d] || []).length > 0).length;
      const totCal = last7.reduce(
        (a, d) => a + (entries[d] || []).reduce((x, e) => x + e.calories * e.qty, 0),
        0,
      );
      const totPro = last7.reduce(
        (a, d) => a + (entries[d] || []).reduce((x, e) => x + e.protein * e.qty, 0),
        0,
      );
      const snap = {
        date: t,
        meals: te.length,
        cal: Math.round(te.reduce((a, e) => a + e.calories * e.qty, 0)),
        pro: Math.round(te.reduce((a, e) => a + e.protein * e.qty, 0)),
        calGoal: goals.calories,
        proGoal: goals.protein,
        oz: waterLog[t] || 0,
        waterGoal: waterGoal,
        workoutsDone: tw.length,
        planned: pl.length ? pl[0].name : "",
        avgCal: daysLogged ? Math.round(totCal / daysLogged) : 0,
        avgPro: daysLogged ? Math.round(totPro / daysLogged) : 0,
        daysLogged,
        daysWorked,
      };
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      db.ref("userPush/" + userId).update({
        settings: notifSettings,
        snapshot: snap,
        tz: tz,
        updatedAt: Date.now(),
      });
    } catch (e) {
      console.log("Push sync failed:", e);
    }
  }, [googleUser, notifSettings, entries, workouts, workoutPlan, waterLog, goals, waterGoal]);
  useEffect(() => {
    if (notifPermission === "granted") scheduleAllNotifs();
    return () => notifTimers.current.forEach(clearTimeout);
  }, [notifPermission, notifSettings, pushActive]);
  useEffect(() => {
    if (notifPermission !== "granted" || !notifSettings.steps || fitSteps === null) return;
    const stepPct = Math.round((fitSteps / 10000) * 100);
    const stepBar =
      "█".repeat(Math.min(Math.floor(stepPct / 10), 10)) +
      "░".repeat(Math.max(10 - Math.floor(stepPct / 10), 0));
    if (fitSteps >= 10000) {
      fireNotif(
        "10k Steps!",
        `${stepBar} ${fitSteps.toLocaleString()} steps · Goal crushed! 🏆`,
        "steps-10k",
      );
    } else if (fitSteps >= 7500) {
      fireNotif(
        "Almost there!",
        `${stepBar} ${stepPct}% · ${(10000 - fitSteps).toLocaleString()} to go`,
        "steps-75",
      );
    } else if (fitSteps >= 5000) {
      fireNotif(
        "Halfway!",
        `${stepBar} ${stepPct}% · ${(10000 - fitSteps).toLocaleString()} left to 10k`,
        "steps-50",
      );
    }
  }, [fitSteps]);
  useEffect(() => {
    if (notifPermission !== "granted" || !notifSettings.challenges) return;
    Object.values(challenges).forEach((ch) => {
      const players = Object.values(ch.players || {});
      const opponent = players.find((p) => p.name !== userName);
      if (!opponent || !opponent.lastSynced) return;
      const syncedRecently = Date.now() - opponent.lastSynced < 60000;
      if (syncedRecently) {
        var _ch$players;
        const me =
          (_ch$players = ch.players) === null || _ch$players === void 0 ? void 0 : _ch$players[userName];
        const myProgress = (me === null || me === void 0 ? void 0 : me.progress) || 0;
        const oppProgress = opponent.progress || 0;
        if (oppProgress > myProgress) {
          fireNotif(
            `😤 ${opponent.name} is ahead!`,
            `They have ${oppProgress.toLocaleString()} vs your ${myProgress.toLocaleString()} in "${ch.name}". Time to sync!`,
            "challenge-" + ch.id,
          );
        } else {
          fireNotif(
            `💪 ${opponent.name} logged progress`,
            `They're at ${oppProgress.toLocaleString()} in "${ch.name}". You're still leading!`,
            "challenge-" + ch.id,
          );
        }
      }
    });
  }, [challenges]);
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setGoogleUser(user);
      setAuthLoading(false);
      if (user) {
        const uid = user.uid;
        const ref = db.ref("userChallenges/" + uid);
        ref.on("value", (snap) => {
          const ids = snap.val() ? Object.keys(snap.val()) : [];
          ids.forEach((id) => subscribeToChallenge(id));
        });
        const emailKey = (user.email || "").toLowerCase().replace(/\./g, ",");
        const inviteRef = db.ref("challengeInvites/" + emailKey);
        inviteRef.on("value", (snap) => {
          const data = snap.val();
          if (data) {
            const invites = Object.entries(data).map(([id, v]) => ({ id, ...v }));
            setPendingInvites(invites);
            if (invites.length > 0) {
              fireNotif(
                "Challenge invite!",
                `${invites[0].from} challenged you: "${invites[0].name}"`,
                "invite",
              );
            }
          } else {
            setPendingInvites([]);
          }
        });
      }
    });
    return () => unsubscribe();
  }, []);
  const signInWithGoogle = async () => {
    try {
      const provider = new firebase.auth.GoogleAuthProvider();
      const result = await auth.signInWithPopup(provider);
      showToast("Signed in as " + result.user.displayName + " 👋");
      setTimeout(() => connectGoogleFitScopes(), 1000);
    } catch (e) {
      console.error("Sign in error:", e.code, e.message);
      const msg =
        e.code === "auth/popup-blocked"
          ? "Popup blocked — allow popups for this site"
          : e.code === "auth/popup-closed-by-user"
            ? "Sign in cancelled"
            : e.code === "auth/unauthorized-domain"
              ? "Domain not authorized — check Firebase Auth settings"
              : e.code === "auth/network-request-failed"
                ? "Network error — check connection"
                : "Sign in failed: " + (e.code || e.message);
      showToast(msg, "error");
    }
  };
  const FIT_SCOPES = [
    "https://www.googleapis.com/auth/fitness.activity.read",
    "https://www.googleapis.com/auth/fitness.sleep.read",
    "https://www.googleapis.com/auth/fitness.heart_rate.read",
    "https://www.googleapis.com/auth/fitness.body.read",
    "https://www.googleapis.com/auth/fitness.location.read",
  ].join(" ");
  const saveFitToken = (token, expiresIn = 3600) => {
    const expiry = Date.now() + (expiresIn - 120) * 1000;
    setFitToken(token);
    setFitConnected(true);
    setFitTokenExpiry(expiry);
    fitTokenRef.current = token;
    localStorage.setItem("mt-fit-token", token);
    localStorage.setItem("mt-fit-expiry", String(expiry));
  };
  const connectGoogleFitScopes = (afterConnect) => {
    if (!window.google) {
      showToast("Google not loaded yet, try again", "error");
      return;
    }
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: fitClientId,
      scope: FIT_SCOPES,
      callback: async (resp) => {
        if (resp.error) {
          showToast("Google Fit connection failed", "error");
          return;
        }
        saveFitToken(resp.access_token, resp.expires_in || 3600);
        if (!afterConnect) showToast("Google Fit connected! 🏃");
        const fn = afterConnect || fetchAllFitData;
        fn(resp.access_token);
      },
    });
    client.requestAccessToken();
  };
  useEffect(() => {
    const savedToken = localStorage.getItem("mt-fit-token");
    const savedExpiry = parseInt(localStorage.getItem("mt-fit-expiry") || "0");
    if (savedToken && savedExpiry < Date.now() && window.google) {
      setTimeout(() => {
        try {
          const client = window.google.accounts.oauth2.initTokenClient({
            client_id: fitClientId,
            scope: FIT_SCOPES,
            callback: (resp) => {
              if (resp.error || !resp.access_token) return;
              saveFitToken(resp.access_token, resp.expires_in || 3600);
              console.log("Auto-reconnected Google Fit ✓");
            },
          });
          client.requestAccessToken({ prompt: "none" });
        } catch (e) {
          console.log("Auto-reconnect failed:", e);
        }
      }, 2000);
    }
  }, []);
  const signOut = async () => {
    await auth.signOut();
    setGoogleUser(null);
    disconnectGoogleFit();
    setChallenges({});
    Object.values(challengeListeners.current).forEach((u) => u());
    challengeListeners.current = {};
    showToast("Signed out");
  };
  useEffect(() => {
    const ids = JSON.parse(localStorage.getItem("mt-challenge-ids") || "[]");
    ids.forEach((id) => subscribeToChallenge(id));
    return () => Object.values(challengeListeners.current).forEach((u) => u());
  }, []);
  const subscribeToChallenge = (id) => {
    if (challengeListeners.current[id]) return;
    const ref = db.ref("challenges/" + id);
    const handler = ref.on("value", (snap) => {
      const data = snap.val();
      if (data) setChallenges((prev) => ({ ...prev, [id]: data }));
    });
    challengeListeners.current[id] = () => ref.off("value", handler);
  };
  const userName =
    (googleUser === null || googleUser === void 0 ? void 0 : googleUser.displayName) ||
    (googleUser === null ||
    googleUser === void 0 ||
    (_googleUser$email = googleUser.email) === null ||
    _googleUser$email === void 0
      ? void 0
      : _googleUser$email.split("@")[0]) ||
    "";
  const userEmail = (googleUser === null || googleUser === void 0 ? void 0 : googleUser.email) || "";
  const userPhoto = (googleUser === null || googleUser === void 0 ? void 0 : googleUser.photoURL) || "";
  const userId = (googleUser === null || googleUser === void 0 ? void 0 : googleUser.uid) || "";
  const createChallenge = async () => {
    if (!googleUser || !newChallenge.name) return;
    const finalDuration = newChallenge.customDuration
      ? parseInt(newChallenge.customDuration)
      : newChallenge.duration;
    if (!finalDuration || finalDuration < 1) return;
    const id = Math.random().toString(36).substr(2, 8).toUpperCase();
    const typeInfo = [
      { id: "steps", unit: "steps" },
      { id: "workout", unit: "sessions" },
      { id: "running", unit: "miles" },
      { id: "calories", unit: "cal" },
      { id: "active", unit: "mins" },
      { id: "streak", unit: "days" },
      { id: "wellness", unit: "pts" },
    ].find((t) => t.id === newChallenge.type) || { unit: "count" };
    const challenge = {
      id,
      name: newChallenge.name,
      type: newChallenge.type,
      goal: 0,
      unit: typeInfo.unit,
      duration: finalDuration,
      mostWins: true,
      createdAt: Date.now(),
      endsAt: Date.now() + finalDuration * 86400000,
      createdBy: userId,
      players: {
        [userId]: { name: userName, email: userEmail, photo: userPhoto || "", uid: userId, progress: 0 },
      },
    };
    await db.ref("challenges/" + id).set(challenge);
    await db.ref("userChallenges/" + userId + "/" + id).set(true);
    subscribeToChallenge(id);
    setChallengeTab("browse");
    setNewChallenge({ type: "steps", goal: "", unit: "steps", duration: 7, customDuration: "", name: "" });
    showToast("Challenge created! 🏆");
    haptic("success");
    if (inviteEmail.trim()) {
      await db
        .ref("challengeInvites/" + inviteEmail.toLowerCase().replace(/\./g, ",") + "/" + id)
        .set({
          challengeId: id,
          name: challenge.name,
          type: challenge.type,
          from: userName,
          fromEmail: userEmail,
          at: Date.now(),
        });
      setInviteEmail("");
      showToast("Invite sent to " + inviteEmail + "! 📧");
    }
  };
  const acceptInvite = async (inviteId, challengeId) => {
    if (!googleUser) {
      showToast("Sign in to accept challenges", "error");
      return;
    }
    if (!userId || !userEmail) {
      showToast("Still loading — try again", "error");
      return;
    }
    try {
      const snap = await db.ref("challenges/" + challengeId).get();
      if (!snap.exists()) {
        showToast("Challenge no longer exists", "error");
        return;
      }
      const eKey = (userEmail || "").replace(/\./g, ",").toLowerCase();
      await db
        .ref("challenges/" + challengeId + "/players/" + userId)
        .set({
          name: userName,
          email: userEmail,
          photo: userPhoto || "",
          uid: userId,
          progress: 0,
          dailySteps: {},
        });
      await db.ref("userChallenges/" + userId + "/" + challengeId).set(true);
      await db.ref("challengeInvites/" + eKey + "/" + inviteId).remove();
      subscribeToChallenge(challengeId);
      setChallengeTab("browse");
      showToast("Challenge accepted! 🏆");
      haptic("success");
    } catch (e) {
      showToast("Failed to accept: " + e.message, "error");
      console.error("acceptInvite error:", e);
    }
  };
  const syncStepsToChallenge = async (steps) => {
    if (!googleUser || !steps) return;
    const today = todayKey();
    Object.keys(challenges).forEach((id) => {
      const ch = challenges[id];
      if (ch && ch.type === "wellness") {
        db.ref("challenges/" + id + "/players/" + userId).update({
          steps,
          stepsDate: today,
          name: userName,
          ["stepLog/" + today]: steps,
        });
      }
    });
  };
  const logChallengeProgress = async (challengeId, amount) => {
    var _ch$players2;
    if (!googleUser) return;
    const ch = challenges[challengeId];
    if (!ch) return;
    const player = ((_ch$players2 = ch.players) === null || _ch$players2 === void 0
      ? void 0
      : _ch$players2[userId]) || { name: userName, progress: 0 };
    const newProgress = (player.progress || 0) + amount;
    await db
      .ref("challenges/" + challengeId + "/players/" + userId)
      .update({ progress: newProgress, ["logs/" + Date.now()]: { amount, at: Date.now() } });
    showToast("Progress logged! 🏆");
  };
  const leaveChallenge = async (id) => {
    const ch = challenges[id];
    if (ch) {
      var _ch$players3;
      const players = Object.values(ch.players || {});
      const me =
        (_ch$players3 = ch.players) === null || _ch$players3 === void 0 ? void 0 : _ch$players3[userId];
      const opponent = players.find((p) => p.uid !== userId && p.email !== userEmail);
      const myProgress = (me === null || me === void 0 ? void 0 : me.progress) || 0;
      const oppProgress = (opponent === null || opponent === void 0 ? void 0 : opponent.progress) || 0;
      const result = myProgress > oppProgress ? "win" : myProgress < oppProgress ? "loss" : "tie";
      const historyEntry = {
        id,
        name: ch.name,
        type: ch.type,
        myProgress,
        oppProgress,
        opponentName: (opponent === null || opponent === void 0 ? void 0 : opponent.name) || "Opponent",
        result,
        endedAt: Date.now(),
        duration: ch.duration,
      };
      setChallengeHistory((prev) => {
        const updated = [historyEntry, ...prev.filter((h) => h.id !== id)].slice(0, 50);
        try {
          localStorage.setItem("mt-challenge-history", JSON.stringify(updated));
        } catch (e) {}
        return updated;
      });
    }
    if (challengeListeners.current[id]) {
      challengeListeners.current[id]();
      delete challengeListeners.current[id];
    }
    setChallenges((prev) => {
      const n = { ...prev };
      delete n[id];
      return n;
    });
    await db.ref("userChallenges/" + userId + "/" + id).remove();
    const ids = JSON.parse(localStorage.getItem("mt-challenge-ids") || "[]");
    localStorage.setItem("mt-challenge-ids", JSON.stringify(ids.filter((i) => i !== id)));
  };
  useEffect(() => {
    if (!googleUser) return;
    const cutoff = Date.now() - 3 * 86400000;
    Object.values(challenges).forEach((c) => {
      if (c && c.endsAt && c.endsAt < cutoff) leaveChallenge(c.id);
    });
  }, [challenges, googleUser]);
  const rematch = async (historyEntry) => {
    setNewChallenge({
      type: historyEntry.type,
      goal: "",
      unit: historyEntry.type,
      duration: historyEntry.duration,
      customDuration: "",
      name: historyEntry.name + " (Rematch)",
    });
    setChallengeTab("create");
    showToast("Rematch setup ready — fill in opponent email and create! 🔄");
  };
  const fetchGarminActivities = async () => {
    if (!fitToken) {
      showToast("Connect Google Fit first", "error");
      return;
    }
    setActivitiesSyncing(true);
    try {
      const now = Date.now();
      const start = new Date();
      start.setDate(start.getDate() - 30);
      start.setHours(0, 0, 0, 0);
      const res = await fetch(
        "https://www.googleapis.com/fitness/v1/users/me/sessions?startTime=" +
          start.toISOString() +
          "&endTime=" +
          new Date(now).toISOString(),
        { headers: { Authorization: "Bearer " + fitToken } },
      );
      if (res.status === 401) {
        connectGoogleFitScopes(fetchAllFitData);
        return;
      }
      const data = await res.json();
      const activityTypes = {
        1: "Biking",
        7: "Walking",
        8: "Running",
        9: "Aerobics",
        10: "Badminton",
        11: "Baseball",
        12: "Basketball",
        13: "Biathlon",
        14: "Handbiking",
        15: "Mountain biking",
        16: "Road biking",
        17: "Spinning",
        18: "Stationary biking",
        19: "Utility biking",
        20: "Boxing",
        21: "Calisthenics",
        22: "Circuit training",
        24: "Dancing",
        25: "Elliptical",
        32: "Golf",
        33: "Gymnastics",
        35: "Hiking",
        39: "Jump rope",
        41: "Kettlebell training",
        42: "Kickboxing",
        44: "Martial arts",
        45: "Meditation",
        49: "Pilates",
        52: "Rock climbing",
        53: "Rowing",
        54: "Rowing machine",
        56: "Jogging",
        57: "Running (sand)",
        58: "Running (treadmill)",
        62: "Skating",
        79: "Snowshoeing",
        81: "Stair climbing",
        82: "Stair climbing machine",
        84: "Strength training",
        86: "Swimming",
        87: "Swimming (pool)",
        88: "Swimming (open water)",
        91: "Tennis",
        92: "Treadmill",
        97: "Walking (fitness)",
        98: "Nordic walking",
        99: "Walking (treadmill)",
        101: "Weightlifting",
        104: "Yoga",
        105: "Zumba",
        107: "Ergometer",
        113: "CrossFit",
        114: "HIIT",
        115: "Interval training",
      };
      const sessions = (data.session || [])
        .filter((s) => s.activityType !== 72)
        .map((s) => ({
          id: s.id,
          name: activityTypes[s.activityType] || s.name || "Activity",
          type: activityTypes[s.activityType] || s.name || "Activity",
          activityType: s.activityType,
          startMs: parseInt(s.startTimeMillis),
          endMs: parseInt(s.endTimeMillis),
          durationMins: Math.round((parseInt(s.endTimeMillis) - parseInt(s.startTimeMillis)) / 60000),
          date: new Date(parseInt(s.startTimeMillis)).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
        }))
        .sort((a, b) => b.startMs - a.startMs)
        .slice(0, 30);
      setGarminActivities(sessions);
      showToast("Loaded " + sessions.length + " activities from Garmin 🏃");
    } catch (e) {
      showToast("Failed to load activities", "error");
    }
    setActivitiesSyncing(false);
  };
  const importActivityToWorkout = (activity) => {
    // Cardio activity type IDs → cardioType label
    const cardioTypes = {
      7: "Walking",
      97: "Walking",
      98: "Walking",
      99: "Treadmill",
      8: "Running",
      56: "Running",
      57: "Running",
      58: "Treadmill",
      92: "Treadmill",
      1: "Cycling - Outdoor",
      15: "Cycling - Outdoor",
      16: "Cycling - Outdoor",
      19: "Cycling - Outdoor",
      14: "Cycling - Outdoor",
      17: "Cycling - Indoor",
      18: "Cycling - Indoor",
      53: "Indoor Rowing",
      54: "Indoor Rowing",
      107: "Indoor Rowing",
      25: "Elliptical",
      114: "HIIT",
      115: "HIIT",
      35: "Hiking",
      39: "Jump Rope",
      9: "Aerobics",
      86: "Swimming",
      87: "Swimming",
      88: "Swimming",
      81: "Stair Climbing",
      82: "Stair Climbing",
    };
    // Strength/workout activity type IDs
    const strengthTypes = {
      84: "Strength Training",
      101: "Strength Training",
      41: "Kettlebell Training",
      22: "Circuit Training",
      113: "CrossFit",
      21: "Calisthenics",
      104: "Yoga",
      49: "Pilates",
    };
    const nameBasedCardio = (() => {
      const n = (activity.name || "").toLowerCase();
      if (n.includes("treadmill")) return "Treadmill";
      if (n.includes("run")) return "Running";
      if (n.includes("walk")) return "Walking";
      if (n.includes("indoor cycling") || n.includes("spin")) return "Cycling - Indoor";
      if (n.includes("bike") || n.includes("cycl")) return "Cycling - Outdoor";
      if (n.includes("row")) return "Indoor Rowing";
      if (n.includes("elliptical")) return "Elliptical";
      if (n.includes("hik")) return "Hiking";
      if (n.includes("swim")) return "Swimming";
      if (n.includes("hiit")) return "HIIT";
      return null;
    })();
    const nameBasedStrength = (() => {
      const n = (activity.name || "").toLowerCase();
      if (n.includes("strength") || n.includes("lifting") || n.includes("weight")) return "Strength Training";
      if (n.includes("circuit")) return "Circuit Training";
      if (n.includes("crossfit")) return "CrossFit";
      if (n.includes("yoga")) return "Yoga";
      return null;
    })();
    const cardioType = cardioTypes[activity.activityType] || nameBasedCardio;
    const strengthType = strengthTypes[activity.activityType] || nameBasedStrength;
    if (cardioType) {
      const w = {
        id: Date.now(),
        type: "cardio",
        cardioType,
        name: cardioType,
        date: dateKey(new Date(activity.startMs)),
        duration: activity.durationMins,
        calories: "",
        distance: "",
        notes: "Imported from Garmin: " + activity.name,
      };
      setWorkouts((prev) => {
        const dk = w.date;
        return { ...prev, [dk]: [...(prev[dk] || []), w] };
      });
    } else if (strengthType) {
      const w = {
        id: Date.now(),
        type: "workout",
        date: dateKey(new Date(activity.startMs)),
        name: strengthType,
        exercises: [{ name: strengthType, sets: [{ weight: "", reps: "Garmin import", done: true }] }],
        startTime: activity.startMs,
        endTime: activity.endMs,
        notes: "Imported from Garmin: " + activity.name,
      };
      setWorkouts((prev) => {
        const dk = w.date;
        return { ...prev, [dk]: [...(prev[dk] || []), w] };
      });
    } else {
      const w = {
        id: Date.now(),
        type: "workout",
        date: dateKey(new Date(activity.startMs)),
        name: activity.name,
        exercises: [],
        startTime: activity.startMs,
        endTime: activity.endMs,
        notes: "Imported from Garmin: " + activity.name,
      };
      setWorkouts((prev) => {
        const dk = w.date;
        return { ...prev, [dk]: [...(prev[dk] || []), w] };
      });
    }
    showToast(activity.name + " imported! 💪");
  };
  const disconnectGoogleFit = () => {
    setFitToken("");
    setFitConnected(false);
    setFitSteps(null);
    setFitHealth(null);
    fitTokenRef.current = "";
    if (fitRefreshTimer.current) clearTimeout(fitRefreshTimer.current);
    localStorage.removeItem("mt-fit-token");
    localStorage.removeItem("mt-fit-expiry");
    localStorage.removeItem("mt-fit-health");
    showToast("Google Fit disconnected");
  };
  const fitAggregate = async (token, dataTypes, startMs, endMs, bucketMs) => {
    const res = await fetch("https://www.googleapis.com/fitness/v1/users/me/dataset:aggregate", {
      method: "POST",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({
        aggregateBy: dataTypes.map((d) => ({ dataTypeName: d })),
        bucketByTime: { durationMillis: bucketMs },
        startTimeMillis: startMs,
        endTimeMillis: endMs,
      }),
    });
    if (res.status === 401) {
      connectGoogleFitScopes(fetchAllFitData);
      return null;
    }
    return res.json();
  };
  const fetchAllFitData = async (token) => {
    const t = token || fitToken;
    const expiry = parseInt(localStorage.getItem("mt-fit-expiry") || "0");
    if (!t || (expiry > 0 && expiry < Date.now())) {
      connectGoogleFitScopes(fetchAllFitData);
      return;
    }
    setFitSyncing(true);
    try {
      const now = Date.now();
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const startOfWeek = new Date();
      startOfWeek.setDate(startOfWeek.getDate() - 6);
      startOfWeek.setHours(0, 0, 0, 0);
      const DAY = 86400000;
      const HOUR = 3600000;
      const stepsData = await fitAggregate(
        t,
        ["com.google.step_count.delta"],
        startOfDay.getTime(),
        now,
        HOUR,
      );
      let steps = 0;
      ((stepsData === null || stepsData === void 0 ? void 0 : stepsData.bucket) || []).forEach((b) =>
        (b.dataset || []).forEach((ds) =>
          (ds.point || []).forEach((pt) =>
            (pt.value || []).forEach((v) => {
              steps += v.intVal || 0;
            }),
          ),
        ),
      );
      const calData = await fitAggregate(t, ["com.google.calories.expended"], startOfDay.getTime(), now, DAY);
      let calsBurned = 0;
      ((calData === null || calData === void 0 ? void 0 : calData.bucket) || []).forEach((b) =>
        (b.dataset || []).forEach((ds) =>
          (ds.point || []).forEach((pt) =>
            (pt.value || []).forEach((v) => {
              calsBurned += v.fpVal || 0;
            }),
          ),
        ),
      );
      const distData = await fitAggregate(t, ["com.google.distance.delta"], startOfDay.getTime(), now, DAY);
      let distMeters = 0;
      ((distData === null || distData === void 0 ? void 0 : distData.bucket) || []).forEach((b) =>
        (b.dataset || []).forEach((ds) =>
          (ds.point || []).forEach((pt) =>
            (pt.value || []).forEach((v) => {
              distMeters += v.fpVal || 0;
            }),
          ),
        ),
      );
      const hrData = await fitAggregate(t, ["com.google.heart_rate.bpm"], startOfDay.getTime(), now, DAY);
      let hrAvg = 0,
        hrMax = 0,
        hrCount = 0;
      ((hrData === null || hrData === void 0 ? void 0 : hrData.bucket) || []).forEach((b) =>
        (b.dataset || []).forEach((ds) =>
          (ds.point || []).forEach((pt) => {
            var _pt$value, _pt$value2;
            const avg =
              ((_pt$value = pt.value) === null ||
              _pt$value === void 0 ||
              (_pt$value = _pt$value[0]) === null ||
              _pt$value === void 0
                ? void 0
                : _pt$value.fpVal) || 0;
            const max =
              ((_pt$value2 = pt.value) === null ||
              _pt$value2 === void 0 ||
              (_pt$value2 = _pt$value2[1]) === null ||
              _pt$value2 === void 0
                ? void 0
                : _pt$value2.fpVal) || 0;
            if (avg > 0) {
              hrAvg += avg;
              hrCount++;
            }
            if (max > hrMax) hrMax = max;
          }),
        ),
      );
      if (hrCount > 0) hrAvg = Math.round(hrAvg / hrCount);
      const activeData = await fitAggregate(t, ["com.google.active_minutes"], startOfDay.getTime(), now, DAY);
      let activeMins = 0;
      ((activeData === null || activeData === void 0 ? void 0 : activeData.bucket) || []).forEach((b) =>
        (b.dataset || []).forEach((ds) =>
          (ds.point || []).forEach((pt) =>
            (pt.value || []).forEach((v) => {
              activeMins += v.intVal || 0;
            }),
          ),
        ),
      );
      const sleepStart = new Date();
      sleepStart.setHours(12, 0, 0, 0);
      sleepStart.setDate(sleepStart.getDate() - 1);
      const sleepEnd = new Date();
      sleepEnd.setHours(12, 0, 0, 0);
      const sleepRes = await fetch(
        "https://www.googleapis.com/fitness/v1/users/me/sessions?startTime=" +
          new Date(sleepStart).toISOString() +
          "&endTime=" +
          new Date(sleepEnd).toISOString() +
          "&activityType=72",
        { headers: { Authorization: "Bearer " + t } },
      );
      let sleepMins = 0,
        sleepSessions = [];
      if (sleepRes.ok) {
        const sleepJson = await sleepRes.json();
        (sleepJson.session || []).forEach((s) => {
          const mins = Math.round((parseInt(s.endTimeMillis) - parseInt(s.startTimeMillis)) / 60000);
          sleepMins += mins;
          sleepSessions.push({
            name: s.name || "Sleep",
            mins,
            start: parseInt(s.startTimeMillis),
            end: parseInt(s.endTimeMillis),
          });
        });
      }
      const weekStepsData = await fitAggregate(
        t,
        ["com.google.step_count.delta"],
        startOfWeek.getTime(),
        now,
        DAY,
      );
      const weeklySteps = {};
      ((weekStepsData === null || weekStepsData === void 0 ? void 0 : weekStepsData.bucket) || []).forEach(
        (b) => {
          const day = new Date(parseInt(b.startTimeMillis)).toLocaleDateString("en-US", { weekday: "short" });
          let s = 0;
          (b.dataset || []).forEach((ds) =>
            (ds.point || []).forEach((pt) =>
              (pt.value || []).forEach((v) => {
                s += v.intVal || 0;
              }),
            ),
          );
          if (s > 0) weeklySteps[day] = s;
        },
      );
      const rhrData = await fitAggregate(
        t,
        ["com.google.heart_rate.bpm"],
        startOfWeek.getTime(),
        now,
        DAY * 7,
      );
      let rhr = 0;
      ((rhrData === null || rhrData === void 0 ? void 0 : rhrData.bucket) || []).forEach((b) =>
        (b.dataset || []).forEach((ds) =>
          (ds.point || []).forEach((pt) => {
            var _pt$value3;
            const min =
              ((_pt$value3 = pt.value) === null ||
              _pt$value3 === void 0 ||
              (_pt$value3 = _pt$value3[2]) === null ||
              _pt$value3 === void 0
                ? void 0
                : _pt$value3.fpVal) || 0;
            if (min > 0 && (rhr === 0 || min < rhr)) rhr = Math.round(min);
          }),
        ),
      );
      const health = {
        steps,
        calsBurned: Math.round(calsBurned),
        distMiles: Math.round(distMeters * 0.000621371 * 100) / 100,
        hrAvg,
        hrMax: Math.round(hrMax),
        rhr,
        activeMins,
        sleepMins,
        sleepSessions,
        weeklySteps,
        lastSynced: now,
      };
      setFitSteps(steps);
      setFitHealth(health);
      localStorage.setItem("mt-fit-health", JSON.stringify(health));
      showToast("Health data synced! 💪");
    } catch (e) {
      console.error("Fit sync error:", e);
      showToast("Sync failed — check connection", "error");
    }
    setFitSyncing(false);
  };
  const fetchFitSteps = async (token, challengeStartMs) => {
    if (!challengeStartMs) {
      fetchAllFitData(token);
      return;
    }
    const t = token || fitToken;
    if (!t) return 0;
    setFitSyncing(true);
    try {
      const now = Date.now();
      const body = {
        aggregateBy: [{ dataTypeName: "com.google.step_count.delta" }],
        bucketByTime: { durationMillis: 86400000 },
        startTimeMillis: challengeStartMs,
        endTimeMillis: now,
      };
      const res = await fetch("https://www.googleapis.com/fitness/v1/users/me/dataset:aggregate", {
        method: "POST",
        headers: { Authorization: "Bearer " + t, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.status === 401) {
        connectGoogleFitScopes(fetchAllFitData);
        setFitSyncing(false);
        return 0;
      }
      const data = await res.json();
      let total = 0;
      const daily = {};
      (data.bucket || []).forEach((b) => {
        const dk = new Date(parseInt(b.startTimeMillis)).toISOString().split("T")[0];
        let s = 0;
        (b.dataset || []).forEach((ds) =>
          (ds.point || []).forEach((pt) =>
            (pt.value || []).forEach((v) => {
              s += v.intVal || 0;
            }),
          ),
        );
        if (s > 0) {
          daily[dk] = s;
          total += s;
        }
      });
      setFitSyncing(false);
      return { total, daily };
    } catch (e) {
      setFitSyncing(false);
      return 0;
    }
  };
  const syncFitStepsToChallenge = async (challengeId) => {
    const ch = challenges[challengeId];
    if (!ch) {
      showToast("Challenge not found", "error");
      return;
    }
    if (!fitToken) {
      connectGoogleFitScopes();
      return;
    }
    if (!userId) {
      showToast("Please sign in first", "error");
      return;
    }
    setFitSyncing(true);
    try {
      const now = Date.now();
      const challengeDate = new Date(ch.createdAt);
      challengeDate.setHours(0, 0, 0, 0);
      const startMs = challengeDate.getTime();
      const HOUR = 3600000;
      const isCalories = ch.type === "calories";
      const isActive = ch.type === "active";
      const isRunning = ch.type === "running";
      const isFloat = isCalories || isActive || isRunning;
      const aggregateBy = isCalories
        ? [{ dataTypeName: "com.google.calories.expended" }]
        : isActive
          ? [{ dataTypeName: "com.google.active_minutes" }, { dataTypeName: "com.google.activity.segment" }]
          : isRunning
            ? [{ dataTypeName: "com.google.distance.delta" }]
            : [{ dataTypeName: "com.google.step_count.delta" }];
      const body = {
        aggregateBy,
        bucketByTime: { durationMillis: HOUR },
        startTimeMillis: startMs,
        endTimeMillis: now,
      };
      const res = await fetch("https://www.googleapis.com/fitness/v1/users/me/dataset:aggregate", {
        method: "POST",
        headers: { Authorization: "Bearer " + fitToken, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.status === 401) {
        connectGoogleFitScopes((newToken) => syncFitStepsToChallenge(challengeId));
        setFitSyncing(false);
        return;
      }
      const data = await res.json();
      if (data.error) {
        showToast("Sync error: " + data.error.message, "error");
        setFitSyncing(false);
        return;
      }
      console.log("Fit sync response for", ch.type, ":", JSON.stringify(data).slice(0, 500));
      const totalBuckets = (data.bucket || []).length;
      const nonEmptyBuckets = (data.bucket || []).filter((b) =>
        (b.dataset || []).some((ds) => (ds.point || []).length > 0),
      ).length;
      console.log("Buckets:", totalBuckets, "non-empty:", nonEmptyBuckets);
      let totalSteps = 0;
      const dailyBreakdown = {};
      (data.bucket || []).forEach((b) => {
        const localDate = new Date(parseInt(b.startTimeMillis));
        const dayKey = `${localDate.getFullYear()}-${String(localDate.getMonth() + 1).padStart(2, "0")}-${String(localDate.getDate()).padStart(2, "0")}`;
        let bucketVal = 0;
        (b.dataset || []).forEach((ds) => {
          (ds.point || []).forEach((pt) => {
            (pt.value || []).forEach((v) => {
              bucketVal += isFloat ? v.fpVal || 0 : v.intVal || 0;
            });
          });
        });
        if (bucketVal > 0) {
          dailyBreakdown[dayKey] = (dailyBreakdown[dayKey] || 0) + bucketVal;
          totalSteps += bucketVal;
        }
      });
      if (isCalories || isActive) totalSteps = Math.round(totalSteps);
      if (isRunning) totalSteps = Math.round(totalSteps / 10) / 100;
      if (totalSteps === 0)
        showToast("No " + ch.type + " data found — make sure Garmin is synced to Google Fit", "error");
      const writeRef = "challenges/" + challengeId + "/players/" + userId;
      const playerData = {
        progress: totalSteps,
        lastSynced: Date.now(),
        name: userName,
        email: userEmail,
        photo: userPhoto || "",
        uid: userId,
        ...(Object.keys(dailyBreakdown).length > 0 ? { dailySteps: dailyBreakdown } : {}),
      };
      await db.ref(writeRef).update(playerData);
      await db.ref("userChallenges/" + userId + "/" + challengeId).set(true);
      setChallenges((prev) => {
        var _prev$challengeId, _prev$challengeId2;
        return {
          ...prev,
          [challengeId]: {
            ...prev[challengeId],
            players: {
              ...((_prev$challengeId = prev[challengeId]) === null || _prev$challengeId === void 0
                ? void 0
                : _prev$challengeId.players),
              [userId]: {
                ...((_prev$challengeId2 = prev[challengeId]) === null ||
                _prev$challengeId2 === void 0 ||
                (_prev$challengeId2 = _prev$challengeId2.players) === null ||
                _prev$challengeId2 === void 0
                  ? void 0
                  : _prev$challengeId2[userId]),
                ...playerData,
              },
            },
          },
        };
      });
      setFitSteps(totalSteps);
      if (totalSteps === 0) {
        showToast("Got 0 steps from Google Fit — check that Garmin is synced to Google Fit app", "error");
      } else {
        showToast("Synced " + totalSteps.toLocaleString() + " steps! 🏃");
      }
    } catch (e) {
      console.error("Sync error:", e);
      showToast("Sync failed — try reconnecting Google Fit", "error");
    }
    setFitSyncing(false);
  };
  React.useEffect(() => {
    if (!googleUser) return;
    const uid = googleUser.uid;
    const aRef = db.ref("userPlanAssignments/" + uid);
    const pRef = db.ref("userPlanProgress/" + uid);
    const onA = aRef.on("value", (snap) => setHomePlan((p) => ({ ...p, planId: snap.val() || null })));
    const onP = pRef.on("value", (snap) => setHomePlan((p) => ({ ...p, progress: snap.val() || {} })));
    return () => {
      aRef.off("value", onA);
      pRef.off("value", onP);
    };
  }, [googleUser]);
  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), type === "error" ? 5000 : 2200);
  };
  const haptic = (style = "light") => {
    if (!navigator.vibrate) return;
    if (style === "light") navigator.vibrate(8);
    else if (style === "medium") navigator.vibrate(20);
    else if (style === "success") navigator.vibrate([10, 50, 10]);
    else if (style === "error") navigator.vibrate([30, 20, 30]);
  };
  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem("mt-dark-mode", String(next));
    haptic("light");
  };
  const saveCustomFood = () => {
    if (!customFoodForm.name || !customFoodForm.calories) return;
    const food = {
      name: customFoodForm.name.trim(),
      calories: parseFloat(customFoodForm.calories) || 0,
      protein: parseFloat(customFoodForm.protein) || 0,
      carbs: parseFloat(customFoodForm.carbs) || 0,
      fat: parseFloat(customFoodForm.fat) || 0,
      serving: customFoodForm.serving || "1 serving",
      custom: true,
    };
    const updated = [...customFoods, food];
    setCustomFoods(updated);
    localStorage.setItem("mt-custom-foods", JSON.stringify(updated));
    setCustomFoodForm({ name: "", calories: "", protein: "", carbs: "", fat: "", serving: "" });
    setShowCustomFoodForm(false);
    showToast("Food saved: " + food.name + " 🍽️");
    haptic("success");
  };
  const deleteCustomFood = (name) => {
    const updated = customFoods.filter((f) => f.name !== name);
    setCustomFoods(updated);
    localStorage.setItem("mt-custom-foods", JSON.stringify(updated));
  };
  const ALL_FOODS = [...customFoods];
  const [installPrompt, setInstallPrompt] = React.useState(null);
  const [showInstallBanner, setShowInstallBanner] = React.useState(false);
  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
      const dismissed = localStorage.getItem("mt-install-dismissed");
      if (!dismissed) setShowInstallBanner(true);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);
  const handleInstall = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === "accepted") {
      showToast("App installed! 🎉");
      haptic("success");
    }
    setShowInstallBanner(false);
    setInstallPrompt(null);
  };
  const logWater = (oz) => {
    const key = todayKey();
    setWaterLog((prev) => {
      const updated = { ...prev, [key]: Math.min((prev[key] || 0) + oz, 200) };
      localStorage.setItem("mt-water", JSON.stringify(updated));
      return updated;
    });
    haptic("light");
  };
  const resetWater = () => {
    const key = todayKey();
    setWaterLog((prev) => {
      const u = { ...prev, [key]: 0 };
      localStorage.setItem("mt-water", JSON.stringify(u));
      return u;
    });
  };
  const todayWater = waterLog[todayKey()] || 0;
  const logBodyComp = (entry) => {
    const updated = [...bodyComp.filter((e) => e.date !== entry.date), entry].sort((a, b) =>
      a.date.localeCompare(b.date),
    );
    setBodyComp(updated);
    localStorage.setItem("mt-bodycomp", JSON.stringify(updated));
    showToast("Body stats saved!");
    haptic("success");
  };
  const saveMealTemplate = () => {
    if (!templateName.trim() || dayEntries.length === 0) return;
    const template = { id: Date.now(), name: templateName.trim(), entries: dayEntries, savedAt: Date.now() };
    const updated = [...mealTemplates, template];
    setMealTemplates(updated);
    localStorage.setItem("mt-meal-templates", JSON.stringify(updated));
    setTemplateName("");
    setShowSaveTemplate(false);
    showToast("Template saved: " + template.name);
    haptic("success");
  };
  const loadMealTemplate = (template) => {
    const newEntries = template.entries.map((e) => ({ ...e, id: Date.now() + Math.random() }));
    setEntries((prev) => ({ ...prev, [selectedDate]: [...(prev[selectedDate] || []), ...newEntries] }));
    showToast("Loaded: " + template.name);
    haptic("success");
  };
  const deleteMealTemplate = (id) => {
    const updated = mealTemplates.filter((t) => t.id !== id);
    setMealTemplates(updated);
    localStorage.setItem("mt-meal-templates", JSON.stringify(updated));
  };
  const recoveryScore = (() => {
    if (!fitHealth) return null;
    let score = 50;
    const sleep = fitHealth.sleepMins || 0;
    const rhr = fitHealth.rhr || 0;
    if (sleep >= 480) score += 35;
    else if (sleep >= 420) score += 28;
    else if (sleep >= 360) score += 18;
    else if (sleep >= 300) score += 8;
    if (rhr > 0) {
      if (rhr < 55) score += 25;
      else if (rhr < 65) score += 18;
      else if (rhr < 75) score += 10;
      else if (rhr < 85) score += 4;
    }
    const steps = fitHealth.steps || 0;
    if (steps >= 10000) score += 10;
    else if (steps >= 7500) score += 7;
    else if (steps >= 5000) score += 4;
    return Math.min(Math.round(score), 100);
  })();
  const recoveryLabel =
    recoveryScore === null
      ? null
      : recoveryScore >= 80
        ? { label: "Peak", color: "#2e6b3a", bg: "#e8f3e8" }
        : recoveryScore >= 65
          ? { label: "Good", color: "#5a9a4a", bg: "#eef5e8" }
          : recoveryScore >= 50
            ? { label: "Moderate", color: "#c9883a", bg: "#f5ede0" }
            : { label: "Low", color: "#b84040", bg: "#f5e8e8" };
  const sendTaunt = async (challengeId) => {
    if (!tauntInput.trim() || !googleUser) return;
    const ref = db.ref("challengeTaunts/" + challengeId);
    const newTaunt = { from: userName, photo: userPhoto || "", msg: tauntInput.trim(), at: Date.now() };
    await ref.push(newTaunt);
    setTauntInput("");
    haptic("medium");
    showToast("Trash talk sent 🗣️");
  };
  const challengeIds = Object.keys(challenges).join(",");
  useEffect(() => {
    const unsubs = [];
    Object.keys(challenges).forEach((id) => {
      const ref = db.ref("challengeTaunts/" + id);
      const handler = ref.on("value", (snap) => {
        const data = snap.val();
        setTaunts((prev) => ({ ...prev, [id]: data ? Object.values(data).sort((a, b) => a.at - b.at) : [] }));
      });
      unsubs.push(() => ref.off("value", handler));
    });
    return () => unsubs.forEach((u) => u());
  }, [challengeIds]);
  useEffect(() => {
    if (!googleUser) return;
    const today = todayKey();
    let updated = null;
    Object.values(challenges)
      .filter((ch) => ch.type === "wellness")
      .forEach((ch) => {
        const key = ch.id + "-" + today;
        const awarded = (updated || wellnessAwarded)[key] || {};
        const mealsCount = (entries[today] || []).length;
        const hasWeighIn = !!weightLog[today];
        const hasWater = (waterLog[today] || 0) >= waterGoal;
        const hasWorkout = (workouts[today] || []).length > 0;
        const stepPts = Math.min(Math.floor((fitSteps || 0) / 5000), 4);
        const calBurned = (fitHealth && fitHealth.calsBurned) || 0;
        const calPts = calBurned >= 3500 ? 3 : calBurned >= 3000 ? 2 : calBurned >= 2500 ? 1 : 0;
        const checks = [
          { id: "meals", done: mealsCount >= 3, pts: 1, desc: "3+ meals logged", award: true },
          { id: "weighin", done: hasWeighIn, pts: 0, desc: "Weigh-in", award: false },
          { id: "water", done: hasWater, pts: 2, desc: "Water goal hit", award: true },
          { id: "workout", done: hasWorkout, pts: 3, desc: "Workout done", award: true },
          {
            id: "steps",
            done: stepPts > 0,
            pts: stepPts,
            desc: (fitSteps || 0).toLocaleString() + " steps",
            award: true,
          },
          {
            id: "cals",
            done: calPts > 0,
            pts: calPts,
            desc: calBurned.toLocaleString() + " cal burned",
            award: true,
          },
        ];
        let entryAwarded = { ...awarded };
        let changed = false;
        checks.forEach((c) => {
          if (c.id === "steps") {
            const prevStepPts = awarded.stepPts || 0;
            if (c.pts > prevStepPts) {
              const delta = c.pts - prevStepPts;
              logChallengeProgress(ch.id, delta);
              showToast("👟 +" + delta + " pt — " + c.desc + "!");
              entryAwarded.steps = true;
              entryAwarded.stepPts = c.pts;
              changed = true;
            }
          } else if (c.id === "cals") {
            const prevCalPts = awarded.calPts || 0;
            if (c.pts > prevCalPts) {
              const delta = c.pts - prevCalPts;
              logChallengeProgress(ch.id, delta);
              showToast("🔥 +" + delta + " pt — " + c.desc + "!");
              entryAwarded.cals = true;
              entryAwarded.calPts = c.pts;
              changed = true;
            }
          } else if (c.done && !awarded[c.id]) {
            if (c.award) {
              logChallengeProgress(ch.id, c.pts);
              showToast("🌿 +" + c.pts + " pt — " + c.desc + "!");
            }
            entryAwarded[c.id] = true;
            changed = true;
          }
        });
        if (changed) {
          updated = { ...(updated || wellnessAwarded), [key]: entryAwarded };
        }
      });
    if (updated) {
      setWellnessAwarded(updated);
      localStorage.setItem("mt-wellness-awarded", JSON.stringify(updated));
    }
    syncStepsToChallenge(fitSteps);
  }, [entries, weightLog, waterLog, workouts, challenges, googleUser, fitSteps, fitHealth]);
  useEffect(() => {
    if (!googleUser) return;
    const today = new Date();
    const todayDow = today.getDay();
    const thisWeekSunday = new Date(today);
    thisWeekSunday.setDate(today.getDate() - todayDow);
    const lastWeekSunday = new Date(thisWeekSunday);
    lastWeekSunday.setDate(thisWeekSunday.getDate() - 7);
    const weekKey = dateKey(lastWeekSunday);
    let updated = null;
    Object.values(challenges)
      .filter((ch) => ch.type === "wellness")
      .forEach((ch) => {
        const processed = (updated || weeklyAwarded)[ch.id] || [];
        if (processed.includes(weekKey)) return;
        const counts = { meals: 0, weighin: 0, water: 0, workout: 0 };
        for (let i = 0; i < 7; i++) {
          const d = new Date(lastWeekSunday);
          d.setDate(lastWeekSunday.getDate() + i);
          const dk = dateKey(d);
          const a = wellnessAwarded[ch.id + "-" + dk] || {};
          if (a.meals) counts.meals++;
          if (a.weighin) counts.weighin++;
          if (a.water) counts.water++;
          if (a.workout) counts.workout++;
        }
        const bonus =
          counts.meals * 1 + counts.water * 1 + counts.workout * 1 + (counts.weighin === 7 ? 5 : 0);
        if (bonus > 0) {
          logChallengeProgress(ch.id, bonus);
          showToast("Weekly wellness bonus: +" + bonus + " pts!");
        }
        updated = { ...(updated || weeklyAwarded), [ch.id]: [...processed, weekKey] };
      });
    if (updated) {
      setWeeklyAwarded(updated);
      localStorage.setItem("mt-wellness-weekly-awarded", JSON.stringify(updated));
    }
  }, [challenges, googleUser, wellnessAwarded]);
  const savePlannedWorkout = (dateKey, name) => {
    const updated = {
      ...workoutPlan,
      [dateKey]: [...(workoutPlan[dateKey] || []), { id: Date.now(), name }],
    };
    setWorkoutPlan(updated);
    localStorage.setItem("mt-workout-plan", JSON.stringify(updated));
    haptic("light");
  };
  const removePlannedWorkout = (dateKey, id) => {
    const updated = { ...workoutPlan, [dateKey]: (workoutPlan[dateKey] || []).filter((w) => w.id !== id) };
    setWorkoutPlan(updated);
    localStorage.setItem("mt-workout-plan", JSON.stringify(updated));
  };
  const dayEntries = entries[selectedDate] || [];
  const totals = dayEntries.reduce(
    (acc, e) => ({
      calories: acc.calories + e.calories * e.qty,
      protein: acc.protein + e.protein * e.qty,
      carbs: acc.carbs + e.carbs * e.qty,
      fat: acc.fat + e.fat * e.qty,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );
  const addEntry = () => {
    let cal, pro, carb, fat, entryName;
    if (weightMode) {
      if (!form.name || !weightAmount || !per100.calories) return;
      const grams = weightUnit === "oz" ? parseFloat(weightAmount) * 28.3495 : parseFloat(weightAmount);
      const ratio = grams / 100;
      cal = (parseFloat(per100.calories) || 0) * ratio;
      pro = (parseFloat(per100.protein) || 0) * ratio;
      carb = (parseFloat(per100.carbs) || 0) * ratio;
      fat = (parseFloat(per100.fat) || 0) * ratio;
      entryName = `${form.name} (${parseFloat(weightAmount)}${weightUnit})`;
    } else {
      if (!form.name || !form.calories) return;
      cal = parseFloat(form.calories) || 0;
      pro = parseFloat(form.protein) || 0;
      carb = parseFloat(form.carbs) || 0;
      fat = parseFloat(form.fat) || 0;
      entryName = form.name;
    }
    const entry = {
      id: Date.now(),
      name: entryName,
      calories: cal,
      protein: pro,
      carbs: carb,
      fat,
      meal: form.meal,
      qty: weightMode ? 1 : parseFloat(form.qty) || 1,
    };
    setEntries((prev) => ({ ...prev, [selectedDate]: [...(prev[selectedDate] || []), entry] }));
    setForm({ name: "", calories: "", protein: "", carbs: "", fat: "", meal: form.meal, qty: 1 });
    setPer100({ calories: "", protein: "", carbs: "", fat: "" });
    setWeightAmount("");
    setSearchQuery("");
    setShowPresets(false);
    setFoodDBResults([]);
    setAddSession((prev) => [...prev, { id: entry.id, name: entryName, calories: cal * entry.qty, protein: pro * entry.qty, meal: entry.meal }]);
    showToast(`Added ${entryName}`);
    haptic("success");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const aiCall = async (path, payload) => {
    if (!googleUser) throw new Error("Sign in with Google to use Claude");
    const token = await googleUser.getIdToken();
    let r;
    try {
      r = await fetch("/api/" + path, { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + token }, body: JSON.stringify(payload) });
    } catch (e) {
      throw new Error("No connection. Check your internet and try again.");
    }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "Claude couldn't answer right now");
    return j;
  };
  const getAiContext = () => {
    const sumDay = (k) => (entries[k] || []).reduce((a, e) => ({ cal: a.cal + e.calories * e.qty, p: a.p + e.protein * e.qty, c: a.c + e.carbs * e.qty, f: a.f + e.fat * e.qty }), { cal: 0, p: 0, c: 0, f: 0 });
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const k = dateKey(d);
      const t = sumDay(k);
      const w = (workouts[k] || []).map((x) => x.name || x.cardioType || "workout");
      return k + ": " + ((entries[k] || []).length ? Math.round(t.cal) + " cal, P" + Math.round(t.p) + " C" + Math.round(t.c) + " F" + Math.round(t.f) : "no food logged") + (w.length ? "; trained: " + w.join(", ") : "") + (waterLog[k] ? "; water " + waterLog[k] + "oz" : "") + (weightLog[k] ? "; weight " + weightLog[k] + " " + bodyWeightUnit : "");
    });
    const today = dateKey(new Date());
    const items = (entries[today] || []).map((e) => (e.meal || "") + ": " + e.name + " x" + e.qty + " (" + Math.round(e.calories * e.qty) + " cal, " + Math.round(e.protein * e.qty) + "g protein)");
    const now = new Date();
    return [
      "Name: " + ((userName || "").split(" ")[0] || "the user"),
      "Now: " + now.toLocaleString("en-US", { weekday: "long", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }),
      "Daily goals: " + goals.calories + " cal, protein " + goals.protein + "g, carbs " + goals.carbs + "g, fat " + goals.fat + "g; water " + waterGoal + "oz",
      "Today's food: " + (items.length ? items.join("; ") : "nothing yet"),
      "Last 7 days (newest first):",
      ...days,
      fitSteps !== null && fitSteps !== undefined ? "Steps today: " + fitSteps : "",
      homePlan.planId && WORKOUT_PLAN_DATA[homePlan.planId] ? "Training plan: " + WORKOUT_PLAN_DATA[homePlan.planId].name : "",
    ]
      .filter(Boolean)
      .join("\n");
  };
  const addAiEntries = (items) => {
    const base = Date.now();
    const added = items.map((it, i) => ({ id: base + i, name: it.name + (it.serving ? " (" + it.serving + ")" : ""), calories: it.calories, protein: it.protein, carbs: it.carbs, fat: it.fat, meal: form.meal, qty: it.qty || 1 }));
    setEntries((prev) => ({ ...prev, [selectedDate]: [...(prev[selectedDate] || []), ...added] }));
    showToast("Added " + added.length + (added.length === 1 ? " item" : " items"));
    haptic("success");
    if (tab === "add") {
      setAddSession((prev) => [...prev, ...added.map((e) => ({ id: e.id, name: e.name, calories: e.calories * e.qty, protein: e.protein * e.qty, meal: e.meal }))]);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setTab("log");
    window.scrollTo(0, 0);
  };
  const addPreviousMeal = (items, meal) => {
    const base = Date.now();
    const copies = items.map((e, i) => ({ ...e, id: base + i, meal }));
    setEntries((prev) => ({ ...prev, [selectedDate]: [...(prev[selectedDate] || []), ...copies] }));
    showToast("Added " + copies.length + (copies.length === 1 ? " item" : " items") + " to " + (meal === "Snack" ? "Snacks" : meal));
    haptic("success");
  };
  const undoSessionItem = (id) => {
    setEntries((prev) => ({ ...prev, [selectedDate]: (prev[selectedDate] || []).filter((e) => e.id !== id) }));
    setAddSession((prev) => prev.filter((x) => x.id !== id));
    haptic("light");
  };
  const finishAdding = () => {
    setAddTrayOpen(false);
    setTab("log");
    window.scrollTo(0, 0);
  };
  const removeEntry = (id) =>
    setEntries((prev) => ({
      ...prev,
      [selectedDate]: (prev[selectedDate] || []).filter((e) => e.id !== id),
    }));
  const updateEntryQty = (id, newQty) => {
    const q = parseFloat(newQty);
    if (!newQty || isNaN(q) || q <= 0) return;
    setEntries((prev) => ({
      ...prev,
      [selectedDate]: (prev[selectedDate] || []).map((e) => (e.id === id ? { ...e, qty: q } : e)),
    }));
  };
  const lookupBarcode = async (barcode) => {
    if (!barcode || !barcode.toString().trim()) return;
    setScannerLoading(true);
    setScannerError("");
    try {
      const res = await fetch(`https://world.openfoodfacts.org/api/v0/product/${barcode}.json`);
      const data = await res.json();
      if (data.status !== 1 || !data.product) {
        setScannerError("Product not found — enter manually");
        setScannerLoading(false);
        return;
      }
      const p = data.product;
      const n = p.nutriments || {};
      const serving = p.serving_size || "100g";
      const calories =
        Math.round(
          n["energy-kcal_serving"] ||
            n["energy-kcal_100g"] ||
            (n["energy_serving"] || n["energy_100g"] || 0) / 4.184,
        ) || 0;
      const protein = Math.round((n["proteins_serving"] || n["proteins_100g"] || 0) * 10) / 10;
      const carbs = Math.round((n["carbohydrates_serving"] || n["carbohydrates_100g"] || 0) * 10) / 10;
      const fat = Math.round((n["fat_serving"] || n["fat_100g"] || 0) * 10) / 10;
      const name = p.product_name || p.product_name_en || "Scanned Product";
      setForm((f) => ({ ...f, name: `${name} (${serving})`, calories, protein, carbs, fat }));
      stopScanner();
      setShowScanner(false);
      showToast(`Found: ${name} 🎉`);
      haptic("success");
    } catch (e) {
      setScannerError("Lookup failed — check connection");
    }
    setScannerLoading(false);
  };
  const pendingStreamRef = React.useRef(null);
  useEffect(() => {
    if (showScanner && videoRef.current && pendingStreamRef.current) {
      const stream = pendingStreamRef.current;
      const video = videoRef.current;
      video.srcObject = stream;
      scannerRef.current = stream;
      video.onloadedmetadata = () => {
        video.play().catch(() => {});
        if ("BarcodeDetector" in window) {
          const detector = new BarcodeDetector({
            formats: ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "code_39"],
          });
          const scanLoop = async () => {
            if (!videoRef.current || !scannerRef.current) return;
            try {
              const barcodes = await detector.detect(videoRef.current);
              if (barcodes.length > 0) {
                haptic("success");
                await lookupBarcode(barcodes[0].rawValue);
                return;
              }
            } catch {}
            if (scannerRef.current) setTimeout(scanLoop, 300);
          };
          scanLoop();
        }
      };
      video.play().catch(() => {});
      pendingStreamRef.current = null;
      setScannerLoading(false);
    }
  }, [showScanner]);
  const searchFoodDB = async (query) => {
    if (!query || query.trim().length < 2) return;
    setScannerLoading(true);
    setScannerError("");
    setFoodDBResults([]);
    try {
      const [usdaRes, offRes] = await Promise.allSettled([
        fetch(
          `https://api.nal.usda.gov/fdc/v1/foods/search?query=${encodeURIComponent(query)}&pageSize=8&dataType=Foundation,SR%20Legacy,Survey%20(FNDDS),Branded&api_key=DEMO_KEY`,
        ),
        fetch(
          `https://us.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=8&lc=en&fields=product_name,product_name_en,nutriments,serving_size,brands,lang`,
        ),
      ]);
      const results = [];
      if (usdaRes.status === "fulfilled" && usdaRes.value.ok) {
        const usdaData = await usdaRes.value.json();
        (usdaData.foods || []).forEach((food) => {
          const nutrients = {};
          (food.foodNutrients || []).forEach((n) => {
            if (n.nutrientName === "Energy") nutrients.cal = Math.round(n.value || 0);
            if (n.nutrientName === "Protein") nutrients.protein = Math.round((n.value || 0) * 10) / 10;
            if (n.nutrientName === "Carbohydrate, by difference")
              nutrients.carbs = Math.round((n.value || 0) * 10) / 10;
            if (n.nutrientName === "Total lipid (fat)") nutrients.fat = Math.round((n.value || 0) * 10) / 10;
          });
          if (nutrients.cal > 0) {
            const brand = food.brandOwner
              ? ` (${food.brandOwner})`
              : food.brandName
                ? ` (${food.brandName})`
                : "";
            const serving = food.servingSize ? `${food.servingSize}${food.servingSizeUnit || "g"}` : "100g";
            results.push({
              name: `${food.description}${brand}`,
              serving,
              cal: nutrients.cal || 0,
              protein: nutrients.protein || 0,
              carbs: nutrients.carbs || 0,
              fat: nutrients.fat || 0,
              source: "USDA",
            });
          }
        });
      }
      if (offRes.status === "fulfilled" && offRes.value.ok) {
        const offData = await offRes.value.json();
        (offData.products || [])
          .filter(
            (p) =>
              (p.product_name_en || p.product_name) &&
              p.nutriments &&
              (!p.lang || p.lang === "en" || p.product_name_en),
          )
          .forEach((p) => {
            const n = p.nutriments || {};
            const cal = Math.round(n["energy-kcal_serving"] || n["energy-kcal_100g"] || 0);
            if (cal > 0) {
              const brand = p.brands ? ` (${p.brands.split(",")[0].trim()})` : "";
              const serving = p.serving_size || "100g";
              results.push({
                name: `${(p.product_name_en || p.product_name).trim()}${brand}`,
                serving,
                cal,
                protein: Math.round((n["proteins_serving"] || n["proteins_100g"] || 0) * 10) / 10,
                carbs: Math.round((n["carbohydrates_serving"] || n["carbohydrates_100g"] || 0) * 10) / 10,
                fat: Math.round((n["fat_serving"] || n["fat_100g"] || 0) * 10) / 10,
                source: "OFF",
              });
            }
          });
      }
      const seen = new Set();
      const deduped = results
        .filter((r) => {
          const key = r.name.toLowerCase().slice(0, 30);
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        })
        .slice(0, 12);
      if (deduped.length === 0) {
        setScannerError("No results found — try a different search term");
      } else {
        setFoodDBResults(deduped);
      }
    } catch (e) {
      setScannerError("Search failed — check your connection");
    }
    setScannerLoading(false);
  };
  const startScanner = async () => {
    setScannerError("");
    setScannerLoading(false);
    setShowScanner(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      pendingStreamRef.current = stream;
      setScannerError("");
      if (!("BarcodeDetector" in window)) {
        setScannerError("Auto-scan not supported — enter barcode manually below");
      }
    } catch (e) {
      setScannerError("Camera access denied — enter barcode manually below");
    }
  };
  const stopScanner = () => {
    if (scannerRef.current) {
      scannerRef.current.getTracks().forEach((t) => t.stop());
      scannerRef.current = null;
    }
    setShowScanner(false);
    setScannerError("");
  };
  const selectPreset = (p) => {
    const is100g = p.name.includes("(100g)");
    if (weightMode || is100g) {
      if (is100g && !weightMode) setWeightMode(true);
      const cleanName = p.name.replace(/\s*\(100g\)$/i, "");
      setForm((f) => ({ ...f, name: cleanName }));
      setPer100({ calories: p.calories, protein: p.protein, carbs: p.carbs, fat: p.fat });
    } else {
      setForm((f) => ({
        ...f,
        name: p.name,
        calories: p.calories,
        protein: p.protein,
        carbs: p.carbs,
        fat: p.fat,
      }));
    }
    setShowPresets(false);
    setSearchQuery("");
  };
  const saveGoals = () => {
    setGoals(goalDraft);
    setEditGoals(false);
    showToast("Goals saved!");
  };
  const mealGroups = MEAL_TYPES.map((m) => ({
    meal: m,
    items: dayEntries.filter((e) => e.meal === m),
  })).filter((g) => g.items.length > 0);
  const filtered = ALL_FOODS.filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
  const caloriesLeft = goals.calories - totals.calories;
  const calPct = Math.min((totals.calories / goals.calories) * 100, 100);
  const isToday = selectedDate === todayKey();
  const formatDate = (d) => {
    const date = new Date(d + "T12:00:00");
    if (d === todayKey()) return "Today";
    return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  };
  return React.createElement(
    "div",
    {
      style: {
        minHeight: "100dvh",
        background: C.bg,
        display: "flex",
        flexDirection: "column",
        maxWidth: 480,
        margin: "0 auto",
        paddingBottom: "calc(96px + env(safe-area-inset-bottom))",
      },
    },
    showPrevMeals && React.createElement(PreviousMeals, { C: C, entries: entries, selectedDate: selectedDate, onAdd: addPreviousMeal, onClose: () => setShowPrevMeals(false) }),
    showChat && React.createElement(ClaudeChat, { C: C, aiCall: aiCall, getContext: getAiContext, onClose: () => setShowChat(false), signedIn: !!googleUser, onSignIn: signInWithGoogle }),
    toast &&
      React.createElement(
        "div",
        {
          style: {
            position: "fixed",
            top: 16,
            left: "50%",
            transform: "translateX(-50%)",
            background: toast.type === "success" ? C.green : C.red,
            color: "#fff",
            padding: "10px 20px",
            borderRadius: 99,
            fontSize: 13,
            fontWeight: 700,
            zIndex: 999,
            whiteSpace: "nowrap",
            boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
            animation: "slideDown 0.2s ease",
          },
        },
        "\u2713 ",
        toast.msg,
      ),
    showNotifCenter &&
      React.createElement(
        "div",
        {
          style: {
            position: "fixed",
            top: 0,
            left: "50%",
            transform: "translateX(-50%)",
            width: "100%",
            maxWidth: 480,
            height: "100vh",
            background: C.bg,
            zIndex: 998,
            display: "flex",
            flexDirection: "column",
            animation: "slideDown 0.2s ease",
          },
        },
        React.createElement(
          "div",
          {
            style: {
              background: C.blue,
              padding: "20px 20px 16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            },
          },
          React.createElement(
            "div",
            { style: { fontSize: 20, fontWeight: 800, color: "#fff" } },
            "Notifications",
          ),
          React.createElement(
            "button",
            {
              onClick: () => setShowNotifCenter(false),
              style: {
                background: "rgba(255,255,255,0.15)",
                border: "none",
                color: "#fff",
                width: 36,
                height: 36,
                borderRadius: 99,
                fontSize: 20,
                cursor: "pointer",
                fontFamily: "inherit",
              },
            },
            "\xD7",
          ),
        ),
        React.createElement(
          "div",
          { style: { flex: 1, overflowY: "auto", padding: 16 } },
          notifPermission !== "granted" &&
            React.createElement(
              "div",
              {
                style: {
                  background: C.orangeLight,
                  border: `1px solid ${C.orange}44`,
                  borderRadius: 14,
                  padding: 16,
                  marginBottom: 16,
                },
              },
              React.createElement(
                "div",
                { style: { fontSize: 15, fontWeight: 800, color: C.orange, marginBottom: 6 } },
                "Enable Push Notifications",
              ),
              React.createElement(
                "div",
                { style: { fontSize: 13, color: C.textMid, marginBottom: 12 } },
                "Get reminders, step goal alerts, and real-time challenge updates even when the app is in the background.",
              ),
              React.createElement(
                "button",
                {
                  onClick: requestNotifPermission,
                  style: {
                    width: "100%",
                    padding: 13,
                    borderRadius: 12,
                    border: "none",
                    background: C.orange,
                    color: "#fff",
                    fontWeight: 800,
                    fontSize: 15,
                    cursor: "pointer",
                    fontFamily: "inherit",
                  },
                },
                "Enable Notifications",
              ),
            ),
          
          React.createElement(
            "div",
            { style: { background: C.card, borderRadius: 22, border: "none", padding: 16 } },
            React.createElement(
              "div",
              {
                style: {
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 14,
                },
              },
              React.createElement(
                "div",
                { style: { fontSize: 15, fontWeight: 800, color: C.text } },
                "Recent",
              ),
              React.createElement(
                "div",
                { style: { display: "flex", gap: 8 } },
                React.createElement(
                  "button",
                  {
                    onClick: markAllRead,
                    style: {
                      fontSize: 12,
                      color: C.green,
                      fontWeight: 700,
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontFamily: "inherit",
                    },
                  },
                  "Mark all read",
                ),
                React.createElement(
                  "button",
                  {
                    onClick: clearNotifLog,
                    style: {
                      fontSize: 12,
                      color: C.textLight,
                      fontWeight: 700,
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontFamily: "inherit",
                    },
                  },
                  "Clear",
                ),
              ),
            ),
            notifLog.length === 0
              ? React.createElement(
                  "div",
                  { style: { textAlign: "center", padding: "24px 0", color: C.textLight, fontSize: 14 } },
                  "No notifications yet",
                )
              : notifLog.map((n) =>
                  React.createElement(
                    "div",
                    {
                      key: n.id,
                      style: {
                        display: "flex",
                        gap: 12,
                        padding: "10px 0",
                        borderBottom: `1px solid ${C.border}`,
                        opacity: n.read ? 0.6 : 1,
                      },
                    },
                    !n.read &&
                      React.createElement("div", {
                        style: {
                          width: 8,
                          height: 8,
                          borderRadius: 99,
                          background: C.green,
                          flexShrink: 0,
                          marginTop: 5,
                        },
                      }),
                    n.read && React.createElement("div", { style: { width: 8, flexShrink: 0 } }),
                    React.createElement(
                      "div",
                      { style: { flex: 1 } },
                      React.createElement(
                        "div",
                        { style: { fontSize: 14, fontWeight: 800, color: C.text } },
                        n.title,
                      ),
                      React.createElement(
                        "div",
                        { style: { fontSize: 13, color: C.textMid, marginTop: 2 } },
                        n.body,
                      ),
                      React.createElement(
                        "div",
                        { style: { fontSize: 11, color: C.textLight, marginTop: 4 } },
                        new Date(n.at).toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        }),
                      ),
                    ),
                  ),
                ),
          ),
        ),
      ),
    React.createElement(
      "div",
      { style: { padding: "16px 18px 4px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 } },
      tab === "dash"
        ? React.createElement(
            "label",
            { style: { position: "relative", height: 44, padding: "0 16px", borderRadius: 999, background: C.card, color: C.text, fontSize: 15, fontWeight: 800, display: "flex", alignItems: "center", gap: 8, boxShadow: C.shadow, cursor: "pointer" } },
            React.createElement(Icon, { name: "calendar", size: 16, color: C.coral, sw: 2.4 }),
            new Date(selectedDate + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
            React.createElement("input", { type: "date", value: selectedDate, "aria-label": "Change date", onChange: (e) => e.target.value && setSelectedDate(e.target.value), style: { position: "absolute", inset: 0, opacity: 0, width: "100%", cursor: "pointer" } }),
          )
        : React.createElement(
            "div",
            { style: { display: "flex", alignItems: "center", gap: 10, minWidth: 0 } },
            (tab === "add" || tab === "profile") &&
              React.createElement(
                "button",
                { "aria-label": "Back", onClick: () => setTab(tab === "add" ? "log" : "dash"), style: { width: 44, height: 44, borderRadius: 999, border: "none", background: C.card, color: C.text, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: C.shadow, cursor: "pointer" } },
                React.createElement(Icon, { name: "back", size: 18, sw: 2.6 }),
              ),
            React.createElement(
              "h1",
              { style: { margin: 0, fontFamily: SORA, fontWeight: 800, fontSize: tab === "add" || tab === "profile" ? 24 : 28, letterSpacing: "-0.02em", color: C.text } },
              { log: "Food", add: "Add food", workout: "Train", challenge: "Compete", goals: "Progress", profile: "Profile" }[tab] || "",
            ),
          ),
      tab !== "profile" &&
        React.createElement(
          "div",
          { style: { display: "flex", gap: 10, flexShrink: 0 } },
          React.createElement(
            "button",
            {
              "aria-label": "Notifications",
              onClick: () => {
                setShowNotifCenter(true);
                markAllRead();
              },
              style: { position: "relative", width: 44, height: 44, borderRadius: 999, border: "none", background: C.card, color: C.text, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: C.shadow, cursor: "pointer" },
            },
            React.createElement(Icon, { name: "bell", size: 19 }),
            notifLog.filter((n) => !n.read).length + pendingInvites.length > 0 &&
              React.createElement("span", { style: { position: "absolute", top: 9, right: 10, width: 9, height: 9, borderRadius: 99, background: C.coral, border: `2px solid ${C.card}` } }),
          ),
          React.createElement(
            "button",
            { "aria-label": "Profile and settings", onClick: () => setTab("profile"), style: { width: 44, height: 44, borderRadius: 999, border: "none", padding: 0, overflow: "hidden", background: C.navy, color: C.sun, fontFamily: SORA, fontWeight: 800, fontSize: 17, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" } },
            userPhoto
              ? React.createElement("img", { src: userPhoto, alt: "", referrerPolicy: "no-referrer", style: { width: "100%", height: "100%", objectFit: "cover" } })
              : (userName || "M").charAt(0).toUpperCase(),
          ),
        ),
    ),
    React.createElement(
      "nav",
      {
        className: "tab-bar",
        "aria-label": "Main",
        style: { position: "fixed", left: "50%", transform: "translateX(-50%)", bottom: "calc(12px + env(safe-area-inset-bottom))", width: "calc(100% - 24px)", maxWidth: 456, height: 68, background: C.navy, borderRadius: 24, display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", padding: "0 6px", boxSizing: "border-box", zIndex: 100, boxShadow: "0 10px 30px rgba(20,32,51,0.25)", border: "1px solid rgba(255,255,255,0.08)" },
      },
      [
        ["dash", "home", "Home"],
        ["log", "food", "Food"],
        ["workout", "train", "Train"],
        ["challenge", "compete", "Compete"],
        ["goals", "progress", "Progress"],
      ].map(([t, icon, label]) => {
        const on = tab === t || (t === "log" && tab === "add");
        return React.createElement(
          "button",
          {
            key: t,
            "aria-current": on ? "page" : undefined,
            onClick: () => {
              if (navigator.vibrate) navigator.vibrate(8);
              setTab(t);
              window.scrollTo(0, 0);
            },
            style: { position: "relative", background: "none", border: "none", color: on ? "#ffc233" : "#b8c2d3", fontWeight: 800, fontSize: 12, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3, fontFamily: "inherit", transition: "color 0.15s ease" },
          },
          React.createElement(Icon, { name: icon, size: 22 }),
          label,
          t === "challenge" &&
            pendingInvites.length > 0 &&
            React.createElement("span", { style: { position: "absolute", top: 10, left: "calc(50% + 8px)", width: 8, height: 8, borderRadius: 99, background: "#ff5a36" } }),
        );
      }),
    ),
    showInstallBanner &&
      React.createElement(
        "div",
        {
          style: {
            background: C.blue,
            padding: "12px 16px",
            display: "flex",
            alignItems: "center",
            gap: 10,
            animation: "slideDown 0.3s ease",
          },
        },
        React.createElement("div", { style: { fontSize: 22 } }, "\uD83D\uDCF2"),
        React.createElement(
          "div",
          { style: { flex: 1 } },
          React.createElement(
            "div",
            { style: { fontSize: 13, fontWeight: 800, color: "#fff" } },
            "Add to Home Screen",
          ),
          React.createElement(
            "div",
            { style: { fontSize: 11, color: "rgba(255,255,255,0.75)" } },
            "Install for the full app experience",
          ),
        ),
        React.createElement(
          "button",
          {
            onClick: handleInstall,
            style: {
              padding: "8px 14px",
              borderRadius: 10,
              border: "none",
              background: "#fff",
              color: C.blue,
              fontWeight: 800,
              fontSize: 13,
              cursor: "pointer",
              fontFamily: "inherit",
              flexShrink: 0,
            },
          },
          "Install",
        ),
        React.createElement(
          "button",
          {
            onClick: () => {
              setShowInstallBanner(false);
              localStorage.setItem("mt-install-dismissed", "1");
            },
            style: {
              background: "none",
              border: "none",
              color: "rgba(255,255,255,0.7)",
              fontSize: 20,
              cursor: "pointer",
              padding: 4,
              lineHeight: 1,
              fontFamily: "inherit",
            },
          },
          "\xD7",
        ),
      ),
    React.createElement(
      "div",
      { style: { flex: 1, padding: "12px 18px 20px" } },
      React.createElement(
        "div",
        { className: "tab-content", key: tab },
        tab === "dash" &&
(() => {
const last7 = Array.from({ length: 7 }, (_, i) => {
              const d = new Date();
              d.setDate(d.getDate() - i);
              return dateKey(d);
            }).reverse();
const last30 = Array.from({ length: 30 }, (_, i) => {
              const d = new Date();
              d.setDate(d.getDate() - i);
              return dateKey(d);
            }).reverse();
const weekCalAvg = (() => {
              const days = last7.filter((d) => (entries[d] || []).length > 0);
              if (!days.length) return 0;
              return Math.round(
                days.reduce((a, d) => a + (entries[d] || []).reduce((s, e) => s + e.calories * e.qty, 0), 0) /
                  days.length,
              );
            })();
const weekProtAvg = (() => {
              const days = last7.filter((d) => (entries[d] || []).length > 0);
              if (!days.length) return 0;
              return Math.round(
                days.reduce((a, d) => a + (entries[d] || []).reduce((s, e) => s + e.protein * e.qty, 0), 0) /
                  days.length,
              );
            })();
const daysLogged = last7.filter((d) => (entries[d] || []).length > 0).length;
const daysWorkedOut = last7.filter((d) => (workouts[d] || []).length > 0).length;
const weightEntries = Object.entries(weightLog)
              .filter(([, v]) => v)
              .sort(([a], [b]) => a.localeCompare(b));
const latestWeight = weightEntries.length ? weightEntries[weightEntries.length - 1][1] : null;
const firstWeight = weightEntries.length ? weightEntries[0][1] : null;
const weightChange =
              latestWeight && firstWeight
                ? (parseFloat(latestWeight) - parseFloat(firstWeight)).toFixed(1)
                : null;
const totalWorkouts = Object.values(workouts).flat().length;
const totalSets = Object.values(workouts)
              .flat()
              .filter((w) => w.type === "workout" || w.type === "lifting")
              .reduce(
                (a, w) =>
                  a +
                  (w.exercises || [])
                    .filter((e) => !e.isCardio)
                    .reduce((b, e) => b + e.sets.filter((s) => s.done).length, 0),
                0,
              );
const logWeight = () => {
              if (!weightEntry) return;
              setWeightLog((prev) => ({ ...prev, [selectedDate]: weightEntry }));
              setWeightEntry("");
              showToast("Weight logged!");
            };
const recentWeights = last30
              .map((d) => ({ date: d, val: weightLog[d] ? parseFloat(weightLog[d]) : null }))
              .filter((x) => x.val);
const minW = recentWeights.length ? Math.min(...recentWeights.map((x) => x.val)) - 2 : 0;
const maxW = recentWeights.length ? Math.max(...recentWeights.map((x) => x.val)) + 2 : 1;
const maxCal = Math.max(
              ...last7.map((d) => (entries[d] || []).reduce((s, e) => s + e.calories * e.qty, 0)),
              goals.calories,
            );
return React.createElement("div", { style: { animation: "fadeIn 0.2s ease" } },
React.createElement(
                "div",
                {
                  style: {
                    background: C.card,
                    borderRadius: 22,
                    border: "none",
                    padding: 16,
                    marginBottom: 14,
                    boxShadow: C.shadow,
                  },
                },
                !googleUser
                  ? React.createElement(
                      "div",
                      { style: { display: "flex", alignItems: "center", justifyContent: "space-between" } },
                      React.createElement(
                        "div",
                        null,
                        React.createElement(
                          "div",
                          { style: { fontSize: 14, fontWeight: 800, color: C.text } },
                          "Sign in with Google",
                        ),
                        React.createElement(
                          "div",
                          { style: { fontSize: 12, color: C.textLight, marginTop: 2 } },
                          "Sync Garmin \xB7 Challenges \xB7 Health data",
                        ),
                      ),
                      React.createElement(
                        "button",
                        {
                          onClick: signInWithGoogle,
                          style: {
                            padding: "10px 16px",
                            borderRadius: 12,
                            border: "none",
                            background: C.blue,
                            color: "#fff",
                            fontWeight: 800,
                            fontSize: 13,
                            cursor: "pointer",
                            fontFamily: "inherit",
                            flexShrink: 0,
                          },
                        },
                        "Sign In",
                      ),
                    )
                  : !fitConnected
                    ? React.createElement(
                        "div",
                        { style: { display: "flex", alignItems: "center", justifyContent: "space-between" } },
                        React.createElement(
                          "div",
                          { style: { display: "flex", alignItems: "center", gap: 10 } },
                          userPhoto
                            ? React.createElement("img", {
                                src: userPhoto,
                                alt: "",
                                style: { width: 32, height: 32, borderRadius: 99, objectFit: "cover" },
                              })
                            : React.createElement(
                                "div",
                                {
                                  style: {
                                    width: 32,
                                    height: 32,
                                    borderRadius: 99,
                                    background: C.blueLight,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: 13,
                                    fontWeight: 800,
                                    color: C.blue,
                                  },
                                },
                                userName[0],
                              ),
                          React.createElement(
                            "div",
                            null,
                            React.createElement(
                              "div",
                              { style: { fontSize: 13, fontWeight: 800, color: C.text } },
                              userName,
                            ),
                            React.createElement(
                              "div",
                              { style: { fontSize: 11, color: C.textLight } },
                              "Connect Google Fit to sync Garmin",
                            ),
                          ),
                        ),
                        React.createElement(
                          "button",
                          {
                            onClick: connectGoogleFitScopes,
                            style: {
                              padding: "9px 14px",
                              borderRadius: 12,
                              border: "none",
                              background: C.green,
                              color: "#fff",
                              fontWeight: 800,
                              fontSize: 12,
                              cursor: "pointer",
                              fontFamily: "inherit",
                              flexShrink: 0,
                            },
                          },
                          "Connect Fit",
                        ),
                      )
                    : React.createElement(
                        "div",
                        { style: { display: "flex", alignItems: "center", justifyContent: "space-between" } },
                        React.createElement(
                          "div",
                          { style: { display: "flex", alignItems: "center", gap: 10 } },
                          userPhoto
                            ? React.createElement("img", {
                                src: userPhoto,
                                alt: "",
                                style: { width: 32, height: 32, borderRadius: 99, objectFit: "cover" },
                              })
                            : React.createElement(
                                "div",
                                {
                                  style: {
                                    width: 32,
                                    height: 32,
                                    borderRadius: 99,
                                    background: C.blueLight,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: 13,
                                    fontWeight: 800,
                                    color: C.blue,
                                  },
                                },
                                userName[0],
                              ),
                          React.createElement(
                            "div",
                            null,
                            React.createElement(
                              "div",
                              { style: { fontSize: 13, fontWeight: 800, color: C.text } },
                              userName,
                            ),
                            React.createElement(
                              "div",
                              { style: { fontSize: 11, color: C.green, fontWeight: 700 } },
                              "Google Fit connected · ",
                              fitSteps !== null ? fitSteps.toLocaleString() + " steps today" : "Tap to sync",
                            ),
                          ),
                        ),
                        React.createElement(
                          "button",
                          {
                            onClick: () => fetchAllFitData(),
                            style: {
                              padding: "8px 12px",
                              borderRadius: 10,
                              border: "none",
                              background: fitSyncing ? C.border : C.blueLight,
                              color: fitSyncing ? C.textLight : C.blue,
                              fontWeight: 800,
                              fontSize: 12,
                              cursor: "pointer",
                              fontFamily: "inherit",
                              flexShrink: 0,
                            },
                          },
                          fitSyncing ? "⏳" : "↻ Sync",
                        ),
                      ),
              ),
React.createElement(
                "div",
                { style: { margin: "4px 0 18px" } },
                React.createElement(
                  "div",
                  { style: { fontSize: 16, fontWeight: 800, color: C.blue } },
                  (() => {
                    const h = new Date().getHours();
                    const first = (userName || "").split(" ")[0];
                    return (h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening") + (first ? ", " + first : "");
                  })(),
                ),
                React.createElement(
                  "h2",
                  { style: { margin: "4px 0 0", fontFamily: SORA, fontWeight: 800, fontSize: 30, lineHeight: 1.15, letterSpacing: "-0.02em", color: C.text } },
                  totals.calories === 0 && (workouts[selectedDate] || []).length === 0
                    ? "Let's make today count."
                    : caloriesLeft >= 0
                      ? "You're on track today."
                      : "A little over. Tomorrow's a new day.",
                ),
              ),
              React.createElement(
                "section",
                { "aria-label": "Calories today", style: cardStyle(C, { borderRadius: 28, padding: 22, marginBottom: 14 }) },
                React.createElement(
                  "button",
                  { onClick: () => setTab("log"), style: { display: "flex", alignItems: "center", gap: 18, width: "100%", background: "none", border: "none", padding: 0, textAlign: "left", cursor: "pointer", color: C.text, fontFamily: "inherit" } },
                  React.createElement(
                    Ring,
                    { size: 132, stroke: 14, pct: totals.calories / (goals.calories || 1), color: caloriesLeft < 0 ? C.red : C.coral, track: darkMode ? "#3a1d16" : "#ffe5dd" },
                    React.createElement("div", { style: { fontFamily: SORA, fontWeight: 800, fontSize: 28, lineHeight: 1 } }, Math.abs(Math.round(caloriesLeft)).toLocaleString()),
                    React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.textLight, marginTop: 4 } }, caloriesLeft >= 0 ? "cal left" : "cal over"),
                  ),
                  React.createElement(
                    "div",
                    { style: { display: "flex", flexDirection: "column", gap: 10, flex: 1 } },
                    [
                      ["Eaten", Math.round(totals.calories).toLocaleString(), C.text],
                      ["Goal", Number(goals.calories).toLocaleString(), C.text],
                      fitHealth && fitHealth.calsBurned ? ["Burned", "+" + Math.round(fitHealth.calsBurned).toLocaleString(), C.green] : ["Meals", String((entries[selectedDate] || []).length), C.text],
                    ].map(([l, v, col]) =>
                      React.createElement(
                        "div",
                        { key: l },
                        React.createElement("div", { style: { fontSize: 14, fontWeight: 700, color: C.textLight } }, l),
                        React.createElement("div", { style: { fontFamily: SORA, fontWeight: 700, fontSize: 20, color: col } }, v),
                      ),
                    ),
                  ),
                ),
                React.createElement(
                  "div",
                  { style: { display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10, marginTop: 20 } },
                  [
                    ["Protein", totals.protein, goals.protein, C.coral, darkMode ? "#3a1d16" : "#ffe9e3", darkMode ? "#ff9b82" : "#b3341a"],
                    ["Carbs", totals.carbs, goals.carbs, "#e0a400", darkMode ? "#33290f" : "#fff3d1", darkMode ? "#ffd36b" : "#7a4f00"],
                    ["Fat", totals.fat, goals.fat, C.teal, darkMode ? "#0f2e2b" : "#ddf6f2", darkMode ? "#5ee3d1" : "#00695c"],
                  ].map(([l, v, g, col, tint, ink]) =>
                    React.createElement(
                      "div",
                      { key: l, style: { background: tint, borderRadius: 18, padding: 12, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 } },
                      React.createElement(
                        Ring,
                        { size: 52, stroke: 7, pct: v / (g || 1), color: v > g ? C.red : col, track: darkMode ? "rgba(255,255,255,0.12)" : "#ffffff" },
                        React.createElement("div", { style: { fontSize: 13, fontWeight: 800, color: C.text } }, Math.round((v / (g || 1)) * 100) + "%"),
                      ),
                      React.createElement("div", { style: { fontSize: 14, fontWeight: 800, color: ink } }, l),
                      React.createElement("div", { style: { fontSize: 13, fontWeight: 600, color: C.textMid } }, Math.round(v) + " / " + g + "g"),
                    ),
                  ),
                ),
              ),
              React.createElement(
                "div",
                { style: { display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10, marginBottom: 14 } },
                React.createElement(
                  "button",
                  { onClick: () => { haptic("light"); setTab("add"); }, style: { height: 56, borderRadius: 18, border: "none", background: C.blue, color: "#fff", fontSize: 17, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, cursor: "pointer", fontFamily: "inherit" } },
                  React.createElement(Icon, { name: "plus", size: 18, sw: 2.8 }),
                  "Log food",
                ),
                React.createElement(
                  "button",
                  { onClick: () => { haptic("light"); setTab("add"); startScanner(); }, style: { height: 56, borderRadius: 18, border: `2px solid ${C.text}`, background: C.card, color: C.text, fontSize: 17, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, cursor: "pointer", fontFamily: "inherit" } },
                  React.createElement(Icon, { name: "scan", size: 18, sw: 2.4 }),
                  "Scan",
                ),
              ),
              (() => {
                let streak = 0;
                const d0 = new Date();
                if (!(entries[dateKey(d0)] || []).length) d0.setDate(d0.getDate() - 1);
                for (let i = 0; i < 365; i++) {
                  const d = new Date(d0);
                  d.setDate(d.getDate() - i);
                  if ((entries[dateKey(d)] || []).length) streak++;
                  else break;
                }
                const oz = waterLog[selectedDate] || 0;
                const tiles = [
                  { icon: "flame", value: String(streak), label: streak === 1 ? "day streak" : "day streak", bg: darkMode ? "#33290f" : "#fff3d1", ink: darkMode ? "#ffd36b" : "#6b4600", onClick: () => setTab("goals") },
                  { icon: "steps", value: fitSteps !== null && fitSteps !== undefined ? Number(fitSteps).toLocaleString() : "—", label: fitSteps !== null && fitSteps !== undefined ? "steps" : "connect Fit", bg: darkMode ? "#0f2e2b" : "#ddf6f2", ink: darkMode ? "#5ee3d1" : "#00695c", onClick: () => (fitConnected ? fetchAllFitData(fitTokenRef.current) : setTab("profile")) },
                  { icon: "drop", value: oz + " oz", label: "of " + waterGoal + " water", bg: darkMode ? "#14284a" : "#e2efff", ink: darkMode ? "#9cc8ff" : "#1d5fbf", onClick: () => { logWater(8); haptic("light"); } },
                ];
                return React.createElement(
                  "div",
                  { style: { display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10, marginBottom: 14 } },
                  tiles.map((t) =>
                    React.createElement(
                      "button",
                      { key: t.icon, onClick: t.onClick, style: { background: t.bg, borderRadius: 22, padding: 14, minHeight: 118, border: "none", textAlign: "left", display: "flex", flexDirection: "column", justifyContent: "space-between", cursor: "pointer", fontFamily: "inherit", color: C.text } },
                      React.createElement(Icon, { name: t.icon, size: 24, color: t.ink }),
                      React.createElement(
                        "div",
                        null,
                        React.createElement("div", { style: { fontFamily: SORA, fontWeight: 800, fontSize: 24, lineHeight: 1.1 } }, t.value),
                        React.createElement("div", { style: { fontSize: 14, fontWeight: 700, color: t.ink } }, t.label),
                      ),
                    ),
                  ),
                );
              })(),
              (() => {
                const done = (workouts[selectedDate] || []).length > 0;
                const plan = homePlan.planId ? WORKOUT_PLAN_DATA[homePlan.planId] : null;
                let day = null,
                  weekNum = null,
                  dayIdx = -1;
                if (plan) {
                  const total = plan.totalWeeks || 8;
                  const prog = homePlan.progress[homePlan.planId] || {};
                  weekNum = 1;
                  for (let w = 1; w <= total; w++) {
                    const days = buildWeekDays(homePlan.planId, w);
                    const need = days.map((d, i) => (d.tag === "rest" ? null : i)).filter((i) => i !== null);
                    if (need.some((i) => !(prog[w] && prog[w][i]))) {
                      weekNum = w;
                      break;
                    }
                  }
                  const days = buildWeekDays(homePlan.planId, weekNum);
                  const lbl = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"][new Date(selectedDate + "T12:00:00").getDay()];
                  dayIdx = days.findIndex((d) => d.label === lbl);
                  day = days[dayIdx] || null;
                }
                const isRest = day && day.tag === "rest";
                const moves = day && day.sections ? day.sections.reduce((a, s) => a + (s.exercises || []).length, 0) : 0;
                const strength = day && day.sections ? ((day.sections[0] || {}).exercises || []).slice(0, 3).map((e) => e.name) : [];
                const title = done
                  ? "Workout done"
                  : day
                    ? isRest
                      ? "Rest and recover"
                      : day.name.split(":")[0]
                    : "Ready to train?";
                const sub = done
                  ? (workouts[selectedDate] || []).map((w) => w.name || w.cardioType || "Workout").join(", ")
                  : day
                    ? isRest
                      ? "No session planned today. A walk or some stretching still counts."
                      : day.name.indexOf(":") > -1
                        ? day.name.split(":")[1].trim() + (strength.length ? ". " + strength.join(", ") + "." : "")
                        : strength.join(", ")
                    : "Start a workout, log cardio or pick a routine.";
                return React.createElement(
                  "section",
                  { "aria-label": "Today's workout", style: { background: C.navy, color: "#fff", borderRadius: 28, padding: 22, marginBottom: 14, position: "relative", overflow: "hidden" } },
                  React.createElement("div", { "aria-hidden": "true", style: { position: "absolute", right: -36, top: -36, width: 130, height: 130, borderRadius: 999, border: "18px solid #ffc233", boxSizing: "border-box" } }),
                  React.createElement("div", { "aria-hidden": "true", style: { position: "absolute", right: 70, top: 22, width: 14, height: 14, borderRadius: 999, background: "#ff5a36" } }),
                  React.createElement(
                    "div",
                    { style: { position: "relative" } },
                    React.createElement("div", { style: eyebrow("#ffc233") }, done ? "Nice work" : weekNum ? "Today · Week " + weekNum : "Today"),
                    React.createElement("h2", { style: { margin: "6px 0 0", fontFamily: SORA, fontWeight: 800, fontSize: 28, lineHeight: 1.15 } }, title),
                    React.createElement("p", { style: { margin: "8px 0 0", fontSize: 16, color: "#c9d1de", lineHeight: 1.4, maxWidth: 290 } }, sub),
                    day &&
                      !isRest &&
                      !done &&
                      React.createElement(
                        "div",
                        { style: { display: "flex", gap: 14, marginTop: 14, fontSize: 15, fontWeight: 700, flexWrap: "wrap" } },
                        day.duration && React.createElement("span", null, day.duration),
                        moves > 0 && React.createElement("span", { style: { color: "#8a9ab5" } }, "|"),
                        moves > 0 && React.createElement("span", null, moves + " moves"),
                      ),
                    React.createElement(
                      "button",
                      {
                        onClick: () => {
                          haptic("light");
                          setTab("workout");
                          setWorkoutTab(day && !done ? "plan" : "log");
                          window.scrollTo(0, 0);
                        },
                        style: { marginTop: 18, width: "100%", height: 54, borderRadius: 16, border: "none", background: "#ffc233", color: "#142033", fontSize: 17, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, cursor: "pointer", fontFamily: "inherit" },
                      },
                      React.createElement(Icon, { name: done ? "plus" : "play", size: 16, fill: done ? "none" : "#142033", color: "#142033", sw: 2.8 }),
                      done ? "Log another" : day && !isRest ? "Start workout" : "Go to Train",
                    ),
                  ),
                );
              })(),
              React.createElement(
                "button",
                { onClick: () => setShowChat(true), style: cardStyle(C, { width: "100%", border: "none", textAlign: "left", display: "flex", alignItems: "center", gap: 14, marginBottom: 14, cursor: "pointer", fontFamily: "inherit", color: C.text }) },
                React.createElement("span", { "aria-hidden": "true", style: { width: 46, height: 46, borderRadius: 16, background: C.navy, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 } }, React.createElement(Icon, { d: SPARK_PATH, size: 22, fill: "#ffc233", color: "#ffc233" })),
                React.createElement("span", { style: { flex: 1 } }, React.createElement("span", { style: { display: "block", fontFamily: SORA, fontWeight: 800, fontSize: 17 } }, "Ask Claude"), React.createElement("span", { style: { display: "block", fontSize: 14, color: C.textLight, marginTop: 2 } }, "What to eat, how your week went, workout swaps")),
                React.createElement(Icon, { name: "chevron", size: 18, color: C.textLight }),
              ),
              [0, 1].includes(new Date().getDay()) && React.createElement(CoachCard, { C: C, aiCall: aiCall, getContext: getAiContext, signedIn: !!googleUser, onSignIn: signInWithGoogle, onAsk: () => setShowChat(true) }),
              (() => {
                const now = Date.now();
                const active = Object.values(challenges || {})
                  .filter((ch) => ch && ch.players && userId && ch.players[userId] && (!ch.endsAt || ch.endsAt > now))
                  .sort((a, b) => (a.endsAt || 0) - (b.endsAt || 0));
                if (!active.length) return null;
                const ch = active[0];
                const players = Object.values(ch.players)
                  .sort((a, b) => (b.progress || 0) - (a.progress || 0))
                  .slice(0, 3);
                const top = Math.max(1, ...players.map((p) => p.progress || 0));
                const daysLeft = ch.endsAt ? Math.max(0, Math.ceil((ch.endsAt - now) / 86400000)) : null;
                const colors = [C.teal, C.coral, C.sky];
                return React.createElement(
                  "section",
                  { "aria-label": "Challenge", style: cardStyle(C, { borderRadius: 28, padding: 22, marginBottom: 14 }) },
                  React.createElement(
                    "div",
                    { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                    React.createElement("div", { style: eyebrow(C.green) }, "Challenge" + (daysLeft !== null ? " · " + daysLeft + (daysLeft === 1 ? " day left" : " days left") : "")),
                    React.createElement("button", { onClick: () => setTab("challenge"), style: { background: "none", border: "none", color: C.blue, fontSize: 15, fontWeight: 800, cursor: "pointer", fontFamily: "inherit", padding: "8px 0" } }, "See all"),
                  ),
                  React.createElement("h2", { style: { margin: "2px 0 16px", fontFamily: SORA, fontWeight: 800, fontSize: 24, color: C.text } }, ch.name),
                  players.map((p, i) =>
                    React.createElement(
                      "div",
                      { key: p.uid || p.name, style: { display: "flex", alignItems: "center", gap: 12, marginTop: i ? 14 : 0 } },
                      React.createElement("div", { "aria-hidden": "true", style: { width: 36, height: 36, borderRadius: 999, background: colors[i % 3], color: "#fff", fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 } }, (p.name || "?").charAt(0).toUpperCase()),
                      React.createElement(
                        "div",
                        { style: { flex: 1 } },
                        React.createElement(
                          "div",
                          { style: { display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 700, color: C.text } },
                          React.createElement("span", null, p.uid === userId ? "You" : (p.name || "").split(" ")[0]),
                          React.createElement("span", null, Math.round(p.progress || 0).toLocaleString()),
                        ),
                        React.createElement("div", { style: { height: 10, background: C.border, borderRadius: 999, marginTop: 5 } }, React.createElement("div", { style: { width: Math.round(((p.progress || 0) / top) * 100) + "%", height: "100%", background: colors[i % 3], borderRadius: 999 } })),
                      ),
                    ),
                  ),
                );
              })(),
              latestWeight &&
                React.createElement(
                  "button",
                  { onClick: () => setTab("goals"), "aria-label": "Weight trend, open Progress", style: cardStyle(C, { borderRadius: 28, padding: 22, marginBottom: 14, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, width: "100%", border: "none", textAlign: "left", cursor: "pointer", fontFamily: "inherit", color: C.text }) },
                  React.createElement(
                    "div",
                    null,
                    React.createElement("div", { style: eyebrow(C.purple) }, "Weight trend"),
                    React.createElement("div", { style: { fontFamily: SORA, fontWeight: 800, fontSize: 28, lineHeight: 1.2, marginTop: 4 } }, weightChange !== null && parseFloat(weightChange) !== 0 ? (parseFloat(weightChange) > 0 ? "+" : "−") + Math.abs(parseFloat(weightChange)).toFixed(1) + " " + bodyWeightUnit : parseFloat(latestWeight).toFixed(1) + " " + bodyWeightUnit),
                    React.createElement("div", { style: { fontSize: 15, color: C.textLight } }, weightChange !== null && parseFloat(weightChange) !== 0 ? "since " + new Date(weightEntries[0][0] + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "current weight"),
                  ),
                  (() => {
                    const pts = weightEntries.slice(-10).map(([, v]) => parseFloat(v));
                    if (pts.length < 2) return null;
                    const mn = Math.min(...pts), mx = Math.max(...pts), rg = mx - mn || 1;
                    const xy = pts.map((v, i) => [6 + (i * 128) / (pts.length - 1), 8 + ((mx - v) / rg) * 46]);
                    return React.createElement(
                      "svg",
                      { width: 140, height: 62, viewBox: "0 0 140 62", "aria-hidden": "true" },
                      React.createElement("polyline", { points: xy.map((p) => p.join(",")).join(" "), fill: "none", stroke: C.sky, strokeWidth: 4, strokeLinecap: "round", strokeLinejoin: "round" }),
                      React.createElement("circle", { cx: xy[xy.length - 1][0], cy: xy[xy.length - 1][1], r: 6, fill: C.card, stroke: C.sky, strokeWidth: 4 }),
                    );
                  })(),
                ),
recoveryScore !== null &&
                React.createElement(
                  "div",
                  {
                    style: {
                      background: recoveryLabel.bg,
                      borderRadius: 16,
                      border: `1px solid ${C.border}`,
                      padding: 16,
                      marginBottom: 14,
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                    },
                  },
                  React.createElement(
                    "div",
                    {
                      style: {
                        width: 64,
                        height: 64,
                        borderRadius: 99,
                        background: recoveryLabel.color,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      },
                    },
                    React.createElement(
                      "div",
                      { style: { fontSize: 22, fontWeight: 800, color: "#fff", lineHeight: 1 } },
                      recoveryScore,
                    ),
                    React.createElement(
                      "div",
                      { style: { fontSize: 9, color: "rgba(255,255,255,0.8)", fontWeight: 700 } },
                      "/ 100",
                    ),
                  ),
                  React.createElement(
                    "div",
                    null,
                    React.createElement(
                      "div",
                      { style: { fontSize: 15, fontWeight: 800, color: recoveryLabel.color } },
                      "Recovery: ",
                      recoveryLabel.label,
                    ),
                    React.createElement(
                      "div",
                      { style: { fontSize: 12, color: C.textMid, marginTop: 4 } },
                      (fitHealth === null || fitHealth === void 0 ? void 0 : fitHealth.sleepMins) > 0
                        ? `${Math.floor(fitHealth.sleepMins / 60)}h ${fitHealth.sleepMins % 60}m sleep`
                        : "No sleep data",
                      (fitHealth === null || fitHealth === void 0 ? void 0 : fitHealth.rhr) > 0
                        ? ` · ${fitHealth.rhr} bpm resting HR`
                        : "",
                    ),
                    React.createElement(
                      "div",
                      { style: { fontSize: 12, color: C.textLight, marginTop: 2 } },
                      recoveryScore >= 80
                        ? "You're primed — crush it today 💪"
                        : recoveryScore >= 65
                          ? "Feeling good — solid session ahead"
                          : recoveryScore >= 50
                            ? "Moderate — listen to your body"
                            : "Low — consider light activity or rest",
                    ),
                  ),
                ),
fitConnected &&
                React.createElement(
                  "div",
                  {
                    style: {
                      background: C.card,
                      borderRadius: 22,
                      border: "none",
                      padding: 16,
                      marginBottom: 14,
                      boxShadow: C.shadow,
                    },
                  },
                  React.createElement(
                    "div",
                    {
                      style: {
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: 14,
                      },
                    },
                    React.createElement(
                      "div",
                      null,
                      React.createElement(
                        "div",
                        { style: { fontSize: 15, fontWeight: 800, color: C.text } },
                        "Health Dashboard",
                      ),
                      (fitHealth === null || fitHealth === void 0 ? void 0 : fitHealth.lastSynced) &&
                        React.createElement(
                          "div",
                          { style: { fontSize: 11, color: C.textLight, marginTop: 2 } },
                          "Last synced ",
                          new Date(fitHealth.lastSynced).toLocaleTimeString("en-US", {
                            hour: "numeric",
                            minute: "2-digit",
                          }),
                        ),
                    ),
                    React.createElement(
                      "button",
                      {
                        onClick: () => fetchAllFitData(),
                        style: {
                          padding: "7px 14px",
                          borderRadius: 10,
                          border: "none",
                          background: fitSyncing ? C.border : C.green,
                          color: "#fff",
                          fontWeight: 800,
                          fontSize: 13,
                          cursor: "pointer",
                          fontFamily: "inherit",
                        },
                      },
                      fitSyncing ? "Syncing..." : "↻ Sync All",
                    ),
                  ),
                  fitHealth
                    ? (() => {
                        const h = fitHealth;
                        const sleepHrs = Math.floor(h.sleepMins / 60);
                        const sleepMin = h.sleepMins % 60;
                        const sleepLabel = h.sleepMins > 0 ? `${sleepHrs}h ${sleepMin}m` : "—";
                        const sleepQuality =
                          h.sleepMins >= 420
                            ? { label: "Great 😴", color: C.green }
                            : h.sleepMins >= 360
                              ? { label: "Good 🙂", color: C.blue }
                              : h.sleepMins >= 300
                                ? { label: "Fair 😐", color: C.orange }
                                : h.sleepMins > 0
                                  ? { label: "Low 😴", color: C.red }
                                  : { label: "No data", color: C.textLight };
                        return React.createElement(
                          "div",
                          null,
                          React.createElement(
                            "div",
                            {
                              style: {
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: 10,
                                marginBottom: 14,
                              },
                            },
                            React.createElement(
                              "div",
                              { style: { background: C.greenLight, borderRadius: 14, padding: "12px 14px" } },
                              React.createElement(
                                "div",
                                {
                                  style: {
                                    fontSize: 11,
                                    fontWeight: 800,
                                    color: C.green,
                                    textTransform: "uppercase",
                                    letterSpacing: 0.5,
                                    marginBottom: 4,
                                  },
                                },
                                "Steps",
                              ),
                              React.createElement(
                                "div",
                                { style: { fontSize: 29, fontWeight: 800, color: C.green, lineHeight: 1 } },
                                h.steps.toLocaleString(),
                              ),
                              React.createElement(
                                "div",
                                {
                                  style: {
                                    height: 4,
                                    background: "rgba(52,201,126,0.25)",
                                    borderRadius: 99,
                                    marginTop: 8,
                                    overflow: "hidden",
                                  },
                                },
                                React.createElement("div", {
                                  style: {
                                    height: "100%",
                                    width: `${Math.min((h.steps / 10000) * 100, 100)}%`,
                                    background: C.green,
                                    borderRadius: 99,
                                  },
                                }),
                              ),
                              React.createElement(
                                "div",
                                { style: { fontSize: 11, color: C.green, marginTop: 3, fontWeight: 700 } },
                                h.steps >= 10000
                                  ? "Goal reached!"
                                  : `${(10000 - h.steps).toLocaleString()} to 10k`,
                              ),
                            ),
                            React.createElement(
                              "div",
                              { style: { background: "#f0ebff", borderRadius: 14, padding: "12px 14px" } },
                              React.createElement(
                                "div",
                                {
                                  style: {
                                    fontSize: 11,
                                    fontWeight: 800,
                                    color: C.purple,
                                    textTransform: "uppercase",
                                    letterSpacing: 0.5,
                                    marginBottom: 4,
                                  },
                                },
                                "Sleep",
                              ),
                              React.createElement(
                                "div",
                                { style: { fontSize: 29, fontWeight: 800, color: C.purple, lineHeight: 1 } },
                                sleepLabel,
                              ),
                              React.createElement(
                                "div",
                                {
                                  style: {
                                    fontSize: 11,
                                    marginTop: 8,
                                    fontWeight: 800,
                                    color: sleepQuality.color,
                                  },
                                },
                                sleepQuality.label,
                              ),
                              React.createElement(
                                "div",
                                { style: { fontSize: 11, color: C.purple, opacity: 0.7 } },
                                "Goal: 7\u20139h",
                              ),
                            ),
                            React.createElement(
                              "div",
                              { style: { background: "#fdecea", borderRadius: 14, padding: "12px 14px" } },
                              React.createElement(
                                "div",
                                {
                                  style: {
                                    fontSize: 11,
                                    fontWeight: 800,
                                    color: C.red,
                                    textTransform: "uppercase",
                                    letterSpacing: 0.5,
                                    marginBottom: 4,
                                  },
                                },
                                "Heart Rate",
                              ),
                              React.createElement(
                                "div",
                                { style: { fontSize: 29, fontWeight: 800, color: C.red, lineHeight: 1 } },
                                h.hrAvg || "—",
                                React.createElement(
                                  "span",
                                  { style: { fontSize: 13, fontWeight: 600 } },
                                  h.hrAvg ? " bpm" : "",
                                ),
                              ),
                              React.createElement(
                                "div",
                                { style: { fontSize: 11, color: C.red, marginTop: 8, fontWeight: 700 } },
                                h.hrMax ? `Max ${h.hrMax} bpm` : "avg today",
                                h.rhr ? ` · Resting ${h.rhr}` : "",
                              ),
                            ),
                            React.createElement(
                              "div",
                              {
                                style: {
                                  background: C.orangeLight || "#fff3e0",
                                  borderRadius: 14,
                                  padding: "12px 14px",
                                },
                              },
                              React.createElement(
                                "div",
                                {
                                  style: {
                                    fontSize: 11,
                                    fontWeight: 800,
                                    color: C.orange,
                                    textTransform: "uppercase",
                                    letterSpacing: 0.5,
                                    marginBottom: 4,
                                  },
                                },
                                "Burned",
                              ),
                              React.createElement(
                                "div",
                                { style: { fontSize: 29, fontWeight: 800, color: C.orange, lineHeight: 1 } },
                                h.calsBurned.toLocaleString(),
                              ),
                              React.createElement(
                                "div",
                                { style: { fontSize: 11, color: C.orange, marginTop: 8, fontWeight: 700 } },
                                "calories today",
                              ),
                              React.createElement(
                                "div",
                                { style: { fontSize: 11, color: C.orange, opacity: 0.7 } },
                                h.distMiles > 0 ? `${h.distMiles} mi moved` : "active today",
                              ),
                            ),
                          ),
                          React.createElement(
                            "div",
                            {
                              style: {
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr 1fr",
                                gap: 8,
                                marginBottom: 14,
                              },
                            },
                            [
                              {
                                label: "Active Mins",
                                value: h.activeMins || "—",
                                unit: "min",
                                icon: "⚡",
                                color: C.blue,
                              },
                              {
                                label: "Distance",
                                value: h.distMiles > 0 ? h.distMiles : "—",
                                unit: "mi",
                                icon: "📍",
                                color: C.green,
                              },
                              {
                                label: "Resting HR",
                                value: h.rhr || "—",
                                unit: "bpm",
                                icon: "💗",
                                color: C.red,
                              },
                            ].map((s) =>
                              React.createElement(
                                "div",
                                {
                                  key: s.label,
                                  style: {
                                    background: C.bg,
                                    borderRadius: 12,
                                    padding: "10px 12px",
                                    border: `1px solid ${C.border}`,
                                  },
                                },
                                React.createElement(
                                  "div",
                                  {
                                    style: {
                                      fontSize: 11,
                                      fontWeight: 800,
                                      color: C.textLight,
                                      marginBottom: 4,
                                    },
                                  },
                                  s.icon,
                                  " ",
                                  s.label,
                                ),
                                React.createElement(
                                  "div",
                                  { style: { fontSize: 20, fontWeight: 800, color: s.color } },
                                  s.value,
                                ),
                                React.createElement(
                                  "div",
                                  { style: { fontSize: 11, color: C.textLight } },
                                  s.unit,
                                ),
                              ),
                            ),
                          ),
                          Object.keys(h.weeklySteps || {}).length > 0 &&
                            React.createElement(
                              "div",
                              { style: { marginBottom: 14 } },
                              React.createElement(
                                "div",
                                { style: { fontSize: 13, fontWeight: 800, color: C.text, marginBottom: 10 } },
                                "Steps This Week",
                              ),
                              React.createElement(
                                "div",
                                { style: { display: "flex", alignItems: "flex-end", gap: 6, height: 70 } },
                                Object.entries(h.weeklySteps).map(([day, s]) => {
                                  const maxS = Math.max(...Object.values(h.weeklySteps), 10000);
                                  const ht = Math.max((s / maxS) * 62, 4);
                                  return React.createElement(
                                    "div",
                                    {
                                      key: day,
                                      style: {
                                        flex: 1,
                                        display: "flex",
                                        flexDirection: "column",
                                        alignItems: "center",
                                        gap: 3,
                                      },
                                    },
                                    React.createElement(
                                      "div",
                                      { style: { fontSize: 10, color: C.textLight, fontWeight: 700 } },
                                      Math.round((s / 1000) * 10) / 10,
                                      "k",
                                    ),
                                    React.createElement("div", {
                                      style: {
                                        width: "100%",
                                        height: ht,
                                        borderRadius: "4px 4px 0 0",
                                        background: s >= 10000 ? C.green : C.blue,
                                      },
                                    }),
                                    React.createElement(
                                      "div",
                                      { style: { fontSize: 10, fontWeight: 700, color: C.textLight } },
                                      day,
                                    ),
                                  );
                                }),
                              ),
                            ),
                          h.sleepSessions &&
                            h.sleepSessions.length > 0 &&
                            React.createElement(
                              "div",
                              null,
                              React.createElement(
                                "div",
                                { style: { fontSize: 13, fontWeight: 800, color: C.text, marginBottom: 8 } },
                                "Last Night's Sleep",
                              ),
                              h.sleepSessions.map((s, i) => {
                                const start = new Date(s.start).toLocaleTimeString("en-US", {
                                  hour: "numeric",
                                  minute: "2-digit",
                                });
                                const end = new Date(s.end).toLocaleTimeString("en-US", {
                                  hour: "numeric",
                                  minute: "2-digit",
                                });
                                const hrs = Math.floor(s.mins / 60);
                                const mins = s.mins % 60;
                                return React.createElement(
                                  "div",
                                  {
                                    key: i,
                                    style: {
                                      display: "flex",
                                      justifyContent: "space-between",
                                      alignItems: "center",
                                      padding: "8px 0",
                                      borderBottom: `1px solid ${C.border}`,
                                    },
                                  },
                                  React.createElement(
                                    "div",
                                    null,
                                    React.createElement(
                                      "div",
                                      { style: { fontSize: 13, fontWeight: 700, color: C.text } },
                                      start,
                                      " \u2192 ",
                                      end,
                                    ),
                                    React.createElement(
                                      "div",
                                      { style: { fontSize: 11, color: C.textLight } },
                                      s.name,
                                    ),
                                  ),
                                  React.createElement(
                                    "div",
                                    { style: { fontSize: 15, fontWeight: 800, color: C.purple } },
                                    hrs,
                                    "h ",
                                    mins,
                                    "m",
                                  ),
                                );
                              }),
                            ),
                        );
                      })()
                    : React.createElement(
                        "div",
                        { style: { textAlign: "center", padding: "16px 0" } },
                        React.createElement(
                          "div",
                          { style: { fontSize: 14, color: C.textLight, marginBottom: 12 } },
                          "Tap sync to load your health data from Garmin",
                        ),
                        React.createElement(
                          "button",
                          {
                            onClick: () => fetchAllFitData(),
                            style: {
                              padding: "12px 24px",
                              borderRadius: 12,
                              border: "none",
                              background: C.green,
                              color: "#fff",
                              fontWeight: 800,
                              fontSize: 15,
                              cursor: "pointer",
                              fontFamily: "inherit",
                            },
                          },
                          "Load Health Data",
                        ),
                      ),
                ));
})(),
        tab === "log" &&
          React.createElement("div", { style: { animation: "fadeIn 0.2s ease", paddingBottom: 70 } },
React.createElement(Segmented, {
              C: C,
              options: [["today", "Today"], ["plan", "Plan ahead"]],
              value: showPlanner ? "plan" : "today",
              onChange: (v) => {
                const on = v === "plan";
                setShowPlanner(on);
                const d = new Date();
                if (on) d.setDate(d.getDate() + 1);
                setSelectedDate(dateKey(d));
              },
            }),
            React.createElement(
              "div",
              { style: { display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 6, marginBottom: 14 } },
              Array.from({ length: 7 }, (_, i) => {
                const d = new Date();
                d.setDate(d.getDate() + (showPlanner ? i : i - 6));
                const k = dateKey(d);
                const on = k === selectedDate;
                const has = (entries[k] || []).length > 0;
                return React.createElement(
                  "button",
                  { key: k, "aria-pressed": on, "aria-label": d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" }), onClick: () => setSelectedDate(k), style: { height: 64, borderRadius: 16, border: "none", background: on ? C.navy : C.card, color: on ? "#ffc233" : C.text, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, padding: 0, cursor: "pointer", fontFamily: "inherit", boxShadow: on ? "none" : C.shadow, position: "relative" } },
                  React.createElement("span", { style: { fontSize: 12, fontWeight: 700, color: on ? "#ffc233" : C.textLight } }, ["S", "M", "T", "W", "T", "F", "S"][d.getDay()]),
                  React.createElement("span", { style: { fontFamily: SORA, fontSize: 17, fontWeight: 800 } }, d.getDate()),
                  React.createElement("span", { "aria-hidden": "true", style: { width: 5, height: 5, borderRadius: 99, background: has ? (on ? "#ffc233" : C.coral) : "transparent" } }),
                );
              }),
            ),
            React.createElement(
              "section",
              { "aria-label": "Day totals", style: cardStyle(C, { marginBottom: 14 }) },
              React.createElement(
                "div",
                { style: { display: "flex", justifyContent: "space-between", alignItems: "baseline" } },
                React.createElement(
                  "div",
                  null,
                  React.createElement("span", { style: { fontFamily: SORA, fontWeight: 800, fontSize: 26, color: C.text } }, Math.round(totals.calories).toLocaleString()),
                  React.createElement("span", { style: { fontSize: 15, fontWeight: 700, color: C.textLight } }, " / " + Number(goals.calories).toLocaleString() + " cal"),
                ),
                React.createElement("span", { style: { fontSize: 15, fontWeight: 800, color: caloriesLeft < 0 ? C.red : C.blue } }, Math.abs(Math.round(caloriesLeft)).toLocaleString() + (caloriesLeft < 0 ? " over" : " left")),
              ),
              React.createElement("div", { style: { height: 10, background: darkMode ? "#3a1d16" : "#ffe5dd", borderRadius: 999, marginTop: 10, overflow: "hidden" } }, React.createElement("div", { style: { width: Math.min(100, (totals.calories / (goals.calories || 1)) * 100) + "%", height: "100%", background: caloriesLeft < 0 ? C.red : C.coral, borderRadius: 999 } })),
              React.createElement(
                "div",
                { style: { display: "flex", justifyContent: "space-between", marginTop: 12, fontSize: 14, fontWeight: 700 } },
                React.createElement("span", { style: { color: darkMode ? "#ff9b82" : "#b3341a" } }, "P " + Math.round(totals.protein) + "/" + goals.protein + "g"),
                React.createElement("span", { style: { color: darkMode ? "#ffd36b" : "#7a4f00" } }, "C " + Math.round(totals.carbs) + "/" + goals.carbs + "g"),
                React.createElement("span", { style: { color: darkMode ? "#5ee3d1" : "#00695c" } }, "F " + Math.round(totals.fat) + "/" + goals.fat + "g"),
              ),
            ),
            React.createElement(
              "button",
              { onClick: () => { haptic("light"); setShowPrevMeals(true); }, style: cardStyle(C, { width: "100%", border: "none", textAlign: "left", display: "flex", alignItems: "center", gap: 14, marginBottom: 14, padding: 14, cursor: "pointer", fontFamily: "inherit", color: C.text }) },
              React.createElement("span", { "aria-hidden": "true", style: { width: 44, height: 44, borderRadius: 14, background: darkMode ? "#3a2f10" : "#fff4d6", color: darkMode ? "#ffc233" : "#7a4f00", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 } }, React.createElement(Icon, { name: "list", size: 20, sw: 2.4 })),
              React.createElement(
                "span",
                { style: { flex: 1, minWidth: 0 } },
                React.createElement("span", { style: { display: "block", fontWeight: 800, fontSize: 16 } }, "Log a previous meal"),
                React.createElement("span", { style: { display: "block", fontSize: 14, color: C.textLight, marginTop: 2 } }, "Re-add a whole meal from the last 30 days"),
              ),
              React.createElement(Icon, { name: "chevron", size: 18, color: C.textLight }),
            ),
dayEntries.length === 0
              ? React.createElement(
                  "div",
                  { style: { textAlign: "center", padding: "60px 20px", color: C.textLight } },
                  React.createElement("div", { style: { fontSize: 56, marginBottom: 14 } }, "\uD83E\uDD57"),
                  React.createElement(
                    "div",
                    { style: { fontSize: 18, fontWeight: 800, color: C.textMid, marginBottom: 6 } },
                    "Nothing logged yet",
                  ),
                  React.createElement(
                    "div",
                    { style: { fontSize: 14, color: C.textLight, marginBottom: 24 } },
                    "Tap Add Food to log your first meal",
                  ),
                )
              : React.createElement(
                  React.Fragment,
                  null,
                  mealGroups.map(({ meal, items }) => {
                    const mealTotals = items.reduce(
                      (a, e) => ({
                        cal: a.cal + e.calories * e.qty,
                        pro: a.pro + e.protein * e.qty,
                        carb: a.carb + e.carbs * e.qty,
                        fat: a.fat + e.fat * e.qty,
                      }),
                      { cal: 0, pro: 0, carb: 0, fat: 0 },
                    );
                    return React.createElement(
                      "div",
                      { key: meal, style: { marginBottom: 16 } },
                      React.createElement(
                        "div",
                        {
                          style: {
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            marginBottom: 8,
                          },
                        },
                        React.createElement(
                          "div",
                          { style: { display: "flex", alignItems: "center", gap: 8 } },
                          React.createElement("span", { "aria-hidden": "true", style: { width: 10, height: 10, borderRadius: 99, background: { Breakfast: "#ffc233", Lunch: "#ff5a36", Dinner: "#2f8cff", Snack: "#00b39f" }[meal] || C.sky } }),
                          React.createElement("h2", { style: { margin: 0, fontFamily: SORA, fontSize: 18, fontWeight: 700, color: C.text } }, meal === "Snack" ? "Snacks" : meal),
                        ),
                        React.createElement(
                          "div",
                          { style: { display: "flex", alignItems: "center", gap: 6 } },
                          React.createElement("span", { style: { fontSize: 15, fontWeight: 800, color: C.textMid } }, Math.round(mealTotals.cal) + " cal"),
                          React.createElement(
                            "button",
                            { "aria-label": "Add to " + meal, onClick: () => { setForm((f) => ({ ...f, meal })); setTab("add"); window.scrollTo(0, 0); }, style: { width: 36, height: 36, borderRadius: 999, border: "none", background: C.blueLight, color: C.blue, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" } },
                            React.createElement(Icon, { name: "plus", size: 16, sw: 2.8 }),
                          ),
                        ),
                      ),
                      React.createElement(
                        "div",
                        {
                          style: {
                            background: C.card,
                            borderRadius: 22,
                            border: "none",
                            overflow: "hidden",
                            boxShadow: C.shadow,
                          },
                        },
                        items.map((e, i) =>
                          React.createElement(
                            "div",
                            {
                              key: e.id,
                              style: {
                                padding: "10px 14px",
                                borderBottom: i < items.length - 1 ? `1px solid ${C.border}` : "none",
                              },
                            },
                            React.createElement(
                              "div",
                              { style: { display: "flex", alignItems: "center", gap: 10 } },
                              React.createElement(
                                "div",
                                { style: { flex: 1, minWidth: 0 } },
                                React.createElement(
                                  "div",
                                  {
                                    style: {
                                      fontWeight: 700,
                                      fontSize: 14,
                                      color: C.text,
                                      marginBottom: 2,
                                      whiteSpace: "nowrap",
                                      overflow: "hidden",
                                      textOverflow: "ellipsis",
                                    },
                                  },
                                  e.name,
                                ),
                                React.createElement(
                                  "div",
                                  { style: { display: "flex", gap: 8, fontSize: 12, flexWrap: "wrap" } },
                                  React.createElement(
                                    "span",
                                    { style: { fontWeight: 700, color: C.blue } },
                                    Math.round(e.calories * e.qty),
                                    " cal",
                                  ),
                                  React.createElement(
                                    "span",
                                    { style: { color: C.textLight } },
                                    "P ",
                                    Math.round(e.protein * e.qty),
                                    "g",
                                  ),
                                  React.createElement(
                                    "span",
                                    { style: { color: C.textLight } },
                                    "C ",
                                    Math.round(e.carbs * e.qty),
                                    "g",
                                  ),
                                  React.createElement(
                                    "span",
                                    { style: { color: C.textLight } },
                                    "F ",
                                    Math.round(e.fat * e.qty),
                                    "g",
                                  ),
                                ),
                              ),
                              React.createElement(
                                "button",
                                {
                                  onClick: () => removeEntry(e.id),
                                  style: {
                                    background: C.border,
                                    border: "none",
                                    color: C.textLight,
                                    width: 26,
                                    height: 26,
                                    borderRadius: 99,
                                    fontSize: 14,
                                    cursor: "pointer",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    flexShrink: 0,
                                    fontFamily: "inherit",
                                  },
                                },
                                "\xD7",
                              ),
                            ),
                            React.createElement(
                              "div",
                              { style: { display: "flex", alignItems: "center", gap: 8, marginTop: 8 } },
                              React.createElement(
                                "button",
                                {
                                  onClick: () =>
                                    updateEntryQty(
                                      e.id,
                                      Math.max(0.25, (e.qty || 1) - (e.qty > 1 ? 1 : 0.25)),
                                    ),
                                  style: {
                                    width: 28,
                                    height: 28,
                                    borderRadius: 8,
                                    border: `1px solid ${C.border}`,
                                    background: C.bg,
                                    color: C.textMid,
                                    fontSize: 16,
                                    fontWeight: 800,
                                    cursor: "pointer",
                                    fontFamily: "inherit",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                  },
                                },
                                "\u2212",
                              ),
                              React.createElement("input", {
                                type: "number",
                                min: "0.25",
                                step: "0.25",
                                value: e.qty,
                                onChange: (ev) => updateEntryQty(e.id, ev.target.value),
                                style: {
                                  width: 52,
                                  textAlign: "center",
                                  background: C.bg,
                                  border: `1px solid ${C.border}`,
                                  borderRadius: 8,
                                  padding: "4px 6px",
                                  fontSize: 14,
                                  fontWeight: 700,
                                  color: C.text,
                                  fontFamily: "inherit",
                                },
                              }),
                              React.createElement(
                                "button",
                                {
                                  onClick: () => updateEntryQty(e.id, (e.qty || 1) + (e.qty >= 1 ? 1 : 0.25)),
                                  style: {
                                    width: 28,
                                    height: 28,
                                    borderRadius: 8,
                                    border: `1px solid ${C.border}`,
                                    background: C.bg,
                                    color: C.textMid,
                                    fontSize: 16,
                                    fontWeight: 800,
                                    cursor: "pointer",
                                    fontFamily: "inherit",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                  },
                                },
                                "+",
                              ),
                              React.createElement(
                                "span",
                                { style: { fontSize: 11, color: C.textLight, fontWeight: 600 } },
                                "serving",
                                e.qty !== 1 ? "s" : "",
                              ),
                            ),
                          ),
                        ),
                      ),
                    );
                  }),
                  React.createElement(
                    "div",
                    {
                      style: {
                        background: C.card,
                        borderRadius: 22,
                        border: "none",
                        padding: 16,
                        marginTop: 8,
                        boxShadow: C.shadow,
                      },
                    },
                    
                    !showSaveTemplate
                      ? React.createElement(
                          "button",
                          {
                            onClick: () => setShowSaveTemplate(true),
                            style: {
                              width: "100%",
                              marginTop: 14,
                              padding: "10px",
                              borderRadius: 10,
                              border: `1.5px dashed ${C.border}`,
                              background: "transparent",
                              color: C.textLight,
                              fontWeight: 700,
                              fontSize: 13,
                              cursor: "pointer",
                              fontFamily: "inherit",
                            },
                          },
                          "Save today as meal template",
                        )
                      : React.createElement(
                          "div",
                          { style: { marginTop: 14, display: "flex", gap: 8 } },
                          React.createElement("input", {
                            placeholder: "Template name (e.g. Bulk Day)",
                            value: templateName,
                            onChange: (e) => setTemplateName(e.target.value),
                            style: { ...inputStyle, flex: 1, padding: "10px 12px" },
                          }),
                          React.createElement(
                            "button",
                            {
                              onClick: saveMealTemplate,
                              style: {
                                padding: "10px 14px",
                                borderRadius: 10,
                                border: "none",
                                background: C.green,
                                color: "#fff",
                                fontWeight: 800,
                                fontSize: 13,
                                cursor: "pointer",
                                fontFamily: "inherit",
                              },
                            },
                            "Save",
                          ),
                          React.createElement(
                            "button",
                            {
                              onClick: () => setShowSaveTemplate(false),
                              style: {
                                padding: "10px 12px",
                                borderRadius: 10,
                                border: `1px solid ${C.border}`,
                                background: "transparent",
                                color: C.textLight,
                                fontWeight: 700,
                                fontSize: 13,
                                cursor: "pointer",
                                fontFamily: "inherit",
                              },
                            },
                            "\u2715",
                          ),
                        ),
                  ),
                  mealTemplates.length > 0 &&
                    React.createElement(
                      "div",
                      { style: { marginTop: 14 } },
                      React.createElement(
                        "div",
                        { style: { fontSize: 14, fontWeight: 800, color: C.text, marginBottom: 10 } },
                        "Meal Templates",
                      ),
                      mealTemplates.map((t) => {
                        const cal = t.entries.reduce((a, e) => a + e.calories * e.qty, 0);
                        const pro = t.entries.reduce((a, e) => a + e.protein * e.qty, 0);
                        return React.createElement(
                          "div",
                          {
                            key: t.id,
                            style: {
                              background: C.card,
                              borderRadius: 22,
                              border: "none",
                              padding: "12px 14px",
                              marginBottom: 8,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                            },
                          },
                          React.createElement(
                            "div",
                            null,
                            React.createElement(
                              "div",
                              { style: { fontSize: 14, fontWeight: 800, color: C.text } },
                              t.name,
                            ),
                            React.createElement(
                              "div",
                              { style: { fontSize: 12, color: C.textLight, marginTop: 2 } },
                              t.entries.length,
                              " items \xB7 ",
                              Math.round(cal),
                              " cal \xB7 ",
                              Math.round(pro),
                              "g protein",
                            ),
                          ),
                          React.createElement(
                            "div",
                            { style: { display: "flex", gap: 6 } },
                            React.createElement(
                              "button",
                              {
                                onClick: () => loadMealTemplate(t),
                                style: {
                                  padding: "8px 12px",
                                  borderRadius: 10,
                                  border: "none",
                                  background: C.blueLight,
                                  color: C.blue,
                                  fontWeight: 800,
                                  fontSize: 12,
                                  cursor: "pointer",
                                  fontFamily: "inherit",
                                },
                              },
                              "Load",
                            ),
                            React.createElement(
                              "button",
                              {
                                onClick: () => deleteMealTemplate(t.id),
                                style: {
                                  padding: "8px 10px",
                                  borderRadius: 10,
                                  border: `1px solid ${C.border}`,
                                  background: "transparent",
                                  color: C.textLight,
                                  fontWeight: 700,
                                  fontSize: 12,
                                  cursor: "pointer",
                                  fontFamily: "inherit",
                                },
                              },
                              "\u2715",
                            ),
                          ),
                        );
                      }),
                    ),
                ),
(() => {
const last7 = Array.from({ length: 7 }, (_, i) => {
              const d = new Date();
              d.setDate(d.getDate() - i);
              return dateKey(d);
            }).reverse();
const last30 = Array.from({ length: 30 }, (_, i) => {
              const d = new Date();
              d.setDate(d.getDate() - i);
              return dateKey(d);
            }).reverse();
const weekCalAvg = (() => {
              const days = last7.filter((d) => (entries[d] || []).length > 0);
              if (!days.length) return 0;
              return Math.round(
                days.reduce((a, d) => a + (entries[d] || []).reduce((s, e) => s + e.calories * e.qty, 0), 0) /
                  days.length,
              );
            })();
const weekProtAvg = (() => {
              const days = last7.filter((d) => (entries[d] || []).length > 0);
              if (!days.length) return 0;
              return Math.round(
                days.reduce((a, d) => a + (entries[d] || []).reduce((s, e) => s + e.protein * e.qty, 0), 0) /
                  days.length,
              );
            })();
const daysLogged = last7.filter((d) => (entries[d] || []).length > 0).length;
const daysWorkedOut = last7.filter((d) => (workouts[d] || []).length > 0).length;
const weightEntries = Object.entries(weightLog)
              .filter(([, v]) => v)
              .sort(([a], [b]) => a.localeCompare(b));
const latestWeight = weightEntries.length ? weightEntries[weightEntries.length - 1][1] : null;
const firstWeight = weightEntries.length ? weightEntries[0][1] : null;
const weightChange =
              latestWeight && firstWeight
                ? (parseFloat(latestWeight) - parseFloat(firstWeight)).toFixed(1)
                : null;
const totalWorkouts = Object.values(workouts).flat().length;
const totalSets = Object.values(workouts)
              .flat()
              .filter((w) => w.type === "workout" || w.type === "lifting")
              .reduce(
                (a, w) =>
                  a +
                  (w.exercises || [])
                    .filter((e) => !e.isCardio)
                    .reduce((b, e) => b + e.sets.filter((s) => s.done).length, 0),
                0,
              );
const logWeight = () => {
              if (!weightEntry) return;
              setWeightLog((prev) => ({ ...prev, [selectedDate]: weightEntry }));
              setWeightEntry("");
              showToast("Weight logged!");
            };
const recentWeights = last30
              .map((d) => ({ date: d, val: weightLog[d] ? parseFloat(weightLog[d]) : null }))
              .filter((x) => x.val);
const minW = recentWeights.length ? Math.min(...recentWeights.map((x) => x.val)) - 2 : 0;
const maxW = recentWeights.length ? Math.max(...recentWeights.map((x) => x.val)) + 2 : 1;
const maxCal = Math.max(
              ...last7.map((d) => (entries[d] || []).reduce((s, e) => s + e.calories * e.qty, 0)),
              goals.calories,
            );
return React.createElement(
                "div",
                {
                  style: {
                    background: C.card,
                    borderRadius: 22,
                    border: "none",
                    padding: 16,
                    marginBottom: 14,
                    boxShadow: C.shadow,
                  },
                },
                React.createElement(
                  "div",
                  {
                    style: {
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 12,
                    },
                  },
                  React.createElement(
                    "div",
                    null,
                    React.createElement(
                      "div",
                      { style: { fontSize: 15, fontWeight: 800, color: C.text } },
                      "Water Intake",
                    ),
                    React.createElement(
                      "div",
                      { style: { fontSize: 12, color: C.textLight, marginTop: 2 } },
                      todayWater,
                      " / ",
                      waterGoal,
                      " oz today",
                    ),
                  ),
                  React.createElement(
                    "div",
                    {
                      style: {
                        fontSize: 22,
                        fontWeight: 800,
                        color: todayWater >= waterGoal ? C.green : C.blue,
                      },
                    },
                    Math.round((todayWater / waterGoal) * 100),
                    "%",
                  ),
                ),
                React.createElement(
                  "div",
                  {
                    style: {
                      height: 8,
                      background: C.border,
                      borderRadius: 99,
                      overflow: "hidden",
                      marginBottom: 12,
                    },
                  },
                  React.createElement("div", {
                    style: {
                      height: "100%",
                      width: `${Math.min((todayWater / waterGoal) * 100, 100)}%`,
                      background: todayWater >= waterGoal ? C.green : "#4a9fc8",
                      borderRadius: 99,
                      transition: "width 0.4s ease",
                    },
                  }),
                ),
                React.createElement(
                  "div",
                  { style: { display: "flex", gap: 8 } },
                  [8, 16, 20, 32].map((oz) =>
                    React.createElement(
                      "button",
                      {
                        key: oz,
                        onClick: () => logWater(oz),
                        style: {
                          flex: 1,
                          padding: "10px 4px",
                          borderRadius: 12,
                          border: `1.5px solid ${C.border}`,
                          background: C.bg,
                          fontWeight: 800,
                          fontSize: 12,
                          color: C.textMid,
                          cursor: "pointer",
                          fontFamily: "inherit",
                        },
                      },
                      "+",
                      oz,
                      "oz",
                    ),
                  ),
                  React.createElement(
                    "button",
                    {
                      onClick: resetWater,
                      style: {
                        padding: "10px 12px",
                        borderRadius: 12,
                        border: `1.5px solid ${C.border}`,
                        background: C.bg,
                        fontWeight: 700,
                        fontSize: 12,
                        color: C.textLight,
                        cursor: "pointer",
                        fontFamily: "inherit",
                      },
                    },
                    "\u21BA",
                  ),
                ),
              );
})(),
React.createElement("button", { "aria-label": "Add food", onClick: () => { haptic("light"); setTab("add"); window.scrollTo(0, 0); }, style: { position: "fixed", right: "max(22px, calc(50% - 218px))", bottom: "calc(96px + env(safe-area-inset-bottom))", height: 60, padding: "0 24px", borderRadius: 999, border: "none", background: C.blue, color: "#fff", fontSize: 17, fontWeight: 800, display: "flex", alignItems: "center", gap: 8, boxShadow: "0 8px 24px rgba(214,60,26,0.35)", cursor: "pointer", fontFamily: "inherit", zIndex: 90 } }, React.createElement(Icon, { name: "plus", size: 20, sw: 2.8 }), "Add")),
        tab === "add" &&
          React.createElement(
            "div",
            { style: { animation: "fadeIn 0.2s ease", paddingBottom: addSession.length > 0 ? 90 : 0 } },
            React.createElement(ClaudeQuickLog, { C: C, darkMode: darkMode, aiCall: aiCall, signedIn: !!googleUser, onSignIn: signInWithGoogle, meal: form.meal, onAdd: addAiEntries }),
            addSession.length > 0 &&
              React.createElement(
                "div",
                { style: { position: "fixed", left: "50%", transform: "translateX(-50%)", width: "min(calc(100% - 24px), 456px)", bottom: "calc(88px + env(safe-area-inset-bottom))", zIndex: 95, background: C.navy, color: "#fff", borderRadius: 22, boxShadow: "0 10px 30px rgba(0,0,0,0.28)", overflow: "hidden", animation: "fadeIn 0.2s ease" } },
                addTrayOpen &&
                  React.createElement(
                    "div",
                    { style: { maxHeight: 5 * 52, overflowY: "auto", padding: "6px 6px 0" } },
                    addSession.map((it) =>
                      React.createElement(
                        "div",
                        { key: it.id, style: { display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderBottom: "1px solid rgba(255,255,255,0.1)" } },
                        React.createElement(
                          "div",
                          { style: { flex: 1, minWidth: 0 } },
                          React.createElement("div", { style: { fontSize: 14, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } }, it.name),
                          React.createElement("div", { style: { fontSize: 12, color: "#b8c2d3" } }, (it.meal ? it.meal + " \u00B7 " : "") + Math.round(it.calories) + " cal \u00B7 " + Math.round(it.protein) + "g protein"),
                        ),
                        React.createElement("button", { "aria-label": "Remove " + it.name, onClick: () => undoSessionItem(it.id), style: { width: 34, height: 34, borderRadius: 999, border: "none", background: "rgba(255,255,255,0.12)", color: "#fff", fontSize: 18, fontWeight: 800, cursor: "pointer", flexShrink: 0 } }, "\u00D7"),
                      ),
                    ),
                  ),
                React.createElement(
                  "div",
                  { style: { display: "flex", alignItems: "center", gap: 10, padding: "12px 12px 12px 18px" } },
                  React.createElement(
                    "button",
                    { onClick: () => setAddTrayOpen((o) => !o), "aria-expanded": addTrayOpen, style: { flex: 1, minWidth: 0, background: "none", border: "none", color: "#fff", textAlign: "left", cursor: "pointer", fontFamily: "inherit", padding: 0 } },
                    React.createElement("div", { style: { fontSize: 15, fontWeight: 800 } }, addSession.length + (addSession.length === 1 ? " item added " : " items added ") + (addTrayOpen ? "\u25BE" : "\u25B4")),
                    React.createElement("div", { style: { fontSize: 12, color: "#b8c2d3" } }, Math.round(addSession.reduce((a, x) => a + x.calories, 0)) + " cal \u00B7 " + Math.round(addSession.reduce((a, x) => a + x.protein, 0)) + "g protein \u00B7 add another or tap Done"),
                  ),
                  React.createElement("button", { onClick: () => { haptic("light"); setAddTrayOpen(false); if (foodSearchRef.current) foodSearchRef.current.focus(); }, style: { height: 44, padding: "0 14px", borderRadius: 14, border: "none", background: "rgba(255,255,255,0.14)", color: "#fff", fontWeight: 800, fontSize: 14, cursor: "pointer", fontFamily: "inherit", flexShrink: 0 } }, "+ More"),
                  React.createElement("button", { onClick: finishAdding, style: { height: 44, padding: "0 18px", borderRadius: 14, border: "none", background: "#ffc233", color: C.navy, fontWeight: 800, fontSize: 15, cursor: "pointer", fontFamily: "inherit", flexShrink: 0 } }, "Done"),
                ),
              ),
            React.createElement(
              "button",
              { onClick: startScanner, style: { width: "100%", height: 52, marginBottom: 14, borderRadius: 16, border: `2px solid ${C.text}`, background: C.card, color: C.text, fontWeight: 800, fontSize: 16, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 } },
              React.createElement(Icon, { name: "scan", size: 18, sw: 2.4 }),
              "Scan a barcode",
            ),
            showScanner &&
              React.createElement(
                "div",
                {
                  style: {
                    background: C.card,
                    borderRadius: 22,
                    border: "none",
                    padding: 16,
                    marginBottom: 14,
                    boxShadow: C.shadow,
                  },
                },
                React.createElement(
                  "div",
                  {
                    style: {
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 12,
                    },
                  },
                  React.createElement(
                    "div",
                    { style: { fontSize: 15, fontWeight: 800, color: C.text } },
                    "Scan Barcode",
                  ),
                  React.createElement(
                    "button",
                    {
                      onClick: stopScanner,
                      style: {
                        background: C.border,
                        border: "none",
                        color: C.textLight,
                        width: 32,
                        height: 32,
                        borderRadius: 99,
                        fontSize: 18,
                        cursor: "pointer",
                        fontFamily: "inherit",
                      },
                    },
                    "\xD7",
                  ),
                ),
                scannerLoading &&
                  React.createElement(
                    "div",
                    { style: { textAlign: "center", padding: "20px 0", color: C.textMid, fontSize: 14 } },
                    React.createElement("div", { style: { fontSize: 36, marginBottom: 8 } }, "\u23F3"),
                    "Looking up product...",
                  ),
                React.createElement(
                  "div",
                  {
                    style: {
                      position: "relative",
                      borderRadius: 12,
                      overflow: "hidden",
                      background: "#000",
                      marginBottom: 12,
                      display: scannerLoading ? "none" : "block",
                    },
                  },
                  React.createElement("video", {
                    ref: videoRef,
                    style: { width: "100%", height: 220, objectFit: "cover", display: "block" },
                    playsInline: true,
                    muted: true,
                  }),
                  React.createElement(
                    "div",
                    {
                      style: {
                        position: "absolute",
                        inset: 0,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        pointerEvents: "none",
                      },
                    },
                    React.createElement("div", {
                      style: {
                        width: "70%",
                        height: 80,
                        border: "2px solid rgba(255,255,255,0.8)",
                        borderRadius: 8,
                        boxShadow: "0 0 0 2000px rgba(0,0,0,0.4)",
                      },
                    }),
                  ),
                  React.createElement(
                    "div",
                    { style: { position: "absolute", bottom: 10, left: 0, right: 0, textAlign: "center" } },
                    React.createElement(
                      "span",
                      {
                        style: {
                          background: "rgba(0,0,0,0.6)",
                          color: "#fff",
                          fontSize: 12,
                          fontWeight: 700,
                          padding: "4px 12px",
                          borderRadius: 99,
                        },
                      },
                      "Point at barcode",
                    ),
                  ),
                ),
                React.createElement(
                  "div",
                  { style: { marginBottom: 10 } },
                  scannerError &&
                    React.createElement(
                      "div",
                      { style: { fontSize: 13, color: C.orange, fontWeight: 700, marginBottom: 8 } },
                      "\u26A0\uFE0F ",
                      scannerError,
                    ),
                  React.createElement(
                    "div",
                    { style: { fontSize: 13, color: C.textMid, fontWeight: 700, marginBottom: 6 } },
                    "Or enter barcode manually:",
                  ),
                  React.createElement(
                    "div",
                    { style: { display: "flex", gap: 8 } },
                    React.createElement("input", {
                      type: "number",
                      placeholder: "e.g. 049000006346",
                      id: "barcode-input",
                      onKeyDown: (e) => {
                        if (e.key === "Enter" && e.target.value) lookupBarcode(e.target.value);
                      },
                      style: { ...inputStyle, flex: 1, padding: "9px 12px", fontSize: 14 },
                    }),
                    React.createElement(
                      "button",
                      {
                        onClick: () => {
                          var _document$getElementB;
                          const v =
                            (_document$getElementB = document.getElementById("barcode-input")) === null ||
                            _document$getElementB === void 0
                              ? void 0
                              : _document$getElementB.value;
                          if (v) lookupBarcode(v);
                        },
                        style: {
                          padding: "9px 16px",
                          borderRadius: 10,
                          border: "none",
                          background: C.green,
                          color: "#fff",
                          fontWeight: 800,
                          fontSize: 14,
                          cursor: "pointer",
                          fontFamily: "inherit",
                        },
                      },
                      "Look up",
                    ),
                  ),
                ),
                React.createElement(
                  "div",
                  { style: { fontSize: 12, color: C.textLight, textAlign: "center" } },
                  "Powered by Open Food Facts \xB7 3M+ products",
                ),
              ),
            React.createElement(
              "div",
              { style: { marginBottom: 14 } },
              React.createElement(
                "div",
                { style: { display: "flex", gap: 8, marginBottom: 6 } },
                React.createElement(
                  "div",
                  { style: { position: "relative", flex: 1 } },
                  React.createElement(
                    "div",
                    {
                      style: {
                        position: "absolute",
                        left: 14,
                        top: "50%",
                        transform: "translateY(-50%)",
                        fontSize: 16,
                        pointerEvents: "none",
                      },
                    },
                    "\uD83D\uDD0D",
                  ),
                  React.createElement("input", {
                    ref: foodSearchRef,
                    placeholder: "Search food library...",
                    value: searchQuery,
                    onChange: (e) => {
                      setSearchQuery(e.target.value);
                      setShowPresets(true);
                      setFoodDBResults([]);
                    },
                    onFocus: () => setShowPresets(true),
                    onKeyDown: (e) => {
                      if (e.key === "Enter" && searchQuery.trim().length > 1) {
                        setShowPresets(false);
                        searchFoodDB(searchQuery);
                      }
                    },
                    style: {
                      ...inputStyle,
                      paddingLeft: 42,
                      paddingRight: 14,
                      background: C.card,
                      border: "none",
                      borderRadius: 22,
                      fontSize: 15,
                      width: "100%",
                    },
                  }),
                ),
                React.createElement(
                  "button",
                  {
                    onClick: () => {
                      setShowPresets(false);
                      searchFoodDB(searchQuery);
                    },
                    style: {
                      padding: "0 14px",
                      borderRadius: 12,
                      border: "none",
                      background: C.blue,
                      color: "#fff",
                      fontWeight: 800,
                      fontSize: 13,
                      cursor: "pointer",
                      fontFamily: "inherit",
                      flexShrink: 0,
                      whiteSpace: "nowrap",
                    },
                  },
                  "Web",
                ),
              ),
              React.createElement(
                "div",
                { style: { fontSize: 11, color: C.textLight, marginBottom: 4, paddingLeft: 4 } },
                "Search local library or tap ",
                React.createElement("strong", null, "Web"),
                " to search 3M+ products online",
              ),
              showPresets &&
                searchQuery &&
                filtered.length > 0 &&
                foodDBResults.length === 0 &&
                React.createElement(
                  "div",
                  {
                    style: {
                      background: C.card,
                      border: "none",
                      borderRadius: 22,
                      boxShadow: C.shadow,
                      overflow: "hidden",
                      animation: "slideDown 0.15s ease",
                    },
                  },
                  filtered
                    .slice(0, 7)
                    .map((p, i) =>
                      React.createElement(
                        "button",
                        {
                          key: p.name,
                          onClick: () => selectPreset(p),
                          style: {
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            width: "100%",
                            background: "none",
                            border: "none",
                            padding: "12px 16px",
                            textAlign: "left",
                            cursor: "pointer",
                            borderBottom:
                              i < Math.min(filtered.length, 7) - 1 ? `1px solid ${C.border}` : "none",
                            fontFamily: "inherit",
                          },
                        },
                        React.createElement(
                          "div",
                          null,
                          React.createElement(
                            "div",
                            { style: { fontWeight: 700, fontSize: 14, color: C.text } },
                            p.name,
                          ),
                          React.createElement(
                            "div",
                            { style: { fontSize: 12, color: C.textLight, marginTop: 2 } },
                            p.calories,
                            " cal \xB7 P ",
                            p.protein,
                            "g \xB7 C ",
                            p.carbs,
                            "g \xB7 F ",
                            p.fat,
                            "g",
                          ),
                        ),
                        React.createElement(
                          "span",
                          { style: { color: C.blue, fontSize: 23, fontWeight: 300 } },
                          "+",
                        ),
                      ),
                    ),
                ),
              scannerLoading &&
                React.createElement(
                  "div",
                  { style: { textAlign: "center", padding: "16px 0", color: C.textMid, fontSize: 14 } },
                  "Searching Open Food Facts...",
                ),
              scannerError &&
                foodDBResults.length === 0 &&
                !showScanner &&
                React.createElement(
                  "div",
                  { style: { fontSize: 13, color: C.orange, fontWeight: 700, padding: "8px 0" } },
                  "\u26A0\uFE0F ",
                  scannerError,
                ),
              foodDBResults.length > 0 &&
                React.createElement(
                  "div",
                  {
                    style: {
                      background: C.card,
                      border: "none",
                      borderRadius: 22,
                      overflow: "hidden",
                      animation: "slideDown 0.15s ease",
                    },
                  },
                  React.createElement(
                    "div",
                    {
                      style: {
                        padding: "8px 14px",
                        background: C.blueLight,
                        borderBottom: `1px solid ${C.border}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      },
                    },
                    React.createElement(
                      "span",
                      { style: { fontSize: 12, fontWeight: 800, color: C.blue } },
                      "\uD83C\uDF10 ",
                      foodDBResults.length,
                      " results from USDA + Open Food Facts",
                    ),
                    React.createElement(
                      "button",
                      {
                        onClick: () => setFoodDBResults([]),
                        style: {
                          background: "none",
                          border: "none",
                          color: C.textLight,
                          fontSize: 16,
                          cursor: "pointer",
                          fontFamily: "inherit",
                        },
                      },
                      "\xD7",
                    ),
                  ),
                  foodDBResults.map((p, i) =>
                    React.createElement(
                      "button",
                      {
                        key: i,
                        onClick: () => {
                          setForm((f) => ({
                            ...f,
                            name: p.name,
                            calories: p.cal,
                            protein: p.protein,
                            carbs: p.carbs,
                            fat: p.fat,
                          }));
                          setFoodDBResults([]);
                          setSearchQuery("");
                          showToast(`Loaded: ${p.name.slice(0, 30)}`);
                          haptic("success");
                        },
                        style: {
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          width: "100%",
                          background: "none",
                          border: "none",
                          padding: "12px 16px",
                          textAlign: "left",
                          cursor: "pointer",
                          borderBottom: i < foodDBResults.length - 1 ? `1px solid ${C.border}` : "none",
                          fontFamily: "inherit",
                        },
                      },
                      React.createElement(
                        "div",
                        { style: { flex: 1, minWidth: 0 } },
                        React.createElement(
                          "div",
                          { style: { display: "flex", alignItems: "center", gap: 6, marginBottom: 2 } },
                          React.createElement(
                            "span",
                            {
                              style: {
                                fontWeight: 700,
                                fontSize: 13,
                                color: C.text,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              },
                            },
                            p.name,
                          ),
                          React.createElement(
                            "span",
                            {
                              style: {
                                fontSize: 10,
                                fontWeight: 800,
                                color: p.source === "USDA" ? "#1565c0" : C.green,
                                background: p.source === "USDA" ? "#e3f2fd" : C.greenLight,
                                padding: "1px 6px",
                                borderRadius: 99,
                                flexShrink: 0,
                              },
                            },
                            p.source,
                          ),
                        ),
                        React.createElement(
                          "div",
                          { style: { fontSize: 11, color: C.textLight } },
                          p.cal,
                          " cal \xB7 P ",
                          p.protein,
                          "g \xB7 C ",
                          p.carbs,
                          "g \xB7 F ",
                          p.fat,
                          "g \xB7 ",
                          p.serving,
                        ),
                      ),
                      React.createElement(
                        "span",
                        { style: { color: C.blue, fontSize: 23, fontWeight: 300, marginLeft: 8 } },
                        "+",
                      ),
                    ),
                  ),
                ),
            ),
            React.createElement(
              "div",
              {
                style: {
                  display: "flex",
                  background: C.border,
                  borderRadius: 12,
                  padding: 3,
                  marginBottom: 14,
                },
              },
              [
                ["servings", "By Servings"],
                ["weight", "By Weight ⚖️"],
              ].map(([mode, label]) =>
                React.createElement(
                  "button",
                  {
                    key: mode,
                    onClick: () => setWeightMode(mode === "weight"),
                    style: {
                      flex: 1,
                      padding: "9px",
                      borderRadius: 10,
                      fontSize: 13,
                      fontWeight: 800,
                      border: "none",
                      cursor: "pointer",
                      transition: "all 0.2s",
                      fontFamily: "inherit",
                      background: (mode === "weight") === weightMode ? C.card : "transparent",
                      color: (mode === "weight") === weightMode ? C.blue : C.textLight,
                      boxShadow: (mode === "weight") === weightMode ? "0 2px 8px rgba(0,0,0,0.1)" : "none",
                    },
                  },
                  label,
                ),
              ),
            ),
            React.createElement(
              "div",
              {
                style: {
                  background: C.card,
                  borderRadius: 22,
                  border: "none",
                  padding: 18,
                  boxShadow: C.shadow,
                },
              },
              React.createElement(
                "div",
                { style: { marginBottom: 14 } },
                React.createElement(
                  "label",
                  {
                    style: {
                      fontSize: 12,
                      color: C.textMid,
                      display: "block",
                      marginBottom: 6,
                      fontWeight: 700,
                    },
                  },
                  "Food Name *",
                ),
                React.createElement("input", {
                  value: form.name,
                  onChange: (e) => setForm((f) => ({ ...f, name: e.target.value })),
                  placeholder: "e.g. Flank Steak",
                  style: inputStyle,
                }),
              ),
              weightMode
                ? React.createElement(
                    React.Fragment,
                    null,
                    React.createElement(
                      "div",
                      { style: { marginBottom: 14 } },
                      React.createElement(
                        "label",
                        {
                          style: {
                            fontSize: 12,
                            color: C.textMid,
                            display: "block",
                            marginBottom: 6,
                            fontWeight: 700,
                          },
                        },
                        "Amount *",
                      ),
                      React.createElement(
                        "div",
                        { style: { display: "flex", gap: 8 } },
                        React.createElement("input", {
                          type: "number",
                          min: "0",
                          placeholder: "e.g. 250",
                          value: weightAmount,
                          onChange: (e) => setWeightAmount(e.target.value),
                          style: { ...inputStyle, flex: 1 },
                        }),
                        React.createElement(
                          "div",
                          {
                            style: {
                              display: "flex",
                              background: C.border,
                              borderRadius: 12,
                              overflow: "hidden",
                              flexShrink: 0,
                            },
                          },
                          ["g", "oz"].map((u) =>
                            React.createElement(
                              "button",
                              {
                                key: u,
                                onClick: () => setWeightUnit(u),
                                style: {
                                  padding: "11px 16px",
                                  border: "none",
                                  cursor: "pointer",
                                  fontSize: 13,
                                  fontWeight: 800,
                                  transition: "all 0.15s",
                                  fontFamily: "inherit",
                                  background: weightUnit === u ? C.blue : "transparent",
                                  color: weightUnit === u ? "#fff" : C.textMid,
                                },
                              },
                              u,
                            ),
                          ),
                        ),
                      ),
                      weightAmount &&
                        React.createElement(
                          "div",
                          { style: { fontSize: 11, color: C.textLight, marginTop: 5, fontWeight: 600 } },
                          "= ",
                          weightUnit === "oz"
                            ? `${(parseFloat(weightAmount) * 28.3495).toFixed(1)}g`
                            : `${(parseFloat(weightAmount) / 28.3495).toFixed(2)}oz`,
                        ),
                    ),
                    React.createElement(
                      "div",
                      { style: { background: C.blueLight, borderRadius: 12, padding: 14, marginBottom: 14 } },
                      React.createElement(
                        "div",
                        { style: { fontSize: 12, color: C.blue, fontWeight: 800, marginBottom: 10 } },
                        "Nutrition per 100g (from label)",
                      ),
                      React.createElement(
                        "div",
                        { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 } },
                        [
                          { key: "calories", label: "Calories *", color: C.blue },
                          { key: "protein", label: "Protein (g)", color: C.green },
                          { key: "carbs", label: "Carbs (g)", color: C.orange },
                          { key: "fat", label: "Fat (g)", color: C.purple },
                        ].map((f) =>
                          React.createElement(
                            "div",
                            { key: f.key },
                            React.createElement(
                              "label",
                              {
                                style: {
                                  fontSize: 11,
                                  color: f.color,
                                  display: "block",
                                  marginBottom: 5,
                                  fontWeight: 700,
                                },
                              },
                              f.label,
                            ),
                            React.createElement("input", {
                              type: "number",
                              min: "0",
                              placeholder: "0",
                              value: per100[f.key],
                              onChange: (e) => setPer100((p) => ({ ...p, [f.key]: e.target.value })),
                              style: inputStyle,
                            }),
                          ),
                        ),
                      ),
                    ),
                    weightAmount &&
                      per100.calories &&
                      (() => {
                        const grams =
                          weightUnit === "oz" ? parseFloat(weightAmount) * 28.3495 : parseFloat(weightAmount);
                        const ratio = grams / 100;
                        return React.createElement(
                          "div",
                          {
                            style: {
                              background: C.greenLight,
                              border: `1px solid ${C.green}30`,
                              borderRadius: 12,
                              padding: 12,
                              marginBottom: 14,
                            },
                          },
                          React.createElement(
                            "div",
                            { style: { fontSize: 11, color: C.green, fontWeight: 800, marginBottom: 6 } },
                            "Calculated for ",
                            parseFloat(weightAmount),
                            weightUnit,
                          ),
                          React.createElement(
                            "div",
                            { style: { display: "flex", gap: 14, flexWrap: "wrap" } },
                            React.createElement(
                              "span",
                              { style: { fontSize: 14, fontWeight: 800, color: C.blue } },
                              Math.round((parseFloat(per100.calories) || 0) * ratio),
                              " cal",
                            ),
                            React.createElement(
                              "span",
                              { style: { fontSize: 13, color: C.textMid } },
                              "P ",
                              Math.round((parseFloat(per100.protein) || 0) * ratio),
                              "g",
                            ),
                            React.createElement(
                              "span",
                              { style: { fontSize: 13, color: C.textMid } },
                              "C ",
                              Math.round((parseFloat(per100.carbs) || 0) * ratio),
                              "g",
                            ),
                            React.createElement(
                              "span",
                              { style: { fontSize: 13, color: C.textMid } },
                              "F ",
                              Math.round((parseFloat(per100.fat) || 0) * ratio),
                              "g",
                            ),
                          ),
                        );
                      })(),
                  )
                : React.createElement(
                    React.Fragment,
                    null,
                    React.createElement(
                      "div",
                      {
                        style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 },
                      },
                      [
                        { key: "calories", label: "Calories *" },
                        { key: "qty", label: "Servings" },
                      ].map((f) =>
                        React.createElement(
                          "div",
                          { key: f.key },
                          React.createElement(
                            "label",
                            {
                              style: {
                                fontSize: 12,
                                color: C.textMid,
                                display: "block",
                                marginBottom: 6,
                                fontWeight: 700,
                              },
                            },
                            f.label,
                          ),
                          React.createElement("input", {
                            type: "number",
                            min: "0",
                            placeholder: f.key === "qty" ? "1" : "200",
                            value: form[f.key],
                            onChange: (e) => setForm((fv) => ({ ...fv, [f.key]: e.target.value })),
                            style: inputStyle,
                          }),
                        ),
                      ),
                    ),
                    React.createElement(
                      "div",
                      {
                        style: {
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr 1fr",
                          gap: 10,
                          marginBottom: 14,
                        },
                      },
                      [
                        { key: "protein", label: "Protein (g)", color: C.green },
                        { key: "carbs", label: "Carbs (g)", color: C.orange },
                        { key: "fat", label: "Fat (g)", color: C.purple },
                      ].map((f) =>
                        React.createElement(
                          "div",
                          { key: f.key },
                          React.createElement(
                            "label",
                            {
                              style: {
                                fontSize: 12,
                                color: f.color,
                                display: "block",
                                marginBottom: 6,
                                fontWeight: 700,
                              },
                            },
                            f.label,
                          ),
                          React.createElement("input", {
                            type: "number",
                            min: "0",
                            placeholder: "0",
                            value: form[f.key],
                            onChange: (e) => setForm((fv) => ({ ...fv, [f.key]: e.target.value })),
                            style: inputStyle,
                          }),
                        ),
                      ),
                    ),
                    form.calories &&
                      React.createElement(
                        "div",
                        {
                          style: {
                            background: C.blueLight,
                            borderRadius: 10,
                            padding: "10px 14px",
                            marginBottom: 14,
                            display: "flex",
                            gap: 14,
                            flexWrap: "wrap",
                          },
                        },
                        React.createElement(
                          "span",
                          { style: { fontSize: 14, fontWeight: 800, color: C.blue } },
                          Math.round(parseFloat(form.calories || 0) * parseFloat(form.qty || 1)),
                          " cal",
                        ),
                        React.createElement(
                          "span",
                          { style: { fontSize: 13, color: C.textMid } },
                          "P ",
                          Math.round(parseFloat(form.protein || 0) * parseFloat(form.qty || 1)),
                          "g",
                        ),
                        React.createElement(
                          "span",
                          { style: { fontSize: 13, color: C.textMid } },
                          "C ",
                          Math.round(parseFloat(form.carbs || 0) * parseFloat(form.qty || 1)),
                          "g",
                        ),
                        React.createElement(
                          "span",
                          { style: { fontSize: 13, color: C.textMid } },
                          "F ",
                          Math.round(parseFloat(form.fat || 0) * parseFloat(form.qty || 1)),
                          "g",
                        ),
                      ),
                  ),
              React.createElement(
                "div",
                { style: { marginBottom: 16 } },
                React.createElement(
                  "label",
                  {
                    style: {
                      fontSize: 12,
                      color: C.textMid,
                      display: "block",
                      marginBottom: 8,
                      fontWeight: 700,
                    },
                  },
                  "Add to Meal",
                ),
                React.createElement(
                  "div",
                  { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 8 } },
                  MEAL_TYPES.map((m) =>
                    React.createElement(
                      "button",
                      {
                        key: m,
                        onClick: () => setForm((f) => ({ ...f, meal: m })),
                        style: {
                          padding: "8px 4px",
                          borderRadius: 10,
                          fontSize: 11,
                          fontWeight: 800,
                          cursor: "pointer",
                          transition: "all 0.15s",
                          fontFamily: "inherit",
                          border: form.meal === m ? `2px solid ${C.blue}` : `2px solid ${C.border}`,
                          background: form.meal === m ? C.blueLight : C.bg,
                          color: form.meal === m ? C.blue : C.textLight,
                        },
                      },
                      React.createElement("div", { style: { fontSize: 16, marginBottom: 2 } }, MEAL_ICONS[m]),
                      m,
                    ),
                  ),
                ),
              ),
              React.createElement(
                "button",
                {
                  onClick: addEntry,
                  disabled: weightMode
                    ? !form.name || !weightAmount || !per100.calories
                    : !form.name || !form.calories,
                  style: {
                    width: "100%",
                    padding: "14px",
                    borderRadius: 12,
                    border: "none",
                    fontFamily: "inherit",
                    background: (
                      weightMode ? form.name && weightAmount && per100.calories : form.name && form.calories
                    )
                      ? C.blue
                      : C.border,
                    color: (
                      weightMode ? form.name && weightAmount && per100.calories : form.name && form.calories
                    )
                      ? "#fff"
                      : C.textLight,
                    fontWeight: 800,
                    fontSize: 16,
                    cursor: "pointer",
                    transition: "all 0.2s",
                  },
                },
                "+ Add to ",
                form.meal,
              ),
            ),
            React.createElement(
              "div",
              { style: { marginTop: 20 } },
              React.createElement(
                "button",
                {
                  onClick: () => setShowCustomFoodForm((p) => !p),
                  style: {
                    width: "100%",
                    padding: "12px",
                    borderRadius: 12,
                    border: `1.5px dashed ${C.border}`,
                    background: "transparent",
                    color: C.textMid,
                    fontWeight: 700,
                    fontSize: 13,
                    cursor: "pointer",
                    fontFamily: "inherit",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                  },
                },
                React.createElement("span", null, "\uD83C\uDF7D\uFE0F"),
                " ",
                showCustomFoodForm ? "Cancel" : "Create Custom Food",
              ),
              showCustomFoodForm &&
                React.createElement(
                  "div",
                  {
                    style: {
                      background: C.card,
                      borderRadius: 22,
                      border: "none",
                      padding: 16,
                      marginTop: 10,
                    },
                  },
                  React.createElement(
                    "div",
                    { style: { fontSize: 14, fontWeight: 800, color: C.text, marginBottom: 12 } },
                    "New Custom Food",
                  ),
                  React.createElement("input", {
                    placeholder: "Food name (e.g. My Protein Shake)",
                    value: customFoodForm.name,
                    onChange: (e) => setCustomFoodForm((f) => ({ ...f, name: e.target.value })),
                    style: { ...inputStyle, marginBottom: 10 },
                  }),
                  React.createElement("input", {
                    placeholder: "Serving size (e.g. 1 scoop, 8oz)",
                    value: customFoodForm.serving,
                    onChange: (e) => setCustomFoodForm((f) => ({ ...f, serving: e.target.value })),
                    style: { ...inputStyle, marginBottom: 10 },
                  }),
                  React.createElement(
                    "div",
                    { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 } },
                    [
                      ["calories", "Calories", "kcal"],
                      ["protein", "Protein", "g"],
                      ["carbs", "Carbs", "g"],
                      ["fat", "Fat", "g"],
                    ].map(([k, label, unit]) =>
                      React.createElement(
                        "div",
                        { key: k },
                        React.createElement(
                          "label",
                          {
                            style: {
                              fontSize: 11,
                              color: C.textLight,
                              fontWeight: 700,
                              display: "block",
                              marginBottom: 4,
                            },
                          },
                          label,
                          " (",
                          unit,
                          ")",
                        ),
                        React.createElement("input", {
                          type: "number",
                          placeholder: "0",
                          value: customFoodForm[k],
                          onChange: (e) => setCustomFoodForm((f) => ({ ...f, [k]: e.target.value })),
                          style: { ...inputStyle, padding: "9px 12px" },
                        }),
                      ),
                    ),
                  ),
                  React.createElement(
                    "button",
                    {
                      onClick: saveCustomFood,
                      style: {
                        width: "100%",
                        padding: "12px",
                        borderRadius: 12,
                        border: "none",
                        background: customFoodForm.name && customFoodForm.calories ? C.green : C.border,
                        color: customFoodForm.name && customFoodForm.calories ? "#fff" : C.textLight,
                        fontWeight: 800,
                        fontSize: 14,
                        cursor: "pointer",
                        fontFamily: "inherit",
                      },
                    },
                    "Save to My Foods",
                  ),
                ),
              customFoods.length > 0 &&
                React.createElement(
                  "div",
                  { style: { marginTop: 12 } },
                  React.createElement(
                    "div",
                    { style: { fontSize: 13, fontWeight: 800, color: C.text, marginBottom: 8 } },
                    "My Custom Foods",
                  ),
                  customFoods.map((f) =>
                    React.createElement(
                      "div",
                      {
                        key: f.name,
                        style: {
                          background: C.card,
                          borderRadius: 12,
                          border: `1px solid ${C.border}`,
                          padding: "10px 14px",
                          marginBottom: 6,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                        },
                      },
                      React.createElement(
                        "div",
                        null,
                        React.createElement(
                          "div",
                          { style: { fontSize: 13, fontWeight: 800, color: C.text } },
                          f.name,
                        ),
                        React.createElement(
                          "div",
                          { style: { fontSize: 11, color: C.textLight } },
                          f.calories,
                          "cal \xB7 P",
                          f.protein,
                          "g \xB7 C",
                          f.carbs,
                          "g \xB7 F",
                          f.fat,
                          "g",
                        ),
                      ),
                      React.createElement(
                        "div",
                        { style: { display: "flex", gap: 6 } },
                        React.createElement(
                          "button",
                          {
                            onClick: () => selectPreset(f),
                            style: {
                              padding: "7px 10px",
                              borderRadius: 8,
                              border: "none",
                              background: C.blueLight,
                              color: C.blue,
                              fontWeight: 800,
                              fontSize: 12,
                              cursor: "pointer",
                              fontFamily: "inherit",
                            },
                          },
                          "Use",
                        ),
                        React.createElement(
                          "button",
                          {
                            onClick: () => deleteCustomFood(f.name),
                            style: {
                              padding: "7px 10px",
                              borderRadius: 8,
                              border: `1px solid ${C.border}`,
                              background: "transparent",
                              color: C.textLight,
                              fontWeight: 700,
                              fontSize: 12,
                              cursor: "pointer",
                              fontFamily: "inherit",
                            },
                          },
                          "\u2715",
                        ),
                      ),
                    ),
                  ),
                ),
            ),
          ),
        tab === "workout" &&
          (() => {
            const CARDIO_TYPES = Object.keys(CARDIO_META);
            const EXERCISES = {
              "Cardio 🏃": CARDIO_TYPES,
              Chest: [
                "Bench Press",
                "Incline Bench Press",
                "Decline Bench Press",
                "Dumbbell Fly",
                "Cable Fly",
                "Push Up",
                "Chest Dip",
                "Landmine Press",
              ],
              "Chest - Dumbbell": [
                "DB Flat Press",
                "DB Incline Press",
                "DB Decline Press",
                "DB Fly",
                "DB Incline Fly",
                "DB Pullover",
                "Single Arm DB Press",
                "Squeeze Press",
                "Floor Press",
              ],
              Back: [
                "Deadlift",
                "Pull Up",
                "Lat Pulldown",
                "Bent Over Row",
                "Seated Row",
                "T-Bar Row",
                "Single Arm Row",
                "Face Pull",
                "Shrug",
              ],
              Shoulders: [
                "Overhead Press",
                "DB Shoulder Press",
                "Lateral Raise",
                "Front Raise",
                "Rear Delt Fly",
                "Arnold Press",
                "Upright Row",
              ],
              "Shoulders - Dumbbell": [
                "DB Overhead Press",
                "DB Arnold Press",
                "DB Lateral Raise",
                "DB Front Raise",
                "DB Rear Delt Fly",
                "DB Upright Row",
                "Single Arm DB Press",
                "DB Shrug",
                "W-Raise",
                "Y-Raise",
                "T-Raise",
                "DB Cuban Press",
                "Bent Over Lateral Raise",
                "Seated DB Press",
              ],
              Biceps: [
                "Barbell Curl",
                "Dumbbell Curl",
                "Hammer Curl",
                "Preacher Curl",
                "Cable Curl",
                "Concentration Curl",
                "Spider Curl",
              ],
              Triceps: [
                "Tricep Pushdown",
                "Skull Crusher",
                "Overhead Tricep Extension",
                "Dip",
                "Close Grip Bench",
                "Diamond Push Up",
                "Kickback",
              ],
              Legs: [
                "Squat",
                "Romanian Deadlift",
                "Leg Press",
                "Leg Curl",
                "Leg Extension",
                "Lunge",
                "Bulgarian Split Squat",
                "Hip Thrust",
                "Calf Raise",
                "Hack Squat",
                "Goblet Squat",
              ],
              "Legs - Dumbbell": [
                "DB Goblet Squat",
                "DB Romanian Deadlift",
                "DB Sumo Deadlift",
                "DB Lunge",
                "DB Reverse Lunge",
                "DB Walking Lunge",
                "DB Bulgarian Split Squat",
                "DB Step Up",
                "DB Hip Thrust",
                "DB Stiff Leg Deadlift",
                "DB Lateral Lunge",
                "DB Calf Raise",
                "DB Good Morning",
                "DB Curtsy Lunge",
                "Single Leg DB RDL",
              ],
              Core: [
                "Plank",
                "Crunch",
                "Hanging Leg Raise",
                "Cable Crunch",
                "Ab Rollout",
                "Russian Twist",
                "Bicycle Crunch",
                "Dead Bug",
                "Side Plank",
              ],
              "Full Body": [
                "Clean",
                "Snatch",
                "Thruster",
                "Farmer Carry",
                "Battle Ropes",
                "Kettlebell Swing",
                "Turkish Get Up",
                "Box Jump",
                "Burpee",
              ],
              TRX: [
                "TRX Push Up",
                "TRX Chest Press",
                "TRX Chest Fly",
                "TRX Row",
                "TRX High Row",
                "TRX Low Row",
                "TRX Rear Delt Fly",
                "TRX Y-Fly",
                "TRX Bicep Curl",
                "TRX Tricep Extension",
                "TRX Squat",
                "TRX Single Leg Squat",
                "TRX Lunge",
                "TRX Hip Press",
                "TRX Hamstring Curl",
                "TRX Plank",
                "TRX Pike",
                "TRX Knee Tuck",
                "TRX Mountain Climber",
                "TRX Crunch",
                "TRX Burpee",
                "TRX Jump Squat",
                "TRX Power Pull",
              ],
              "Bodyweight Upper": [
                "Push Up",
                "Wide Push Up",
                "Diamond Push Up",
                "Decline Push Up",
                "Incline Push Up",
                "Archer Push Up",
                "Pike Push Up",
                "Pull Up",
                "Chin Up",
                "Neutral Grip Pull Up",
                "Commando Pull Up",
                "Negative Pull Up",
                "Dip",
                "Ring Dip",
                "Tricep Dip",
                "Chair Dip",
                "Inverted Row",
                "Australian Pull Up",
                "Handstand Push Up",
                "Pike Hold",
              ],
              "Bodyweight Lower": [
                "Bodyweight Squat",
                "Jump Squat",
                "Pistol Squat",
                "Reverse Lunge",
                "Forward Lunge",
                "Walking Lunge",
                "Jump Lunge",
                "Lateral Lunge",
                "Glute Bridge",
                "Single Leg Glute Bridge",
                "Frog Pump",
                "Step Up",
                "Box Jump",
                "Broad Jump",
                "Single Leg Deadlift",
                "Wall Sit",
                "Calf Raise",
                "Donkey Kick",
                "Fire Hydrant",
              ],
              "Bodyweight Core": [
                "Plank",
                "Side Plank",
                "Hollow Body Hold",
                "Superman Hold",
                "Crunch",
                "Bicycle Crunch",
                "Reverse Crunch",
                "V-Up",
                "Leg Raise",
                "Flutter Kick",
                "Dead Bug",
                "Bird Dog",
                "Mountain Climber",
                "Ab Rollout",
                "Dragon Flag",
                "L-Sit Hold",
                "Russian Twist",
              ],
              "Bodyweight Full Body": [
                "Burpee",
                "Burpee Pull Up",
                "Half Burpee",
                "Bear Crawl",
                "Crab Walk",
                "Inchworm",
                "Walkout",
                "Box Jump",
                "Tuck Jump",
                "Star Jump",
                "Turkish Get Up",
                "High Knees",
                "Butt Kicks",
              ],
              Boxing: [
                "Jab",
                "Cross",
                "Hook",
                "Uppercut",
                "1-2",
                "1-2-3",
                "1-2-3-2",
                "Body Jab",
                "Body Cross",
                "Body Hook",
                "Overhand Right",
                "Slip Left",
                "Slip Right",
                "Roll Under",
                "Bob and Weave",
                "Shadowboxing",
                "Heavy Bag",
                "Speed Bag",
                "Double End Bag",
                "Mitts",
                "Sparring",
                "Footwork Drills",
              ],
              "Animal Flow": [
                "Beast Hold",
                "Beast Reach",
                "Beast to Crab",
                "Crab Hold",
                "Crab Reach",
                "Ape Hold",
                "Ape Reach",
                "Ape to Squat",
                "Loaded Beast",
                "Loaded Crab",
                "Scorpion Reach",
                "Front Kick Through",
                "Side Kick Through",
                "Under Switch",
                "Traveling Beast",
                "Traveling Crab",
                "Forward Underswitches",
                "Lateral Underswitches",
                "Front Sweep",
                "Back Sweep",
                "Frog Squat",
                "Deep Squat Hold",
                "Spine Wave",
                "Free Flow",
              ],
              Mobility: [
                "Hip Flexor Stretch",
                "Pigeon Pose",
                "Figure Four Stretch",
                "Butterfly Stretch",
                "Worlds Greatest Stretch",
                "Thoracic Rotation",
                "Cat-Cow",
                "Childs Pose",
                "Downward Dog",
                "Lizard Pose",
                "Couch Stretch",
                "Quad Stretch",
                "90/90 Hip Stretch",
                "Ankle Circles",
                "Wrist Circles",
              ],
            };
            const allExercises = Object.values(EXERCISES).flat();
            const allWorkoutDays = Object.values(workouts).flat();
            const prs = {};
            allWorkoutDays.forEach((w) => {
              if (w.type === "workout" || w.type === "lifting") {
                (w.exercises || [])
                  .filter((e) => !e.isCardio)
                  .forEach((ex) => {
                    ex.sets.forEach((s) => {
                      if (s.weight && s.reps) {
                        const vol = parseFloat(s.weight) * parseFloat(s.reps);
                        if (!prs[ex.name] || vol > prs[ex.name].vol)
                          prs[ex.name] = { weight: s.weight, reps: s.reps, vol, date: w.date };
                      }
                    });
                  });
              }
            });
            const dayWorkouts = workouts[workoutDate] || [];
            const weekDays = Array.from({ length: 7 }, (_, i) => {
              const d = new Date();
              d.setDate(d.getDate() - i);
              return dateKey(d);
            }).reverse();
            const saveWorkout = (w) => {
              setWorkouts((prev) => {
                const dk = w.date || workoutDate;
                const day = prev[dk] || [];
                const idx = day.findIndex((x) => x.id === w.id);
                return { ...prev, [dk]: idx >= 0 ? day.map((x, i) => (i === idx ? w : x)) : [...day, w] };
              });
            };
            const deleteWorkout = (id) => {
              setWorkouts((prev) => ({
                ...prev,
                [workoutDate]: (prev[workoutDate] || []).filter((w) => w.id !== id),
              }));
              if (activeWorkout && activeWorkout.id === id) setActiveWorkout(null);
            };
            const startLifting = (routine) => {
              setActiveWorkout({
                id: Date.now(),
                type: "workout",
                date: workoutDate,
                name: routine ? routine.name : "Workout",
                exercises: routine
                  ? routine.exercises.map((e) => ({ name: e, sets: [{ weight: "", reps: "", done: false }] }))
                  : [],
                startTime: Date.now(),
                endTime: null,
                notes: "",
              });
              setWorkoutTab("active");
            };
            const editExistingWorkout = (w) => {
              setActiveWorkout({ ...w, editing: true });
              setWorkoutTab("active");
            };
            const addExerciseToActive = (name) => {
              if (CARDIO_META[name]) {
                setCardioForm((f) => ({ ...f, type: name }));
                setShowExercisePicker(false);
                setExerciseSearch("");
                setShowCardioForm(true);
                return;
              }
              setActiveWorkout({
                ...activeWorkout,
                exercises: [
                  ...activeWorkout.exercises,
                  { name, sets: [{ weight: "", reps: "", done: false }] },
                ],
              });
              setShowExercisePicker(false);
              setExerciseSearch("");
            };
            const addSingleExercise = (name) => {
              if (CARDIO_META[name]) {
                setCardioForm((f) => ({ ...f, type: name }));
                setShowCardioForm(true);
                setWorkoutTab(activeWorkout ? "active" : "log");
                setExerciseSearch("");
                return;
              }
              const existing = (workouts[workoutDate] || []).find((w) => w.type === "workout" && !w.endTime);
              if (existing)
                setActiveWorkout({
                  ...existing,
                  exercises: [...existing.exercises, { name, sets: [{ weight: "", reps: "", done: false }] }],
                });
              else
                setActiveWorkout({
                  id: Date.now(),
                  type: "workout",
                  date: workoutDate,
                  name: "Workout",
                  exercises: [{ name, sets: [{ weight: "", reps: "", done: false }] }],
                  startTime: Date.now(),
                  endTime: null,
                  notes: "",
                });
              setWorkoutTab("active");
              setExerciseSearch("");
            };
            const updateSet = (ei, si, f, v) =>
              setActiveWorkout((aw) => ({
                ...aw,
                exercises: aw.exercises.map((ex, i) =>
                  i !== ei ? ex : { ...ex, sets: ex.sets.map((s, j) => (j !== si ? s : { ...s, [f]: v })) },
                ),
              }));
            const addSet = (ei) => {
              const prev = activeWorkout.exercises[ei].sets;
              const last = prev[prev.length - 1];
              setActiveWorkout({
                ...activeWorkout,
                exercises: activeWorkout.exercises.map((ex, i) =>
                  i !== ei
                    ? ex
                    : { ...ex, sets: [...ex.sets, { weight: last.weight, reps: last.reps, done: false }] },
                ),
              });
            };
            const removeSet = (ei, si) =>
              setActiveWorkout({
                ...activeWorkout,
                exercises: activeWorkout.exercises.map((ex, i) =>
                  i !== ei ? ex : { ...ex, sets: ex.sets.filter((_, j) => j !== si) },
                ),
              });
            const removeExercise = (ei) =>
              setActiveWorkout({
                ...activeWorkout,
                exercises: activeWorkout.exercises.filter((_, i) => i !== ei),
              });
            const renameExercise = (ei, n) =>
              setActiveWorkout({
                ...activeWorkout,
                exercises: activeWorkout.exercises.map((ex, i) => (i !== ei ? ex : { ...ex, name: n })),
              });
            const finishWorkout = () => {
              const workout = {
                ...activeWorkout,
                endTime: activeWorkout.editing ? activeWorkout.endTime : Date.now(),
                editing: false,
              };
              saveWorkout(workout);
              if (!activeWorkout.editing && notifPermission === "granted") {
                (workout.exercises || [])
                  .filter((e) => !e.isCardio)
                  .forEach((ex) => {
                    const bestSet = ex.sets
                      .filter((s) => s.done && s.weight && s.reps)
                      .reduce(
                        (best, s) => {
                          const vol = parseFloat(s.weight) * parseInt(s.reps);
                          return vol > best.vol ? { vol, weight: s.weight, reps: s.reps } : best;
                        },
                        { vol: 0 },
                      );
                    if (bestSet.vol > 0) {
                      const existingPR = prs[ex.name];
                      if (!existingPR || bestSet.vol > existingPR.vol) {
                        const notifKey = ex.name + "-" + Date.now();
                        if (!prNotified[ex.name] || prNotified[ex.name] < bestSet.vol) {
                          fireNotif(
                            "New PR: " + ex.name,
                            `${bestSet.weight}lbs × ${bestSet.reps} reps — personal best! 💪`,
                            "pr-" + ex.name,
                          );
                          const updated = { ...prNotified, [ex.name]: bestSet.vol };
                          setPrNotified(updated);
                          localStorage.setItem("mt-pr-notified", JSON.stringify(updated));
                        }
                      }
                    }
                  });
              }
              setActiveWorkout(null);
              setWorkoutTab("log");
              showToast(activeWorkout.editing ? "Workout updated! ✏️" : "Workout saved! 💪");
              haptic("success");
            };
            const logCardio = () => {
              if (!cardioForm.duration) return;
              if (editingCardio) {
                saveWorkout({ ...editingCardio, ...cardioForm });
                setEditingCardio(null);
                showToast("Cardio updated!");
              } else if (activeWorkout) {
                setActiveWorkout((prev) => ({
                  ...prev,
                  exercises: [
                    ...prev.exercises,
                    {
                      name: cardioForm.type,
                      isCardio: true,
                      cardioData: { ...cardioForm },
                      sets: [{ done: true }],
                    },
                  ],
                }));
                showToast(cardioForm.type + " added! 🏃");
              } else {
                setWorkouts((prev) => ({
                  ...prev,
                  [workoutDate]: [
                    ...(prev[workoutDate] || []),
                    {
                      id: Date.now(),
                      type: "cardio",
                      cardioType: cardioForm.type,
                      name: cardioForm.type,
                      date: workoutDate,
                      ...cardioForm,
                    },
                  ],
                }));
                showToast(cardioForm.type + " logged! 🏃");
              }
              setCardioForm({ type: "Running", duration: "", distance: "", calories: "", notes: "" });
              setShowCardioForm(false);
            };
            const saveRoutine = () => {
              if (!routineDraft.name || !routineDraft.exercises.length) return;
              setRoutines((prev) => [...prev, { ...routineDraft, id: Date.now() }]);
              setRoutineDraft({ name: "", exercises: [] });
              setShowRoutineBuilder(false);
              showToast("Routine saved!");
            };
            const deleteRoutine = (id) => setRoutines((prev) => prev.filter((r) => r.id !== id));
            const inputS = { ...inputStyle, padding: "9px 12px", fontSize: 16 };
            const renderCardioForm = () => {
              const meta = CARDIO_META[cardioForm.type];
              if (!cardioForm.type)
                return React.createElement(
                  "div",
                  {
                    style: {
                      background: C.card,
                      borderRadius: 16,
                      border: "1px solid " + C.border,
                      padding: 16,
                      marginBottom: 14,
                    },
                  },
                  React.createElement(
                    "div",
                    { style: { fontSize: 15, fontWeight: 800, color: C.text, marginBottom: 10 } },
                    "Select Activity Type",
                  ),
                  React.createElement(
                    "div",
                    { style: { display: "flex", flexWrap: "wrap", gap: 6 } },
                    CARDIO_TYPES.map((t) =>
                      React.createElement(
                        "button",
                        {
                          key: t,
                          onClick: () => setCardioForm((f) => ({ ...f, type: t })),
                          style: {
                            padding: "9px 14px",
                            borderRadius: 99,
                            border: "2px solid " + C.border,
                            background: C.bg,
                            color: C.textMid,
                            fontWeight: 700,
                            fontSize: 14,
                            cursor: "pointer",
                            fontFamily: "inherit",
                          },
                        },
                        CARDIO_META[t].icon,
                        " ",
                        t,
                      ),
                    ),
                  ),
                );
              const fLabels = {
                duration: "Duration (min)",
                distance: meta.distLabel || "Distance (mi)",
                calories: "Calories",
              };
              const fPlaceholders = {
                duration: "30",
                distance: meta.distPlaceholder || "3.1",
                calories: "300",
              };
              const xLabels = {
                speed: "Speed (mph)",
                incline: "Incline (%)",
                watts: "Avg Watts",
                elevation: "Elevation (ft)",
                split: "Split (/500m)",
                spm: "Avg SPM",
                rounds: "Rounds",
              };
              const xPlaceholders = {
                speed: "15",
                incline: "2",
                watts: "200",
                elevation: "500",
                split: "2:00",
                spm: "24",
                rounds: "6",
              };
              return React.createElement(
                "div",
                {
                  style: {
                    background: C.card,
                    borderRadius: 16,
                    border: "1.5px solid " + (editingCardio ? C.orange : C.green),
                    padding: 16,
                    marginBottom: 14,
                  },
                },
                React.createElement(
                  "div",
                  {
                    style: {
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 12,
                    },
                  },
                  React.createElement(
                    "div",
                    { style: { fontSize: 17, fontWeight: 800, color: C.text } },
                    meta.icon,
                    " ",
                    editingCardio ? "Edit " : "Log ",
                    cardioForm.type,
                  ),
                  React.createElement(
                    "button",
                    {
                      onClick: () => setCardioForm((f) => ({ ...f, type: "" })),
                      style: {
                        fontSize: 13,
                        color: C.blue,
                        fontWeight: 700,
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        fontFamily: "inherit",
                      },
                    },
                    "Change type",
                  ),
                ),
                React.createElement(
                  "div",
                  {
                    style: {
                      display: "grid",
                      gridTemplateColumns: meta.fields.length === 3 ? "1fr 1fr 1fr" : "1fr 1fr",
                      gap: 8,
                      marginBottom: 10,
                    },
                  },
                  meta.fields.map((k) =>
                    React.createElement(
                      "div",
                      { key: k },
                      React.createElement(
                        "label",
                        {
                          style: {
                            fontSize: 13,
                            color: C.textMid,
                            fontWeight: 700,
                            display: "block",
                            marginBottom: 4,
                          },
                        },
                        fLabels[k],
                      ),
                      React.createElement("input", {
                        type: "number",
                        placeholder: fPlaceholders[k],
                        value: cardioForm[k] || "",
                        onChange: (e) => setCardioForm((cf) => ({ ...cf, [k]: e.target.value })),
                        style: inputS,
                      }),
                    ),
                  ),
                ),
                meta.extra.length > 0 &&
                  React.createElement(
                    "div",
                    { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 } },
                    meta.extra.map((k) =>
                      React.createElement(
                        "div",
                        { key: k },
                        React.createElement(
                          "label",
                          {
                            style: {
                              fontSize: 13,
                              color: C.textMid,
                              fontWeight: 700,
                              display: "block",
                              marginBottom: 4,
                            },
                          },
                          xLabels[k],
                        ),
                        React.createElement("input", {
                          type: k === "split" ? "text" : "number",
                          placeholder: xPlaceholders[k],
                          value: cardioForm[k] || "",
                          onChange: (e) => setCardioForm((f) => ({ ...f, [k]: e.target.value })),
                          style: inputS,
                        }),
                      ),
                    ),
                  ),
                React.createElement("input", {
                  placeholder: "Notes (optional)",
                  value: cardioForm.notes || "",
                  onChange: (e) => setCardioForm((f) => ({ ...f, notes: e.target.value })),
                  style: { ...inputS, width: "100%", marginBottom: 10 },
                }),
                React.createElement(
                  "div",
                  { style: { display: "flex", gap: 8 } },
                  React.createElement(
                    "button",
                    {
                      onClick: () => {
                        setShowCardioForm(false);
                        setEditingCardio(null);
                        setCardioForm({
                          type: "Running",
                          duration: "",
                          distance: "",
                          calories: "",
                          notes: "",
                        });
                      },
                      style: {
                        flex: 1,
                        padding: "11px",
                        borderRadius: 12,
                        border: "1.5px solid " + C.border,
                        background: C.bg,
                        color: C.textMid,
                        fontWeight: 700,
                        cursor: "pointer",
                        fontFamily: "inherit",
                      },
                    },
                    "Cancel",
                  ),
                  React.createElement(
                    "button",
                    {
                      onClick: logCardio,
                      style: {
                        flex: 2,
                        padding: "11px",
                        borderRadius: 12,
                        border: "none",
                        background: editingCardio ? C.orange : C.green,
                        color: "#fff",
                        fontWeight: 800,
                        fontSize: 16,
                        cursor: "pointer",
                        fontFamily: "inherit",
                      },
                    },
                    editingCardio ? "Save Changes" : "Save " + cardioForm.type,
                  ),
                ),
              );
            };
            if (workoutTab === "active" && activeWorkout) {
              const elapsed = activeWorkout.editing
                ? activeWorkout.endTime
                  ? Math.round((activeWorkout.endTime - activeWorkout.startTime) / 60000)
                  : "?"
                : Math.round((Date.now() - activeWorkout.startTime) / 60000);
              const groupedEx = Object.entries(EXERCISES)
                .map(([g, exs]) => ({
                  g,
                  exs: exs.filter((e) => e.toLowerCase().includes(exerciseSearch.toLowerCase())),
                }))
                .filter((x) => x.exs.length > 0);
              return React.createElement(
                "div",
                { style: { animation: "fadeIn 0.2s ease" } },
                React.createElement(
                  "div",
                  {
                    style: {
                      background: C.card,
                      borderRadius: 16,
                      border: "1.5px solid " + (activeWorkout.editing ? C.orange : C.border),
                      padding: 16,
                      marginBottom: 14,
                      boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
                    },
                  },
                  activeWorkout.editing &&
                    React.createElement(
                      "div",
                      {
                        style: {
                          fontSize: 13,
                          color: C.orange,
                          fontWeight: 800,
                          marginBottom: 6,
                          textTransform: "uppercase",
                        },
                      },
                      "Editing Workout",
                    ),
                  React.createElement(
                    "div",
                    {
                      style: {
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: 8,
                      },
                    },
                    React.createElement("input", {
                      value: activeWorkout.name,
                      onChange: (e) => setActiveWorkout({ ...activeWorkout, name: e.target.value }),
                      style: {
                        ...inputS,
                        flex: 1,
                        fontWeight: 800,
                        fontSize: 18,
                        border: "none",
                        background: "transparent",
                        padding: 0,
                        marginRight: 10,
                      },
                    }),
                    React.createElement(
                      "div",
                      { style: { fontSize: 14, color: C.textLight, fontWeight: 700, whiteSpace: "nowrap" } },
                      "\u23F1 ",
                      elapsed,
                      "m",
                    ),
                  ),
                  React.createElement(
                    "div",
                    { style: { display: "flex", gap: 8 } },
                    React.createElement(
                      "button",
                      {
                        onClick: finishWorkout,
                        style: {
                          flex: 2,
                          padding: "11px",
                          borderRadius: 12,
                          border: "none",
                          background: activeWorkout.editing ? C.orange : C.green,
                          color: "#fff",
                          fontWeight: 800,
                          fontSize: 16,
                          cursor: "pointer",
                          fontFamily: "inherit",
                        },
                      },
                      activeWorkout.editing ? "✓ Save Changes" : "✓ Finish Workout",
                    ),
                    React.createElement(
                      "button",
                      {
                        onClick: () => {
                          if (!activeWorkout.editing) saveWorkout(activeWorkout);
                          setActiveWorkout(null);
                          setWorkoutTab("log");
                        },
                        style: {
                          flex: 1,
                          padding: "11px",
                          borderRadius: 12,
                          border: "1.5px solid " + C.border,
                          background: C.bg,
                          color: C.textMid,
                          fontWeight: 700,
                          fontSize: 15,
                          cursor: "pointer",
                          fontFamily: "inherit",
                        },
                      },
                      activeWorkout.editing ? "Cancel" : "Save Draft",
                    ),
                  ),
                ),
                showCardioForm && renderCardioForm(),
                activeWorkout.exercises.map((ex, exIdx) => {
                  if (ex.isCardio) {
                    const cm = CARDIO_META[ex.name] || { icon: "🏃" };
                    const cd = ex.cardioData || {};
                    return React.createElement(
                      "div",
                      {
                        key: exIdx,
                        style: {
                          background: C.card,
                          borderRadius: 16,
                          border: "1.5px solid " + C.green + "33",
                          padding: 14,
                          marginBottom: 12,
                        },
                      },
                      React.createElement(
                        "div",
                        { style: { display: "flex", alignItems: "center", justifyContent: "space-between" } },
                        React.createElement(
                          "div",
                          null,
                          React.createElement(
                            "div",
                            { style: { fontSize: 17, fontWeight: 800, color: C.text } },
                            cm.icon,
                            " ",
                            ex.name,
                          ),
                          React.createElement(
                            "div",
                            { style: { fontSize: 14, color: C.textLight, fontWeight: 600, marginTop: 2 } },
                            cd.duration ? cd.duration + " min" : "",
                            cd.distance
                              ? " · " + cd.distance + (ex.name === "Indoor Rowing" ? "m" : " mi")
                              : "",
                            cd.calories ? " · " + cd.calories + " cal" : "",
                            cd.speed ? " · " + cd.speed + " mph" : "",
                            cd.rounds ? " · " + cd.rounds + " rounds" : "",
                          ),
                        ),
                        React.createElement(
                          "div",
                          { style: { display: "flex", gap: 6, alignItems: "center" } },
                          React.createElement(
                            "span",
                            {
                              style: {
                                fontSize: 12,
                                fontWeight: 800,
                                color: C.green,
                                background: C.greenLight,
                                padding: "3px 8px",
                                borderRadius: 99,
                              },
                            },
                            "CARDIO",
                          ),
                          React.createElement(
                            "button",
                            {
                              onClick: () => removeExercise(exIdx),
                              style: {
                                background: C.border,
                                border: "none",
                                color: C.textLight,
                                width: 26,
                                height: 26,
                                borderRadius: 99,
                                fontSize: 16,
                                cursor: "pointer",
                                fontFamily: "inherit",
                              },
                            },
                            "\xD7",
                          ),
                        ),
                      ),
                    );
                  }
                  const pr = prs[ex.name];
                  return React.createElement(
                    "div",
                    {
                      key: exIdx,
                      style: {
                        background: C.card,
                        borderRadius: 16,
                        border: "1px solid " + C.border,
                        padding: 16,
                        marginBottom: 12,
                        boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
                      },
                    },
                    React.createElement(
                      "div",
                      {
                        style: {
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          marginBottom: 10,
                        },
                      },
                      React.createElement(
                        "div",
                        { style: { flex: 1, marginRight: 8 } },
                        React.createElement("input", {
                          value: ex.name,
                          onChange: (e) => renameExercise(exIdx, e.target.value),
                          style: {
                            ...inputS,
                            border: "none",
                            background: "transparent",
                            padding: 0,
                            fontWeight: 800,
                            fontSize: 17,
                            color: C.text,
                            width: "100%",
                          },
                        }),
                        pr &&
                          React.createElement(
                            "div",
                            { style: { fontSize: 13, color: C.orange, fontWeight: 700 } },
                            "PR: ",
                            pr.weight,
                            "lb \xD7 ",
                            pr.reps,
                          ),
                      ),
                      React.createElement(
                        "button",
                        {
                          onClick: () => removeExercise(exIdx),
                          style: {
                            background: C.border,
                            border: "none",
                            color: C.textLight,
                            width: 28,
                            height: 28,
                            borderRadius: 99,
                            fontSize: 17,
                            cursor: "pointer",
                            fontFamily: "inherit",
                            flexShrink: 0,
                          },
                        },
                        "\xD7",
                      ),
                    ),
                    React.createElement(
                      "div",
                      {
                        style: {
                          display: "grid",
                          gridTemplateColumns: "28px 1fr 1fr 36px",
                          gap: 6,
                          marginBottom: 6,
                        },
                      },
                      ["Set", "lbs", "Reps", ""].map((h, i) =>
                        React.createElement(
                          "div",
                          {
                            key: i,
                            style: {
                              fontSize: 12,
                              fontWeight: 800,
                              color: C.textLight,
                              textAlign: "center",
                              textTransform: "uppercase",
                            },
                          },
                          h,
                        ),
                      ),
                    ),
                    ex.sets.map((s, sIdx) =>
                      React.createElement(
                        "div",
                        {
                          key: sIdx,
                          style: {
                            display: "grid",
                            gridTemplateColumns: "28px 1fr 1fr 36px",
                            gap: 6,
                            marginBottom: 6,
                            alignItems: "center",
                          },
                        },
                        React.createElement(
                          "div",
                          {
                            style: {
                              fontSize: 14,
                              fontWeight: 800,
                              color: s.done ? C.green : C.textLight,
                              textAlign: "center",
                              background: s.done ? C.greenLight : C.bg,
                              borderRadius: 8,
                              padding: "8px 2px",
                            },
                          },
                          sIdx + 1,
                        ),
                        React.createElement("input", {
                          type: "number",
                          placeholder: "135",
                          value: s.weight,
                          onChange: (e) => updateSet(exIdx, sIdx, "weight", e.target.value),
                          style: { ...inputS, textAlign: "center" },
                        }),
                        React.createElement("input", {
                          type: "number",
                          placeholder: "10",
                          value: s.reps,
                          onChange: (e) => updateSet(exIdx, sIdx, "reps", e.target.value),
                          style: { ...inputS, textAlign: "center" },
                        }),
                        React.createElement(
                          "button",
                          {
                            onClick: () =>
                              s.weight && s.reps
                                ? updateSet(exIdx, sIdx, "done", !s.done)
                                : removeSet(exIdx, sIdx),
                            style: {
                              height: 36,
                              borderRadius: 10,
                              border: "none",
                              background: s.done ? C.green : s.weight && s.reps ? C.blue : C.border,
                              color: s.done || (s.weight && s.reps) ? "#fff" : C.textLight,
                              fontWeight: 800,
                              fontSize: 15,
                              cursor: "pointer",
                              fontFamily: "inherit",
                            },
                          },
                          s.done ? "✓" : s.weight && s.reps ? "✓" : "×",
                        ),
                      ),
                    ),
                    React.createElement(
                      "button",
                      {
                        onClick: () => addSet(exIdx),
                        style: {
                          width: "100%",
                          padding: "8px",
                          borderRadius: 10,
                          border: "1.5px dashed " + C.border,
                          background: "transparent",
                          color: C.blue,
                          fontWeight: 700,
                          fontSize: 15,
                          cursor: "pointer",
                          marginTop: 4,
                          fontFamily: "inherit",
                        },
                      },
                      "+ Add Set",
                    ),
                  );
                }),
                !showExercisePicker &&
                  !showCardioForm &&
                  React.createElement(
                    "button",
                    {
                      onClick: () => setShowExercisePicker(true),
                      style: {
                        width: "100%",
                        padding: "13px",
                        borderRadius: 14,
                        border: "2px dashed " + C.blue,
                        background: C.blueLight,
                        color: C.blue,
                        fontWeight: 800,
                        fontSize: 17,
                        cursor: "pointer",
                        fontFamily: "inherit",
                        marginBottom: 12,
                      },
                    },
                    "+ Add Exercise or Cardio",
                  ),
                showExercisePicker &&
                  React.createElement(
                    "div",
                    {
                      style: {
                        background: C.card,
                        borderRadius: 16,
                        border: "1px solid " + C.border,
                        padding: 16,
                        marginBottom: 12,
                      },
                    },
                    React.createElement(
                      "div",
                      { style: { display: "flex", gap: 8, marginBottom: 12 } },
                      React.createElement("input", {
                        placeholder: "Search exercises, cardio...",
                        value: exerciseSearch,
                        onChange: (e) => setExerciseSearch(e.target.value),
                        style: { ...inputS, flex: 1 },
                        autoFocus: true,
                      }),
                      React.createElement(
                        "button",
                        {
                          onClick: () => {
                            setShowExercisePicker(false);
                            setExerciseSearch("");
                          },
                          style: {
                            padding: "9px 14px",
                            borderRadius: 10,
                            border: "1px solid " + C.border,
                            background: C.bg,
                            color: C.textMid,
                            fontWeight: 700,
                            cursor: "pointer",
                            fontFamily: "inherit",
                          },
                        },
                        "\u2715",
                      ),
                    ),
                    React.createElement(
                      "div",
                      { style: { maxHeight: 300, overflowY: "auto" } },
                      groupedEx.map(({ g, exs }) =>
                        React.createElement(
                          "div",
                          { key: g, style: { marginBottom: 10 } },
                          React.createElement(
                            "div",
                            {
                              style: {
                                fontSize: 12,
                                fontWeight: 800,
                                color: g === "Cardio 🏃" ? C.green : C.textLight,
                                textTransform: "uppercase",
                                letterSpacing: 1,
                                marginBottom: 6,
                                paddingLeft: 4,
                              },
                            },
                            g,
                          ),
                          exs.map((e) => {
                            const isCa = !!CARDIO_META[e];
                            return React.createElement(
                              "button",
                              {
                                key: e,
                                onClick: () => addExerciseToActive(e),
                                style: {
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  width: "100%",
                                  textAlign: "left",
                                  padding: "10px 12px",
                                  marginBottom: 4,
                                  borderRadius: 10,
                                  border: "1px solid " + C.border,
                                  background: C.bg,
                                  color: C.text,
                                  fontWeight: 700,
                                  fontSize: 16,
                                  cursor: "pointer",
                                  fontFamily: "inherit",
                                },
                              },
                              React.createElement(
                                "div",
                                { style: { display: "flex", alignItems: "center", gap: 8 } },
                                isCa && React.createElement("span", null, CARDIO_META[e].icon),
                                React.createElement("span", null, e),
                              ),
                              isCa &&
                                React.createElement(
                                  "span",
                                  {
                                    style: {
                                      fontSize: 11,
                                      fontWeight: 800,
                                      color: C.green,
                                      background: C.greenLight,
                                      padding: "2px 6px",
                                      borderRadius: 99,
                                    },
                                  },
                                  "CARDIO",
                                ),
                            );
                          }),
                        ),
                      ),
                    ),
                    exerciseSearch.trim().length > 0 &&
                      React.createElement(
                        "button",
                        {
                          onClick: () => addExerciseToActive(exerciseSearch.trim()),
                          style: {
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 8,
                            width: "100%",
                            padding: "12px 14px",
                            marginTop: 4,
                            borderRadius: 10,
                            border: "2px dashed " + C.blue,
                            background: C.blueLight,
                            color: C.blue,
                            fontWeight: 800,
                            fontSize: 15,
                            cursor: "pointer",
                            fontFamily: "inherit",
                          },
                        },
                        '+ Add "' + exerciseSearch.trim() + '" as new exercise',
                      ),
                  ),
                React.createElement(
                  "div",
                  {
                    style: {
                      background: C.card,
                      borderRadius: 14,
                      border: "1px solid " + C.border,
                      padding: 14,
                      marginBottom: 16,
                    },
                  },
                  React.createElement(
                    "label",
                    {
                      style: {
                        fontSize: 14,
                        color: C.textMid,
                        fontWeight: 700,
                        display: "block",
                        marginBottom: 6,
                      },
                    },
                    "Workout Notes",
                  ),
                  React.createElement("textarea", {
                    value: activeWorkout.notes,
                    onChange: (e) => setActiveWorkout({ ...activeWorkout, notes: e.target.value }),
                    placeholder: "How did it feel? Any notes...",
                    style: {
                      ...inputS,
                      width: "100%",
                      minHeight: 70,
                      resize: "vertical",
                      fontFamily: "inherit",
                    },
                  }),
                ),
              );
            }
            return React.createElement(
              "div",
              { style: { animation: "fadeIn 0.2s ease" } },
              React.createElement(Segmented, { C: C, options: [["log", "Today"], ["plan", "Plan"], ["routines", "Routines"], ["history", "History"]], value: workoutTab === "prs" ? "history" : workoutTab, onChange: (t) => {
                  setWorkoutTab(t);
                  if (t === "history" && fitConnected && garminActivities.length === 0) fetchGarminActivities();
                } }),
              workoutTab === "log" &&
                React.createElement(
                  "div",
                  null,
                  homePlan.planId && workoutDate === todayKey() && (() => {
                const done = (workouts[workoutDate] || []).length > 0;
                const plan = homePlan.planId ? WORKOUT_PLAN_DATA[homePlan.planId] : null;
                let day = null,
                  weekNum = null,
                  dayIdx = -1;
                if (plan) {
                  const total = plan.totalWeeks || 8;
                  const prog = homePlan.progress[homePlan.planId] || {};
                  weekNum = 1;
                  for (let w = 1; w <= total; w++) {
                    const days = buildWeekDays(homePlan.planId, w);
                    const need = days.map((d, i) => (d.tag === "rest" ? null : i)).filter((i) => i !== null);
                    if (need.some((i) => !(prog[w] && prog[w][i]))) {
                      weekNum = w;
                      break;
                    }
                  }
                  const days = buildWeekDays(homePlan.planId, weekNum);
                  const lbl = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"][new Date(workoutDate + "T12:00:00").getDay()];
                  dayIdx = days.findIndex((d) => d.label === lbl);
                  day = days[dayIdx] || null;
                }
                const isRest = day && day.tag === "rest";
                const moves = day && day.sections ? day.sections.reduce((a, s) => a + (s.exercises || []).length, 0) : 0;
                const strength = day && day.sections ? ((day.sections[0] || {}).exercises || []).slice(0, 3).map((e) => e.name) : [];
                const title = done
                  ? "Workout done"
                  : day
                    ? isRest
                      ? "Rest and recover"
                      : day.name.split(":")[0]
                    : "Ready to train?";
                const sub = done
                  ? (workouts[workoutDate] || []).map((w) => w.name || w.cardioType || "Workout").join(", ")
                  : day
                    ? isRest
                      ? "No session planned today. A walk or some stretching still counts."
                      : day.name.indexOf(":") > -1
                        ? day.name.split(":")[1].trim() + (strength.length ? ". " + strength.join(", ") + "." : "")
                        : strength.join(", ")
                    : "Start a workout, log cardio or pick a routine.";
                return React.createElement(
                  "section",
                  { "aria-label": "Today's workout", style: { background: C.navy, color: "#fff", borderRadius: 28, padding: 22, marginBottom: 16, position: "relative", overflow: "hidden" } },
                  React.createElement("div", { "aria-hidden": "true", style: { position: "absolute", right: -36, top: -36, width: 130, height: 130, borderRadius: 999, border: "18px solid #ffc233", boxSizing: "border-box" } }),
                  React.createElement("div", { "aria-hidden": "true", style: { position: "absolute", right: 70, top: 22, width: 14, height: 14, borderRadius: 999, background: "#ff5a36" } }),
                  React.createElement(
                    "div",
                    { style: { position: "relative" } },
                    React.createElement("div", { style: eyebrow("#ffc233") }, done ? "Nice work" : weekNum ? "Today · Week " + weekNum : "Today"),
                    React.createElement("h2", { style: { margin: "6px 0 0", fontFamily: SORA, fontWeight: 800, fontSize: 28, lineHeight: 1.15 } }, title),
                    React.createElement("p", { style: { margin: "8px 0 0", fontSize: 16, color: "#c9d1de", lineHeight: 1.4, maxWidth: 290 } }, sub),
                    day &&
                      !isRest &&
                      !done &&
                      React.createElement(
                        "div",
                        { style: { display: "flex", gap: 14, marginTop: 14, fontSize: 15, fontWeight: 700, flexWrap: "wrap" } },
                        day.duration && React.createElement("span", null, day.duration),
                        moves > 0 && React.createElement("span", { style: { color: "#8a9ab5" } }, "|"),
                        moves > 0 && React.createElement("span", null, moves + " moves"),
                      ),
                    React.createElement(
                      "button",
                      {
                        onClick: () => {
                          haptic("light");
                          setTab("workout");
                          setWorkoutTab(day && !done ? "plan" : "log");
                          window.scrollTo(0, 0);
                        },
                        style: { marginTop: 18, width: "100%", height: 54, borderRadius: 16, border: "none", background: "#ffc233", color: "#142033", fontSize: 17, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, cursor: "pointer", fontFamily: "inherit" },
                      },
                      React.createElement(Icon, { name: done ? "plus" : "play", size: 16, fill: done ? "none" : "#142033", color: "#142033", sw: 2.8 }),
                      done ? "Log another" : day && !isRest ? "Start workout" : "Go to Train",
                    ),
                  ),
                );
              })(),
React.createElement(
                    "div",
                    {
                      style: {
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: 14,
                      },
                    },
                    React.createElement(
                      "div",
                      { style: { fontSize: 17, fontWeight: 800, color: C.text } },
                      formatDate(workoutDate),
                    ),
                    React.createElement("input", {
                      type: "date",
                      value: workoutDate,
                      onChange: (e) => setWorkoutDate(e.target.value),
                      style: {
                        background: C.card,
                        border: "1.5px solid " + C.border,
                        borderRadius: 10,
                        padding: "6px 10px",
                        fontSize: 14,
                        cursor: "pointer",
                        fontFamily: "inherit",
                        fontWeight: 600,
                        color: C.text,
                      },
                    }),
                  ),
                  React.createElement(
                    "div",
                    { style: { display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10, marginBottom: 16 } },
                    [
                      ["Strength", "train", darkMode ? "#3a1d16" : "#ffe9e3", darkMode ? "#ff9b82" : "#b3341a", () => startLifting()],
                      ["Cardio", "cardio", darkMode ? "#0f2e2b" : "#ddf6f2", darkMode ? "#5ee3d1" : "#00695c", () => { setExerciseSearch(""); setWorkoutTab("quickadd"); }],
                      ["Routine", "list", darkMode ? "#33290f" : "#fff3d1", darkMode ? "#ffd36b" : "#7a4f00", () => setWorkoutTab("routines")],
                    ].map(([label, icon, bg, ink, fn]) =>
                      React.createElement(
                        "button",
                        { key: label, onClick: fn, style: { height: 88, borderRadius: 18, border: "none", background: bg, color: ink, fontSize: 15, fontWeight: 800, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, cursor: "pointer", fontFamily: "inherit" } },
                        React.createElement(Icon, { name: icon, size: 24 }),
                        label,
                      ),
                    ),
                  ),
                  routines.length > 0 &&
                    React.createElement(
                      "div",
                      { style: { marginBottom: 14 } },
                      React.createElement(
                        "div",
                        {
                          style: {
                            fontSize: 14,
                            fontWeight: 800,
                            color: C.textMid,
                            textTransform: "uppercase",
                            letterSpacing: 0.5,
                            marginBottom: 8,
                          },
                        },
                        "Quick Start Routine",
                      ),
                      React.createElement(
                        "div",
                        { style: { display: "flex", gap: 8, flexWrap: "wrap" } },
                        routines.map((r) =>
                          React.createElement(
                            "button",
                            {
                              key: r.id,
                              onClick: () => startLifting(r),
                              style: {
                                padding: "9px 14px",
                                borderRadius: 10,
                                border: "1.5px solid " + C.blue,
                                background: C.blueLight,
                                color: C.blue,
                                fontWeight: 800,
                                fontSize: 15,
                                cursor: "pointer",
                                fontFamily: "inherit",
                              },
                            },
                            r.name,
                          ),
                        ),
                      ),
                    ),
                  showCardioForm && renderCardioForm(),
                  dayWorkouts.length === 0
                    ? React.createElement(
                        "div",
                        { style: { textAlign: "center", padding: "40px 20px", color: C.textLight } },
                        React.createElement(
                          "div",
                          { style: { fontSize: 48, marginBottom: 12 } },
                          "\uD83C\uDFCB\uFE0F",
                        ),
                        React.createElement(
                          "div",
                          { style: { fontSize: 18, fontWeight: 800, color: C.textMid, marginBottom: 6 } },
                          "No workouts logged",
                        ),
                        React.createElement(
                          "div",
                          { style: { fontSize: 15 } },
                          "Start a session or find an activity above",
                        ),
                      )
                    : dayWorkouts.map((w) =>
                        React.createElement(
                          "div",
                          {
                            key: w.id,
                            style: {
                              background: C.card,
                              borderRadius: 16,
                              border: "1px solid " + C.border,
                              padding: 16,
                              marginBottom: 12,
                              boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
                            },
                          },
                          React.createElement(
                            "div",
                            {
                              style: {
                                display: "flex",
                                alignItems: "flex-start",
                                justifyContent: "space-between",
                                marginBottom: 8,
                              },
                            },
                            React.createElement(
                              "div",
                              { style: { flex: 1 } },
                              React.createElement(
                                "div",
                                { style: { fontSize: 17, fontWeight: 800, color: C.text } },
                                w.type === "cardio"
                                  ? (CARDIO_META[w.cardioType || "Other"] || { icon: "🏃" }).icon +
                                      " " +
                                      (w.cardioType || w.name || "Cardio")
                                  : "🏋️ " + (w.name || "Workout"),
                              ),
                              (w.type === "workout" || w.type === "lifting") &&
                                React.createElement(
                                  "div",
                                  { style: { fontSize: 13, color: C.textLight, fontWeight: 600 } },
                                  w.endTime
                                    ? Math.round((w.endTime - w.startTime) / 60000) + " min · "
                                    : "In progress · ",
                                  (w.exercises || []).filter((e) => !e.isCardio).length,
                                  " exercises",
                                  (w.exercises || []).filter((e) => e.isCardio).length > 0
                                    ? " · " + (w.exercises || []).filter((e) => e.isCardio).length + " cardio"
                                    : "",
                                  " · " +
                                    (w.exercises || [])
                                      .filter((e) => !e.isCardio)
                                      .reduce((a, e) => a + e.sets.filter((s) => s.done).length, 0) +
                                    " sets",
                                ),
                              w.type === "cardio" &&
                                React.createElement(
                                  "div",
                                  { style: { fontSize: 13, color: C.textLight, fontWeight: 600 } },
                                  w.duration ? w.duration + " min" : "",
                                  w.distance ? " · " + w.distance + " mi" : "",
                                  w.calories ? " · " + w.calories + " cal" : "",
                                ),
                            ),
                            React.createElement(
                              "div",
                              { style: { display: "flex", gap: 6, flexShrink: 0, marginLeft: 8 } },
                              React.createElement(
                                "button",
                                {
                                  onClick: () => {
                                    if (w.type === "workout" || w.type === "lifting") {
                                      editExistingWorkout(w);
                                    } else {
                                      setEditingCardio(w);
                                      setCardioForm({
                                        type: w.cardioType || w.type || "Running",
                                        duration: w.duration || "",
                                        distance: w.distance || "",
                                        calories: w.calories || "",
                                        notes: w.notes || "",
                                      });
                                      setShowCardioForm(true);
                                    }
                                  },
                                  style: {
                                    background: C.blueLight,
                                    border: "none",
                                    color: C.blue,
                                    width: 30,
                                    height: 30,
                                    borderRadius: 8,
                                    fontSize: 16,
                                    cursor: "pointer",
                                    fontFamily: "inherit",
                                  },
                                },
                                "\u270F\uFE0F",
                              ),
                              React.createElement(
                                "button",
                                {
                                  onClick: () => deleteWorkout(w.id),
                                  style: {
                                    background: C.border,
                                    border: "none",
                                    color: C.textLight,
                                    width: 30,
                                    height: 30,
                                    borderRadius: 8,
                                    fontSize: 16,
                                    cursor: "pointer",
                                    fontFamily: "inherit",
                                  },
                                },
                                "\xD7",
                              ),
                            ),
                          ),
                          (w.type === "workout" || w.type === "lifting") &&
                            (w.exercises || []).map((ex, i) =>
                              React.createElement(
                                "div",
                                {
                                  key: i,
                                  style: { fontSize: 14, color: C.textMid, marginBottom: 3, paddingLeft: 4 },
                                },
                                ex.isCardio
                                  ? React.createElement(
                                      "span",
                                      null,
                                      React.createElement(
                                        "span",
                                        { style: { fontWeight: 700 } },
                                        (CARDIO_META[ex.name] || { icon: "🏃" }).icon,
                                        " ",
                                        ex.name,
                                      ),
                                      React.createElement(
                                        "span",
                                        { style: { color: C.textLight } },
                                        ex.cardioData && ex.cardioData.duration
                                          ? " — " + ex.cardioData.duration + " min"
                                          : "",
                                      ),
                                    )
                                  : React.createElement(
                                      "span",
                                      null,
                                      React.createElement("span", { style: { fontWeight: 700 } }, ex.name),
                                      React.createElement(
                                        "span",
                                        { style: { color: C.textLight } },
                                        ex.sets
                                          .filter((s) => s.done && s.weight && s.reps)
                                          .map((s) => " " + s.weight + "×" + s.reps)
                                          .join(",") ||
                                          " — " + ex.sets.filter((s) => s.done).length + " sets",
                                      ),
                                    ),
                              ),
                            ),
                          w.notes &&
                            React.createElement(
                              "div",
                              {
                                style: {
                                  marginTop: 8,
                                  fontSize: 14,
                                  color: C.textLight,
                                  fontStyle: "italic",
                                },
                              },
                              w.notes,
                            ),
                        ),
                      ),
                ),
              workoutTab === "quickadd" &&
                React.createElement(
                  "div",
                  null,
                  React.createElement(
                    "div",
                    { style: { display: "flex", alignItems: "center", gap: 10, marginBottom: 12 } },
                    React.createElement(
                      "button",
                      {
                        onClick: () => {
                          setWorkoutTab("log");
                          setExerciseSearch("");
                        },
                        style: {
                          background: C.bg,
                          border: "1px solid " + C.border,
                          borderRadius: 10,
                          padding: "8px 14px",
                          fontWeight: 700,
                          fontSize: 15,
                          color: C.textMid,
                          cursor: "pointer",
                          fontFamily: "inherit",
                        },
                      },
                      "\u2190 Back",
                    ),
                    React.createElement(
                      "div",
                      { style: { fontSize: 17, fontWeight: 800, color: C.text } },
                      "Find Activity",
                    ),
                  ),
                  React.createElement(
                    "div",
                    { style: { position: "relative", marginBottom: 12 } },
                    React.createElement(
                      "div",
                      {
                        style: {
                          position: "absolute",
                          left: 12,
                          top: "50%",
                          transform: "translateY(-50%)",
                          fontSize: 17,
                          pointerEvents: "none",
                        },
                      },
                      "\uD83D\uDD0D",
                    ),
                    React.createElement("input", {
                      placeholder: "Search cardio, strength, boxing...",
                      value: exerciseSearch,
                      onChange: (e) => setExerciseSearch(e.target.value),
                      style: { ...inputStyle, paddingLeft: 38 },
                      autoFocus: true,
                    }),
                  ),
                  showCardioForm && renderCardioForm(),
                  React.createElement(
                    "div",
                    { style: { maxHeight: 520, overflowY: "auto" } },
                    Object.entries(EXERCISES).map(([group, exs]) => {
                      const filtered = exs.filter((e) =>
                        e.toLowerCase().includes(exerciseSearch.toLowerCase()),
                      );
                      if (!filtered.length) return null;
                      const isCG = group === "Cardio 🏃";
                      return React.createElement(
                        "div",
                        { key: group, style: { marginBottom: 12 } },
                        React.createElement(
                          "div",
                          {
                            style: {
                              fontSize: 13,
                              fontWeight: 800,
                              color: isCG ? C.green : C.textLight,
                              textTransform: "uppercase",
                              letterSpacing: 1,
                              marginBottom: 8,
                              paddingLeft: 2,
                            },
                          },
                          group,
                        ),
                        filtered.map((e) => {
                          const isCa = !!CARDIO_META[e];
                          return React.createElement(
                            "button",
                            {
                              key: e,
                              onClick: () => addSingleExercise(e),
                              style: {
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                width: "100%",
                                textAlign: "left",
                                padding: "12px 14px",
                                marginBottom: 6,
                                borderRadius: 12,
                                border: "1px solid " + C.border,
                                background: C.card,
                                color: C.text,
                                fontWeight: 700,
                                fontSize: 16,
                                cursor: "pointer",
                                fontFamily: "inherit",
                              },
                            },
                            React.createElement(
                              "div",
                              { style: { display: "flex", alignItems: "center", gap: 10 } },
                              isCa &&
                                React.createElement("span", { style: { fontSize: 20 } }, CARDIO_META[e].icon),
                              React.createElement("span", null, e),
                            ),
                            React.createElement(
                              "div",
                              { style: { display: "flex", alignItems: "center", gap: 6 } },
                              isCa &&
                                React.createElement(
                                  "span",
                                  {
                                    style: {
                                      fontSize: 12,
                                      fontWeight: 800,
                                      color: C.green,
                                      background: C.greenLight,
                                      padding: "2px 7px",
                                      borderRadius: 99,
                                    },
                                  },
                                  "CARDIO",
                                ),
                              React.createElement(
                                "span",
                                {
                                  style: { color: isCa ? C.green : C.purple, fontSize: 22, fontWeight: 300 },
                                },
                                "+",
                              ),
                            ),
                          );
                        }),
                      );
                    }),
                  ),
                  exerciseSearch.trim().length > 0 &&
                    React.createElement(
                      "button",
                      {
                        onClick: () => addSingleExercise(exerciseSearch.trim()),
                        style: {
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 8,
                          width: "100%",
                          textAlign: "center",
                          padding: "12px 14px",
                          marginTop: 4,
                          marginBottom: 6,
                          borderRadius: 12,
                          border: "2px dashed " + C.blue,
                          background: C.blueLight,
                          color: C.blue,
                          fontWeight: 800,
                          fontSize: 15,
                          cursor: "pointer",
                          fontFamily: "inherit",
                        },
                      },
                      '+ Add "' + exerciseSearch.trim() + '" as new exercise',
                    ),
                ),
              workoutTab === "history" &&
                React.createElement(
                  "div",
                  null,
                  React.createElement(
                    "div",
                    {
                      style: {
                        fontSize: 15,
                        fontWeight: 800,
                        color: C.textMid,
                        textTransform: "uppercase",
                        letterSpacing: 0.5,
                        marginBottom: 14,
                      },
                    },
                    "Last 7 Days",
                  ),
                  React.createElement(
                    "div",
                    {
                      style: {
                        display: "grid",
                        gridTemplateColumns: "repeat(7,1fr)",
                        gap: 4,
                        marginBottom: 16,
                      },
                    },
                    weekDays.map((d) => {
                      const has = (workouts[d] || []).length > 0;
                      const isSel = d === workoutDate;
                      return React.createElement(
                        "button",
                        {
                          key: d,
                          onClick: () => setWorkoutDate(d),
                          style: {
                            padding: "8px 2px",
                            borderRadius: 10,
                            border: isSel ? "2px solid " + C.blue : "2px solid " + C.border,
                            background: isSel ? C.blueLight : has ? C.greenLight : C.bg,
                            cursor: "pointer",
                            fontFamily: "inherit",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: 2,
                          },
                        },
                        React.createElement(
                          "div",
                          { style: { fontSize: 11, fontWeight: 700, color: isSel ? C.blue : C.textLight } },
                          new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "narrow" }),
                        ),
                        React.createElement("div", {
                          style: {
                            width: 8,
                            height: 8,
                            borderRadius: 99,
                            background: has ? C.green : C.border,
                          },
                        }),
                      );
                    }),
                  ),
                  React.createElement(
                    "div",
                    { style: { fontSize: 15, fontWeight: 800, color: C.text, marginBottom: 10 } },
                    formatDate(workoutDate),
                  ),
                  (workouts[workoutDate] || []).length === 0
                    ? React.createElement(
                        "div",
                        {
                          style: {
                            textAlign: "center",
                            padding: "30px 20px",
                            color: C.textLight,
                            fontSize: 15,
                          },
                        },
                        "No workouts on this day",
                      )
                    : (workouts[workoutDate] || []).map((w) =>
                        React.createElement(
                          "div",
                          {
                            key: w.id,
                            style: {
                              background: C.card,
                              borderRadius: 14,
                              border: "1px solid " + C.border,
                              padding: 14,
                              marginBottom: 10,
                            },
                          },
                          React.createElement(
                            "div",
                            { style: { fontSize: 16, fontWeight: 800, color: C.text, marginBottom: 6 } },
                            w.type === "cardio"
                              ? (CARDIO_META[w.cardioType || "Other"] || { icon: "🏃" }).icon +
                                  " " +
                                  (w.cardioType || w.name || "Cardio")
                              : "🏋️ " + (w.name || "Workout"),
                          ),
                          (w.type === "workout" || w.type === "lifting") &&
                            (w.exercises || []).map((ex, i) =>
                              React.createElement(
                                "div",
                                { key: i, style: { fontSize: 14, color: C.textMid, marginBottom: 2 } },
                                ex.isCardio
                                  ? React.createElement(
                                      "span",
                                      null,
                                      React.createElement(
                                        "span",
                                        { style: { fontWeight: 700 } },
                                        (CARDIO_META[ex.name] || { icon: "🏃" }).icon,
                                        " ",
                                        ex.name,
                                      ),
                                      ex.cardioData && ex.cardioData.duration
                                        ? React.createElement(
                                            "span",
                                            { style: { color: C.textLight } },
                                            " \u2014 ",
                                            ex.cardioData.duration,
                                            " min",
                                          )
                                        : null,
                                    )
                                  : React.createElement(
                                      "span",
                                      null,
                                      React.createElement("span", { style: { fontWeight: 700 } }, ex.name),
                                      ex.sets
                                        .filter((s) => s.done && s.weight && s.reps)
                                        .map((s, si) =>
                                          React.createElement(
                                            "span",
                                            { key: si, style: { color: C.textLight } },
                                            " ",
                                            s.weight,
                                            "\xD7",
                                            s.reps,
                                          ),
                                        ),
                                    ),
                              ),
                            ),
                          w.type === "cardio" &&
                            React.createElement(
                              "div",
                              { style: { fontSize: 14, color: C.textMid } },
                              w.duration ? w.duration + " min" : "",
                              w.distance ? " · " + w.distance + " mi" : "",
                              w.calories ? " · " + w.calories + " cal" : "",
                            ),
                        ),
                      ),
                ),
              workoutTab === "routines" &&
                React.createElement(
                  "div",
                  null,
                  !showRoutineBuilder
                    ? React.createElement(
                        "div",
                        null,
                        React.createElement(
                          "button",
                          {
                            onClick: () => setShowRoutineBuilder(true),
                            style: {
                              width: "100%",
                              padding: "13px",
                              borderRadius: 14,
                              border: "2px dashed " + C.blue,
                              background: C.blueLight,
                              color: C.blue,
                              fontWeight: 800,
                              fontSize: 17,
                              cursor: "pointer",
                              fontFamily: "inherit",
                              marginBottom: 16,
                            },
                          },
                          "+ Create New Routine",
                        ),
                        routines.length === 0
                          ? React.createElement(
                              "div",
                              { style: { textAlign: "center", padding: "40px 20px", color: C.textLight } },
                              React.createElement(
                                "div",
                                { style: { fontSize: 40, marginBottom: 10 } },
                                "\uD83D\uDCCB",
                              ),
                              React.createElement(
                                "div",
                                {
                                  style: { fontSize: 17, fontWeight: 800, color: C.textMid, marginBottom: 6 },
                                },
                                "No routines yet",
                              ),
                              React.createElement(
                                "div",
                                { style: { fontSize: 15 } },
                                "Build a routine to quick-start workouts",
                              ),
                            )
                          : routines.map((r) =>
                              React.createElement(
                                "div",
                                {
                                  key: r.id,
                                  style: {
                                    background: C.card,
                                    borderRadius: 16,
                                    border: "1px solid " + C.border,
                                    padding: 16,
                                    marginBottom: 12,
                                  },
                                },
                                React.createElement(
                                  "div",
                                  {
                                    style: {
                                      display: "flex",
                                      justifyContent: "space-between",
                                      alignItems: "flex-start",
                                      marginBottom: 8,
                                    },
                                  },
                                  React.createElement(
                                    "div",
                                    { style: { fontSize: 17, fontWeight: 800, color: C.text } },
                                    r.name,
                                  ),
                                  React.createElement(
                                    "div",
                                    { style: { display: "flex", gap: 6 } },
                                    React.createElement(
                                      "button",
                                      {
                                        onClick: () => startLifting(r),
                                        style: {
                                          padding: "6px 12px",
                                          borderRadius: 8,
                                          border: "none",
                                          background: C.blue,
                                          color: "#fff",
                                          fontWeight: 700,
                                          fontSize: 14,
                                          cursor: "pointer",
                                          fontFamily: "inherit",
                                        },
                                      },
                                      "Start",
                                    ),
                                    React.createElement(
                                      "button",
                                      {
                                        onClick: () => deleteRoutine(r.id),
                                        style: {
                                          background: C.border,
                                          border: "none",
                                          color: C.textLight,
                                          width: 28,
                                          height: 28,
                                          borderRadius: 8,
                                          fontSize: 16,
                                          cursor: "pointer",
                                          fontFamily: "inherit",
                                        },
                                      },
                                      "\xD7",
                                    ),
                                  ),
                                ),
                                React.createElement(
                                  "div",
                                  { style: { display: "flex", flexWrap: "wrap", gap: 6 } },
                                  r.exercises.map((e, i) =>
                                    React.createElement(
                                      "span",
                                      {
                                        key: i,
                                        style: {
                                          fontSize: 13,
                                          fontWeight: 700,
                                          color: C.textMid,
                                          background: C.bg,
                                          border: "1px solid " + C.border,
                                          borderRadius: 8,
                                          padding: "4px 8px",
                                        },
                                      },
                                      e,
                                    ),
                                  ),
                                ),
                              ),
                            ),
                      )
                    : React.createElement(
                        "div",
                        {
                          style: {
                            background: C.card,
                            borderRadius: 16,
                            border: "1px solid " + C.border,
                            padding: 16,
                          },
                        },
                        React.createElement(
                          "div",
                          { style: { fontSize: 16, fontWeight: 800, color: C.text, marginBottom: 14 } },
                          "Build Routine",
                        ),
                        React.createElement(
                          "label",
                          {
                            style: {
                              fontSize: 14,
                              color: C.textMid,
                              fontWeight: 700,
                              display: "block",
                              marginBottom: 6,
                            },
                          },
                          "Routine Name",
                        ),
                        React.createElement("input", {
                          placeholder: "e.g. Push Day, Leg Day...",
                          value: routineDraft.name,
                          onChange: (e) => setRoutineDraft((d) => ({ ...d, name: e.target.value })),
                          style: { ...inputS, width: "100%", marginBottom: 12 },
                        }),
                        React.createElement(
                          "label",
                          {
                            style: {
                              fontSize: 14,
                              color: C.textMid,
                              fontWeight: 700,
                              display: "block",
                              marginBottom: 8,
                            },
                          },
                          "Exercises",
                        ),
                        routineDraft.exercises.map((e, i) =>
                          React.createElement(
                            "div",
                            {
                              key: i,
                              style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 6 },
                            },
                            React.createElement(
                              "div",
                              {
                                style: {
                                  flex: 1,
                                  padding: "9px 12px",
                                  borderRadius: 10,
                                  background: C.bg,
                                  border: "1px solid " + C.border,
                                  fontSize: 15,
                                  fontWeight: 700,
                                  color: C.text,
                                },
                              },
                              e,
                            ),
                            React.createElement(
                              "button",
                              {
                                onClick: () =>
                                  setRoutineDraft((d) => ({
                                    ...d,
                                    exercises: d.exercises.filter((_, j) => j !== i),
                                  })),
                                style: {
                                  background: C.border,
                                  border: "none",
                                  color: C.textLight,
                                  width: 28,
                                  height: 28,
                                  borderRadius: 8,
                                  fontSize: 16,
                                  cursor: "pointer",
                                  fontFamily: "inherit",
                                },
                              },
                              "\xD7",
                            ),
                          ),
                        ),
                        React.createElement("input", {
                          placeholder: "Search & add exercise...",
                          value: exerciseSearch,
                          onChange: (e) => setExerciseSearch(e.target.value),
                          style: { ...inputS, width: "100%", marginTop: 8, marginBottom: 8 },
                        }),
                        exerciseSearch &&
                          React.createElement(
                            "div",
                            {
                              style: {
                                maxHeight: 180,
                                overflowY: "auto",
                                border: "1px solid " + C.border,
                                borderRadius: 10,
                                overflow: "hidden",
                              },
                            },
                            allExercises
                              .filter(
                                (e) =>
                                  e.toLowerCase().includes(exerciseSearch.toLowerCase()) &&
                                  !routineDraft.exercises.includes(e),
                              )
                              .slice(0, 8)
                              .map((e) =>
                                React.createElement(
                                  "button",
                                  {
                                    key: e,
                                    onClick: () => {
                                      setRoutineDraft((d) => ({ ...d, exercises: [...d.exercises, e] }));
                                      setExerciseSearch("");
                                    },
                                    style: {
                                      display: "block",
                                      width: "100%",
                                      textAlign: "left",
                                      padding: "10px 12px",
                                      background: C.bg,
                                      border: "none",
                                      borderBottom: "1px solid " + C.border,
                                      color: C.text,
                                      fontWeight: 700,
                                      fontSize: 15,
                                      cursor: "pointer",
                                      fontFamily: "inherit",
                                    },
                                  },
                                  e,
                                ),
                              ),
                          ),
                        React.createElement(
                          "div",
                          { style: { display: "flex", gap: 8, marginTop: 12 } },
                          React.createElement(
                            "button",
                            {
                              onClick: () => {
                                setShowRoutineBuilder(false);
                                setRoutineDraft({ name: "", exercises: [] });
                                setExerciseSearch("");
                              },
                              style: {
                                flex: 1,
                                padding: "12px",
                                borderRadius: 12,
                                border: "1.5px solid " + C.border,
                                background: C.bg,
                                color: C.textMid,
                                fontWeight: 800,
                                cursor: "pointer",
                                fontFamily: "inherit",
                              },
                            },
                            "Cancel",
                          ),
                          React.createElement(
                            "button",
                            {
                              onClick: saveRoutine,
                              style: {
                                flex: 2,
                                padding: "12px",
                                borderRadius: 12,
                                border: "none",
                                background: C.blue,
                                color: "#fff",
                                fontWeight: 800,
                                fontSize: 16,
                                cursor: "pointer",
                                fontFamily: "inherit",
                              },
                            },
                            "Save Routine",
                          ),
                        ),
                      ),
                ),
              workoutTab === "plan" && homePlan.planId === null && React.createElement(React.Fragment, null, (() => {
const last7 = Array.from({ length: 7 }, (_, i) => {
              const d = new Date();
              d.setDate(d.getDate() - i);
              return dateKey(d);
            }).reverse();
const last30 = Array.from({ length: 30 }, (_, i) => {
              const d = new Date();
              d.setDate(d.getDate() - i);
              return dateKey(d);
            }).reverse();
const weekCalAvg = (() => {
              const days = last7.filter((d) => (entries[d] || []).length > 0);
              if (!days.length) return 0;
              return Math.round(
                days.reduce((a, d) => a + (entries[d] || []).reduce((s, e) => s + e.calories * e.qty, 0), 0) /
                  days.length,
              );
            })();
const weekProtAvg = (() => {
              const days = last7.filter((d) => (entries[d] || []).length > 0);
              if (!days.length) return 0;
              return Math.round(
                days.reduce((a, d) => a + (entries[d] || []).reduce((s, e) => s + e.protein * e.qty, 0), 0) /
                  days.length,
              );
            })();
const daysLogged = last7.filter((d) => (entries[d] || []).length > 0).length;
const daysWorkedOut = last7.filter((d) => (workouts[d] || []).length > 0).length;
const weightEntries = Object.entries(weightLog)
              .filter(([, v]) => v)
              .sort(([a], [b]) => a.localeCompare(b));
const latestWeight = weightEntries.length ? weightEntries[weightEntries.length - 1][1] : null;
const firstWeight = weightEntries.length ? weightEntries[0][1] : null;
const weightChange =
              latestWeight && firstWeight
                ? (parseFloat(latestWeight) - parseFloat(firstWeight)).toFixed(1)
                : null;
const totalWorkouts = Object.values(workouts).flat().length;
const totalSets = Object.values(workouts)
              .flat()
              .filter((w) => w.type === "workout" || w.type === "lifting")
              .reduce(
                (a, w) =>
                  a +
                  (w.exercises || [])
                    .filter((e) => !e.isCardio)
                    .reduce((b, e) => b + e.sets.filter((s) => s.done).length, 0),
                0,
              );
const logWeight = () => {
              if (!weightEntry) return;
              setWeightLog((prev) => ({ ...prev, [workoutDate]: weightEntry }));
              setWeightEntry("");
              showToast("Weight logged!");
            };
const recentWeights = last30
              .map((d) => ({ date: d, val: weightLog[d] ? parseFloat(weightLog[d]) : null }))
              .filter((x) => x.val);
const minW = recentWeights.length ? Math.min(...recentWeights.map((x) => x.val)) - 2 : 0;
const maxW = recentWeights.length ? Math.max(...recentWeights.map((x) => x.val)) + 2 : 1;
const maxCal = Math.max(
              ...last7.map((d) => (entries[d] || []).reduce((s, e) => s + e.calories * e.qty, 0)),
              goals.calories,
            );
return React.createElement(
                "div",
                {
                  style: {
                    background: C.card,
                    borderRadius: 22,
                    border: "none",
                    padding: 16,
                    marginBottom: 14,
                    boxShadow: C.shadow,
                  },
                },
                React.createElement(
                  "div",
                  {
                    style: {
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 12,
                    },
                  },
                  React.createElement(
                    "div",
                    { style: { fontSize: 15, fontWeight: 800, color: C.text } },
                    "This Week's Plan",
                  ),
                  React.createElement(
                    "button",
                    {
                      onClick: () => setShowPlanner((p) => !p),
                      style: {
                        fontSize: 12,
                        color: C.blue,
                        fontWeight: 700,
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        fontFamily: "inherit",
                      },
                    },
                    showPlanner ? "Done" : "Edit",
                  ),
                ),
                React.createElement(
                  "div",
                  { style: { display: "flex", gap: 6, overflowX: "auto", paddingBottom: 4 } },
                  Array.from({ length: 7 }, (_, i) => {
                    const d = new Date();
                    d.setDate(d.getDate() - d.getDay() + i);
                    const dk = dateKey(d);
                    const isToday = dk === todayKey();
                    const planned = workoutPlan[dk] || [];
                    const done = (workouts[dk] || []).length > 0;
                    return React.createElement(
                      "div",
                      { key: dk, style: { flex: "0 0 auto", width: 52, textAlign: "center" } },
                      React.createElement(
                        "div",
                        {
                          style: {
                            fontSize: 10,
                            fontWeight: 700,
                            color: isToday ? C.blue : C.textLight,
                            marginBottom: 4,
                          },
                        },
                        d.toLocaleDateString("en-US", { weekday: "short" }),
                      ),
                      React.createElement(
                        "div",
                        {
                          style: {
                            width: 44,
                            height: 44,
                            borderRadius: 12,
                            border: isToday ? `2px solid ${C.blue}` : `1px solid ${C.border}`,
                            background: done ? C.greenLight : planned.length > 0 ? C.blueLight : C.bg,
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            margin: "0 auto",
                            cursor: showPlanner ? "pointer" : "default",
                          },
                          onClick: () => {
                            if (showPlanner) {
                              setPlannerDate(dk);
                            }
                          },
                        },
                        React.createElement(
                          "div",
                          { style: { fontSize: done ? 18 : 14 } },
                          done ? "✅" : planned.length > 0 ? "💪" : "—",
                        ),
                      ),
                      planned.length > 0 &&
                        React.createElement(
                          "div",
                          { style: { fontSize: 9, color: C.textLight, marginTop: 3, lineHeight: 1.2 } },
                          planned[0].name.slice(0, 8),
                        ),
                    );
                  }),
                ),
                showPlanner &&
                  React.createElement(
                    "div",
                    { style: { marginTop: 12, padding: "12px", background: C.bg, borderRadius: 12 } },
                    React.createElement(
                      "div",
                      { style: { fontSize: 13, fontWeight: 700, color: C.textMid, marginBottom: 8 } },
                      "Plan for ",
                      new Date(plannerDate).toLocaleDateString("en-US", {
                        weekday: "long",
                        month: "short",
                        day: "numeric",
                      }),
                    ),
                    (workoutPlan[plannerDate] || []).map((w) =>
                      React.createElement(
                        "div",
                        {
                          key: w.id,
                          style: {
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: 6,
                          },
                        },
                        React.createElement(
                          "span",
                          { style: { fontSize: 13, color: C.text, fontWeight: 700 } },
                          "\uD83D\uDCAA ",
                          w.name,
                        ),
                        React.createElement(
                          "button",
                          {
                            onClick: () => removePlannedWorkout(plannerDate, w.id),
                            style: {
                              background: "none",
                              border: "none",
                              color: C.textLight,
                              cursor: "pointer",
                              fontSize: 16,
                              fontFamily: "inherit",
                            },
                          },
                          "\xD7",
                        ),
                      ),
                    ),
                    React.createElement(
                      "div",
                      { style: { display: "flex", gap: 8, marginTop: 8 } },
                      React.createElement("input", {
                        placeholder: "e.g. Push Day, Leg Day...",
                        value: plannerInput,
                        onChange: (e) => setPlannerInput(e.target.value),
                        onKeyDown: (e) => {
                          if (e.key === "Enter" && plannerInput.trim()) {
                            savePlannedWorkout(plannerDate, plannerInput.trim());
                            setPlannerInput("");
                          }
                        },
                        style: { ...inputStyle, flex: 1, padding: "9px 12px", fontSize: 13 },
                      }),
                      React.createElement(
                        "button",
                        {
                          onClick: () => {
                            if (plannerInput.trim()) {
                              savePlannedWorkout(plannerDate, plannerInput.trim());
                              setPlannerInput("");
                            }
                          },
                          style: {
                            padding: "9px 14px",
                            borderRadius: 10,
                            border: "none",
                            background: C.blue,
                            color: "#fff",
                            fontWeight: 800,
                            fontSize: 13,
                            cursor: "pointer",
                            fontFamily: "inherit",
                          },
                        },
                        "+",
                      ),
                    ),
                  ),
              );
})()),
workoutTab === "plan" &&
                React.createElement(
                  ErrorBoundary,
                  null,
                  React.createElement(WorkoutPlanTab, {
                    C,
                    userId,
                    userName,
                    googleUser,
                    showToast,
                    haptic,
                    saveWorkout,
                    workoutDate,
                    challenges,
                    logChallengeProgress,
                  }),
                ),
              workoutTab === "history" &&
                React.createElement(
                  "div",
                  null,
                  React.createElement(
                    "div",
                    {
                      style: {
                        fontSize: 15,
                        fontWeight: 800,
                        color: C.textMid,
                        textTransform: "uppercase",
                        letterSpacing: 0.5,
                        marginBottom: 14,
                      },
                    },
                    "Personal Records",
                  ),
                  Object.keys(prs).length === 0
                    ? React.createElement(
                        "div",
                        { style: { textAlign: "center", padding: "50px 20px", color: C.textLight } },
                        React.createElement(
                          "div",
                          { style: { fontSize: 48, marginBottom: 12 } },
                          "\uD83C\uDFC6",
                        ),
                        React.createElement(
                          "div",
                          { style: { fontSize: 18, fontWeight: 800, color: C.textMid, marginBottom: 6 } },
                          "No PRs yet",
                        ),
                        React.createElement(
                          "div",
                          { style: { fontSize: 15 } },
                          "Log workouts and your PRs appear here automatically",
                        ),
                      )
                    : Object.entries(EXERCISES).map(([group, exs]) => {
                        const gPRs = exs.filter((e) => prs[e]);
                        if (!gPRs.length) return null;
                        return React.createElement(
                          "div",
                          { key: group, style: { marginBottom: 16 } },
                          React.createElement(
                            "div",
                            {
                              style: {
                                fontSize: 14,
                                fontWeight: 800,
                                color: C.textLight,
                                textTransform: "uppercase",
                                letterSpacing: 1,
                                marginBottom: 8,
                              },
                            },
                            group,
                          ),
                          gPRs.map((e) => {
                            const pr = prs[e];
                            return React.createElement(
                              "div",
                              {
                                key: e,
                                style: {
                                  background: C.card,
                                  borderRadius: 14,
                                  border: "1px solid " + C.border,
                                  padding: "12px 16px",
                                  marginBottom: 8,
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                },
                              },
                              React.createElement(
                                "div",
                                null,
                                React.createElement(
                                  "div",
                                  { style: { fontSize: 16, fontWeight: 800, color: C.text } },
                                  e,
                                ),
                                React.createElement(
                                  "div",
                                  { style: { fontSize: 13, color: C.textLight, fontWeight: 600 } },
                                  new Date(pr.date + "T12:00:00").toLocaleDateString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                  }),
                                ),
                              ),
                              React.createElement(
                                "div",
                                { style: { textAlign: "right" } },
                                React.createElement(
                                  "div",
                                  { style: { fontSize: 20, fontWeight: 800, color: C.orange } },
                                  pr.weight,
                                  React.createElement(
                                    "span",
                                    { style: { fontSize: 13, fontWeight: 600, color: C.textLight } },
                                    "lb",
                                  ),
                                ),
                                React.createElement(
                                  "div",
                                  { style: { fontSize: 14, color: C.textMid, fontWeight: 700 } },
                                  "\xD7 ",
                                  pr.reps,
                                  " reps",
                                ),
                              ),
                            );
                          }),
                        );
                      }),
                ),
workoutTab === "history" &&
                  React.createElement(
                    "div",
                    null,
                    React.createElement(
                      "div",
                      {
                        style: {
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          marginBottom: 14,
                        },
                      },
                      React.createElement(
                        "div",
                        { style: { fontSize: 15, fontWeight: 800, color: C.text } },
                        "Garmin Activities (30 days)",
                      ),
                      React.createElement(
                        "button",
                        {
                          onClick: fetchGarminActivities,
                          style: {
                            padding: "8px 14px",
                            borderRadius: 10,
                            border: "none",
                            background: activitiesSyncing ? C.border : C.green,
                            color: "#fff",
                            fontWeight: 800,
                            fontSize: 13,
                            cursor: "pointer",
                            fontFamily: "inherit",
                          },
                        },
                        activitiesSyncing ? "Loading..." : "↻ Refresh",
                      ),
                    ),
                    !fitConnected &&
                      React.createElement(
                        "div",
                        {
                          style: { background: C.blueLight, borderRadius: 14, padding: 16, marginBottom: 14 },
                        },
                        React.createElement(
                          "div",
                          { style: { fontSize: 14, fontWeight: 800, color: C.blue, marginBottom: 8 } },
                          "Connect Google Fit to import Garmin activities",
                        ),
                        React.createElement(
                          "button",
                          {
                            onClick: connectGoogleFitScopes,
                            style: {
                              width: "100%",
                              padding: "12px",
                              borderRadius: 12,
                              border: "none",
                              background: C.blue,
                              color: "#fff",
                              fontWeight: 800,
                              fontSize: 14,
                              cursor: "pointer",
                              fontFamily: "inherit",
                            },
                          },
                          "Connect Google Fit",
                        ),
                      ),
                    garminActivities.length === 0 &&
                      fitConnected &&
                      React.createElement(
                        "div",
                        { style: { textAlign: "center", padding: "40px 20px", color: C.textLight } },
                        React.createElement(
                          "div",
                          { style: { fontSize: 40, marginBottom: 10 } },
                          "\uD83C\uDFC3",
                        ),
                        React.createElement(
                          "div",
                          { style: { fontSize: 15, fontWeight: 800, color: C.textMid, marginBottom: 6 } },
                          "No activities loaded",
                        ),
                        React.createElement(
                          "div",
                          { style: { fontSize: 13 } },
                          "Tap Refresh to load your Garmin activities",
                        ),
                      ),
                    garminActivities.map((act) =>
                      React.createElement(
                        "div",
                        {
                          key: act.id,
                          style: {
                            background: C.card,
                            borderRadius: 14,
                            border: "1px solid " + C.border,
                            padding: "14px 16px",
                            marginBottom: 10,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                          },
                        },
                        React.createElement(
                          "div",
                          null,
                          React.createElement(
                            "div",
                            { style: { fontSize: 15, fontWeight: 800, color: C.text } },
                            act.name,
                          ),
                          React.createElement(
                            "div",
                            { style: { fontSize: 12, color: C.textLight, marginTop: 2 } },
                            act.date,
                            " \xB7 ",
                            act.durationMins,
                            " min \xB7 ",
                            act.type,
                          ),
                        ),
                        React.createElement(
                          "button",
                          {
                            onClick: () => importActivityToWorkout(act),
                            style: {
                              padding: "8px 14px",
                              borderRadius: 10,
                              border: "none",
                              background: C.blueLight,
                              color: C.blue,
                              fontWeight: 800,
                              fontSize: 13,
                              cursor: "pointer",
                              fontFamily: "inherit",
                              flexShrink: 0,
                            },
                          },
                          "+ Import",
                        ),
                      ),
                    ),
                  ),
            );
          })(),
        tab === "challenge" &&
          (() => {
            try {
              var _TYPES$find;
              const TYPES = [
                { id: "steps", label: "Step Count", icon: "👟", desc: "Most steps wins" },
                { id: "workout", label: "Workouts", icon: "🏋️", desc: "Most sessions wins" },
                { id: "running", label: "Running", icon: "🏃", desc: "Most miles wins" },
                { id: "calories", label: "Calories Burned", icon: "🔥", desc: "Most calories wins" },
                { id: "active", label: "Active Minutes", icon: "⚡", desc: "Most active mins wins" },
                { id: "streak", label: "Log Streak", icon: "📋", desc: "Most days logged wins" },
                { id: "wellness", label: "Wellness", icon: "🌿", desc: "Points for habits" },
              ];
              const now = Date.now();
              const myChallenges = Object.values(challenges).sort((a, b) => {
                const ea = now > a.endsAt,
                  eb = now > b.endsAt;
                if (ea !== eb) return ea ? 1 : -1;
                return ea ? b.endsAt - a.endsAt : a.endsAt - b.endsAt;
              });
              const _firstEnded = myChallenges.findIndex((c) => now > c.endsAt);
              if (authLoading)
                return React.createElement(
                  "div",
                  { style: { textAlign: "center", padding: "60px 20px", color: C.textLight } },
                  React.createElement("div", { style: { fontSize: 48, marginBottom: 12 } }, "\u23F3"),
                  React.createElement(
                    "div",
                    { style: { fontSize: 16, fontWeight: 800, color: C.textMid } },
                    "Loading...",
                  ),
                );
              if (!googleUser)
                return React.createElement(
                  "div",
                  { style: { animation: "fadeIn 0.2s ease", textAlign: "center", padding: "40px 20px" } },
                  React.createElement("div", { style: { fontSize: 52, marginBottom: 16 } }, "\uD83C\uDFC6"),
                  React.createElement(
                    "div",
                    { style: { fontSize: 22, fontWeight: 800, color: C.text, marginBottom: 8 } },
                    "Head-to-Head Challenges",
                  ),
                  React.createElement(
                    "div",
                    { style: { fontSize: 15, color: C.textLight, marginBottom: 12 } },
                    "Sign in with Google to challenge friends, track progress, and sync your Garmin activities automatically.",
                  ),
                  React.createElement(
                    "div",
                    {
                      style: {
                        background: C.blueLight,
                        borderRadius: 14,
                        padding: 16,
                        marginBottom: 24,
                        textAlign: "left",
                      },
                    },
                    React.createElement(
                      "div",
                      { style: { fontSize: 14, fontWeight: 800, color: C.blue, marginBottom: 8 } },
                      "What you get:",
                    ),
                    [
                      "Challenge friends by email — no codes needed",
                      "Garmin runs & workouts auto-import",
                      "Real-time step sync via Google Fit",
                      "Permanent account — never lose your history",
                    ].map((t, i) =>
                      React.createElement(
                        "div",
                        { key: i, style: { fontSize: 13, color: C.textMid, marginBottom: 4 } },
                        "\u2713 ",
                        t,
                      ),
                    ),
                  ),
                  React.createElement(
                    "button",
                    {
                      onClick: signInWithGoogle,
                      style: {
                        width: "100%",
                        padding: "16px",
                        borderRadius: 14,
                        border: "none",
                        background: C.blue,
                        color: "#fff",
                        fontWeight: 800,
                        fontSize: 17,
                        cursor: "pointer",
                        fontFamily: "inherit",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 10,
                      },
                    },
                    React.createElement("span", { style: { fontSize: 20 } }, "G"),
                    " Sign in with Google",
                  ),
                );
              return React.createElement(
                "div",
                { style: { animation: "fadeIn 0.2s ease" } },
                React.createElement(
                  "div",
                  {
                    style: {
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 14,
                      background: C.card,
                      borderRadius: 14,
                      border: "1px solid " + C.border,
                      padding: "12px 14px",
                    },
                  },
                  React.createElement(
                    "div",
                    { style: { display: "flex", alignItems: "center", gap: 10 } },
                    userPhoto
                      ? React.createElement("img", {
                          src: userPhoto,
                          alt: "",
                          style: { width: 36, height: 36, borderRadius: 99, objectFit: "cover" },
                        })
                      : React.createElement(
                          "div",
                          {
                            style: {
                              width: 36,
                              height: 36,
                              borderRadius: 99,
                              background: C.blueLight,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: 16,
                              fontWeight: 800,
                              color: C.blue,
                            },
                          },
                          userName[0],
                        ),
                    React.createElement(
                      "div",
                      null,
                      React.createElement(
                        "div",
                        { style: { fontSize: 15, fontWeight: 800, color: C.text } },
                        userName,
                      ),
                      React.createElement("div", { style: { fontSize: 12, color: C.textLight } }, userEmail),
                    ),
                  ),
                  React.createElement(
                    "button",
                    {
                      onClick: signOut,
                      style: {
                        fontSize: 12,
                        color: C.textLight,
                        background: "none",
                        border: "1px solid " + C.border,
                        borderRadius: 8,
                        padding: "6px 12px",
                        cursor: "pointer",
                        fontFamily: "inherit",
                        fontWeight: 700,
                      },
                    },
                    "Sign out",
                  ),
                ),
                React.createElement(
                  "div",
                  {
                    style: {
                      background: fitConnected ? C.greenLight : C.bg,
                      borderRadius: 14,
                      border: "1px solid " + (fitConnected ? C.green : C.border),
                      padding: "12px 16px",
                      marginBottom: 14,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    },
                  },
                  React.createElement(
                    "div",
                    null,
                    React.createElement(
                      "div",
                      { style: { fontSize: 13, fontWeight: 800, color: fitConnected ? C.green : C.textMid } },
                      fitConnected ? "Google Fit + Garmin Connected" : "Google Fit Not Connected",
                    ),
                    React.createElement(
                      "div",
                      { style: { fontSize: 12, color: C.textLight, marginTop: 2 } },
                      fitConnected
                        ? fitSteps !== null
                          ? fitSteps.toLocaleString() + " steps today"
                          : "Tap sync to load"
                        : "Connect to sync Garmin activities",
                    ),
                  ),
                  fitConnected
                    ? React.createElement(
                        "div",
                        { style: { display: "flex", gap: 6 } },
                        React.createElement(
                          "button",
                          {
                            onClick: () => fetchAllFitData(),
                            style: {
                              padding: "7px 12px",
                              borderRadius: 10,
                              border: "none",
                              background: fitSyncing ? C.border : C.green,
                              color: "#fff",
                              fontWeight: 800,
                              fontSize: 13,
                              cursor: "pointer",
                              fontFamily: "inherit",
                            },
                          },
                          fitSyncing ? "..." : "↻",
                        ),
                        React.createElement(
                          "button",
                          {
                            onClick: disconnectGoogleFit,
                            style: {
                              padding: "7px 10px",
                              borderRadius: 10,
                              border: "1px solid " + C.border,
                              background: C.card,
                              color: C.textLight,
                              fontWeight: 700,
                              fontSize: 12,
                              cursor: "pointer",
                              fontFamily: "inherit",
                            },
                          },
                          "Disconnect",
                        ),
                      )
                    : React.createElement(
                        "button",
                        {
                          onClick: connectGoogleFitScopes,
                          style: {
                            padding: "9px 14px",
                            borderRadius: 10,
                            border: "none",
                            background: C.blue,
                            color: "#fff",
                            fontWeight: 800,
                            fontSize: 13,
                            cursor: "pointer",
                            fontFamily: "inherit",
                          },
                        },
                        "Connect Fit",
                      ),
                ),
                React.createElement(Segmented, { C: C, options: [["browse", "Challenges"], ["create", "New challenge"]], value: challengeTab === "activities" ? "browse" : challengeTab, onChange: (t) => setChallengeTab(t) }),
                challengeTab === "browse" &&
                  React.createElement(
                    "div",
                    null,
                    pendingInvites.length > 0 &&
                      React.createElement(
                        "div",
                        { style: { marginBottom: 14 } },
                        React.createElement(
                          "div",
                          { style: { fontSize: 14, fontWeight: 800, color: C.text, marginBottom: 10 } },
                          "Pending Invites",
                        ),
                        pendingInvites.map((inv) =>
                          React.createElement(
                            "div",
                            {
                              key: inv.id,
                              style: {
                                background: C.card,
                                borderRadius: 14,
                                border: `2px solid ${C.green}`,
                                padding: 14,
                                marginBottom: 10,
                              },
                            },
                            React.createElement(
                              "div",
                              { style: { fontSize: 15, fontWeight: 800, color: C.text, marginBottom: 4 } },
                              "\uD83C\uDFC6 ",
                              inv.name,
                            ),
                            React.createElement(
                              "div",
                              { style: { fontSize: 13, color: C.textMid, marginBottom: 12 } },
                              React.createElement("strong", null, inv.from),
                              " challenged you \xB7 ",
                              inv.type === "steps" ? "Most steps wins" : inv.type,
                            ),
                            React.createElement(
                              "div",
                              { style: { display: "flex", gap: 8 } },
                              React.createElement(
                                "button",
                                {
                                  onClick: () => acceptInvite(inv.id, inv.challengeId),
                                  style: {
                                    flex: 2,
                                    padding: "11px",
                                    borderRadius: 12,
                                    border: "none",
                                    background: C.green,
                                    color: "#fff",
                                    fontWeight: 800,
                                    fontSize: 14,
                                    cursor: "pointer",
                                    fontFamily: "inherit",
                                  },
                                },
                                "Accept \uD83C\uDFAF",
                              ),
                              React.createElement(
                                "button",
                                {
                                  onClick: async () => {
                                    const emailKey = userEmail.replace(/\./g, ",");
                                    await db.ref("challengeInvites/" + emailKey + "/" + inv.id).remove();
                                  },
                                  style: {
                                    flex: 1,
                                    padding: "11px",
                                    borderRadius: 12,
                                    border: `1px solid ${C.border}`,
                                    background: "transparent",
                                    color: C.textLight,
                                    fontWeight: 700,
                                    fontSize: 13,
                                    cursor: "pointer",
                                    fontFamily: "inherit",
                                  },
                                },
                                "Decline",
                              ),
                            ),
                          ),
                        ),
                      ),
                    myChallenges.length === 0
                      ? React.createElement(
                          "div",
                          { style: { textAlign: "center", padding: "40px 20px", color: C.textLight } },
                          React.createElement(
                            "div",
                            { style: { fontSize: 48, marginBottom: 12 } },
                            "\uD83E\uDD4A",
                          ),
                          React.createElement(
                            "div",
                            { style: { fontSize: 17, fontWeight: 800, color: C.textMid, marginBottom: 8 } },
                            "No active challenges",
                          ),
                          React.createElement(
                            "div",
                            { style: { fontSize: 14, marginBottom: 24 } },
                            "Create one and invite a friend by email",
                          ),
                          React.createElement(
                            "button",
                            {
                              onClick: () => setChallengeTab("create"),
                              style: {
                                padding: "13px 28px",
                                borderRadius: 12,
                                border: "none",
                                background: C.blue,
                                color: "#fff",
                                fontWeight: 800,
                                fontSize: 15,
                                cursor: "pointer",
                                fontFamily: "inherit",
                              },
                            },
                            "Create Challenge",
                          ),
                        )
                      : myChallenges.map((ch, _ci) => {
                          var _ch$players4;
                          const players = Object.values(ch.players || {}).sort(
                            (a, b) => (b.progress || 0) - (a.progress || 0),
                          );
                          const myEntry =
                            ((_ch$players4 = ch.players) === null || _ch$players4 === void 0
                              ? void 0
                              : _ch$players4[userId]) ||
                            Object.values(ch.players || {}).find(
                              (p) => p.uid === userId || p.email === userEmail,
                            );
                          const me = myEntry;
                          const myProgress = (me === null || me === void 0 ? void 0 : me.progress) || 0;
                          const opponent = players.find(
                            (p) => p.uid !== userId && p.email !== userEmail && (p.uid || p.email || p.name),
                          );
                          const oppProgress =
                            (opponent === null || opponent === void 0 ? void 0 : opponent.progress) || 0;
                          const isMostWins = ch.mostWins || ch.type === "steps";
                          const maxProgress = Math.max(myProgress, oppProgress, 1);
                          const pct = isMostWins
                            ? Math.min((myProgress / maxProgress) * 100, 100)
                            : Math.min((myProgress / ch.goal) * 100, 100);
                          const oppPct = isMostWins
                            ? Math.min((oppProgress / maxProgress) * 100, 100)
                            : Math.min((oppProgress / ch.goal) * 100, 100);
                          const daysLeft = Math.max(0, Math.ceil((ch.endsAt - now) / 86400000));
                          const ended = now > ch.endsAt;
                          const typeInfo = TYPES.find((t) => t.id === ch.type) || TYPES[0];
                          const unitLabel =
                            ch.type === "steps"
                              ? "steps"
                              : ch.type === "workout"
                                ? "sessions"
                                : ch.type === "running"
                                  ? "mi"
                                  : ch.type === "calories"
                                    ? "cal"
                                    : ch.type === "active"
                                      ? "mins"
                                      : ch.type === "wellness"
                                        ? "pts"
                                        : "days";
                          const winner = ended
                            ? myProgress > oppProgress
                              ? "you"
                              : myProgress < oppProgress
                                ? "them"
                                : "tie"
                            : null;
                          const leading =
                            !ended && opponent
                              ? myProgress > oppProgress
                                ? "you"
                                : myProgress < oppProgress
                                  ? "them"
                                  : "tied"
                              : null;
                          const _card = React.createElement(
                            "div",
                            {
                              key: ch.id,
                              style: {
                                background: C.card,
                                borderRadius: 16,
                                border: "1px solid " + C.border,
                                padding: 16,
                                marginBottom: 14,
                                boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
                                opacity: ended ? 0.85 : 1,
                              },
                            },
                            React.createElement(
                              "div",
                              {
                                style: {
                                  display: "flex",
                                  alignItems: "flex-start",
                                  justifyContent: "space-between",
                                  marginBottom: 12,
                                },
                              },
                              React.createElement(
                                "div",
                                null,
                                React.createElement(
                                  "div",
                                  { style: { fontSize: 17, fontWeight: 800, color: C.text } },
                                  typeInfo.icon,
                                  " ",
                                  ch.name,
                                ),
                                React.createElement(
                                  "div",
                                  {
                                    style: {
                                      fontSize: 13,
                                      color: C.textLight,
                                      fontWeight: 600,
                                      marginTop: 2,
                                    },
                                  },
                                  (typeInfo === null || typeInfo === void 0 ? void 0 : typeInfo.desc) ||
                                    "Most wins",
                                  " \xB7 ",
                                  ended ? "Ended" : daysLeft + " day" + (daysLeft !== 1 ? "s" : "") + " left",
                                ),
                              ),
                              React.createElement(
                                "div",
                                {
                                  style: {
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "flex-end",
                                    gap: 4,
                                  },
                                },
                                ended &&
                                  winner &&
                                  React.createElement(
                                    "div",
                                    {
                                      style: {
                                        fontSize: 13,
                                        fontWeight: 800,
                                        padding: "4px 10px",
                                        borderRadius: 99,
                                        background:
                                          winner === "you" ? C.green : winner === "tie" ? C.orange : C.red,
                                        color: "#fff",
                                      },
                                    },
                                    winner === "you" ? "Won!" : winner === "tie" ? "Tie" : "Lost",
                                  ),
                                leading &&
                                  React.createElement(
                                    "div",
                                    {
                                      style: {
                                        fontSize: 12,
                                        fontWeight: 800,
                                        padding: "3px 8px",
                                        borderRadius: 99,
                                        background:
                                          leading === "you"
                                            ? C.greenLight
                                            : leading === "tied"
                                              ? C.orangeLight
                                              : C.redLight,
                                        color:
                                          leading === "you" ? C.green : leading === "tied" ? C.orange : C.red,
                                      },
                                    },
                                    leading === "you"
                                      ? "Leading"
                                      : leading === "tied"
                                        ? "Tied"
                                        : "Behind",
                                  ),
                              ),
                            ),
                            React.createElement(
                              "div",
                              { style: { marginBottom: 14 } },
                              React.createElement(
                                "div",
                                { style: { marginBottom: 8 } },
                                React.createElement(
                                  "div",
                                  {
                                    style: {
                                      display: "flex",
                                      justifyContent: "space-between",
                                      marginBottom: 4,
                                    },
                                  },
                                  React.createElement(
                                    "div",
                                    { style: { display: "flex", alignItems: "center", gap: 6 } },
                                    userPhoto &&
                                      React.createElement("img", {
                                        src: userPhoto,
                                        alt: "",
                                        style: {
                                          width: 20,
                                          height: 20,
                                          borderRadius: 99,
                                          objectFit: "cover",
                                        },
                                      }),
                                    React.createElement(
                                      "span",
                                      { style: { fontSize: 14, fontWeight: 800, color: C.blue } },
                                      userName,
                                      " (you)",
                                    ),
                                  ),
                                  React.createElement(
                                    "span",
                                    { style: { fontSize: 14, fontWeight: 800, color: C.blue } },
                                    myProgress.toLocaleString() + " " + unitLabel,
                                  ),
                                ),
                                React.createElement(
                                  "div",
                                  {
                                    style: {
                                      height: 10,
                                      background: C.border,
                                      borderRadius: 99,
                                      overflow: "hidden",
                                    },
                                  },
                                  React.createElement("div", {
                                    style: {
                                      height: "100%",
                                      width: pct + "%",
                                      background: C.blue,
                                      borderRadius: 99,
                                      transition: "width 0.5s ease",
                                    },
                                  }),
                                ),
                                ch.type === "wellness" &&
                                  (() => {
                                    const myStepLog = me?.stepLog || {};
                                    const myTotalSteps = Object.values(myStepLog).reduce(
                                      (a, v) => a + (v || 0),
                                      0,
                                    );
                                    const myTodaySteps =
                                      me?.steps && me.stepsDate === todayKey() ? me.steps : 0;
                                    return React.createElement(
                                      "div",
                                      {
                                        style: { fontSize: 11, color: C.blue, marginTop: 3, fontWeight: 700 },
                                      },
                                      myTodaySteps > 0
                                        ? "👟 " + myTodaySteps.toLocaleString() + " today"
                                        : "0 today",
                                      myTotalSteps > 0 &&
                                        React.createElement(
                                          "span",
                                          { style: { color: C.textMid, fontWeight: 600 } },
                                          " · " + myTotalSteps.toLocaleString() + " total",
                                        ),
                                    );
                                  })(),
                                isMostWins &&
                                  (me === null || me === void 0 ? void 0 : me.lastSynced) &&
                                  React.createElement(
                                    "div",
                                    { style: { fontSize: 11, color: C.textLight, marginTop: 3 } },
                                    "Last synced ",
                                    new Date(me.lastSynced).toLocaleTimeString("en-US", {
                                      hour: "numeric",
                                      minute: "2-digit",
                                    }),
                                  ),
                              ),
                              React.createElement(
                                "div",
                                {
                                  style: {
                                    textAlign: "center",
                                    fontSize: 13,
                                    fontWeight: 800,
                                    color: C.textLight,
                                    marginBottom: 8,
                                  },
                                },
                                "VS",
                              ),
                              opponent
                                ? React.createElement(
                                    "div",
                                    null,
                                    React.createElement(
                                      "div",
                                      {
                                        style: {
                                          display: "flex",
                                          justifyContent: "space-between",
                                          marginBottom: 4,
                                        },
                                      },
                                      React.createElement(
                                        "div",
                                        { style: { display: "flex", alignItems: "center", gap: 6 } },
                                        opponent.photo &&
                                          React.createElement("img", {
                                            src: opponent.photo,
                                            alt: "",
                                            style: {
                                              width: 20,
                                              height: 20,
                                              borderRadius: 99,
                                              objectFit: "cover",
                                            },
                                          }),
                                        React.createElement(
                                          "span",
                                          { style: { fontSize: 14, fontWeight: 800, color: C.orange } },
                                          opponent.name,
                                        ),
                                      ),
                                      React.createElement(
                                        "span",
                                        { style: { fontSize: 14, fontWeight: 800, color: C.orange } },
                                        oppProgress.toLocaleString() + " " + unitLabel,
                                      ),
                                    ),
                                    React.createElement(
                                      "div",
                                      {
                                        style: {
                                          height: 10,
                                          background: C.border,
                                          borderRadius: 99,
                                          overflow: "hidden",
                                        },
                                      },
                                      React.createElement("div", {
                                        style: {
                                          height: "100%",
                                          width: oppPct + "%",
                                          background: C.orange,
                                          borderRadius: 99,
                                          transition: "width 0.5s ease",
                                        },
                                      }),
                                    ),
                                    ch.type === "wellness" &&
                                      (() => {
                                        const oppStepLog = opponent?.stepLog || {};
                                        const oppTotalSteps = Object.values(oppStepLog).reduce(
                                          (a, v) => a + (v || 0),
                                          0,
                                        );
                                        const oppTodaySteps =
                                          opponent?.steps && opponent.stepsDate === todayKey()
                                            ? opponent.steps
                                            : 0;
                                        return React.createElement(
                                          "div",
                                          {
                                            style: {
                                              fontSize: 11,
                                              color: C.orange,
                                              marginTop: 3,
                                              fontWeight: 700,
                                            },
                                          },
                                          oppTodaySteps > 0
                                            ? "👟 " + oppTodaySteps.toLocaleString() + " today"
                                            : "0 today",
                                          oppTotalSteps > 0 &&
                                            React.createElement(
                                              "span",
                                              { style: { color: C.textMid, fontWeight: 600 } },
                                              " · " + oppTotalSteps.toLocaleString() + " total",
                                            ),
                                        );
                                      })(),
                                    isMostWins &&
                                      (opponent === null || opponent === void 0
                                        ? void 0
                                        : opponent.lastSynced) &&
                                      React.createElement(
                                        "div",
                                        { style: { fontSize: 11, color: C.textLight, marginTop: 3 } },
                                        "Last synced ",
                                        new Date(opponent.lastSynced).toLocaleTimeString("en-US", {
                                          hour: "numeric",
                                          minute: "2-digit",
                                        }),
                                      ),
                                  )
                                : React.createElement(
                                    "div",
                                    {
                                      style: {
                                        textAlign: "center",
                                        padding: 12,
                                        background: C.bg,
                                        borderRadius: 10,
                                        fontSize: 13,
                                        color: C.textLight,
                                      },
                                    },
                                    "Waiting for opponent \u2014 invite them from the Create tab",
                                  ),
                            ),
                            !ended &&
                              React.createElement(
                                "div",
                                { style: { marginBottom: 10 } },
                                React.createElement(
                                  "div",
                                  {
                                    style: {
                                      fontSize: 13,
                                      fontWeight: 800,
                                      color: C.textMid,
                                      marginBottom: 8,
                                    },
                                  },
                                  "Log Progress",
                                ),
                                ch.type === "workout" &&
                                  React.createElement(
                                    "button",
                                    {
                                      onClick: () => logChallengeProgress(ch.id, 1),
                                      style: {
                                        width: "100%",
                                        padding: "12px",
                                        borderRadius: 12,
                                        border: "none",
                                        background: C.blue,
                                        color: "#fff",
                                        fontWeight: 800,
                                        fontSize: 14,
                                        cursor: "pointer",
                                        fontFamily: "inherit",
                                      },
                                    },
                                    "+ 1 Workout Session",
                                  ),
                                ch.type === "wellness" &&
                                  (() => {
                                    const today = todayKey();
                                    const mealsCount = (entries[today] || []).length;
                                    const hasWeighIn = !!weightLog[today];
                                    const hasWater = (waterLog[today] || 0) >= waterGoal;
                                    const hasWorkout = (workouts[today] || []).length > 0;
                                    const stepPtsUi = Math.min(Math.floor((fitSteps || 0) / 5000), 4);
                                    const calUi = (fitHealth && fitHealth.calsBurned) || 0;
                                    const calPtsUi =
                                      calUi >= 3500 ? 3 : calUi >= 3000 ? 2 : calUi >= 2500 ? 1 : 0;
                                    const items = [
                                      {
                                        done: mealsCount >= 3,
                                        label: "Meals",
                                        sub: "3+ logged today",
                                        pts: 1,
                                      },
                                      {
                                        done: hasWeighIn,
                                        label: "Weigh-in",
                                        sub: "Counts toward Sunday bonus",
                                        pts: 0,
                                      },
                                      { done: hasWater, label: "Water", sub: "Goal reached", pts: 2 },
                                      { done: hasWorkout, label: "Workout", sub: "Logged today", pts: 3 },
                                      {
                                        done: stepPtsUi > 0,
                                        label: "Steps",
                                        sub: (fitSteps || 0).toLocaleString() + " today",
                                        pts: stepPtsUi,
                                      },
                                      {
                                        done: calPtsUi > 0,
                                        label: "Calories",
                                        sub: calUi.toLocaleString() + " burned today",
                                        pts: calPtsUi,
                                      },
                                    ];
                                    return React.createElement(
                                      "div",
                                      {
                                        style: {
                                          background: C.greenLight,
                                          borderRadius: 12,
                                          padding: "12px 14px",
                                          marginBottom: 8,
                                        },
                                      },
                                      React.createElement(
                                        "div",
                                        {
                                          style: {
                                            fontSize: 13,
                                            fontWeight: 800,
                                            color: C.green,
                                            marginBottom: 8,
                                          },
                                        },
                                        "Today’s Wellness Points",
                                      ),
                                      React.createElement(
                                        "div",
                                        {
                                          style: {
                                            display: "grid",
                                            gridTemplateColumns: "repeat(3,1fr)",
                                            gap: 8,
                                            marginBottom: 8,
                                          },
                                        },
                                        items.map((item) =>
                                          React.createElement(
                                            "div",
                                            {
                                              key: item.label,
                                              style: {
                                                padding: "10px 8px",
                                                borderRadius: 10,
                                                border: "1.5px solid " + C.green + "44",
                                                background: item.done ? C.card : C.bg,
                                                opacity: item.done ? 1 : 0.55,
                                                textAlign: "center",
                                              },
                                            },
                                            React.createElement(
                                              "div",
                                              { style: { fontSize: 16, marginBottom: 3 } },
                                              item.label.split(" ")[0],
                                            ),
                                            React.createElement(
                                              "div",
                                              {
                                                style: {
                                                  fontSize: 11,
                                                  fontWeight: 800,
                                                  color: item.done ? C.green : C.textLight,
                                                },
                                              },
                                              item.pts === 0
                                                ? item.done
                                                  ? "✓ Logged"
                                                  : "Log this week"
                                                : item.done
                                                  ? "✓ +" + item.pts + " pt"
                                                  : "+" + item.pts + " pt",
                                            ),
                                            React.createElement(
                                              "div",
                                              { style: { fontSize: 10, color: C.textLight } },
                                              item.sub,
                                            ),
                                          ),
                                        ),
                                      ),
                                      React.createElement(
                                        "div",
                                        { style: { fontSize: 11, color: C.textMid, textAlign: "center" } },
                                        "Points are awarded automatically each day ✨",
                                      ),
                                      React.createElement(
                                        "div",
                                        {
                                          style: {
                                            fontSize: 11,
                                            color: C.green,
                                            textAlign: "center",
                                            fontWeight: 700,
                                            marginTop: 6,
                                          },
                                        },
                                        "Sunday bonus: extra points for every day each habit was hit last week",
                                      ),
                                    );
                                  })(),
                                ch.type === "running" &&
                                  (() => {
                                    const rKey = "run-" + ch.id;
                                    return React.createElement(
                                      "div",
                                      { style: { display: "flex", gap: 8 } },
                                      React.createElement("input", {
                                        type: "number",
                                        placeholder: "Miles run",
                                        id: rKey,
                                        style: { ...inputStyle, flex: 1, padding: "10px 12px" },
                                      }),
                                      React.createElement(
                                        "button",
                                        {
                                          onClick: () => {
                                            var _document$getElementB2;
                                            const v = parseFloat(
                                              ((_document$getElementB2 = document.getElementById(rKey)) ===
                                                null || _document$getElementB2 === void 0
                                                ? void 0
                                                : _document$getElementB2.value) || 0,
                                            );
                                            if (v > 0) {
                                              logChallengeProgress(ch.id, v);
                                              document.getElementById(rKey).value = "";
                                            }
                                          },
                                          style: {
                                            padding: "11px 16px",
                                            borderRadius: 12,
                                            border: "none",
                                            background: C.green,
                                            color: "#fff",
                                            fontWeight: 800,
                                            cursor: "pointer",
                                            fontFamily: "inherit",
                                          },
                                        },
                                        "Log",
                                      ),
                                    );
                                  })(),
                                (ch.type === "calories" || ch.type === "active") &&
                                  ((_ch$players5a) => {
                                    const myLastSync =
                                      (_ch$players5a = ch.players) === null ||
                                      _ch$players5a === void 0 ||
                                      (_ch$players5a = _ch$players5a[userId]) === null ||
                                      _ch$players5a === void 0
                                        ? void 0
                                        : _ch$players5a.lastSynced;
                                    return React.createElement(
                                      "div",
                                      null,
                                      fitConnected
                                        ? React.createElement(
                                            "div",
                                            null,
                                            React.createElement(
                                              "div",
                                              {
                                                style: {
                                                  background: C.greenLight,
                                                  borderRadius: 12,
                                                  padding: "12px 14px",
                                                  marginBottom: 8,
                                                },
                                              },
                                              React.createElement(
                                                "div",
                                                {
                                                  style: {
                                                    fontSize: 13,
                                                    fontWeight: 800,
                                                    color: C.green,
                                                    marginBottom: 2,
                                                  },
                                                },
                                                ch.type === "calories"
                                                  ? "Garmin → Google Fit → Challenge"
                                                  : "Garmin → Google Fit → Challenge",
                                              ),
                                              React.createElement(
                                                "div",
                                                { style: { fontSize: 13, color: C.textMid } },
                                                ch.type === "calories"
                                                  ? "Syncs total active calories burned since challenge started"
                                                  : "Syncs total active minutes since challenge started",
                                              ),
                                              myLastSync &&
                                                React.createElement(
                                                  "div",
                                                  {
                                                    style: { fontSize: 12, color: C.textLight, marginTop: 4 },
                                                  },
                                                  "Last synced: ",
                                                  new Date(myLastSync).toLocaleString("en-US", {
                                                    month: "short",
                                                    day: "numeric",
                                                    hour: "numeric",
                                                    minute: "2-digit",
                                                  }),
                                                ),
                                            ),
                                            React.createElement(
                                              "button",
                                              {
                                                onClick: () => syncFitStepsToChallenge(ch.id),
                                                disabled: fitSyncing,
                                                style: {
                                                  width: "100%",
                                                  padding: "13px",
                                                  borderRadius: 12,
                                                  border: "none",
                                                  background: fitSyncing ? C.border : C.green,
                                                  color: "#fff",
                                                  fontWeight: 800,
                                                  fontSize: 15,
                                                  cursor: "pointer",
                                                  fontFamily: "inherit",
                                                },
                                              },
                                              fitSyncing
                                                ? "Syncing..."
                                                : "↻ Sync " +
                                                    (ch.type === "calories"
                                                      ? "Calories 🔥"
                                                      : "Active Mins ⚡") +
                                                    " from Garmin",
                                            ),
                                          )
                                        : React.createElement(
                                            "div",
                                            null,
                                            React.createElement(
                                              "div",
                                              {
                                                style: {
                                                  background: C.orangeLight,
                                                  borderRadius: 10,
                                                  padding: "10px 14px",
                                                  marginBottom: 8,
                                                  fontSize: 13,
                                                  color: C.orange,
                                                  fontWeight: 700,
                                                },
                                              },
                                              "Connect Google Fit to auto-sync Garmin data",
                                            ),
                                            React.createElement(
                                              "button",
                                              {
                                                onClick: connectGoogleFitScopes,
                                                style: {
                                                  width: "100%",
                                                  padding: "12px",
                                                  borderRadius: 12,
                                                  border: "none",
                                                  background: C.orange,
                                                  color: "#fff",
                                                  fontWeight: 800,
                                                  fontSize: 14,
                                                  cursor: "pointer",
                                                  fontFamily: "inherit",
                                                },
                                              },
                                              "Connect Google Fit",
                                            ),
                                          ),
                                    );
                                  })(),
                                ch.type === "steps" &&
                                  ((_ch$players5) => {
                                    const myLastSync =
                                      (_ch$players5 = ch.players) === null ||
                                      _ch$players5 === void 0 ||
                                      (_ch$players5 = _ch$players5[userId]) === null ||
                                      _ch$players5 === void 0
                                        ? void 0
                                        : _ch$players5.lastSynced;
                                    return React.createElement(
                                      "div",
                                      null,
                                      fitConnected
                                        ? React.createElement(
                                            "div",
                                            null,
                                            React.createElement(
                                              "div",
                                              {
                                                style: {
                                                  background: C.greenLight,
                                                  borderRadius: 12,
                                                  padding: "12px 14px",
                                                  marginBottom: 8,
                                                },
                                              },
                                              React.createElement(
                                                "div",
                                                {
                                                  style: {
                                                    fontSize: 13,
                                                    fontWeight: 800,
                                                    color: C.green,
                                                    marginBottom: 2,
                                                  },
                                                },
                                                "Garmin → Google Fit → Challenge",
                                              ),
                                              React.createElement(
                                                "div",
                                                { style: { fontSize: 13, color: C.textMid } },
                                                "Syncs total steps since challenge started",
                                              ),
                                              myLastSync &&
                                                React.createElement(
                                                  "div",
                                                  {
                                                    style: { fontSize: 12, color: C.textLight, marginTop: 4 },
                                                  },
                                                  "Last synced: ",
                                                  new Date(myLastSync).toLocaleString("en-US", {
                                                    month: "short",
                                                    day: "numeric",
                                                    hour: "numeric",
                                                    minute: "2-digit",
                                                  }),
                                                ),
                                            ),
                                            React.createElement(
                                              "button",
                                              {
                                                onClick: () => syncFitStepsToChallenge(ch.id),
                                                style: {
                                                  width: "100%",
                                                  padding: "13px",
                                                  borderRadius: 12,
                                                  border: "none",
                                                  background: fitSyncing ? C.border : C.green,
                                                  color: "#fff",
                                                  fontWeight: 800,
                                                  fontSize: 15,
                                                  cursor: "pointer",
                                                  fontFamily: "inherit",
                                                },
                                              },
                                              fitSyncing
                                                ? "Syncing..."
                                                : "↻ Sync " +
                                                    (ch.type === "calories"
                                                      ? "Calories 🔥"
                                                      : ch.type === "active"
                                                        ? "Active Mins ⚡"
                                                        : ch.type === "running"
                                                          ? "Distance 🏃"
                                                          : "Steps 👟") +
                                                    " from Garmin",
                                            ),
                                          )
                                        : React.createElement(
                                            "div",
                                            null,
                                            React.createElement(
                                              "div",
                                              {
                                                style: {
                                                  background: C.blueLight,
                                                  borderRadius: 10,
                                                  padding: "10px 14px",
                                                  marginBottom: 8,
                                                  fontSize: 13,
                                                  color: C.blue,
                                                  fontWeight: 700,
                                                },
                                              },
                                              "Connect Google Fit to auto-sync Garmin steps",
                                            ),
                                            React.createElement(
                                              "button",
                                              {
                                                onClick: connectGoogleFitScopes,
                                                style: {
                                                  width: "100%",
                                                  padding: "11px",
                                                  borderRadius: 12,
                                                  border: "none",
                                                  background: C.blue,
                                                  color: "#fff",
                                                  fontWeight: 800,
                                                  fontSize: 14,
                                                  cursor: "pointer",
                                                  fontFamily: "inherit",
                                                  marginBottom: 8,
                                                },
                                              },
                                              "Connect Google Fit",
                                            ),
                                          ),
                                    );
                                  })(),
                              ),
                            opponent &&
                              React.createElement(
                                "div",
                                { style: { marginBottom: 10 } },
                                React.createElement(
                                  "div",
                                  {
                                    style: {
                                      fontSize: 13,
                                      fontWeight: 800,
                                      color: C.textMid,
                                      marginBottom: 8,
                                    },
                                  },
                                  "Trash Talk",
                                ),
                                (taunts[ch.id] || [])
                                  .slice(-3)
                                  .map((t, i) =>
                                    React.createElement(
                                      "div",
                                      {
                                        key: i,
                                        style: {
                                          display: "flex",
                                          gap: 8,
                                          marginBottom: 6,
                                          alignItems: "flex-start",
                                        },
                                      },
                                      t.photo
                                        ? React.createElement("img", {
                                            src: t.photo,
                                            alt: "",
                                            style: {
                                              width: 24,
                                              height: 24,
                                              borderRadius: 99,
                                              objectFit: "cover",
                                              flexShrink: 0,
                                            },
                                          })
                                        : React.createElement(
                                            "div",
                                            {
                                              style: {
                                                width: 24,
                                                height: 24,
                                                borderRadius: 99,
                                                background: C.blueLight,
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                fontSize: 10,
                                                fontWeight: 800,
                                                color: C.blue,
                                                flexShrink: 0,
                                              },
                                            },
                                            t.from[0],
                                          ),
                                      React.createElement(
                                        "div",
                                        {
                                          style: {
                                            background: t.from === userName ? C.blueLight : C.bg,
                                            borderRadius: "0 10px 10px 10px",
                                            padding: "7px 10px",
                                            flex: 1,
                                          },
                                        },
                                        React.createElement(
                                          "div",
                                          {
                                            style: {
                                              fontSize: 11,
                                              fontWeight: 800,
                                              color: t.from === userName ? C.blue : C.textMid,
                                              marginBottom: 2,
                                            },
                                          },
                                          t.from,
                                        ),
                                        React.createElement(
                                          "div",
                                          { style: { fontSize: 13, color: C.text } },
                                          t.msg,
                                        ),
                                      ),
                                    ),
                                  ),
                                React.createElement(
                                  "div",
                                  { style: { display: "flex", gap: 8, marginTop: 8 } },
                                  React.createElement("input", {
                                    placeholder: "Send a taunt... \uD83D\uDE24",
                                    value: tauntInput,
                                    onChange: (e) => setTauntInput(e.target.value),
                                    onKeyDown: (e) => e.key === "Enter" && sendTaunt(ch.id),
                                    style: { ...inputStyle, flex: 1, padding: "9px 12px", fontSize: 13 },
                                  }),
                                  React.createElement(
                                    "button",
                                    {
                                      onClick: () => sendTaunt(ch.id),
                                      style: {
                                        padding: "9px 14px",
                                        borderRadius: 10,
                                        border: "none",
                                        background: C.orange,
                                        color: "#fff",
                                        fontWeight: 800,
                                        fontSize: 13,
                                        cursor: "pointer",
                                        fontFamily: "inherit",
                                      },
                                    },
                                    "Send",
                                  ),
                                ),
                              ),
                            React.createElement(
                              "button",
                              {
                                onClick: () => leaveChallenge(ch.id),
                                style: {
                                  width: "100%",
                                  padding: "9px",
                                  borderRadius: 10,
                                  border: "1px solid " + C.border,
                                  background: "transparent",
                                  color: C.textLight,
                                  fontWeight: 700,
                                  fontSize: 13,
                                  cursor: "pointer",
                                  fontFamily: "inherit",
                                },
                              },
                              "Leave Challenge",
                            ),
                          );
                          const _hdr =
                            ended && _ci === _firstEnded
                              ? React.createElement(
                                  "div",
                                  {
                                    key: "hdr-finished",
                                    style: {
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "space-between",
                                      margin: "6px 0 10px",
                                    },
                                  },
                                  React.createElement(
                                    "div",
                                    { style: { fontSize: 14, fontWeight: 800, color: C.text } },
                                    "Finished Challenges",
                                  ),
                                  React.createElement(
                                    "button",
                                    {
                                      onClick: () => {
                                        myChallenges
                                          .filter((c) => now > c.endsAt)
                                          .forEach((c) => leaveChallenge(c.id));
                                        showToast("Finished challenges moved to Past Challenges");
                                      },
                                      style: {
                                        padding: "6px 12px",
                                        borderRadius: 8,
                                        border: "1px solid " + C.border,
                                        background: "transparent",
                                        color: C.textMid,
                                        fontWeight: 700,
                                        fontSize: 12,
                                        cursor: "pointer",
                                        fontFamily: "inherit",
                                      },
                                    },
                                    "Clear finished",
                                  ),
                                )
                              : null;
                          return React.createElement(React.Fragment, { key: ch.id }, _hdr, _card);
                        }),
                    challengeHistory.length > 0 &&
                      React.createElement(
                        "div",
                        { style: { marginTop: 8 } },
                        React.createElement(
                          "div",
                          { style: { fontSize: 14, fontWeight: 800, color: C.text, marginBottom: 10 } },
                          "Past Challenges",
                        ),
                        (() => {
                          const wins = challengeHistory.filter((h) => h.result === "win").length;
                          const losses = challengeHistory.filter((h) => h.result === "loss").length;
                          const ties = challengeHistory.filter((h) => h.result === "tie").length;
                          return React.createElement(
                            "div",
                            {
                              style: {
                                background: C.card,
                                borderRadius: 12,
                                border: "1px solid " + C.border,
                                padding: "10px 14px",
                                marginBottom: 10,
                                display: "flex",
                                gap: 16,
                                justifyContent: "center",
                              },
                            },
                            React.createElement(
                              "div",
                              { style: { textAlign: "center" } },
                              React.createElement(
                                "div",
                                { style: { fontSize: 22, fontWeight: 800, color: C.green } },
                                wins,
                              ),
                              React.createElement(
                                "div",
                                { style: { fontSize: 11, color: C.textLight, fontWeight: 700 } },
                                "Wins",
                              ),
                            ),
                            React.createElement(
                              "div",
                              { style: { textAlign: "center" } },
                              React.createElement(
                                "div",
                                { style: { fontSize: 22, fontWeight: 800, color: C.red } },
                                losses,
                              ),
                              React.createElement(
                                "div",
                                { style: { fontSize: 11, color: C.textLight, fontWeight: 700 } },
                                "Losses",
                              ),
                            ),
                            React.createElement(
                              "div",
                              { style: { textAlign: "center" } },
                              React.createElement(
                                "div",
                                { style: { fontSize: 22, fontWeight: 800, color: C.orange } },
                                ties,
                              ),
                              React.createElement(
                                "div",
                                { style: { fontSize: 11, color: C.textLight, fontWeight: 700 } },
                                "Ties",
                              ),
                            ),
                            React.createElement(
                              "div",
                              { style: { textAlign: "center" } },
                              React.createElement(
                                "div",
                                { style: { fontSize: 22, fontWeight: 800, color: C.blue } },
                                challengeHistory.length,
                              ),
                              React.createElement(
                                "div",
                                { style: { fontSize: 11, color: C.textLight, fontWeight: 700 } },
                                "Total",
                              ),
                            ),
                          );
                        })(),
                        challengeHistory
                          .slice(0, 5)
                          .map((h, i) =>
                            React.createElement(
                              "div",
                              {
                                key: i,
                                style: {
                                  background: C.card,
                                  borderRadius: 12,
                                  border: "1px solid " + C.border,
                                  padding: "12px 14px",
                                  marginBottom: 8,
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                },
                              },
                              React.createElement(
                                "div",
                                null,
                                React.createElement(
                                  "div",
                                  { style: { fontSize: 13, fontWeight: 800, color: C.text } },
                                  h.name,
                                ),
                                React.createElement(
                                  "div",
                                  { style: { fontSize: 11, color: C.textLight, marginTop: 2 } },
                                  "vs ",
                                  h.opponentName,
                                  " \xB7 ",
                                  h.myProgress.toLocaleString(),
                                  " vs ",
                                  h.oppProgress.toLocaleString(),
                                ),
                              ),
                              React.createElement(
                                "div",
                                { style: { display: "flex", alignItems: "center", gap: 8 } },
                                React.createElement(
                                  "div",
                                  {
                                    style: {
                                      fontSize: 13,
                                      fontWeight: 800,
                                      padding: "4px 10px",
                                      borderRadius: 99,
                                      background:
                                        h.result === "win"
                                          ? C.greenLight
                                          : h.result === "tie"
                                            ? C.orangeLight
                                            : C.redLight,
                                      color:
                                        h.result === "win" ? C.green : h.result === "tie" ? C.orange : C.red,
                                    },
                                  },
                                  h.result === "win" ? "🏆 W" : h.result === "tie" ? "🤝 T" : "😤 L",
                                ),
                                React.createElement(
                                  "button",
                                  {
                                    onClick: () => rematch(h),
                                    style: {
                                      padding: "6px 10px",
                                      borderRadius: 8,
                                      border: "1px solid " + C.border,
                                      background: "transparent",
                                      color: C.textMid,
                                      fontWeight: 700,
                                      fontSize: 11,
                                      cursor: "pointer",
                                      fontFamily: "inherit",
                                    },
                                  },
                                  "\uD83D\uDD04",
                                ),
                              ),
                            ),
                          ),
                      ),
                  ),
                challengeTab === "create" &&
                  React.createElement(
                    "div",
                    {
                      style: {
                        background: C.card,
                        borderRadius: 16,
                        border: "1px solid " + C.border,
                        padding: 16,
                      },
                    },
                    React.createElement(
                      "div",
                      { style: { fontSize: 16, fontWeight: 800, color: C.text, marginBottom: 16 } },
                      "Create a Challenge",
                    ),
                    React.createElement(
                      "label",
                      {
                        style: {
                          fontSize: 13,
                          color: C.textMid,
                          fontWeight: 700,
                          display: "block",
                          marginBottom: 6,
                        },
                      },
                      "Challenge Name",
                    ),
                    React.createElement("input", {
                      placeholder: "e.g. April Step Battle",
                      value: newChallenge.name,
                      onChange: (e) => setNewChallenge((n) => ({ ...n, name: e.target.value })),
                      style: { ...inputStyle, marginBottom: 14 },
                    }),
                    React.createElement(
                      "label",
                      {
                        style: {
                          fontSize: 13,
                          color: C.textMid,
                          fontWeight: 700,
                          display: "block",
                          marginBottom: 8,
                        },
                      },
                      "Invite Opponent (Gmail)",
                    ),
                    React.createElement("input", {
                      placeholder: "friend@gmail.com",
                      type: "email",
                      value: inviteEmail,
                      onChange: (e) => setInviteEmail(e.target.value),
                      style: { ...inputStyle, marginBottom: 14 },
                    }),
                    React.createElement(
                      "label",
                      {
                        style: {
                          fontSize: 13,
                          color: C.textMid,
                          fontWeight: 700,
                          display: "block",
                          marginBottom: 8,
                        },
                      },
                      "Challenge Type",
                    ),
                    React.createElement(
                      "div",
                      {
                        style: {
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr 1fr",
                          gap: 8,
                          marginBottom: 14,
                        },
                      },
                      TYPES.map((t) =>
                        React.createElement(
                          "button",
                          {
                            key: t.id,
                            onClick: () => setNewChallenge((n) => ({ ...n, type: t.id })),
                            style: {
                              padding: "12px 6px",
                              borderRadius: 12,
                              border:
                                newChallenge.type === t.id ? "2px solid " + C.blue : "2px solid " + C.border,
                              background: newChallenge.type === t.id ? C.blueLight : C.bg,
                              color: newChallenge.type === t.id ? C.blue : C.textMid,
                              fontWeight: 700,
                              fontSize: 11,
                              cursor: "pointer",
                              fontFamily: "inherit",
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              gap: 4,
                            },
                          },
                          React.createElement("span", { style: { fontSize: 22 } }, t.icon),
                          React.createElement("span", { style: { fontSize: 11, fontWeight: 800 } }, t.label),
                        ),
                      ),
                    ),
                    React.createElement(
                      "div",
                      {
                        style: {
                          background: C.greenLight,
                          borderRadius: 12,
                          padding: "11px 14px",
                          marginBottom: 14,
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                        },
                      },
                      React.createElement("span", { style: { fontSize: 20 } }, "\uD83C\uDFC6"),
                      React.createElement(
                        "div",
                        null,
                        React.createElement(
                          "div",
                          { style: { fontSize: 13, fontWeight: 800, color: C.green } },
                          "Most wins \u2014 no goal needed",
                        ),
                        React.createElement(
                          "div",
                          { style: { fontSize: 12, color: C.textMid } },
                          "Whoever has the highest ",
                          ((_TYPES$find = TYPES.find((t) => t.id === newChallenge.type)) === null ||
                          _TYPES$find === void 0 ||
                          (_TYPES$find = _TYPES$find.desc) === null ||
                          _TYPES$find === void 0
                            ? void 0
                            : _TYPES$find.split(" ").slice(1).join(" ")) || "count",
                          " at the end wins",
                        ),
                      ),
                    ),
                    React.createElement(
                      "div",
                      { style: { marginBottom: 14 } },
                      React.createElement(
                        "label",
                        {
                          style: {
                            fontSize: 13,
                            color: C.textMid,
                            fontWeight: 700,
                            display: "block",
                            marginBottom: 6,
                          },
                        },
                        "Duration",
                      ),
                      React.createElement(
                        "div",
                        { style: { display: "flex", gap: 4, marginBottom: 6 } },
                        [3, 7, 14, 30].map((d) =>
                          React.createElement(
                            "button",
                            {
                              key: d,
                              onClick: () =>
                                setNewChallenge((n) => ({ ...n, duration: d, customDuration: "" })),
                              style: {
                                flex: 1,
                                padding: "9px 2px",
                                borderRadius: 10,
                                border:
                                  newChallenge.duration === d && !newChallenge.customDuration
                                    ? "2px solid " + C.blue
                                    : "1.5px solid " + C.border,
                                background:
                                  newChallenge.duration === d && !newChallenge.customDuration
                                    ? C.blueLight
                                    : C.bg,
                                color:
                                  newChallenge.duration === d && !newChallenge.customDuration
                                    ? C.blue
                                    : C.textMid,
                                fontWeight: 700,
                                fontSize: 13,
                                cursor: "pointer",
                                fontFamily: "inherit",
                              },
                            },
                            d,
                            "d",
                          ),
                        ),
                      ),
                      React.createElement("input", {
                        type: "number",
                        placeholder: "Custom days (e.g. 21)",
                        value: newChallenge.customDuration,
                        onChange: (e) => setNewChallenge((n) => ({ ...n, customDuration: e.target.value })),
                        style: { ...inputStyle },
                      }),
                    ),
                    React.createElement(
                      "div",
                      {
                        style: {
                          background: C.blueLight,
                          borderRadius: 12,
                          padding: 12,
                          marginBottom: 16,
                          fontSize: 13,
                          color: C.blue,
                          fontWeight: 700,
                        },
                      },
                      "Your opponent will get an invite notification — they accept and jump straight in, no codes needed",
                    ),
                    React.createElement(
                      "button",
                      {
                        onClick: createChallenge,
                        style: {
                          width: "100%",
                          padding: "15px",
                          borderRadius: 14,
                          border: "none",
                          background: newChallenge.name ? C.blue : C.border,
                          color: newChallenge.name ? "#fff" : C.textLight,
                          fontWeight: 800,
                          fontSize: 17,
                          cursor: "pointer",
                          fontFamily: "inherit",
                        },
                      },
                      "Create Challenge \uD83D\uDE80",
                    ),
                  ),
                
              );
            } catch (err) {
              return React.createElement(
                "div",
                { style: { padding: 20, background: "#fdecea", borderRadius: 14, margin: 16 } },
                React.createElement(
                  "div",
                  { style: { fontSize: 15, fontWeight: 800, color: "#b84040", marginBottom: 8 } },
                  "Challenge tab error",
                ),
                React.createElement(
                  "div",
                  {
                    style: {
                      fontSize: 13,
                      color: "#b84040",
                      fontFamily: "monospace",
                      wordBreak: "break-all",
                    },
                  },
                  err.message,
                ),
              );
            }
          })(),
        tab === "goals" &&
 React.createElement("div", { style: { animation: "fadeIn 0.2s ease" } },
 React.createElement(Segmented, { C: C, options: [["weight", "Weight"], ["body", "Body"], ["trends", "Trends"]], value: progSeg, onChange: setProgSeg }),
 (() => {
const last7 = Array.from({ length: 7 }, (_, i) => {
              const d = new Date();
              d.setDate(d.getDate() - i);
              return dateKey(d);
            }).reverse();
const last30 = Array.from({ length: 30 }, (_, i) => {
              const d = new Date();
              d.setDate(d.getDate() - i);
              return dateKey(d);
            }).reverse();
const weekCalAvg = (() => {
              const days = last7.filter((d) => (entries[d] || []).length > 0);
              if (!days.length) return 0;
              return Math.round(
                days.reduce((a, d) => a + (entries[d] || []).reduce((s, e) => s + e.calories * e.qty, 0), 0) /
                  days.length,
              );
            })();
const weekProtAvg = (() => {
              const days = last7.filter((d) => (entries[d] || []).length > 0);
              if (!days.length) return 0;
              return Math.round(
                days.reduce((a, d) => a + (entries[d] || []).reduce((s, e) => s + e.protein * e.qty, 0), 0) /
                  days.length,
              );
            })();
const daysLogged = last7.filter((d) => (entries[d] || []).length > 0).length;
const daysWorkedOut = last7.filter((d) => (workouts[d] || []).length > 0).length;
const weightEntries = Object.entries(weightLog)
              .filter(([, v]) => v)
              .sort(([a], [b]) => a.localeCompare(b));
const latestWeight = weightEntries.length ? weightEntries[weightEntries.length - 1][1] : null;
const firstWeight = weightEntries.length ? weightEntries[0][1] : null;
const weightChange =
              latestWeight && firstWeight
                ? (parseFloat(latestWeight) - parseFloat(firstWeight)).toFixed(1)
                : null;
const totalWorkouts = Object.values(workouts).flat().length;
const totalSets = Object.values(workouts)
              .flat()
              .filter((w) => w.type === "workout" || w.type === "lifting")
              .reduce(
                (a, w) =>
                  a +
                  (w.exercises || [])
                    .filter((e) => !e.isCardio)
                    .reduce((b, e) => b + e.sets.filter((s) => s.done).length, 0),
                0,
              );
const logWeight = () => {
              if (!weightEntry) return;
              setWeightLog((prev) => ({ ...prev, [selectedDate]: weightEntry }));
              setWeightEntry("");
              showToast("Weight logged!");
            };
const recentWeights = last30
              .map((d) => ({ date: d, val: weightLog[d] ? parseFloat(weightLog[d]) : null }))
              .filter((x) => x.val);
const minW = recentWeights.length ? Math.min(...recentWeights.map((x) => x.val)) - 2 : 0;
const maxW = recentWeights.length ? Math.max(...recentWeights.map((x) => x.val)) + 2 : 1;
const maxCal = Math.max(
              ...last7.map((d) => (entries[d] || []).reduce((s, e) => s + e.calories * e.qty, 0)),
              goals.calories,
            );
return React.createElement("div", { style: { animation: "fadeIn 0.2s ease" } },
progSeg === "weight" && React.createElement(React.Fragment, null, React.createElement(
                "div",
                {
                  style: {
                    background: C.card,
                    borderRadius: 22,
                    border: "none",
                    padding: 16,
                    marginBottom: 14,
                    boxShadow: C.shadow,
                  },
                },
                React.createElement(
                  "div",
                  {
                    style: {
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 12,
                    },
                  },
                  React.createElement(
                    "div",
                    { style: { fontSize: 14, fontWeight: 800, color: C.text } },
                    "Weight Tracker",
                  ),
                  React.createElement(
                    "div",
                    { style: { display: "flex", gap: 4 } },
                    ["lbs", "kg"].map((u) =>
                      React.createElement(
                        "button",
                        {
                          key: u,
                          onClick: () => setBodyWeightUnit(u),
                          style: {
                            padding: "4px 10px",
                            borderRadius: 8,
                            border: bodyWeightUnit === u ? `2px solid ${C.blue}` : `2px solid ${C.border}`,
                            background: bodyWeightUnit === u ? C.blueLight : C.bg,
                            color: bodyWeightUnit === u ? C.blue : C.textLight,
                            fontWeight: 700,
                            fontSize: 11,
                            cursor: "pointer",
                            fontFamily: "inherit",
                          },
                        },
                        u,
                      ),
                    ),
                  ),
                ),
                React.createElement(
                  "div",
                  { style: { display: "flex", gap: 10, alignItems: "center", marginBottom: 14 } },
                  React.createElement(
                    "div",
                    { style: { flex: 1 } },
                    latestWeight
                      ? React.createElement(
                          "div",
                          null,
                          React.createElement(
                            "div",
                            {
                              style: {
                                fontSize: 11,
                                color: C.textLight,
                                fontWeight: 700,
                                textTransform: "uppercase",
                                marginBottom: 2,
                              },
                            },
                            "Current",
                          ),
                          React.createElement(
                            "div",
                            { style: { fontSize: 36, fontWeight: 800, color: C.text, lineHeight: 1 } },
                            latestWeight,
                            React.createElement(
                              "span",
                              { style: { fontSize: 13, color: C.textLight, fontWeight: 600 } },
                              " ",
                              bodyWeightUnit,
                            ),
                          ),
                          weightChange !== null &&
                            parseFloat(weightChange) !== 0 &&
                            React.createElement(
                              "div",
                              {
                                style: {
                                  fontSize: 12,
                                  fontWeight: 700,
                                  color: parseFloat(weightChange) < 0 ? C.green : C.red,
                                  marginTop: 2,
                                },
                              },
                              parseFloat(weightChange) < 0 ? "▼" : "▲",
                              " ",
                              Math.abs(weightChange),
                              " ",
                              bodyWeightUnit,
                              " total",
                            ),
                        )
                      : React.createElement(
                          "div",
                          { style: { fontSize: 13, color: C.textLight } },
                          "No weight logged yet",
                        ),
                  ),
                  goals.goalWeight &&
                    React.createElement(
                      "div",
                      { style: { textAlign: "right" } },
                      React.createElement(
                        "div",
                        {
                          style: {
                            fontSize: 11,
                            color: C.textLight,
                            fontWeight: 700,
                            textTransform: "uppercase",
                            marginBottom: 2,
                          },
                        },
                        "Goal",
                      ),
                      React.createElement(
                        "div",
                        { style: { fontSize: 25, fontWeight: 800, color: C.textMid } },
                        goals.goalWeight,
                        React.createElement("span", { style: { fontSize: 11 } }, " ", bodyWeightUnit),
                      ),
                      latestWeight &&
                        React.createElement(
                          "div",
                          { style: { fontSize: 11, color: C.textLight } },
                          Math.abs((parseFloat(latestWeight) - parseFloat(goals.goalWeight)).toFixed(1)),
                          " to go",
                        ),
                    ),
                ),
                React.createElement(
                  "div",
                  { style: { display: "flex", gap: 8, marginBottom: recentWeights.length > 1 ? 14 : 0 } },
                  React.createElement("input", {
                    type: "number",
                    placeholder: `Enter weight (${bodyWeightUnit})`,
                    value: weightEntry,
                    onChange: (e) => setWeightEntry(e.target.value),
                    style: { ...inputStyle, flex: 1, padding: "10px 14px", fontSize: 15 },
                  }),
                  React.createElement(
                    "button",
                    {
                      onClick: logWeight,
                      style: {
                        padding: "10px 18px",
                        borderRadius: 12,
                        border: "none",
                        background: C.blue,
                        color: "#fff",
                        fontWeight: 800,
                        fontSize: 14,
                        cursor: "pointer",
                        fontFamily: "inherit",
                      },
                    },
                    "Log",
                  ),
                ),
                recentWeights.length > 1 &&
                  React.createElement(
                    "div",
                    null,
                    React.createElement(
                      "div",
                      { style: { fontSize: 11, color: C.textLight, fontWeight: 700, marginBottom: 6 } },
                      "Last 30 Days",
                    ),
                    React.createElement(
                      "svg",
                      { width: "100%", height: "60", viewBox: `0 0 300 60`, style: { display: "block" } },
                      React.createElement("polyline", {
                        points: recentWeights
                          .map(
                            (x, i) =>
                              `${(i / (recentWeights.length - 1)) * 290 + 5},${55 - ((x.val - minW) / (maxW - minW)) * 50}`,
                          )
                          .join(" "),
                        fill: "none",
                        stroke: C.blue,
                        strokeWidth: "2.5",
                        strokeLinecap: "round",
                        strokeLinejoin: "round",
                      }),
                      recentWeights.map((x, i) =>
                        React.createElement("circle", {
                          key: i,
                          cx: (i / (recentWeights.length - 1)) * 290 + 5,
                          cy: 55 - ((x.val - minW) / (maxW - minW)) * 50,
                          r: "3",
                          fill: C.blue,
                        }),
                      ),
                    ),
                    React.createElement(
                      "div",
                      {
                        style: {
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: 13,
                          color: C.textLight,
                        },
                      },
                      React.createElement("span", null, recentWeights[0].date.slice(5)),
                      React.createElement(
                        "span",
                        null,
                        recentWeights[recentWeights.length - 1].date.slice(5),
                      ),
                    ),
                  ),
              ), weightEntries.length > 0 &&
                React.createElement(
                  "div",
                  {
                    style: {
                      background: C.card,
                      borderRadius: 22,
                      border: "none",
                      padding: 16,
                      marginBottom: 14,
                      boxShadow: C.shadow,
                    },
                  },
                  React.createElement(
                    "div",
                    { style: { fontSize: 13, fontWeight: 800, color: C.text, marginBottom: 12 } },
                    "Weight History",
                  ),
                  React.createElement(
                    "div",
                    { style: { maxHeight: 260, overflowY: "auto" } },
                    [...weightEntries].reverse().map(([date, val]) =>
                      React.createElement(
                        "div",
                        { key: date, style: { padding: "9px 0", borderBottom: `1px solid ${C.border}` } },
                        editingWeightDate === date
                          ? React.createElement(
                              "div",
                              { style: { display: "flex", alignItems: "center", gap: 8 } },
                              React.createElement(
                                "div",
                                { style: { fontSize: 12, color: C.textMid, fontWeight: 600, minWidth: 80 } },
                                new Date(date + "T12:00:00").toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                }),
                              ),
                              React.createElement("input", {
                                type: "number",
                                value: editingWeightVal,
                                onChange: (e) => setEditingWeightVal(e.target.value),
                                style: {
                                  flex: 1,
                                  background: C.bg,
                                  border: `1.5px solid ${C.blue}`,
                                  borderRadius: 8,
                                  padding: "6px 10px",
                                  fontSize: 14,
                                  fontWeight: 700,
                                  fontFamily: "inherit",
                                  color: C.text,
                                  outline: "none",
                                },
                                autoFocus: true,
                              }),
                              React.createElement(
                                "button",
                                {
                                  onClick: () => {
                                    if (editingWeightVal)
                                      setWeightLog((prev) => ({ ...prev, [date]: editingWeightVal }));
                                    setEditingWeightDate(null);
                                    setEditingWeightVal("");
                                    showToast("Weight updated!");
                                  },
                                  style: {
                                    padding: "6px 12px",
                                    borderRadius: 8,
                                    border: "none",
                                    background: C.blue,
                                    color: "#fff",
                                    fontWeight: 800,
                                    fontSize: 12,
                                    cursor: "pointer",
                                    fontFamily: "inherit",
                                  },
                                },
                                "Save",
                              ),
                              React.createElement(
                                "button",
                                {
                                  onClick: () => {
                                    setEditingWeightDate(null);
                                    setEditingWeightVal("");
                                  },
                                  style: {
                                    padding: "6px 10px",
                                    borderRadius: 8,
                                    border: `1px solid ${C.border}`,
                                    background: C.bg,
                                    color: C.textMid,
                                    fontWeight: 700,
                                    fontSize: 12,
                                    cursor: "pointer",
                                    fontFamily: "inherit",
                                  },
                                },
                                "\u2715",
                              ),
                            )
                          : React.createElement(
                              "div",
                              {
                                style: {
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                },
                              },
                              React.createElement(
                                "div",
                                { style: { fontSize: 13, color: C.textMid, fontWeight: 600 } },
                                new Date(date + "T12:00:00").toLocaleDateString("en-US", {
                                  weekday: "short",
                                  month: "short",
                                  day: "numeric",
                                }),
                              ),
                              React.createElement(
                                "div",
                                { style: { display: "flex", alignItems: "center", gap: 6 } },
                                React.createElement(
                                  "div",
                                  { style: { fontSize: 16, fontWeight: 800, color: C.text } },
                                  val,
                                  " ",
                                  React.createElement(
                                    "span",
                                    { style: { fontSize: 11, color: C.textLight } },
                                    bodyWeightUnit,
                                  ),
                                ),
                                React.createElement(
                                  "button",
                                  {
                                    onClick: () => {
                                      setEditingWeightDate(date);
                                      setEditingWeightVal(val);
                                    },
                                    style: {
                                      background: C.blueLight,
                                      border: "none",
                                      color: C.blue,
                                      width: 26,
                                      height: 26,
                                      borderRadius: 7,
                                      fontSize: 12,
                                      cursor: "pointer",
                                      fontFamily: "inherit",
                                    },
                                  },
                                  "\u270F\uFE0F",
                                ),
                                React.createElement(
                                  "button",
                                  {
                                    onClick: () => {
                                      setWeightLog((prev) => {
                                        const n = { ...prev };
                                        delete n[date];
                                        return n;
                                      });
                                    },
                                    style: {
                                      background: C.border,
                                      border: "none",
                                      color: C.textLight,
                                      width: 26,
                                      height: 26,
                                      borderRadius: 7,
                                      fontSize: 12,
                                      cursor: "pointer",
                                      fontFamily: "inherit",
                                    },
                                  },
                                  "\xD7",
                                ),
                              ),
                            ),
                      ),
                    ),
                  ),
                )),
progSeg === "trends" && React.createElement(React.Fragment, null, React.createElement(CoachCard, { C: C, aiCall: aiCall, getContext: getAiContext, signedIn: !!googleUser, onSignIn: signInWithGoogle, onAsk: () => setShowChat(true) }), React.createElement(
                "div",
                { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 } },
                [
                  {
                    label: "Avg Calories",
                    value: weekCalAvg || "—",
                    sub: "this week",
                    color: C.blue,
                    icon: "🔥",
                  },
                  {
                    label: "Avg Protein",
                    value: weekProtAvg ? weekProtAvg + "g" : "—",
                    sub: "this week",
                    color: C.green,
                    icon: "💪",
                  },
                  {
                    label: "Days Logged",
                    value: `${daysLogged}/7`,
                    sub: "this week",
                    color: C.orange,
                    icon: "📋",
                  },
                  {
                    label: "Workouts",
                    value: `${daysWorkedOut}/7`,
                    sub: "this week",
                    color: C.purple,
                    icon: "🏋️",
                  },
                ].map((s) =>
                  React.createElement(
                    "div",
                    {
                      key: s.label,
                      style: {
                        background: C.card,
                        borderRadius: 22,
                        border: "none",
                        padding: "14px 16px",
                        boxShadow: C.shadow,
                      },
                    },
                    React.createElement("div", { style: { fontSize: 18, marginBottom: 4 } }, s.icon),
                    React.createElement(
                      "div",
                      { style: { fontSize: 25, fontWeight: 800, color: s.color, lineHeight: 1 } },
                      s.value,
                    ),
                    React.createElement(
                      "div",
                      { style: { fontSize: 11, fontWeight: 700, color: C.textMid, marginTop: 2 } },
                      s.label,
                    ),
                    React.createElement("div", { style: { fontSize: 13, color: C.textLight } }, s.sub),
                  ),
                ),
              ), React.createElement(
                "div",
                {
                  style: {
                    background: C.card,
                    borderRadius: 22,
                    border: "none",
                    padding: 16,
                    marginBottom: 14,
                    boxShadow: C.shadow,
                  },
                },
                React.createElement(
                  "div",
                  { style: { fontSize: 13, fontWeight: 800, color: C.text, marginBottom: 32 } },
                  "Calories — Last 7 Days",
                ),
                React.createElement(
                  "div",
                  { style: { display: "flex", alignItems: "flex-end", gap: 6, height: 80 } },
                  last7.map((d) => {
                    const cal = (entries[d] || []).reduce((s, e) => s + e.calories * e.qty, 0);
                    const h = maxCal > 0 ? Math.max((cal / maxCal) * 72, cal > 0 ? 4 : 0) : 0;
                    const isToday = d === todayKey();
                    const over = cal > goals.calories;
                    return React.createElement(
                      "div",
                      {
                        key: d,
                        style: {
                          flex: 1,
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: 4,
                        },
                      },
                      cal > 0 &&
                        React.createElement(
                          "div",
                          { style: { fontSize: 11, color: C.textLight, fontWeight: 700 } },
                          Math.round((cal / 1000) * 10) / 10,
                          "k",
                        ),
                      React.createElement("div", {
                        style: {
                          width: "100%",
                          height: h,
                          borderRadius: "4px 4px 0 0",
                          background: over ? C.red : isToday ? C.blue : C.blueLight,
                          minHeight: cal > 0 ? 4 : 0,
                          transition: "height 0.4s ease",
                        },
                      }),
                      React.createElement(
                        "div",
                        {
                          style: {
                            fontSize: 12,
                            fontWeight: isToday ? 800 : 600,
                            color: isToday ? C.blue : C.textLight,
                          },
                        },
                        new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "narrow" }),
                      ),
                    );
                  }),
                ),
                React.createElement(
                  "div",
                  { style: { display: "flex", gap: 12, marginTop: 10 } },
                  [
                    [C.blue, "On track"],
                    [C.red, "Over goal"],
                    [C.blueLight, "Under"],
                  ].map(([c, l]) =>
                    React.createElement(
                      "div",
                      { key: l, style: { display: "flex", alignItems: "center", gap: 4 } },
                      React.createElement("div", {
                        style: { width: 8, height: 8, borderRadius: 2, background: c },
                      }),
                      React.createElement(
                        "span",
                        { style: { fontSize: 13, color: C.textLight, fontWeight: 600 } },
                        l,
                      ),
                    ),
                  ),
                ),
              ), (workouts[selectedDate] || []).length > 0 &&
                React.createElement(
                  "div",
                  {
                    style: {
                      background: C.card,
                      borderRadius: 22,
                      border: "none",
                      padding: 16,
                      marginBottom: 14,
                      boxShadow: C.shadow,
                    },
                  },
                  React.createElement(
                    "div",
                    {
                      style: {
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 10,
                      },
                    },
                    React.createElement(
                      "div",
                      { style: { fontSize: 13, fontWeight: 800, color: C.text } },
                      "Today's Workouts",
                    ),
                    React.createElement(
                      "button",
                      {
                        onClick: () => setTab("workout"),
                        style: {
                          fontSize: 11,
                          color: C.blue,
                          fontWeight: 700,
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          fontFamily: "inherit",
                        },
                      },
                      "View all \u2192",
                    ),
                  ),
                  (workouts[selectedDate] || []).map((w) =>
                    React.createElement(
                      "div",
                      {
                        key: w.id,
                        style: {
                          fontSize: 13,
                          color: C.textMid,
                          marginBottom: 6,
                          paddingBottom: 6,
                          borderBottom: `1px solid ${C.border}`,
                        },
                      },
                      React.createElement(
                        "span",
                        { style: { fontWeight: 800, color: C.text } },
                        w.type === "cardio"
                          ? `${(CARDIO_META[w.cardioType || "Other"] || { icon: "🏃" }).icon} ${w.cardioType || w.name || "Cardio"}`
                          : `🏋️ ${w.name || "Workout"}`,
                      ),
                      (w.type === "workout" || w.type === "lifting") &&
                        React.createElement(
                          "span",
                          { style: { color: C.textLight } },
                          " \xB7 ",
                          (w.exercises || []).filter((e) => !e.isCardio).length,
                          " exercises",
                          (w.exercises || []).filter((e) => e.isCardio).length > 0
                            ? ` · ${(w.exercises || []).filter((e) => e.isCardio).length} cardio`
                            : "",
                        ),
                      w.type === "cardio" &&
                        w.duration &&
                        React.createElement(
                          "span",
                          { style: { color: C.textLight } },
                          " \xB7 ",
                          w.duration,
                          " min",
                        ),
                    ),
                  ),
                ), React.createElement(
                "div",
                {
                  style: {
                    background: C.card,
                    borderRadius: 22,
                    border: "none",
                    padding: 16,
                    marginBottom: 14,
                    boxShadow: C.shadow,
                  },
                },
                React.createElement(
                  "div",
                  { style: { fontSize: 13, fontWeight: 800, color: C.text, marginBottom: 12 } },
                  "All-Time Stats",
                ),
                React.createElement(
                  "div",
                  { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 } },
                  [
                    { label: "Total Workouts", value: totalWorkouts },
                    { label: "Total Sets", value: totalSets },
                    { label: "Days Tracked", value: Object.keys(entries).length },
                  ].map((s) =>
                    React.createElement(
                      "div",
                      { key: s.label, style: { textAlign: "center" } },
                      React.createElement(
                        "div",
                        { style: { fontSize: 27, fontWeight: 800, color: C.blue } },
                        s.value,
                      ),
                      React.createElement(
                        "div",
                        { style: { fontSize: 13, color: C.textLight, fontWeight: 700 } },
                        s.label,
                      ),
                    ),
                  ),
                ),
              )));
})(),
 progSeg === "body" &&
              (() => {
                const latest = bodyComp.length ? bodyComp[bodyComp.length - 1] : null;
                const first = bodyComp.length ? bodyComp[0] : null;
                return React.createElement(
                  "div",
                  null,
                  latest &&
                    React.createElement(
                      "div",
                      {
                        style: {
                          background: C.card,
                          borderRadius: 22,
                          border: "none",
                          padding: 16,
                          marginBottom: 14,
                        },
                      },
                      React.createElement(
                        "div",
                        { style: { fontSize: 14, fontWeight: 800, color: C.text, marginBottom: 12 } },
                        "Latest: ",
                        new Date(latest.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
                      ),
                      React.createElement(
                        "div",
                        { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 } },
                        [
                          { label: "Weight", key: "weight", unit: bodyWeightUnit, color: C.blue },
                          { label: "Body Fat", key: "bodyFat", unit: "%", color: C.orange },
                          { label: "Muscle", key: "muscle", unit: bodyWeightUnit, color: C.green },
                        ].map((s) =>
                          latest[s.key]
                            ? React.createElement(
                                "div",
                                {
                                  key: s.label,
                                  style: {
                                    background: C.bg,
                                    borderRadius: 12,
                                    padding: "10px 12px",
                                    textAlign: "center",
                                  },
                                },
                                React.createElement(
                                  "div",
                                  { style: { fontSize: 20, fontWeight: 800, color: s.color } },
                                  latest[s.key],
                                  React.createElement("span", { style: { fontSize: 11 } }, s.unit),
                                ),
                                React.createElement(
                                  "div",
                                  { style: { fontSize: 11, color: C.textLight, fontWeight: 700 } },
                                  s.label,
                                ),
                                first &&
                                  first[s.key] &&
                                  React.createElement(
                                    "div",
                                    {
                                      style: {
                                        fontSize: 10,
                                        color:
                                          parseFloat(latest[s.key]) < parseFloat(first[s.key])
                                            ? C.green
                                            : C.red,
                                        fontWeight: 700,
                                      },
                                    },
                                    parseFloat(latest[s.key]) < parseFloat(first[s.key])
                                      ? "\u25BC"
                                      : "\u25B2",
                                    " ",
                                    Math.abs(parseFloat(latest[s.key]) - parseFloat(first[s.key])).toFixed(1),
                                  ),
                              )
                            : null,
                        ),
                      ),
                    ),
                  React.createElement(
                    "div",
                    {
                      style: {
                        background: C.card,
                        borderRadius: 22,
                        border: "none",
                        padding: 16,
                        marginBottom: 14,
                      },
                    },
                    React.createElement(
                      "div",
                      { style: { fontSize: 14, fontWeight: 800, color: C.text, marginBottom: 12 } },
                      "Log Body Stats",
                    ),
                    React.createElement(
                      "div",
                      {
                        style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 },
                      },
                      [
                        ["weight", "Weight (" + bodyWeightUnit + ")", "e.g. 185"],
                        ["bodyFat", "Body Fat %", "e.g. 18"],
                        ["muscle", "Muscle Mass", "e.g. 155"],
                      ].map(([k, label, ph]) =>
                        React.createElement(
                          "div",
                          { key: k },
                          React.createElement(
                            "label",
                            {
                              style: {
                                fontSize: 12,
                                color: C.textMid,
                                fontWeight: 700,
                                display: "block",
                                marginBottom: 4,
                              },
                            },
                            label,
                          ),
                          React.createElement("input", {
                            type: "number",
                            placeholder: ph,
                            value: bodyForm[k],
                            onChange: (e) => setBodyForm((f) => ({ ...f, [k]: e.target.value })),
                            style: { ...inputStyle, padding: "10px 12px" },
                          }),
                        ),
                      ),
                      React.createElement(
                        "div",
                        null,
                        React.createElement(
                          "label",
                          {
                            style: {
                              fontSize: 12,
                              color: C.textMid,
                              fontWeight: 700,
                              display: "block",
                              marginBottom: 4,
                            },
                          },
                          "Date",
                        ),
                        React.createElement("input", {
                          type: "date",
                          value: bodyForm.date,
                          onChange: (e) => setBodyForm((f) => ({ ...f, date: e.target.value })),
                          style: { ...inputStyle, padding: "10px 12px" },
                        }),
                      ),
                    ),
                    React.createElement(
                      "button",
                      {
                        onClick: () => {
                          logBodyComp({ ...bodyForm });
                          setBodyForm({ date: todayKey(), weight: "", bodyFat: "", muscle: "", notes: "" });
                        },
                        style: {
                          width: "100%",
                          padding: "13px",
                          borderRadius: 12,
                          border: "none",
                          background: C.green,
                          color: "#fff",
                          fontWeight: 800,
                          fontSize: 15,
                          cursor: "pointer",
                          fontFamily: "inherit",
                        },
                      },
                      "Save Body Stats",
                    ),
                  ),
                  bodyComp.length > 1 &&
                    React.createElement(
                      "div",
                      {
                        style: {
                          background: C.card,
                          borderRadius: 22,
                          border: "none",
                          padding: 16,
                        },
                      },
                      React.createElement(
                        "div",
                        { style: { fontSize: 14, fontWeight: 800, color: C.text, marginBottom: 12 } },
                        "History",
                      ),
                      [...bodyComp]
                        .reverse()
                        .slice(0, 10)
                        .map((e, i) =>
                          React.createElement(
                            "div",
                            {
                              key: i,
                              style: {
                                display: "flex",
                                justifyContent: "space-between",
                                padding: "8px 0",
                                borderBottom: `1px solid ${C.border}`,
                              },
                            },
                            React.createElement(
                              "div",
                              { style: { fontSize: 13, color: C.textMid, fontWeight: 700 } },
                              new Date(e.date).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                              }),
                            ),
                            React.createElement(
                              "div",
                              { style: { display: "flex", gap: 12 } },
                              e.weight &&
                                React.createElement(
                                  "span",
                                  { style: { fontSize: 13, fontWeight: 800, color: C.blue } },
                                  e.weight,
                                  bodyWeightUnit,
                                ),
                              e.bodyFat &&
                                React.createElement(
                                  "span",
                                  { style: { fontSize: 13, fontWeight: 800, color: C.orange } },
                                  e.bodyFat,
                                  "%",
                                ),
                              e.muscle &&
                                React.createElement(
                                  "span",
                                  { style: { fontSize: 13, fontWeight: 800, color: C.green } },
                                  e.muscle,
                                  bodyWeightUnit,
                                ),
                            ),
                          ),
                        ),
                    ),
                );
              })()),
 tab === "profile" &&
 React.createElement(
            "div",
            { style: { animation: "fadeIn 0.2s ease", display: "flex", flexDirection: "column", gap: 14 } },
            React.createElement(
              "section",
              { "aria-label": "Account", style: { background: C.navy, color: "#fff", borderRadius: 28, padding: 20, display: "flex", alignItems: "center", gap: 14 } },
              React.createElement(
                "div",
                { "aria-hidden": "true", style: { width: 60, height: 60, borderRadius: 999, overflow: "hidden", background: "#ffc233", color: "#142033", fontFamily: SORA, fontWeight: 800, fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 } },
                userPhoto ? React.createElement("img", { src: userPhoto, alt: "", referrerPolicy: "no-referrer", style: { width: "100%", height: "100%", objectFit: "cover" } }) : (userName || "M").charAt(0).toUpperCase(),
              ),
              React.createElement(
                "div",
                { style: { flex: 1, minWidth: 0 } },
                React.createElement("div", { style: { fontFamily: SORA, fontWeight: 800, fontSize: 20, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, googleUser ? userName : "Not signed in"),
                React.createElement("div", { style: { fontSize: 14, color: "#c9d1de", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, googleUser ? userEmail || "Signed in with Google" : "Sign in to sync challenges and plans"),
              ),
              !googleUser &&
                React.createElement("button", { onClick: signInWithGoogle, style: { height: 44, padding: "0 16px", borderRadius: 14, border: "none", background: "#ffc233", color: "#142033", fontWeight: 800, fontSize: 15, cursor: "pointer", fontFamily: "inherit", flexShrink: 0 } }, "Sign in"),
            ),
            React.createElement(
              "section",
              { "aria-label": "Daily goals" },
              
              !editGoals &&
              React.createElement(
                React.Fragment,
                null,
                React.createElement(
                  "div",
                  {
                    style: {
                      fontSize: 13,
                      fontWeight: 800,
                      color: C.textMid,
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                      marginBottom: 12,
                    },
                  },
                  "Daily Goals",
                ),
                [
                  { label: "Calories", key: "calories", color: C.blue, unit: "kcal", icon: "🔥" },
                  { label: "Protein", key: "protein", color: C.green, unit: "g", icon: "💪" },
                  { label: "Carbohydrates", key: "carbs", color: C.orange, unit: "g", icon: "🌾" },
                  { label: "Fat", key: "fat", color: C.purple, unit: "g", icon: "🥑" },
                ].map((g) => {
                  const used = totals[g.key];
                  const left = goals[g.key] - used;
                  const pct = Math.min((used / goals[g.key]) * 100, 100);
                  return React.createElement(
                    "div",
                    {
                      key: g.key,
                      style: {
                        background: C.card,
                        border: "none",
                        borderRadius: 22,
                        padding: "16px",
                        marginBottom: 10,
                        boxShadow: C.shadow,
                      },
                    },
                    React.createElement(
                      "div",
                      {
                        style: {
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          marginBottom: 10,
                        },
                      },
                      React.createElement(
                        "div",
                        { style: { display: "flex", alignItems: "center", gap: 8 } },
                        React.createElement("span", { style: { fontSize: 23 } }, g.icon),
                        React.createElement(
                          "div",
                          null,
                          React.createElement(
                            "div",
                            { style: { fontSize: 13, fontWeight: 800, color: C.text } },
                            g.label,
                          ),
                          React.createElement(
                            "div",
                            { style: { fontSize: 11, color: C.textLight, fontWeight: 600 } },
                            "Goal: ",
                            goals[g.key],
                            g.unit,
                          ),
                        ),
                      ),
                      React.createElement(
                        "div",
                        { style: { textAlign: "right" } },
                        React.createElement(
                          "div",
                          { style: { fontSize: 23, fontWeight: 800, color: g.color } },
                          Math.round(used),
                          React.createElement(
                            "span",
                            { style: { fontSize: 12, fontWeight: 600, color: C.textLight } },
                            g.unit,
                          ),
                        ),
                        React.createElement(
                          "div",
                          { style: { fontSize: 11, fontWeight: 700, color: left >= 0 ? C.green : C.red } },
                          left >= 0 ? `${Math.round(left)} left` : `${Math.round(Math.abs(left))} over`,
                        ),
                      ),
                    ),
                    React.createElement(
                      "div",
                      { style: { height: 6, background: C.border, borderRadius: 99, overflow: "hidden" } },
                      React.createElement("div", {
                        style: {
                          height: "100%",
                          width: `${pct}%`,
                          background: left < 0 ? C.red : g.color,
                          borderRadius: 99,
                          transition: "width 0.5s ease",
                        },
                      }),
                    ),
                  );
                }),
                React.createElement(
                  "button",
                  {
                    onClick: () => {
                      setGoalDraft({ ...goals });
                      setEditGoals(true);
                    },
                    style: {
                      width: "100%",
                      marginTop: 4,
                      padding: "14px",
                      borderRadius: 12,
                      border: `1.5px solid ${C.border}`,
                      background: C.card,
                      color: C.blue,
                      fontWeight: 800,
                      fontSize: 15,
                      cursor: "pointer",
                      fontFamily: "inherit",
                    },
                  },
                  "Edit Goals Manually",
                ),
              ),
              editGoals &&
              React.createElement(
                React.Fragment,
                null,
                React.createElement(
                  "div",
                  {
                    style: {
                      fontSize: 13,
                      fontWeight: 800,
                      color: C.textMid,
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                      marginBottom: 12,
                    },
                  },
                  "Edit Daily Goals",
                ),
                [
                  { label: "Daily Calories", key: "calories", color: C.blue, unit: "kcal", icon: "🔥" },
                  { label: "Protein", key: "protein", color: C.green, unit: "g", icon: "💪" },
                  { label: "Carbohydrates", key: "carbs", color: C.orange, unit: "g", icon: "🌾" },
                  { label: "Fat", key: "fat", color: C.purple, unit: "g", icon: "🥑" },
                ].map((g) =>
                  React.createElement(
                    "div",
                    {
                      key: g.key,
                      style: {
                        background: C.card,
                        borderRadius: 22,
                        border: "none",
                        padding: 16,
                        marginBottom: 10,
                        boxShadow: C.shadow,
                      },
                    },
                    React.createElement(
                      "label",
                      {
                        style: {
                          fontSize: 13,
                          color: C.text,
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                          marginBottom: 10,
                          fontWeight: 700,
                        },
                      },
                      React.createElement("span", null, g.icon),
                      " ",
                      g.label,
                      " (",
                      g.unit,
                      ")",
                    ),
                    React.createElement("input", {
                      type: "number",
                      min: "0",
                      value: goalDraft[g.key],
                      onChange: (e) =>
                        setGoalDraft((d) => ({ ...d, [g.key]: parseFloat(e.target.value) || 0 })),
                      style: { ...inputStyle, borderColor: g.color + "66" },
                    }),
                  ),
                ),
                React.createElement(
                  "div",
                  { style: { display: "flex", gap: 10, marginTop: 4 } },
                  React.createElement(
                    "button",
                    {
                      onClick: () => setEditGoals(false),
                      style: {
                        flex: 1,
                        padding: "13px",
                        borderRadius: 12,
                        border: `1.5px solid ${C.border}`,
                        background: C.card,
                        color: C.textMid,
                        fontWeight: 800,
                        cursor: "pointer",
                        fontFamily: "inherit",
                      },
                    },
                    "Cancel",
                  ),
                  React.createElement(
                    "button",
                    {
                      onClick: saveGoals,
                      style: {
                        flex: 2,
                        padding: "13px",
                        borderRadius: 12,
                        border: "none",
                        background: C.blue,
                        color: "#fff",
                        fontWeight: 800,
                        fontSize: 15,
                        cursor: "pointer",
                        fontFamily: "inherit",
                      },
                    },
                    "Save Goals",
                  ),
                ),
              ),
              React.createElement(
                "button",
                { onClick: () => setGoalsSubTab(goalsSubTab === "calc" ? "view" : "calc"), "aria-expanded": goalsSubTab === "calc", style: { marginTop: 10, width: "100%", height: 50, borderRadius: 22, border: "none", background: C.card, color: C.text, fontSize: 15, fontWeight: 800, cursor: "pointer", fontFamily: "inherit" } },
                goalsSubTab === "calc" ? "Hide the goal calculator" : "Recalculate with the goal calculator",
              ),
              goalsSubTab === "calc" && React.createElement("div", { style: { marginTop: 14 } }, React.createElement(
                "div",
                null,
                React.createElement(
                  "div",
                  {
                    style: {
                      background: C.blueLight,
                      borderRadius: 14,
                      padding: 14,
                      marginBottom: 16,
                      border: `1px solid ${C.blue}22`,
                    },
                  },
                  React.createElement(
                    "div",
                    { style: { fontSize: 13, fontWeight: 800, color: C.blue, marginBottom: 4 } },
                    "Goal Calculator",
                  ),
                  React.createElement(
                    "div",
                    { style: { fontSize: 12, color: C.textMid, lineHeight: 1.6 } },
                    "Enter your stats and goal weight to get personalized calorie and macro targets \u2014 then apply them with one tap.",
                  ),
                ),
                React.createElement(
                  "div",
                  {
                    style: {
                      background: C.card,
                      borderRadius: 22,
                      border: "none",
                      padding: 16,
                      marginBottom: 12,
                      boxShadow: C.shadow,
                    },
                  },
                  React.createElement(
                    "div",
                    {
                      style: {
                        fontSize: 12,
                        fontWeight: 800,
                        color: C.textMid,
                        textTransform: "uppercase",
                        letterSpacing: 0.5,
                        marginBottom: 10,
                      },
                    },
                    "Biological Sex",
                  ),
                  React.createElement(
                    "div",
                    { style: { display: "flex", gap: 8 } },
                    [
                      ["male", "Male"],
                      ["female", "Female"],
                    ].map(([v, label]) =>
                      React.createElement(
                        "button",
                        {
                          key: v,
                          onClick: () => setCalc((c) => ({ ...c, sex: v })),
                          style: {
                            flex: 1,
                            padding: "11px",
                            borderRadius: 12,
                            border: calc.sex === v ? `2px solid ${C.blue}` : `2px solid ${C.border}`,
                            background: calc.sex === v ? C.blueLight : C.bg,
                            color: calc.sex === v ? C.blue : C.textMid,
                            fontWeight: 800,
                            fontSize: 14,
                            cursor: "pointer",
                            fontFamily: "inherit",
                          },
                        },
                        label,
                      ),
                    ),
                  ),
                ),
                React.createElement(
                  "div",
                  {
                    style: {
                      background: C.card,
                      borderRadius: 22,
                      border: "none",
                      padding: 16,
                      marginBottom: 12,
                      boxShadow: C.shadow,
                    },
                  },
                  React.createElement(
                    "div",
                    {
                      style: {
                        fontSize: 12,
                        fontWeight: 800,
                        color: C.textMid,
                        textTransform: "uppercase",
                        letterSpacing: 0.5,
                        marginBottom: 12,
                      },
                    },
                    "Basic Info",
                  ),
                  React.createElement(
                    "div",
                    { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 } },
                    React.createElement(
                      "div",
                      null,
                      React.createElement(
                        "label",
                        {
                          style: {
                            fontSize: 12,
                            color: C.textMid,
                            display: "block",
                            marginBottom: 6,
                            fontWeight: 700,
                          },
                        },
                        "Age",
                      ),
                      React.createElement("input", {
                        type: "number",
                        min: "10",
                        max: "100",
                        placeholder: "e.g. 30",
                        value: calc.age,
                        onChange: (e) => setCalc((c) => ({ ...c, age: e.target.value })),
                        style: inputStyle,
                      }),
                    ),
                    React.createElement(
                      "div",
                      null,
                      React.createElement(
                        "label",
                        {
                          style: {
                            fontSize: 12,
                            color: C.textMid,
                            display: "block",
                            marginBottom: 6,
                            fontWeight: 700,
                          },
                        },
                        "Unit System",
                      ),
                      React.createElement(
                        "div",
                        {
                          style: {
                            display: "flex",
                            background: C.border,
                            borderRadius: 10,
                            overflow: "hidden",
                          },
                        },
                        [
                          ["imperial", "lbs/ft"],
                          ["metric", "kg/cm"],
                        ].map(([v, label]) =>
                          React.createElement(
                            "button",
                            {
                              key: v,
                              onClick: () => setCalc((c) => ({ ...c, unit: v })),
                              style: {
                                flex: 1,
                                padding: "11px 6px",
                                border: "none",
                                cursor: "pointer",
                                fontSize: 11,
                                fontWeight: 800,
                                fontFamily: "inherit",
                                transition: "all 0.15s",
                                background: calc.unit === v ? C.blue : "transparent",
                                color: calc.unit === v ? "#fff" : C.textMid,
                              },
                            },
                            label,
                          ),
                        ),
                      ),
                    ),
                  ),
                  React.createElement(
                    "div",
                    null,
                    React.createElement(
                      "label",
                      {
                        style: {
                          fontSize: 12,
                          color: C.textMid,
                          display: "block",
                          marginBottom: 6,
                          fontWeight: 700,
                        },
                      },
                      "Height",
                    ),
                    calc.unit === "imperial"
                      ? React.createElement(
                          "div",
                          { style: { display: "flex", gap: 8 } },
                          React.createElement(
                            "div",
                            { style: { flex: 1 } },
                            React.createElement("input", {
                              type: "number",
                              min: "3",
                              max: "8",
                              placeholder: "Feet",
                              value: calc.heightFt,
                              onChange: (e) => setCalc((c) => ({ ...c, heightFt: e.target.value })),
                              style: inputStyle,
                            }),
                            React.createElement(
                              "div",
                              {
                                style: {
                                  fontSize: 13,
                                  color: C.textLight,
                                  textAlign: "center",
                                  marginTop: 3,
                                  fontWeight: 600,
                                },
                              },
                              "feet",
                            ),
                          ),
                          React.createElement(
                            "div",
                            { style: { flex: 1 } },
                            React.createElement("input", {
                              type: "number",
                              min: "0",
                              max: "11",
                              placeholder: "Inches",
                              value: calc.heightIn,
                              onChange: (e) => setCalc((c) => ({ ...c, heightIn: e.target.value })),
                              style: inputStyle,
                            }),
                            React.createElement(
                              "div",
                              {
                                style: {
                                  fontSize: 13,
                                  color: C.textLight,
                                  textAlign: "center",
                                  marginTop: 3,
                                  fontWeight: 600,
                                },
                              },
                              "inches",
                            ),
                          ),
                        )
                      : React.createElement("input", {
                          type: "number",
                          min: "100",
                          max: "250",
                          placeholder: "e.g. 178",
                          value: calc.heightCm,
                          onChange: (e) => setCalc((c) => ({ ...c, heightCm: e.target.value })),
                          style: inputStyle,
                        }),
                  ),
                ),
                React.createElement(
                  "div",
                  {
                    style: {
                      background: C.card,
                      borderRadius: 22,
                      border: "none",
                      padding: 16,
                      marginBottom: 12,
                      boxShadow: C.shadow,
                    },
                  },
                  React.createElement(
                    "div",
                    {
                      style: {
                        fontSize: 12,
                        fontWeight: 800,
                        color: C.textMid,
                        textTransform: "uppercase",
                        letterSpacing: 0.5,
                        marginBottom: 12,
                      },
                    },
                    "Weight",
                  ),
                  React.createElement(
                    "div",
                    { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 } },
                    React.createElement(
                      "div",
                      null,
                      React.createElement(
                        "label",
                        {
                          style: {
                            fontSize: 12,
                            color: C.textMid,
                            display: "block",
                            marginBottom: 6,
                            fontWeight: 700,
                          },
                        },
                        "Current Weight",
                      ),
                      React.createElement("input", {
                        type: "number",
                        min: "50",
                        placeholder: calc.unit === "imperial" ? "lbs" : "kg",
                        value: calc.currentWeight,
                        onChange: (e) => setCalc((c) => ({ ...c, currentWeight: e.target.value })),
                        style: inputStyle,
                      }),
                      React.createElement(
                        "div",
                        {
                          style: {
                            fontSize: 13,
                            color: C.textLight,
                            textAlign: "center",
                            marginTop: 3,
                            fontWeight: 600,
                          },
                        },
                        calc.unit === "imperial" ? "lbs" : "kg",
                      ),
                    ),
                    React.createElement(
                      "div",
                      null,
                      React.createElement(
                        "label",
                        {
                          style: {
                            fontSize: 12,
                            color: C.textMid,
                            display: "block",
                            marginBottom: 6,
                            fontWeight: 700,
                          },
                        },
                        "Goal Weight",
                      ),
                      React.createElement("input", {
                        type: "number",
                        min: "50",
                        placeholder: calc.unit === "imperial" ? "lbs" : "kg",
                        value: calc.goalWeight,
                        onChange: (e) => setCalc((c) => ({ ...c, goalWeight: e.target.value })),
                        style: inputStyle,
                      }),
                      React.createElement(
                        "div",
                        {
                          style: {
                            fontSize: 13,
                            color: C.textLight,
                            textAlign: "center",
                            marginTop: 3,
                            fontWeight: 600,
                          },
                        },
                        calc.unit === "imperial" ? "lbs" : "kg",
                      ),
                    ),
                  ),
                  calc.currentWeight &&
                    calc.goalWeight &&
                    (() => {
                      const diff = parseFloat(calc.goalWeight) - parseFloat(calc.currentWeight);
                      const unit = calc.unit === "imperial" ? "lbs" : "kg";
                      if (Math.abs(diff) < 0.5)
                        return React.createElement(
                          "div",
                          {
                            style: {
                              marginTop: 10,
                              fontSize: 12,
                              fontWeight: 700,
                              color: C.green,
                              textAlign: "center",
                            },
                          },
                          "\u2713 Maintenance goal",
                        );
                      return React.createElement(
                        "div",
                        {
                          style: {
                            marginTop: 10,
                            fontSize: 12,
                            fontWeight: 700,
                            color: diff < 0 ? C.blue : C.orange,
                            textAlign: "center",
                          },
                        },
                        diff < 0
                          ? `📉 Lose ${Math.abs(diff).toFixed(1)} ${unit}`
                          : `📈 Gain ${Math.abs(diff).toFixed(1)} ${unit}`,
                      );
                    })(),
                ),
                React.createElement(
                  "div",
                  {
                    style: {
                      background: C.card,
                      borderRadius: 22,
                      border: "none",
                      padding: 16,
                      marginBottom: 12,
                      boxShadow: C.shadow,
                    },
                  },
                  React.createElement(
                    "div",
                    {
                      style: {
                        fontSize: 12,
                        fontWeight: 800,
                        color: C.textMid,
                        textTransform: "uppercase",
                        letterSpacing: 0.5,
                        marginBottom: 12,
                      },
                    },
                    "Activity Level",
                  ),
                  [
                    ["sedentary", "Sedentary", "Desk job, little or no exercise"],
                    ["light", "Lightly Active", "Light exercise 1–3 days/week"],
                    ["moderate", "Moderately Active", "Moderate exercise 3–5 days/week"],
                    ["active", "Very Active", "Hard exercise 6–7 days/week"],
                    ["athlete", "Athlete", "Physical job or 2x training/day"],
                  ].map(([v, label, desc]) =>
                    React.createElement(
                      "button",
                      {
                        key: v,
                        onClick: () => setCalc((c) => ({ ...c, activity: v })),
                        style: {
                          display: "flex",
                          alignItems: "center",
                          width: "100%",
                          padding: "11px 12px",
                          marginBottom: 8,
                          borderRadius: 12,
                          cursor: "pointer",
                          fontFamily: "inherit",
                          textAlign: "left",
                          transition: "all 0.15s",
                          border: calc.activity === v ? `2px solid ${C.blue}` : `2px solid ${C.border}`,
                          background: calc.activity === v ? C.blueLight : C.bg,
                        },
                      },
                      React.createElement(
                        "div",
                        { style: { flex: 1 } },
                        React.createElement(
                          "div",
                          {
                            style: {
                              fontSize: 13,
                              fontWeight: 800,
                              color: calc.activity === v ? C.blue : C.text,
                            },
                          },
                          label,
                        ),
                        React.createElement(
                          "div",
                          { style: { fontSize: 11, color: C.textLight, marginTop: 1 } },
                          desc,
                        ),
                      ),
                      calc.activity === v &&
                        React.createElement("span", { style: { color: C.blue, fontSize: 18 } }, "\u2713"),
                    ),
                  ),
                ),
                React.createElement(
                  "div",
                  {
                    style: {
                      background: C.card,
                      borderRadius: 22,
                      border: "none",
                      padding: 16,
                      marginBottom: 12,
                      boxShadow: C.shadow,
                    },
                  },
                  React.createElement(
                    "div",
                    {
                      style: {
                        fontSize: 12,
                        fontWeight: 800,
                        color: C.textMid,
                        textTransform: "uppercase",
                        letterSpacing: 0.5,
                        marginBottom: 4,
                      },
                    },
                    "Body Fat % ",
                    React.createElement(
                      "span",
                      {
                        style: {
                          color: C.textLight,
                          fontWeight: 600,
                          textTransform: "none",
                          letterSpacing: 0,
                        },
                      },
                      "(optional)",
                    ),
                  ),
                  React.createElement(
                    "div",
                    { style: { fontSize: 11, color: C.textLight, marginBottom: 10 } },
                    "If known, enables a more accurate calculation using lean mass.",
                  ),
                  React.createElement("input", {
                    type: "number",
                    min: "3",
                    max: "60",
                    placeholder: "e.g. 20",
                    value: calc.bodyFat,
                    onChange: (e) => setCalc((c) => ({ ...c, bodyFat: e.target.value })),
                    style: inputStyle,
                  }),
                ),
                React.createElement(
                  "div",
                  {
                    style: {
                      background: C.card,
                      borderRadius: 22,
                      border: "none",
                      padding: 16,
                      marginBottom: 16,
                      boxShadow: C.shadow,
                    },
                  },
                  React.createElement(
                    "div",
                    {
                      style: {
                        fontSize: 12,
                        fontWeight: 800,
                        color: C.textMid,
                        textTransform: "uppercase",
                        letterSpacing: 0.5,
                        marginBottom: 12,
                      },
                    },
                    "Macro Split",
                  ),
                  [
                    ["balanced", "Balanced", "40% carbs · 30% protein · 30% fat", 40, 30, 30],
                    ["highprotein", "High Protein", "30% carbs · 40% protein · 30% fat", 30, 40, 30],
                    ["lowcarb", "Low Carb", "20% carbs · 40% protein · 40% fat", 20, 40, 40],
                    ["keto", "Keto", "5% carbs · 25% protein · 70% fat", 5, 25, 70],
                    ["custom", "Custom", "Set your own percentages", 0, 0, 0],
                  ].map(([v, label, desc]) =>
                    React.createElement(
                      "button",
                      {
                        key: v,
                        onClick: () => setCalc((c) => ({ ...c, macroSplit: v })),
                        style: {
                          display: "flex",
                          alignItems: "center",
                          width: "100%",
                          padding: "11px 12px",
                          marginBottom: 8,
                          borderRadius: 12,
                          cursor: "pointer",
                          fontFamily: "inherit",
                          textAlign: "left",
                          transition: "all 0.15s",
                          border: calc.macroSplit === v ? `2px solid ${C.blue}` : `2px solid ${C.border}`,
                          background: calc.macroSplit === v ? C.blueLight : C.bg,
                        },
                      },
                      React.createElement(
                        "div",
                        { style: { flex: 1 } },
                        React.createElement(
                          "div",
                          {
                            style: {
                              fontSize: 13,
                              fontWeight: 800,
                              color: calc.macroSplit === v ? C.blue : C.text,
                            },
                          },
                          label,
                        ),
                        React.createElement(
                          "div",
                          { style: { fontSize: 11, color: C.textLight, marginTop: 1 } },
                          desc,
                        ),
                      ),
                      calc.macroSplit === v &&
                        React.createElement("span", { style: { color: C.blue, fontSize: 18 } }, "\u2713"),
                    ),
                  ),
                  calc.macroSplit === "custom" &&
                    React.createElement(
                      "div",
                      { style: { marginTop: 8, padding: 14, background: C.blueLight, borderRadius: 12 } },
                      React.createElement(
                        "div",
                        { style: { fontSize: 11, color: C.blue, fontWeight: 800, marginBottom: 10 } },
                        "Custom % (must add up to 100)",
                      ),
                      React.createElement(
                        "div",
                        { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 } },
                        [
                          { k: "customCarbs", label: "Carbs %", color: C.orange },
                          { k: "customProtein", label: "Protein %", color: C.green },
                          { k: "customFat", label: "Fat %", color: C.purple },
                        ].map((f) =>
                          React.createElement(
                            "div",
                            { key: f.k },
                            React.createElement(
                              "label",
                              {
                                style: {
                                  fontSize: 11,
                                  color: f.color,
                                  display: "block",
                                  marginBottom: 4,
                                  fontWeight: 700,
                                },
                              },
                              f.label,
                            ),
                            React.createElement("input", {
                              type: "number",
                              min: "0",
                              max: "100",
                              placeholder: "%",
                              value: calc[f.k] || "",
                              onChange: (e) => setCalc((c) => ({ ...c, [f.k]: e.target.value })),
                              style: inputStyle,
                            }),
                          ),
                        ),
                      ),
                      (() => {
                        const total =
                          (parseFloat(calc.customCarbs) || 0) +
                          (parseFloat(calc.customProtein) || 0) +
                          (parseFloat(calc.customFat) || 0);
                        return React.createElement(
                          "div",
                          {
                            style: {
                              marginTop: 8,
                              fontSize: 12,
                              fontWeight: 700,
                              color: Math.abs(total - 100) < 1 ? C.green : C.red,
                              textAlign: "center",
                            },
                          },
                          "Total: ",
                          total,
                          "% ",
                          Math.abs(total - 100) < 1 ? "✓" : "(must = 100)",
                        );
                      })(),
                    ),
                ),
                (() => {
                  const canCalc =
                    calc.age &&
                    calc.currentWeight &&
                    calc.goalWeight &&
                    calc.activity &&
                    (calc.unit === "metric" ? calc.heightCm : calc.heightFt && calc.heightIn !== undefined);
                  if (!canCalc)
                    return React.createElement(
                      "div",
                      {
                        style: {
                          textAlign: "center",
                          padding: "12px",
                          color: C.textLight,
                          fontSize: 13,
                          fontWeight: 600,
                        },
                      },
                      "Fill in your stats above to see your results",
                    );
                  const weightKg =
                    calc.unit === "imperial"
                      ? parseFloat(calc.currentWeight) * 0.453592
                      : parseFloat(calc.currentWeight);
                  const goalKg =
                    calc.unit === "imperial"
                      ? parseFloat(calc.goalWeight) * 0.453592
                      : parseFloat(calc.goalWeight);
                  const heightCm =
                    calc.unit === "imperial"
                      ? (parseFloat(calc.heightFt) || 0) * 30.48 + (parseFloat(calc.heightIn) || 0) * 2.54
                      : parseFloat(calc.heightCm);
                  const age = parseFloat(calc.age);
                  let bmr;
                  if (calc.bodyFat && parseFloat(calc.bodyFat) > 0) {
                    const lbm = weightKg * (1 - parseFloat(calc.bodyFat) / 100);
                    bmr = 370 + 21.6 * lbm;
                  } else {
                    bmr =
                      calc.sex === "male"
                        ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
                        : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
                  }
                  const actMult = {
                    sedentary: 1.2,
                    light: 1.375,
                    moderate: 1.55,
                    active: 1.725,
                    athlete: 1.9,
                  }[calc.activity];
                  const tdee = Math.round(bmr * actMult);
                  const diff = goalKg - weightKg;
                  let targetCals;
                  if (Math.abs(diff) < 0.5) {
                    targetCals = tdee;
                  } else if (diff < 0) {
                    const deficit = Math.min(Math.abs(diff) * 110, 1000);
                    targetCals = Math.max(tdee - deficit, calc.sex === "male" ? 1500 : 1200);
                  } else {
                    const surplus = Math.min(diff * 110, 500);
                    targetCals = tdee + surplus;
                  }
                  targetCals = Math.round(targetCals);
                  let carbPct, protPct, fatPct;
                  if (calc.macroSplit === "balanced") {
                    carbPct = 40;
                    protPct = 30;
                    fatPct = 30;
                  } else if (calc.macroSplit === "highprotein") {
                    carbPct = 30;
                    protPct = 40;
                    fatPct = 30;
                  } else if (calc.macroSplit === "lowcarb") {
                    carbPct = 20;
                    protPct = 40;
                    fatPct = 40;
                  } else if (calc.macroSplit === "keto") {
                    carbPct = 5;
                    protPct = 25;
                    fatPct = 70;
                  } else {
                    carbPct = parseFloat(calc.customCarbs) || 33;
                    protPct = parseFloat(calc.customProtein) || 34;
                    fatPct = parseFloat(calc.customFat) || 33;
                  }
                  const protG = Math.round((targetCals * protPct) / 100 / 4);
                  const carbG = Math.round((targetCals * carbPct) / 100 / 4);
                  const fatG = Math.round((targetCals * fatPct) / 100 / 9);
                  const goalType =
                    Math.abs(diff) < 0.5 ? "Maintenance" : diff < 0 ? "Fat Loss" : "Muscle Gain";
                  const goalColor = Math.abs(diff) < 0.5 ? C.green : diff < 0 ? C.blue : C.orange;
                  return React.createElement(
                    "div",
                    null,
                    React.createElement(
                      "div",
                      {
                        style: {
                          background: C.card,
                          borderRadius: 16,
                          border: `2px solid ${goalColor}33`,
                          padding: 18,
                          marginBottom: 12,
                          boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
                        },
                      },
                      React.createElement(
                        "div",
                        {
                          style: {
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            marginBottom: 16,
                          },
                        },
                        React.createElement(
                          "div",
                          null,
                          React.createElement(
                            "div",
                            {
                              style: {
                                fontSize: 11,
                                color: C.textLight,
                                fontWeight: 700,
                                textTransform: "uppercase",
                                letterSpacing: 0.5,
                              },
                            },
                            "Your Plan",
                          ),
                          React.createElement(
                            "div",
                            { style: { fontSize: 16, fontWeight: 800, color: goalColor } },
                            goalType,
                          ),
                        ),
                        React.createElement(
                          "div",
                          { style: { textAlign: "right" } },
                          React.createElement(
                            "div",
                            { style: { fontSize: 11, color: C.textLight, fontWeight: 700 } },
                            "TDEE",
                          ),
                          React.createElement(
                            "div",
                            { style: { fontSize: 14, fontWeight: 800, color: C.textMid } },
                            tdee,
                            " cal/day",
                          ),
                        ),
                      ),
                      React.createElement(
                        "div",
                        {
                          style: {
                            textAlign: "center",
                            marginBottom: 18,
                            padding: "14px",
                            background: `${goalColor}11`,
                            borderRadius: 14,
                          },
                        },
                        React.createElement(
                          "div",
                          {
                            style: {
                              fontSize: 11,
                              color: C.textMid,
                              fontWeight: 700,
                              textTransform: "uppercase",
                              letterSpacing: 1,
                            },
                          },
                          "Daily Calorie Target",
                        ),
                        React.createElement(
                          "div",
                          { style: { fontSize: 56, fontWeight: 800, color: goalColor, lineHeight: 1.1 } },
                          targetCals,
                        ),
                        React.createElement(
                          "div",
                          { style: { fontSize: 12, color: C.textLight, fontWeight: 600 } },
                          "calories per day",
                        ),
                      ),
                      React.createElement(
                        "div",
                        {
                          style: {
                            display: "grid",
                            gridTemplateColumns: "1fr 1fr 1fr",
                            gap: 10,
                            marginBottom: 16,
                          },
                        },
                        [
                          { label: "Protein", g: protG, pct: protPct, color: C.green, cal: protG * 4 },
                          { label: "Carbs", g: carbG, pct: carbPct, color: C.orange, cal: carbG * 4 },
                          { label: "Fat", g: fatG, pct: fatPct, color: C.purple, cal: fatG * 9 },
                        ].map((m) =>
                          React.createElement(
                            "div",
                            {
                              key: m.label,
                              style: {
                                textAlign: "center",
                                background: C.bg,
                                borderRadius: 12,
                                padding: "12px 8px",
                              },
                            },
                            React.createElement(
                              "div",
                              { style: { fontSize: 25, fontWeight: 800, color: m.color } },
                              m.g,
                              "g",
                            ),
                            React.createElement(
                              "div",
                              { style: { fontSize: 11, fontWeight: 800, color: C.textMid } },
                              m.label,
                            ),
                            React.createElement(
                              "div",
                              { style: { fontSize: 13, color: C.textLight } },
                              m.pct,
                              "% \xB7 ",
                              m.cal,
                              " cal",
                            ),
                          ),
                        ),
                      ),
                      Math.abs(diff) >= 0.5 &&
                        (() => {
                          const dailyDiff = diff < 0 ? tdee - targetCals : targetCals - tdee;
                          const weeklyChange =
                            calc.unit === "imperial"
                              ? ((dailyDiff * 7) / 3500).toFixed(1) + " lbs/week"
                              : ((dailyDiff * 7) / 7700).toFixed(2) + " kg/week";
                          return React.createElement(
                            "div",
                            {
                              style: {
                                background: `${goalColor}11`,
                                borderRadius: 10,
                                padding: "10px 14px",
                                display: "flex",
                                justifyContent: "space-between",
                              },
                            },
                            React.createElement(
                              "span",
                              { style: { fontSize: 12, fontWeight: 700, color: C.textMid } },
                              "Estimated rate",
                            ),
                            React.createElement(
                              "span",
                              { style: { fontSize: 12, fontWeight: 800, color: goalColor } },
                              diff < 0 ? "−" : "+",
                              weeklyChange,
                            ),
                          );
                        })(),
                    ),
                    React.createElement(
                      "button",
                      {
                        onClick: () => {
                          setGoals({ calories: targetCals, protein: protG, carbs: carbG, fat: fatG });
                          showToast("Goals updated from calculator!");
                          setGoalsSubTab("view");
                        },
                        style: {
                          width: "100%",
                          padding: "15px",
                          borderRadius: 14,
                          border: "none",
                          background: goalColor,
                          color: "#fff",
                          fontWeight: 800,
                          fontSize: 17,
                          cursor: "pointer",
                          fontFamily: "inherit",
                          boxShadow: `0 4px 16px ${goalColor}44`,
                        },
                      },
                      "\u2713 Apply These Goals",
                    ),
                  );
                })(),
              )),
            ),
            React.createElement(
              "section",
              { "aria-label": "Reminders" },
              React.createElement("h2", { style: { margin: "6px 0 10px", fontFamily: SORA, fontWeight: 700, fontSize: 18, color: C.text } }, "Reminders"),
              notifPermission !== "granted" &&
            React.createElement(
              "div",
              {
                style: {
                  background: C.orangeLight,
                  border: `1px solid ${C.orange}44`,
                  borderRadius: 14,
                  padding: 16,
                  marginBottom: 16,
                },
              },
              React.createElement(
                "div",
                { style: { fontSize: 15, fontWeight: 800, color: C.orange, marginBottom: 6 } },
                "Enable Push Notifications",
              ),
              React.createElement(
                "div",
                { style: { fontSize: 13, color: C.textMid, marginBottom: 12 } },
                "Get reminders, step goal alerts, and real-time challenge updates even when the app is in the background.",
              ),
              React.createElement(
                "button",
                {
                  onClick: requestNotifPermission,
                  style: {
                    width: "100%",
                    padding: 13,
                    borderRadius: 12,
                    border: "none",
                    background: C.orange,
                    color: "#fff",
                    fontWeight: 800,
                    fontSize: 15,
                    cursor: "pointer",
                    fontFamily: "inherit",
                  },
                },
                "Enable Notifications",
              ),
            ),
              React.createElement(
            "div",
            {
              style: {
                background: C.card,
                borderRadius: 22,
                border: "none",
                padding: 16,
                marginBottom: 16,
              },
            },
            React.createElement(
              "div",
              { style: { fontSize: 15, fontWeight: 800, color: C.text, marginBottom: 14 } },
              "Settings",
            ),
            [
              { key: "logFood", label: "Daily food reminder", timeKey: "logFoodTime" },
              { key: "workout", label: "Workout reminder", timeKey: "workoutTime" },
              { key: "sleep", label: "Sleep reminder", timeKey: "sleepTime" },
              { key: "steps", label: "Step goal alerts", timeKey: null },
              { key: "challenges", label: "Challenge updates", timeKey: null },
              { key: "water", label: "Water reminders", timeKey: null },
              { key: "weekly", label: "Weekly summary", timeKey: "weeklyTime" },
            ].map((item) =>
              React.createElement(
                "div",
                {
                  key: item.key,
                  style: { paddingBottom: 12, marginBottom: 12, borderBottom: `1px solid ${C.border}` },
                },
                React.createElement(
                  "div",
                  { style: { display: "flex", alignItems: "center", justifyContent: "space-between" } },
                  React.createElement(
                    "div",
                    { style: { flex: 1 } },
                    React.createElement(
                      "div",
                      { style: { fontSize: 14, fontWeight: 700, color: C.text } },
                      item.label,
                    ),
                    item.timeKey &&
                      notifSettings[item.key] &&
                      React.createElement("input", {
                        type: "time",
                        value: notifSettings[item.timeKey],
                        onChange: (e) =>
                          saveNotifSettings({ ...notifSettings, [item.timeKey]: e.target.value }),
                        style: {
                          marginTop: 6,
                          background: C.bg,
                          border: `1px solid ${C.border}`,
                          borderRadius: 8,
                          padding: "5px 10px",
                          fontSize: 13,
                          fontFamily: "inherit",
                          color: C.text,
                        },
                      }),
                    item.key === "weekly" &&
                      notifSettings.weekly &&
                      React.createElement(
                        "select",
                        {
                          value: notifSettings.weeklyDay,
                          onChange: (e) => saveNotifSettings({ ...notifSettings, weeklyDay: e.target.value }),
                          style: {
                            marginTop: 6,
                            marginLeft: 6,
                            background: C.bg,
                            border: `1px solid ${C.border}`,
                            borderRadius: 8,
                            padding: "5px 10px",
                            fontSize: 13,
                            fontFamily: "inherit",
                            color: C.text,
                          },
                        },
                        ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d, i) =>
                          React.createElement("option", { key: i, value: i }, d),
                        ),
                      ),
                    item.key === "water" &&
                      notifSettings.water &&
                      React.createElement(
                        "div",
                        { style: { marginTop: 8 } },
                        React.createElement(
                          "div",
                          { style: { fontSize: 12, color: C.textLight, marginBottom: 6 } },
                          "Reminder times (up to 4 per day)",
                        ),
                        React.createElement(
                          "div",
                          { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 } },
                          ["waterTime1", "waterTime2", "waterTime3", "waterTime4"].map((tk, i) =>
                            React.createElement("input", {
                              key: tk,
                              type: "time",
                              value: notifSettings[tk] || "",
                              onChange: (e) => saveNotifSettings({ ...notifSettings, [tk]: e.target.value }),
                              style: {
                                background: C.bg,
                                border: `1px solid ${C.border}`,
                                borderRadius: 8,
                                padding: "6px 10px",
                                fontSize: 13,
                                fontFamily: "inherit",
                                color: C.text,
                              },
                            }),
                          ),
                        ),
                      ),
                  ),
                  React.createElement(
                    "button",
                    {
                      onClick: () =>
                        saveNotifSettings({ ...notifSettings, [item.key]: !notifSettings[item.key] }),
                      style: {
                        width: 48,
                        height: 26,
                        borderRadius: 99,
                        border: "none",
                        cursor: "pointer",
                        fontFamily: "inherit",
                        transition: "background 0.2s",
                        background: notifSettings[item.key] ? C.green : C.border,
                        position: "relative",
                        flexShrink: 0,
                        marginLeft: 12,
                      },
                    },
                    React.createElement("div", {
                      style: {
                        width: 20,
                        height: 20,
                        borderRadius: 99,
                        background: "#fff",
                        position: "absolute",
                        top: 3,
                        transition: "left 0.2s",
                        left: notifSettings[item.key] ? 25 : 3,
                      },
                    }),
                  ),
                ),
              ),
            ),
          ),
            ),
            React.createElement(
              "section",
              { "aria-label": "Connections", style: cardStyle(C) },
              React.createElement("h2", { style: { margin: "0 0 4px", fontFamily: SORA, fontWeight: 700, fontSize: 18, color: C.text } }, "Connections"),
              React.createElement(
                "div",
                { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "12px 0", borderBottom: `1px solid ${C.border}` } },
                React.createElement(
                  "div",
                  null,
                  React.createElement("div", { style: { fontSize: 16, fontWeight: 700, color: C.text } }, "Google Fit"),
                  React.createElement("div", { style: { fontSize: 14, color: C.textLight } }, "Steps, heart rate, sleep and Garmin activities"),
                ),
                fitConnected
                  ? React.createElement("button", { onClick: disconnectGoogleFit, style: { height: 40, padding: "0 14px", borderRadius: 999, border: "none", background: C.greenLight, color: C.green, fontWeight: 800, fontSize: 14, cursor: "pointer", fontFamily: "inherit", flexShrink: 0 } }, "Connected")
                  : React.createElement("button", { onClick: () => connectGoogleFitScopes(), style: { height: 40, padding: "0 14px", borderRadius: 999, border: "none", background: C.blue, color: "#fff", fontWeight: 800, fontSize: 14, cursor: "pointer", fontFamily: "inherit", flexShrink: 0 } }, "Connect"),
              ),
              React.createElement("div", { style: { fontSize: 14, color: C.textLight, paddingTop: 10 } }, fitConnected ? "Tap Connected to disconnect. Garmin syncs into Google Fit." : "Garmin activities come in through Google Fit."),
            ),
            React.createElement(
              "section",
              { "aria-label": "Appearance", style: cardStyle(C, { padding: "6px 18px" }) },
              React.createElement(
                "div",
                { style: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0" } },
                React.createElement("div", { style: { fontSize: 16, fontWeight: 700, color: C.text } }, "Dark mode"),
                React.createElement(
                  "button",
                  { role: "switch", "aria-checked": darkMode, "aria-label": "Dark mode", onClick: toggleDarkMode, style: { width: 52, height: 32, borderRadius: 999, border: "none", background: darkMode ? C.teal : C.border, padding: 3, display: "flex", justifyContent: darkMode ? "flex-end" : "flex-start", cursor: "pointer" } },
                  React.createElement("span", { style: { width: 26, height: 26, borderRadius: 999, background: "#fff", display: "block", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" } }),
                ),
              ),
            ),
            googleUser &&
              React.createElement("button", { onClick: signOut, style: { height: 52, borderRadius: 16, border: "none", background: "transparent", color: C.red, fontSize: 16, fontWeight: 800, cursor: "pointer", fontFamily: "inherit" } }, "Sign out"),
          ),
      ),
    ),
  );
}
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  componentDidCatch(error) {
    this.setState({ error });
  }
  render() {
    if (this.state.error) {
      var _this$state$error$sta;
      return React.createElement(
        "div",
        { style: { padding: 24, background: "#fdecea", margin: 16, borderRadius: 14 } },
        React.createElement(
          "div",
          { style: { fontSize: 16, fontWeight: 800, color: "#b84040", marginBottom: 8 } },
          "App Error",
        ),
        React.createElement(
          "div",
          { style: { fontSize: 13, color: "#b84040", fontFamily: "monospace", wordBreak: "break-all" } },
          this.state.error.message,
        ),
        React.createElement(
          "div",
          { style: { fontSize: 11, color: "#b84040", marginTop: 8, wordBreak: "break-all" } },
          (_this$state$error$sta = this.state.error.stack) === null || _this$state$error$sta === void 0
            ? void 0
            : _this$state$error$sta.split("\n").slice(0, 3).join("\n"),
        ),
      );
    }
    return this.props.children;
  }
}
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(React.createElement(ErrorBoundary, null, React.createElement(App)));
