export const paths = ["Strength", "Yoga", "Books"] as const
export type Path = (typeof paths)[number]
export const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
]
export const pattern: Path[] = [
  "Strength",
  "Yoga",
  "Strength",
  "Yoga",
  "Strength",
  "Yoga",
  "Books",
]

export const lifts = {
  suitcaseStep: [
    "Kettlebell deadlift + march",
    "Place a light bell beside one foot. Hinge back and stand tall with the handle in one hand. Take two quiet steps in place, keeping your shoulders level. Plant both feet, hinge and set it down. That is one rep. Finish one side before changing hands. If balance is difficult, do a two-hand deadlift.",
  ],
  deadSwing: [
    "Dead-stop kettlebell swing",
    "Only if you already know the two-hand swing. Start with the bell a short step ahead. Hinge, tip it toward you and hike it high between your thighs. Snap the hips to stand tall. Let the bell float below shoulder height. Hinge as it returns and guide it back to the same spot. Reset your brace for each rep. Practice deadlifts instead while learning.",
  ],
  cleanSquat: [
    "Kettlebell clean + squat",
    "Learn the dead clean and squat separately first. Drive a light bell up from the floor into a soft catch at one shoulder. Stand tall before squatting. Keep the elbow tucked and both heels down. Stand up, guide the bell back to the floor and reset. That is one rep. Complete both sides. Choose a goblet squat if the catch is rough.",
  ],
  cleanLunge: [
    "Kettlebell clean + reverse lunge",
    "Clean the bell from the floor to one shoulder and settle your balance. Step back with the leg on the loaded side. Lower in control, then push through the front foot and stand tall. Return the bell to the floor before starting again. Switch sides after the set. Use a goblet squat if the rack or step feels unstable.",
  ],
  kfloor: [
    "Kettlebell floor press",
    "Lie on your side facing the bell. Use both hands to bring it close to your chest as you roll onto your back. Keep the bell against the back of your forearm, wrist straight. Press one arm up above your shoulder. Lower slowly until the upper arm rests on the floor. Use both hands to roll the bell back down before switching sides.",
  ],
  kpress: [
    "Kettlebell strict press",
    "Use both hands to settle a light bell at one shoulder. Keep your wrist straight, elbow under the bell and ribs over your hips. Press smoothly overhead without leaning or pushing with your knees. Lower to the shoulder. If overhead work is uncomfortable or the bell is too heavy, use the floor press instead.",
  ],
  march: [
    "Kettlebell suitcase march",
    "Hinge to pick up the bell beside one foot. Stand tall with your free arm loose. March in place, alternating feet and keeping shoulders level. Count each foot lift as a step. Keep steps low and quiet. Set the bell down before changing hands.",
  ],
  stepBack: [
    "Kettlebell reverse lunge",
    "Cup the handle with both hands against your chest. Take one foot back, bend both knees and push through the front foot to stand. Keep the front heel down. Finish one side before switching. If unsteady, keep the feet planted in a split stance.",
  ],
  pushPress: [
    "Kettlebell push press",
    "Start with a light bell at one shoulder. Bend both knees slightly with heels grounded and torso upright. Drive through your legs and finish by pressing overhead. Lower softly to the rack and reset. Do the same reps on the other side. Use the floor press if you cannot control the overhead position.",
  ],
  clean: [
    "Kettlebell dead clean",
    "Practice only after learning the hinge and rack. Start over a light bell. Hinge, grip with one hand and drive through both feet. Keep the bell close, threading your hand through the handle so it settles quietly at your shoulder. Guide it back to the floor and reset. If it bangs your wrist, switch to deadlifts.",
  ],
  cleanPress: [
    "Kettlebell clean + push press",
    "Link these only after learning both lifts separately. Drive up from the hips, keeping the bell close. Slide your hand through to catch softly at the shoulder. Dip at the knees and drive up into a press. Lower to the rack and park the bell before the next rep. Switch to goblet squats if the catch or overhead position feels unstable.",
  ],
  squatPress: [
    "Kettlebell squat to press",
    "Set a light bell at one shoulder with both hands, then free the other arm for balance. Squat with both heels planted and your elbow tucked. Drive through the floor to stand and press overhead in one smooth movement. Bring it to the shoulder before the next squat. Use goblet squats if overhead work feels uncomfortable.",
  ],
  swing: [
    "Two-hand kettlebell swing",
    "Only if you already know the swing. Otherwise do 3 × 6 kettlebell deadlifts with full rest. Clear the space. Hinge back, hike the bell high between your thighs and drive the floor away through your feet. Let the bell float to chest height at most, with relaxed arms. Wait for the return before folding at the hips again. Park the bell when power drops.",
  ],
  split: [
    "Dumbbell split squat",
    "Keep both feet in a staggered stance, back heel raised. Hold the weights by your sides. Bend both knees and lower straight down as far as you can control. Press through the front foot to rise. Keep your stance for the whole set, then change sides.",
  ],
  dcase: [
    "Dumbbell suitcase hold",
    "Stand with a single dumbbell at one side and the other hand empty. Stay tall with both shoulders level. Breathe freely and keep the weight still. Set it down safely before changing hands.",
  ],
  air: [
    "Bodyweight squat",
    "Stand with feet about shoulder width apart. Reach forward for balance, sit between the hips and keep heels down. Stand smoothly. Use a sturdy chair as a depth target if helpful.",
  ],
  horse: [
    "Horse stance · Mǎ bù",
    "Stand a little wider than shoulder width. Turn toes slightly out and bend your knees in line with them. Keep weight even and stay higher than the illustration at first. Relax your shoulders and breathe. Stand up before you lose alignment or feel joint discomfort.",
  ],
  goblet: [
    "Kettlebell goblet squat",
    "Hold the sides of the handle with both hands, bell close to your chest. Keep heels down as you sit between your hips. Let your knees follow your toes, then push through both feet to stand.",
  ],
  kdead: [
    "Kettlebell deadlift",
    "Stand over the bell with feet slightly wider than hips. Push your hips back and bend your knees to grip the handle with both hands. Keep your back long and arms straight. Push through the floor to stand, then hinge to set it down gently. Raise the bell on a stable block if needed.",
  ],
  krow: [
    "One-arm kettlebell row",
    "Plant your free hand on a sturdy bench. Hinge at the hips and let the bell hang below your shoulder. Draw your elbow toward your hip without twisting. Lower slowly and repeat on both sides.",
  ],
  squat: [
    "Dumbbell squat",
    "Stand with a dumbbell at each side. Plant the whole foot and sit down between your hips, knees following your toes. Stand tall without bouncing. Start without weights if you need to.",
  ],
  push: [
    "Push-up",
    "Hands just wider than shoulders. Keep your body in one line and elbows slightly tucked as you lower your chest. Press up as a unit. Elevate your hands on a solid bench to reduce the effort.",
  ],
  vest: [
    "Weighted vest push-up",
    "Only add a light, secure vest after regular push-ups feel easy. Keep ribs and hips together, lower the chest slowly and push the ground away. Remove the vest if your hips drop.",
  ],
  vestSquat: [
    "Weighted vest squat",
    "Fasten a light vest snugly. Stand with feet around shoulder width. Sit back and down with heels grounded, then stand. Use body weight if the vest changes your posture.",
  ],
  row: [
    "One-arm dumbbell row",
    "Brace your free hand on a solid bench. Keep your back long. Draw the dumbbell to your hip, pause and lower without turning your shoulders. Finish both sides before resting.",
  ],
  curl: [
    "Dumbbell curl",
    "Stand tall, palms forward, elbows close to your sides. Curl the weights toward your shoulders, then lower under control. Reduce the weight if you start to swing.",
  ],
  hammer: [
    "Dumbbell hammer curl",
    "Hold dumbbells with thumbs facing forward. Keep the upper arms still. Bend the elbows, bring the weights up and lower slowly without rocking.",
  ],
  press: [
    "Dumbbell shoulder press",
    "Start with the weights at shoulder height and wrists over elbows. Press up as you breathe out, keeping your ribs down. Lower to the start. Skip overhead work if it hurts.",
  ],
  floor: [
    "Dumbbell floor press",
    "Lie on your back with knees bent. Keep your wrists over your elbows. Lower until your upper arms gently touch the floor, then press up without bouncing.",
  ],
  hinge: [
    "Dumbbell deadlift",
    "Start upright, knees soft, dumbbells at your thighs. Push your hips back and slide the weights down your legs until your hamstrings feel taut. Stand up by extending the hips. Stop before your back rounds.",
  ],
  assisted: [
    "Assisted pull-up",
    "Use a secure bar and a stable step that lets your feet help. Pull your shoulders down and draw your chest toward the bar. Lower slowly. Use as much leg help as needed or substitute eight rows per side.",
  ],
  pull: [
    "Pull-up",
    "Take an overhand grip on a secure bar. Pull without swinging or craning your neck, then lower with control. Use foot assistance whenever the last reps get rough.",
  ],
  plank: [
    "Forearm plank",
    "Plant elbows below shoulders. Tighten your stomach and glutes. Hold a straight line from head to heels while breathing. Lower the knees if your hips sag or your back arches.",
  ],
  twist: [
    "Russian twist",
    "Sit with both feet planted, knees bent. Sit tall and lean back a little. Turn your ribs and clasped hands together through a small, slow arc. Each side counts separately. Keep it unweighted. Choose a plank if rotation bothers your back.",
  ],
  bridge: [
    "Glute bridge",
    "Lie on your back with knees bent. Push through the feet, squeeze your glutes and lift until shoulders, hips and knees line up. Pause, then lower. Keep your neck relaxed.",
  ],
  raise: [
    "Dumbbell lateral raise",
    "With a light weight in each hand and elbows soft, raise both arms slightly forward of your sides, no higher than your shoulders. Lower slowly without shrugging.",
  ],
} as const
export type Lift = keyof typeof lifts
type Move = [
  name: string,
  dose: string,
  tip: string,
  demo: { lift: Lift } | { pose: PoseId },
]
export type Routine = {
  handling?: Handling
  name: string
  guide: string
  moves: Move[]
  ladder?: number[]
  rounds?: number
}
type Level = { name: string; sessions: [Routine, Routine, Routine] }
type Work = [Lift, string]
function session(name: string, guide: string, ...work: Work[]): Routine {
  return {
    name,
    guide,
    moves: work.map(([id, dose]) => [
      lifts[id][0],
      dose,
      lifts[id][1],
      { lift: id },
    ]),
  }
}
function week(name: string, a: Routine, b: Routine, c: Routine): Level {
  return { name, sessions: [a, b, c] }
}

// Repeat familiar movements across the three training days. When a variation
// changes, bring the reps back down before building up again.
const stages = [
  // name, work sets, main reps, pull reps, plank seconds, twists per side
  ["Basic strength", 2, 8, 3, 20, 6],
  ["Steady reps", 2, 10, 4, 25, 8],
  ["Body control", 2, 12, 5, 30, 10],
  ["Third set", 3, 8, 3, 30, 8],
  ["Strong back", 3, 9, 4, 35, 9],
  ["Full range", 3, 10, 5, 40, 10],
  ["Strict pull-ups", 3, 10, 3, 40, 10],
  ["Classic strength", 3, 11, 4, 45, 11],
  ["Clean dozen", 3, 12, 5, 45, 12],
  ["Light vest", 3, 8, 5, 50, 10],
  ["Weighted basics", 3, 10, 6, 55, 11],
  ["Vest control", 3, 12, 7, 60, 12],
  ["Slow descent", 3, 8, 5, 45, 9],
  ["Time under tension", 3, 9, 6, 50, 10],
  ["Paused reps", 3, 8, 5, 45, 9],
  ["Stronger holds", 3, 10, 6, 55, 11],
  ["Fourth set", 4, 7, 5, 50, 10],
  ["Mastery", 4, 8, 6, 60, 12],
] as const
const mixedStrength: Level[] = stages.map(
  ([name, sets, reps, pulls, seconds, twists], i) => {
    const tempo =
      i < 12
        ? ""
        : i < 14
          ? " Lower the first exercise over three seconds. Reduce load as needed."
          : i < 16
            ? " Pause for one second at the midpoint of the first exercise. Use lighter resistance."
            : " Take a full rest before your fourth set. Keep the last rep smooth."
    const dose = sets + " × " + reps
    const vertical: Work = [i < 6 ? "assisted" : "pull", sets + " × " + pulls]
    const row: Work = ["row", dose + " / side"]
    const plank: Work = ["plank", "2 × " + seconds + " sec"]
    const twist: Work = ["twist", "2 × " + twists + " / side"]
    return week(
      name,
      session(
        "Push",
        "Chest, shoulders and triceps. Leave two clean reps in reserve." +
          tempo,
        [i >= 9 ? "vest" : "push", dose],
        [i >= 9 ? "goblet" : "squat", dose],
        [i % 2 === 0 ? "press" : "floor", "2 × " + reps],
        ["row", "2 × " + reps + " / side"],
        plank
      ),
      session(
        "Pull",
        "Back, biceps and hips. Use a stable step for help on the bar." + tempo,
        vertical,
        [i % 2 === 0 || i >= 9 ? "kdead" : "hinge", dose],
        row,
        [i % 2 === 0 ? "curl" : "hammer", "2 × " + reps],
        twist
      ),
      session(
        "Legs & core",
        "Legs and glutes first. Finish with upper body work and a steady core." +
          tempo,
        [i >= 9 ? "vestSquat" : "goblet", dose],
        ["bridge", "2 × " + reps],
        ["krow", "2 × " + reps + " / side"],
        [i % 2 === 0 ? "floor" : "push", "2 × " + reps],
        ...(i >= 3 ? [["raise", "2 × " + reps] as Work] : []),
        i % 2 === 0 ? plank : twist
      )
    )
  }
)
export const strengthModes = [
  "Kettlebell",
  "Dumbbell",
  "Mixed",
  "Monk",
] as const
export type StrengthMode = (typeof strengthModes)[number]
export const modeDescriptions: Record<StrengthMode, string> = {
  Kettlebell: "One bell · Slingshots, cleans and full-body combinations.",
  Dumbbell: "Dumbbells only · Classic presses, rows and split squats.",
  Mixed: "Both weights · Bodyweight, pull-ups and optional vest work.",
  Monk: "Bodyweight + one kettlebell · Stances, pulling and holds.",
}

// The first exercise is the priority. Increase one demand, then consolidate
// with lower volume when introducing a new pattern or a longer ladder.
const progression = [
  // Title, priority sets, reps, accessory reps, hold seconds, swing sets, ladder rungs
  ["First principles", 2, 6, 6, 15, 0, []],
  ["Steady reps", 2, 8, 7, 20, 0, []],
  ["Full range", 2, 10, 8, 25, 0, []],
  ["Strict strength", 3, 5, 6, 20, 0, []],
  ["Solid base", 3, 6, 7, 25, 0, []],
  ["Steady power", 3, 7, 8, 30, 0, []],
  ["First ladder", 2, 6, 6, 25, 4, [1, 2, 3]],
  ["Longer ladder", 3, 6, 7, 30, 5, [1, 2, 3]],
  ["Third rung", 3, 8, 8, 30, 6, [2, 3, 4]],
  ["Slow descent", 3, 5, 7, 25, 4, []],
  ["Still point", 3, 6, 8, 30, 5, []],
  ["Paused strength", 3, 7, 8, 35, 6, []],
  ["Ladder return", 3, 6, 7, 30, 5, [1, 2, 3]],
  ["Fourth rung", 3, 7, 8, 35, 6, [1, 2, 3, 4]],
  ["Heavy practice", 4, 5, 8, 35, 7, []],
  ["Power reserve", 3, 6, 8, 35, 6, [2, 3, 4]],
  ["Long sets", 4, 6, 9, 40, 7, []],
  ["Mastery", 3, 8, 10, 45, 8, [1, 2, 3, 4]],
] as const

function buildStrength(mode: Exclude<StrengthMode, "Mixed">): Level[] {
  const monk = mode === "Monk"
  const kb = mode === "Kettlebell"
  return progression.map(
    ([name, sets, reps, accessory, hold, swings, rungs], i) => {
      const main = sets + " × " + reps
      const light = "2 × " + accessory
      const timed = "2 × " + hold + " sec"
      const ladder = rungs.length > 0
      const perSide = " / side"
      const priority = ladder ? sets + " × (" + rungs.join("–") + ")" : main
      const tempo =
        i === 9
          ? "Lower for three seconds on the first lift."
          : i === 10 || i === 11
            ? "Pause for one second halfway down on the first lift."
            : i === 14 || i === 16
              ? "Use a challenging load for the first lift. Rest 2–3 minutes."
              : "Leave two clean reps in reserve."
      const first = ladder
        ? "Rest between rungs. Finish each ladder before the next exercise."
        : tempo
      const hinge: Work = swings ? ["swing", swings + " × 5"] : ["kdead", main]
      const power = swings
        ? "Do five crisp swings, then rest for at least 60 seconds. Start the next set only when fresh. If you haven’t learned the swing, replace all swing sets with 3 × 6 deadlifts."
        : "Hinge from the hips. Set the bell down between reps."
      const side = light + perSide
      const brace: Work = ["dcase", timed + perSide]
      const march: Work = ["march", "2 × " + accessory * 2 + " steps / hand"]
      const lunge: Work = ["stepBack", "2 × " + (accessory - 2) + perSide]
      const cleanDay = i >= 9 && i < 15 && i % 2 === 1
      const powerSets = i < 6 ? 2 : i < 12 ? 3 : 4
      const drive: Work = [
        i < 9 ? "pushPress" : i < 15 ? "squatPress" : "cleanPress",
        powerSets + " × " + (i >= 15 ? 2 : 3) + perSide,
      ]
      const push = monk
        ? session(
            "Push",
            first,
            ["push", priority],
            ["goblet", light],
            ["krow", side],
            ["plank", timed]
          )
        : session(
            "Push",
            first,
            [
              kb ? (i < 3 ? "kfloor" : "kpress") : i < 3 ? "floor" : "press",
              priority + (kb ? perSide : ""),
            ],
            [kb ? "goblet" : "squat", light],
            [kb ? "krow" : "row", side],
            kb
              ? i < 3
                ? march
                : lunge
              : ["raise", "2 × " + Math.max(8, accessory)]
          )
      if (ladder) push.ladder = Array.from(rungs)
      const pull = monk
        ? session(
            "Pull",
            power,
            hinge,
            ["krow", side],
            ["bridge", light],
            ["twist", side],
            ["horse", timed]
          )
        : kb
          ? session(
              "Pull",
              cleanDay
                ? "Start each clean from the floor. Rest 90–120 seconds between sets. Still learning the catch? Use deadlifts instead."
                : power,
              cleanDay ? ["clean", powerSets + " × 3" + perSide] : hinge,
              ["krow", main + perSide],
              ["kfloor", side],
              march
            )
          : session(
              "Pull",
              "Pull with the elbow. Leave two clean reps in reserve.",
              ["row", main + perSide],
              ["hinge", main],
              [i % 2 ? "hammer" : "curl", light],
              brace
            )
      // Fixed rounds for the stance circuit. Holds end well before form breaks.
      const rounds = i < 6 ? 2 : i < 15 ? 3 : 4
      const circuit = monk && i >= 3
      const legs = monk
        ? session(
            "Legs & core",
            circuit
              ? "Do one set of each exercise in order. Take 60 seconds between exercises and at least two minutes between rounds. Rise from the stance before your form slips."
              : "Settle into each stance after your squats. Stand up and reset between holds.",
            [i < 3 ? "air" : "goblet", circuit ? reps + " reps" : main],
            ["push", circuit ? accessory + " reps" : light],
            ["horse", circuit ? hold + " sec" : timed],
            ["krow", circuit ? accessory + perSide : side],
            ["plank", circuit ? hold + " sec" : timed]
          )
        : kb
          ? session(
              "Legs & core",
              i < 3
                ? "Build a steady rhythm. Drive up through both feet and reset between reps."
                : "Start fresh with a light bell. Rest 90–120 seconds between sets. Stop when speed or control drops. Open the first lift for an easier option.",
              i < 3 ? ["goblet", main] : drive,
              i < 3 ? lunge : i < 9 ? ["goblet", main] : lunge,
              ["kdead", light],
              ["krow", side]
            )
          : session(
              "Legs & core",
              tempo,
              [i < 3 ? "squat" : "split", i < 3 ? main : main + perSide],
              ["hinge", light],
              ["floor", light],
              brace
            )
      if (circuit) legs.rounds = rounds
      const title = kb
        ? (
            {
              3: "Leg drive",
              5: "Push press",
              6: "Swing & ladder",
              9: "First clean",
              10: "Squat to press",
              11: "Clean rhythm",
              15: "Clean to press",
              16: "Power sets",
              17: "Full-body mastery",
            } as Record<number, string>
          )[i]
        : undefined
      return week(title ?? name, push, pull, legs)
    }
  )
}
export const alternatives: Partial<Record<Lift, Work>> = {
  suitcaseStep: ["kdead", "2 × 6"],
  deadSwing: ["kdead", "3 × 6"],
  cleanSquat: ["goblet", "2 × 6"],
  cleanLunge: ["goblet", "2 × 6"],
  swing: ["kdead", "3 × 6"],
  clean: ["kdead", "3 × 6"],
  cleanPress: ["goblet", "2 × 6"],
  squatPress: ["goblet", "2 × 6"],
  pushPress: ["kfloor", "2 × 5 / side"],
  kpress: ["kfloor", "2 × 5 / side"],
}
// Keep the original program for reviewing sessions saved before the handling block.
export const originalBell = buildStrength("Kettlebell")

export const handlingDrills = {
  pass: {
    name: "Slingshot",
    cue: "Around-the-body pass · Stand tall with soft knees. Circle a light bell close to your hips, passing it hand to hand in front and behind. Keep the handle facing the same way. Secure the new grip before letting go. One lap is one rep. Stop the bell in front before reversing.",
    url: "https://ie.physitrack.com/home-exercise-video/kettlebell-around-the-body-pass",
  },
  halo: {
    name: "Halo",
    cue: "Use a very light bell. Hold both sides of the handle at chest height. Guide the bell slowly past one ear, behind the head and past the other ear. Keep your head still and ribs down. Return to your chest before reversing. Use unloaded shoulder circles if space or mobility is limited.",
    url: "https://kettlebellsworkouts.com/kettlebell-halo/",
  },
  eight: {
    name: "Figure eight",
    cue: "Widen your stance and hinge with soft knees. Pass the bell between your legs to the hand behind one thigh. Bring it around the outside to the front and repeat on the other leg. Both loops make one eight. Keep the bell low and clear of your knees. Stand and reset between sets.",
    url: "https://www.acefitness.org/resources/everyone/exercise-library/382/figure-eight/",
  },
} as const
export type Handling = {
  drill: keyof typeof handlingDrills
  sets: number
  reps: number
}

function handling(level: number, branch: number): Handling {
  const drill =
    branch === 0 && level >= 3
      ? "halo"
      : branch === 2 && level >= 5
        ? "eight"
        : "pass"
  return {
    drill,
    sets: level < 6 ? 2 : 3,
    reps:
      drill === "halo"
        ? 3
        : drill === "pass"
          ? level < 3
            ? 5
            : 6
          : level < 9
            ? 4
            : 5,
  }
}

function replaceLift(plan: Routine, index: number, id: Lift, dose: string) {
  plan.moves[index] = [lifts[id][0], dose, lifts[id][1], { lift: id }]
}

// Keep the existing press ladders and supplemental work. Technical lifts lead
// each session while the grip is fresh and the handling practice stays light.
export const strength = buildStrength("Kettlebell").map((stage, i) => {
  stage.sessions.forEach((routine, branch) => {
    routine.handling = handling(i, branch)
  })
  const [, pull, legs] = stage.sessions
  if (i < 3) {
    pull.guide =
      "Drive up from the floor to stand tall. Keep your arms long and lower under control. Reset before each rep."
  }
  if (i < 6) {
    replaceLift(legs, 2, "suitcaseStep", "2 × " + (3 + (i % 3)) + " / side")
  }
  if (i >= 3 && i < 6) {
    replaceLift(
      pull,
      0,
      "clean",
      (i === 3 ? 2 : 3) + " × " + (i === 5 ? 3 : 2) + " / side"
    )
    pull.guide =
      "Learn the floor-to-shoulder lift with a light bell. Rest 90–120 seconds. Use deadlifts until you can catch the bell quietly."
  }
  if (i === 6 || i === 7 || i === 12) {
    replaceLift(pull, 0, "deadSwing", (i === 6 ? 4 : 5) + " × 3")
    pull.guide =
      "Hike, swing once and park the bell. Do three singles per set. Rest 90 seconds between sets. Use deadlifts if the swing is unfamiliar."
  }
  if (i === 8 || i === 10 || i === 12 || i === 14) {
    const lunge = i >= 12
    replaceLift(
      legs,
      0,
      lunge ? "cleanLunge" : "cleanSquat",
      "3 × " + (i === 8 || i === 12 ? 2 : 3) + " / side"
    )
    replaceLift(
      legs,
      1,
      lunge ? "goblet" : "stepBack",
      "2 × " + (lunge ? "8" : "5 / side")
    )
    legs.guide =
      "Clean once, stand tall, then add the leg movement. Reset on the floor each rep. Rest 90–120 seconds between sets."
  }
  const titles: Record<number, string> = {
    0: "Around the body",
    2: "Floor drive",
    3: "First clean",
    5: "Figure eight",
    6: "Dead-stop power",
    8: "Clean to squat",
    9: "Squat to press",
    10: "Rack control",
    12: "Clean to lunge",
    14: "Lunge strength",
  }
  return { ...stage, name: titles[i] ?? stage.name }
})
export const programs: Record<StrengthMode, Level[]> = {
  Kettlebell: strength,
  Dumbbell: buildStrength("Dumbbell"),
  Mixed: mixedStrength,
  Monk: buildStrength("Monk"),
}

export const poses = {
  mountain: [
    "Mountain",
    "Stand tall, spread your toes and soften the knees. Let the shoulders drop. Feel your weight evenly across both feet.",
  ],
  tree: [
    "Tree",
    "Hold a wall. Rest the other foot at the ankle or against your calf, away from the knee joint. Look at one point. Keep toes on the floor for support.",
  ],
  cat: [
    "Cat–cow",
    "Start on hands and knees with wrists under shoulders. Inhale to lift the chest gently, exhale to round your back. Pad knees or try seated.",
  ],
  child: [
    "Child’s pose",
    "From hands and knees, ease your hips toward your heels. Rest your head on a pillow. Lie on your side instead if kneeling bothers your knees.",
  ],
  chair: [
    "Chair",
    "From standing, bend the knees and send hips back. Keep heels down. Reach forward with relaxed shoulders. Use a shallow bend if needed.",
  ],
  low: [
    "Low lunge",
    "From all fours bring one foot forward with knee over ankle. Pad the back knee. Keep your hands on blocks or the front thigh.",
  ],
  dog: [
    "Downward dog",
    "From all fours, tuck your toes and lift hips up and back. Bend your knees as needed. For sore wrists place hands on a wall and step back.",
  ],
  warrior: [
    "Warrior II",
    "Take a wide stance. Turn the front foot out and bend the knee toward the middle toes. Press through the back foot and extend arms wide. Shorten the stance for comfort.",
  ],
  angle: [
    "Side angle",
    "From Warrior II rest the forearm lightly on your front thigh. Extend the other arm toward the ceiling or keep it on your hip. Keep both sides of the waist long.",
  ],
  bridge: [
    "Bridge",
    "Lie on your back, knees bent and feet planted. Press through the feet and lift hips gently. Keep your head still and shoulders down. Lower slowly.",
  ],
  bird: [
    "Bird dog",
    "Begin on hands and knees. Reach one leg back, then the opposite arm forward. Keep hips level, or slide just the toes back.",
  ],
  balance: [
    "Supported Warrior III",
    "Hands on a wall, tip forward from the hips and reach one leg back. Keep both hips facing down. Start with the toes on the mat.",
  ],
  plank: [
    "Plank",
    "From hands and knees, step back and keep the shoulders over the wrists. Lower the knees if your hips drop. Rest before your breath gets strained.",
  ],
  side: [
    "Side plank",
    "From all fours extend one leg and rotate over the other knee and hand. Keep the top hand on your hip. Extend the bottom leg only if stable. Skip for wrist pain.",
  ],
  sun: [
    "Half sun salutation",
    "Inhale, reach up. Exhale, hinge forward with soft knees. Inhale to lengthen halfway, hands on shins. Exhale to fold. Inhale to stand, exhale to lower arms.",
  ],
  wave: [
    "Chair to mountain",
    "Inhale to reach tall. Exhale and sit back into a shallow chair. Inhale to rise. Exhale to release the arms.",
  ],
  rock: [
    "Low lunge rocks",
    "From a low lunge with hands supported, exhale and ease the hips back a few inches, keeping the front knee soft. Inhale to return forward. Keep the back knee padded.",
  ],
  step: [
    "Mountain to low lunge",
    "Exhale into a bent-knee fold, hands on blocks. Step one foot back, lower its knee and inhale to lift the chest. Exhale hands down, step forward, then inhale to stand.",
  ],
  flow: [
    "Warrior II to side angle",
    "From Warrior II, exhale and lower the front forearm to the thigh. Inhale back to Warrior II. Use shorter steps if your legs tire.",
  ],
  rise: [
    "Chair to tree",
    "Exhale into chair. Inhale to stand and shift your weight to one foot. Rest the other toes by the standing ankle. Exhale back to chair. Use a wall.",
  ],
  shift: [
    "Downward dog to plank",
    "Inhale, glide forward until shoulders stack over wrists. Lower knees for support as needed. Exhale, lift hips back to downward dog. Rest between rounds.",
  ],
  reach: [
    "Lunge to Warrior III",
    "Start in a short high lunge facing a wall. Hands on wall, exhale and shift onto the front foot. Inhale to reach the rear leg back, then step gently into the lunge. Keep toes low.",
  ],
  diamond: [
    "Diamond · Vajrasana",
    "Kneel on a folded blanket with the tops of your feet down. Ease your hips toward your heels, rest your hands on your thighs and sit tall. Place a cushion between your heels and hips. If you have knee or ankle trouble, sit in a chair with both feet supported instead.",
  ],
  easy: [
    "Easy seat · Sukhasana",
    "Sit on a folded blanket. Cross your shins loosely and support your knees with cushions. Keep your spine tall and let the shoulders soften. Switch the crossing halfway or use a chair.",
  ],
  butterfly: [
    "Yin butterfly",
    "Bring the soles of your feet together and slide your heels forward to make a diamond with your legs. Put cushions under your outer thighs. Sit tall or tip forward a little without pressing on the knees. Come up slowly.",
  ],
  sphinx: [
    "Sphinx",
    "Lie face down with elbows just ahead of your shoulders. Rest on your forearms, letting the chest lift gently. Slide the elbows forward or lie flat if you feel pinching in your back.",
  ],
  baby: [
    "Happy baby",
    "Lie on your back. Bring your knees toward your sides and hold behind your thighs or the outside edges of your feet. Let your head and pelvis rest. Keep the knees soft and avoid pulling.",
  ],
  knees: [
    "Bent-knee rest",
    "Lie back, bend your knees and plant your feet. Let the knees settle together if comfortable. Rest your arms at your sides and breathe naturally.",
  ],
  rest: [
    "Rest · Savasana",
    "Lie comfortably with arms relaxed and legs apart. Support the backs of your knees with a blanket if needed. Let your breathing settle. Roll onto your side before sitting up.",
  ],
} as const
export type PoseId = keyof typeof poses
type Pose = [key: PoseId, dose: string]
function style(name: string, guide: string, ...posesForDay: Pose[]): Routine {
  return {
    name,
    guide,
    moves: posesForDay.map(([id, dose]) => [
      poses[id][0],
      dose,
      poses[id][1],
      { pose: id },
    ]),
  }
}
const hatha = (...moves: Pose[]) =>
  style(
    "Hatha",
    "Use a chair instead of kneeling if needed. Hold each pose for easy breaths. Keep a wall within reach for balance.",
    ["diamond", "3 breaths"],
    ...moves
  )
const flow = (...moves: Pose[]) =>
  style(
    "Slow Vinyasa",
    "One round is one sequence. Move with your breath. After a hard strength day, halve the rounds and rest between sides.",
    ...moves
  )
function rest(level: number) {
  const still = level < 4 ? "30 sec" : level < 8 ? "45 sec" : "1 min"
  return style(
    "Yin & rest",
    "Use cushions and stay well within a comfortable range. Leave a pose early if your breath changes or a joint hurts.",
    [
      level % 2 === 0 ? "easy" : "diamond",
      level % 2 === 0 ? "1 min" : "3 breaths",
    ],
    ["butterfly", still],
    ...(level >= 2 ? [["sphinx", still] as Pose] : []),
    ...(level >= 3 ? [["baby", "4 breaths"] as Pose] : []),
    ["knees", level < 5 ? "1 min" : "2 min"],
    ["rest", level < 4 ? "3 min" : level < 8 ? "5 min" : "7 min"]
  )
}
const start: Pose = ["mountain", "5 breaths"],
  warm: Pose = ["cat", "6 rounds"],
  end: Pose = ["child", "6 breaths"]
export const yoga: Level[] = [
  week(
    "Steady breath",
    hatha(
      warm,
      start,
      ["chair", "4 breaths"],
      ["tree", "4 breaths / side"],
      ["bridge", "5 breaths"]
    ),
    flow(warm, ["sun", "3 rounds"], ["wave", "3 rounds"], end),
    rest(0)
  ),
  week(
    "Open hips",
    hatha(
      warm,
      ["low", "5 breaths / side"],
      ["dog", "4 breaths"],
      ["tree", "5 breaths / side"],
      ["bridge", "6 breaths"]
    ),
    flow(
      warm,
      ["rock", "4 rounds / side"],
      ["sun", "4 rounds"],
      ["wave", "4 rounds"],
      end
    ),
    rest(1)
  ),
  week(
    "Strong stance",
    hatha(
      start,
      ["chair", "5 breaths"],
      ["warrior", "5 breaths / side"],
      ["tree", "5 breaths / side"],
      ["bird", "4 rounds / side"],
      end
    ),
    flow(
      ["sun", "4 rounds"],
      ["step", "3 rounds / side"],
      ["rock", "4 rounds / side"],
      ["dog", "4 breaths"],
      end
    ),
    rest(2)
  ),
  week(
    "Lateral reach",
    hatha(
      start,
      ["warrior", "6 breaths / side"],
      ["angle", "4 breaths / side"],
      ["tree", "6 breaths / side"],
      ["plank", "3 breaths"],
      ["bridge", "6 breaths"]
    ),
    flow(
      warm,
      ["sun", "4 rounds"],
      ["wave", "5 rounds"],
      ["step", "3 rounds / side"],
      ["flow", "3 rounds / side"],
      end
    ),
    rest(3)
  ),
  week(
    "Core stability",
    hatha(
      warm,
      ["bird", "5 rounds / side"],
      ["plank", "4 breaths"],
      ["side", "3 breaths / side"],
      ["dog", "5 breaths"],
      ["low", "6 breaths / side"],
      end
    ),
    flow(
      ["sun", "4 rounds"],
      ["wave", "5 rounds"],
      ["rise", "3 rounds / side"],
      ["flow", "4 rounds / side"],
      ["rock", "5 rounds / side"],
      end
    ),
    rest(4)
  ),
  week(
    "Single-leg balance",
    hatha(
      start,
      ["chair", "6 breaths"],
      ["tree", "7 breaths / side"],
      ["balance", "4 breaths / side"],
      ["warrior", "6 breaths / side"],
      ["angle", "5 breaths / side"],
      end
    ),
    flow(
      warm,
      ["shift", "3 rounds"],
      ["sun", "4 rounds"],
      ["step", "4 rounds / side"],
      ["rise", "4 rounds / side"],
      ["flow", "4 rounds / side"],
      end
    ),
    rest(5)
  ),
  week(
    "Weight shifts",
    hatha(
      warm,
      ["dog", "5 breaths"],
      ["plank", "5 breaths"],
      ["side", "4 breaths / side"],
      ["warrior", "6 breaths / side"],
      ["balance", "5 breaths / side"],
      ["tree", "7 breaths / side"],
      end
    ),
    flow(
      ["sun", "5 rounds"],
      ["step", "4 rounds / side"],
      ["flow", "5 rounds / side"],
      ["reach", "3 rounds / side"],
      ["shift", "4 rounds"],
      end
    ),
    rest(6)
  ),
  week(
    "Longer holds",
    hatha(
      start,
      ["chair", "7 breaths"],
      ["tree", "8 breaths / side"],
      ["balance", "6 breaths / side"],
      ["warrior", "7 breaths / side"],
      ["angle", "6 breaths / side"],
      ["side", "5 breaths / side"],
      end
    ),
    flow(
      warm,
      ["sun", "5 rounds"],
      ["rise", "4 rounds / side"],
      ["reach", "4 rounds / side"],
      ["flow", "5 rounds / side"],
      ["shift", "5 rounds"],
      end
    ),
    rest(7)
  ),
  week(
    "Integrated flow",
    hatha(
      warm,
      ["bird", "6 rounds / side"],
      ["side", "5 breaths / side"],
      ["dog", "6 breaths"],
      ["chair", "8 breaths"],
      ["balance", "7 breaths / side"],
      ["warrior", "8 breaths / side"],
      ["angle", "6 breaths / side"],
      end
    ),
    flow(
      warm,
      ["sun", "5 rounds"],
      ["rise", "5 rounds / side"],
      ["step", "4 rounds / side"],
      ["flow", "5 rounds / side"],
      ["reach", "4 rounds / side"],
      ["shift", "5 rounds"],
      end
    ),
    rest(8)
  ),

  week(
    "Grounded balance",
    hatha(
      start,
      ["chair", "7 breaths"],
      ["tree", "8 breaths / side"],
      ["warrior", "8 breaths / side"],
      ["angle", "7 breaths / side"],
      ["balance", "7 breaths / side"],
      ["side", "6 breaths / side"],
      end
    ),
    flow(
      warm,
      ["wave", "6 rounds"],
      ["rise", "5 rounds / side"],
      ["step", "5 rounds / side"],
      ["flow", "6 rounds / side"],
      ["shift", "5 rounds"],
      end
    ),
    rest(9)
  ),
  week(
    "Quiet strength",
    hatha(
      warm,
      ["bird", "6 rounds / side"],
      ["dog", "7 breaths"],
      ["plank", "6 breaths"],
      ["side", "6 breaths / side"],
      ["balance", "8 breaths / side"],
      ["tree", "8 breaths / side"],
      ["bridge", "8 breaths"],
      end
    ),
    flow(
      ["sun", "6 rounds"],
      ["step", "5 rounds / side"],
      ["flow", "6 rounds / side"],
      ["reach", "5 rounds / side"],
      ["rock", "5 rounds / side"],
      ["shift", "6 rounds"],
      end
    ),
    rest(10)
  ),
  week(
    "Steady practice",
    hatha(
      warm,
      ["dog", "8 breaths"],
      ["chair", "8 breaths"],
      ["warrior", "8 breaths / side"],
      ["angle", "8 breaths / side"],
      ["balance", "8 breaths / side"],
      ["tree", "8 breaths / side"],
      ["side", "6 breaths / side"],
      ["bridge", "8 breaths"],
      end
    ),
    flow(
      warm,
      ["sun", "6 rounds"],
      ["rise", "6 rounds / side"],
      ["step", "5 rounds / side"],
      ["flow", "6 rounds / side"],
      ["reach", "5 rounds / side"],
      ["shift", "6 rounds"],
      ["rock", "5 rounds / side"],
      end
    ),
    rest(11)
  ),
  week(
    "Slow transitions",
    hatha(
      start,
      ["chair", "2 × 5 breaths"],
      ["warrior", "6 breaths / side"],
      ["angle", "6 breaths / side"],
      ["balance", "5 breaths / side"],
      ["bridge", "2 × 5 breaths"],
      end
    ),
    flow(
      warm,
      ["wave", "6 slow rounds"],
      ["step", "4 rounds / side"],
      ["rock", "4 rounds / side"],
      ["rise", "4 rounds / side"],
      ["shift", "5 slow rounds"],
      end
    ),
    rest(12)
  ),
  week(
    "Rooted balance",
    hatha(
      start,
      ["tree", "2 × 5 breaths / side"],
      ["chair", "8 breaths"],
      ["balance", "2 × 4 breaths / side"],
      ["bird", "6 rounds / side"],
      ["side", "5 breaths / side"],
      end
    ),
    flow(
      warm,
      ["sun", "5 rounds"],
      ["rise", "6 rounds / side"],
      ["step", "5 rounds / side"],
      ["reach", "5 rounds / side"],
      ["rock", "4 rounds / side"],
      end
    ),
    rest(13)
  ),
  week(
    "Steady support",
    hatha(
      warm,
      ["dog", "8 breaths"],
      ["plank", "2 × 5 breaths"],
      ["bird", "8 rounds / side"],
      ["side", "2 × 4 breaths / side"],
      ["bridge", "8 breaths"],
      end
    ),
    flow(
      warm,
      ["sun", "6 rounds"],
      ["step", "4 rounds / side"],
      ["flow", "6 rounds / side"],
      ["shift", "2 × 3 rounds"],
      end
    ),
    rest(14)
  ),
  week(
    "Standing sequence",
    hatha(
      start,
      ["chair", "2 × 6 breaths"],
      ["tree", "8 breaths / side"],
      ["warrior", "2 × 5 breaths / side"],
      ["angle", "7 breaths / side"],
      ["balance", "6 breaths / side"],
      end
    ),
    flow(
      warm,
      ["sun", "5 rounds"],
      ["wave", "6 rounds"],
      ["rise", "6 rounds / side"],
      ["flow", "6 rounds / side"],
      ["reach", "4 rounds / side"],
      ["rock", "4 rounds / side"],
      end
    ),
    rest(15)
  ),
  week(
    "Longer sequences",
    hatha(
      warm,
      ["warrior", "8 breaths / side"],
      ["angle", "8 breaths / side"],
      ["balance", "2 × 5 breaths / side"],
      ["dog", "8 breaths"],
      ["side", "2 × 5 breaths / side"],
      ["bridge", "8 breaths"],
      end
    ),
    flow(
      warm,
      ["sun", "6 rounds"],
      ["wave", "6 rounds"],
      ["step", "4 rounds / side"],
      ["rock", "5 rounds / side"],
      ["flow", "7 rounds / side"],
      ["shift", "2 × 3 rounds"],
      end
    ),
    rest(16)
  ),
  week(
    "Balance and stillness",
    hatha(
      start,
      ["chair", "2 × 6 breaths"],
      ["tree", "2 × 6 breaths / side"],
      ["warrior", "8 breaths / side"],
      ["angle", "8 breaths / side"],
      ["balance", "2 × 5 breaths / side"],
      ["side", "2 × 5 breaths / side"],
      ["bridge", "8 breaths"],
      end
    ),
    flow(
      warm,
      ["sun", "6 rounds"],
      ["rise", "6 rounds / side"],
      ["step", "4 rounds / side"],
      ["flow", "6 rounds / side"],
      ["reach", "4 rounds / side"],
      ["shift", "2 × 3 rounds"],
      ["rock", "4 rounds / side"],
      end
    ),
    rest(17)
  ),
]
const national =
  "https://www.nationalbook.org/books/on-earth-were-briefly-gorgeous-penguin-press-penguin-random-house/"
const booker = "https://thebookerprizes.com/the-booker-library/prize-years/"
type Book = {
  name: string
  author: string
  category: string
  prompt: string
  url?: string
}
export const books: Book[] = [
  {
    name: "Siddhartha",
    author: "Hermann Hesse",
    category: "Spiritual fiction",
    prompt: "What can Siddhartha learn only through experience?",
  },
  {
    name: "White Nights",
    author: "Fyodor Dostoevsky",
    category: "Russian literature",
    prompt:
      "When does the narrator’s imagination bring him closer to someone, and when does it get in the way?",
  },
  {
    name: "On Earth We’re Briefly Gorgeous",
    author: "Ocean Vuong",
    category: "2019 National Book Award longlist",
    url: national,
    prompt:
      "What does a letter let Little Dog say that a conversation might leave unsaid?",
  },
  {
    name: "Tao Te Ching",
    author: "Lao Tzu",
    category: "Spiritual classics",
    prompt: "Choose one verse and notice where it applies to your week.",
  },
  {
    name: "The Death of Ivan Ilyich",
    author: "Leo Tolstoy",
    category: "Russian literature",
    prompt: "What does Ivan begin to value when his daily routines fall away?",
  },
  {
    name: "Flesh",
    author: "David Szalay",
    category: "2025 Booker Prize winner",
    url: booker + "2025",
    prompt: "What do you infer about István from what the narrator leaves out?",
  },
  {
    name: "Meditations",
    author: "Marcus Aurelius",
    category: "Stoic philosophy",
    prompt: "Which reminder would you want to carry into tomorrow?",
  },
  {
    name: "The End of Everything",
    author: "M. John Harrison",
    category: "2026 Booker Prize winner",
    url: booker + "2026",
    prompt: "Where does the ordinary begin to feel strange?",
  },
  {
    name: "Crime and Punishment",
    author: "Fyodor Dostoevsky",
    category: "Russian literature",
    prompt:
      "Watch how Raskolnikov explains his choices. When do those explanations change?",
  },
  {
    name: "The Brothers Karamazov",
    author: "Fyodor Dostoevsky",
    category: "Russian literature",
    prompt: "How does each brother understand responsibility for other people?",
  },

  {
    name: "The Prophet",
    author: "Kahlil Gibran",
    category: "Spiritual literature",
    prompt:
      "Which of the speaker’s ideas about work or friendship would you question?",
  },
  {
    name: "The Master and Margarita",
    author: "Mikhail Bulgakov",
    category: "Russian literature",
    prompt: "Whose freedom changes when the supernatural enters Moscow?",
  },
  {
    name: "The Bhagavad Gita",
    author: "Traditionally attributed to Vyasa",
    category: "Spiritual literature",
    prompt:
      "Compare two passages on duty. Where does Arjuna’s understanding change?",
  },
  {
    name: "The Idiot",
    author: "Fyodor Dostoevsky",
    category: "Russian literature",
    prompt:
      "Follow one moment of kindness across the novel. Who interprets it differently, and why?",
  },
  {
    name: "Beloved",
    author: "Toni Morrison",
    category: "Literary fiction",
    prompt:
      "Revisit an event told by two voices. What can each speaker bear to remember?",
  },
  {
    name: "The Upanishads",
    author: "Various authors",
    category: "Spiritual philosophy",
    prompt:
      "Choose two dialogues on the self. How do the teachers use different images to approach the same question?",
  },
  {
    name: "War and Peace",
    author: "Leo Tolstoy",
    category: "Russian literature",
    prompt:
      "Compare a decision made in a drawing room with one made on the battlefield. How much control does each person have?",
  },
  {
    name: "One Hundred Years of Solitude",
    author: "Gabriel García Márquez",
    category: "Literary fiction",
    prompt:
      "Trace a name across generations. Which choices seem inherited and which break the pattern?",
  },
]
export const difficulty = (rank: number) =>
  ["Foundation", "Practice", "Control", "Endurance", "Precision", "Mastery"][
    Math.floor(rank / 3)
  ]
export const levels = { Strength: strength, Yoga: yoga, Books: books }
