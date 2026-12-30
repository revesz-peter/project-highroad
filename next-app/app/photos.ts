import type { Lift, PoseId } from "./plans"

export function photoFile(id: string) {
  return id + (id === "mabu" ? ".gif" : ".webp")
}
type Frame = [file: string, cue: string]
export type PhotoGuide = Frame[]
function pair(id: string, a: string, b: string): PhotoGuide {
  return [
    [id + "0", a],
    [id + "1", b],
  ]
}
const push = pair("push", "Straight body", "Lower as one unit")
const squat = pair("squat", "Stand tall", "Sit between hips")
const pull = pair("pull", "Hang with control", "Pull without swinging")
const clean = pair(
  "clean",
  "Hinge over the bell",
  "Soft catch at shoulder height"
)
const drive: PhotoGuide = [
  ["kpress0", "Start at one shoulder"],
  ["kpress1", "Dip with the torso upright"],
  ["kstrict1", "Drive up through the legs · Finish overhead"],
]
export const eightPhotos = pair(
  "eight",
  "Secure the handoff behind one thigh",
  "Circle the outside of the leg and return to the center"
)
export const liftPhotos: Record<Lift, PhotoGuide> = {
  fullClean: [
    ...clean,
    ["gobletKB", "Legs only · Keep the bell at one shoulder and stand fully"],
    ["kstrict1", "Press without dipping your knees"],
  ],
  rackPair: [
    ...clean,
    ["lunge1", "Legs only · Step back on the loaded side, then stand"],
    ["gobletKB", "Legs only · Keep the bell at one shoulder"],
  ],
  dbDrive: [
    ["squat1", "Legs only · Hold weights at shoulders"],
    ["press1", "Arm position only · Press standing"],
  ],
  pushTap: [
    ...push,
    ["push0", "Start of taps · Keep your hips level as you lift one hand"],
  ],
  suitcaseStep: [
    [
      "clean0",
      "Grip only · Start with the bell beside one foot, then stand and march",
    ],
  ],
  deadSwing: pair(
    "swing",
    "Hike high at the hips",
    "Let it float, then return the bell to the floor"
  ),
  cleanSquat: [
    ...clean,
    ["gobletKB", "Squat position only · Keep your bell at one shoulder"],
  ],
  cleanLunge: [
    ...clean,
    [
      "lunge1",
      "Leg position only · Step back on the side holding the bell at the shoulder",
    ],
  ],
  kfloor: pair("kfloor", "Upper arm on the floor", "Press over the shoulder"),
  kpress: [
    ["clean1", "Start at the shoulder · Use both hands to set up"],
    ["kstrict1", "Press overhead · Keep your torso upright"],
  ],
  march: [
    ["clean0", "Grip reference · Place bell beside foot, stand and march"],
  ],
  stepBack: [
    ["gobletKB", "Grip only · Keep one bell at chest height"],
    ["lunge1", "Leg position only · Step back and lower with control"],
  ],
  clean,
  pushPress: drive,
  cleanPress: [...clean, ...drive.slice(1)],
  squatPress: [
    drive[0],
    ["gobletKB", "Squat depth only · Keep the bell at one shoulder"],
    drive[2],
  ],
  swing: pair(
    "swing",
    "Hike high at the hips",
    "Let the bell float · Stop below shoulder height"
  ),
  split: pair(
    "lunge",
    "Staggered stance · Keep feet in place",
    "Lower both knees with control"
  ),
  dcase: [["squat0", "Standing position · Keep only one weight at your side"]],
  air: pair(
    "air",
    "Stand tall · Arms can reach forward",
    "Heels down · Choose a comfortable depth"
  ),
  horse: [["mabu", "Leg position · Start higher and let your arms rest"]],
  goblet: [["gobletKB", "Hold close · Use a comfortable depth"]],
  kdead: [["dead0", "Starting grip · Stand with arms straight"]],
  krow: pair("krow", "Brace on a bench or thigh", "Elbow toward hip"),
  squat,
  push,
  vest: pair("push", "Base push-up · Vest optional", "Keep the vest secure"),
  vestSquat: pair(
    "squat",
    "Same stance · Wear a light vest",
    "Keep hands free instead of holding weights"
  ),
  row: pair("row", "Support one hand", "Pull toward hip"),
  curl: pair("curl", "Palms forward", "Keep elbows still"),
  hammer: pair("hammer", "Thumbs forward", "Curl without swinging"),
  press: pair("press", "Seated option · Start at shoulders", "Press overhead"),
  floor: pair("floor", "Press up", "Lower slowly"),
  hinge: pair("hinge", "Knees soft", "Hinge only as far as comfortable"),
  pull,
  assisted: pair(
    "pull",
    "Base pull-up · Add a stable step",
    "Let your feet help"
  ),
  plank: [["plank1", "Elbows below shoulders"]],
  twist: pair(
    "twist",
    "Use empty hands for this routine",
    "Rotate gently with feet planted"
  ),
  bridge: pair("glute", "Feet planted", "Lift hips"),
  raise: pair("raise", "Arms relaxed", "Stop at shoulder height"),
}
const tall: Frame = ["mountain", "Stand tall"]
const chair: Frame = ["chair", "Sit back · Reach forward or up"]
const tree: Frame = ["tree2", "Use a wall · Keep the raised foot low"]
const low: Frame = ["low", "Pad the back knee · Hands on thigh"]
const dog: Frame = ["downward-dog", "Soften the knees · Lift hips"]
const warrior: Frame = ["warrior-2", "Reach both ways"]
const angle: Frame = ["angle", "Rest the lower forearm on your thigh"]
const balance: Frame = [
  "balance",
  "Use a wall for support · Lift less if needed",
]
const plank: Frame = ["plankAlt", "Shoulders over wrists"]
export const posePhotos: Record<PoseId, PhotoGuide> = {
  returnTree: [balance, tree],
  turn: [
    ["plankAlt", "Start with both knees down"],
    ["plankYoga", "Upper body only · Keep your bottom knee down"],
  ],
  sweep: [chair, balance, chair],
  arc: [
    [
      "low",
      "Foot placement only · Keep your back knee lifted and hands on a wall",
    ],
    balance,
    tree,
  ],
  mountain: [tall],
  chair: [chair],
  tree: [tree],
  low: [low],
  dog: [dog],
  warrior: [warrior],
  angle: [angle],
  balance: [balance],
  plank: [plank],
  cat: [
    ["cat", "Inhale · Lift chest"],
    ["cow", "Exhale · Round back"],
  ],
  child: [["childs-pose", "Support the forehead as needed"]],
  bridge: [["bridge", "Keep your neck relaxed · Arms can stay down"]],
  bird: [["bird", "Opposite arm and leg"]],
  side: [["plankYoga", "Full variation · Start with the lower knee down"]],
  sun: [
    tall,
    ["reach", "Inhale · Reach up"],
    ["foldAlt", "Exhale · Bend knees and fold only as far as comfortable"],
    tall,
  ],
  wave: [chair, tall],
  rock: [low],
  step: [tall, low],
  flow: [warrior, angle],
  rise: [chair, tree],
  shift: [dog, plank],
  reach: [balance],
  diamond: [["diamond", "Vajrasana · Sit gently toward your heels"]],
  easy: [["easy", "Relax your knees"]],
  butterfly: [["yin", "Butterfly · Slide heels farther forward for Yin"]],
  sphinx: [["sphinx", "Relax on your forearms"]],
  baby: [["baby", "Use a light grip"]],
  knees: [["knees", "Rest with knees bent"]],
  rest: [["rest", "Support the knees if needed"]],
}
