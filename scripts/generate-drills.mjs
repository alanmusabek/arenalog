// Generates public/api/drills.json — the database of the fake API (130+ drills).
// Run with: npm run generate:data
// Each drill belongs to one sport (Gym, Basketball, Football) and has a "metric":
//   strength → logged as sets of reps × weight (kg)
//   accuracy → logged as made / attempted (shots, passes, saves)
//   reps     → logged as sets of repetitions
//   time     → logged as minutes
import { writeFileSync, mkdirSync } from "node:fs";

// [name, skill, equipment, difficulty, intensity, metric, players]
const GYM = [
  ["Barbell Bench Press", "Chest", "Barbell", "Intermediate", "High", "strength"],
  ["Incline Dumbbell Press", "Chest", "Dumbbell", "Intermediate", "Medium", "strength"],
  ["Decline Bench Press", "Chest", "Barbell", "Intermediate", "Medium", "strength"],
  ["Dumbbell Fly", "Chest", "Dumbbell", "Beginner", "Low", "strength"],
  ["Cable Crossover", "Chest", "Cable", "Intermediate", "Medium", "strength"],
  ["Push-Up", "Chest", "Bodyweight", "Beginner", "Medium", "reps"],
  ["Chest Dip", "Chest", "Bodyweight", "Intermediate", "High", "reps"],
  ["Machine Chest Press", "Chest", "Machine", "Beginner", "Medium", "strength"],
  ["Conventional Deadlift", "Back", "Barbell", "Advanced", "High", "strength"],
  ["Pull-Up", "Back", "Bodyweight", "Intermediate", "High", "reps"],
  ["Lat Pulldown", "Back", "Cable", "Beginner", "Medium", "strength"],
  ["Barbell Row", "Back", "Barbell", "Intermediate", "High", "strength"],
  ["Seated Cable Row", "Back", "Cable", "Beginner", "Medium", "strength"],
  ["Single-Arm Dumbbell Row", "Back", "Dumbbell", "Beginner", "Medium", "strength"],
  ["T-Bar Row", "Back", "Barbell", "Intermediate", "High", "strength"],
  ["Face Pull", "Back", "Cable", "Beginner", "Low", "strength"],
  ["Back Squat", "Legs", "Barbell", "Intermediate", "High", "strength"],
  ["Front Squat", "Legs", "Barbell", "Advanced", "High", "strength"],
  ["Romanian Deadlift", "Legs", "Barbell", "Intermediate", "High", "strength"],
  ["Leg Press", "Legs", "Machine", "Beginner", "Medium", "strength"],
  ["Walking Lunge", "Legs", "Dumbbell", "Beginner", "Medium", "strength"],
  ["Bulgarian Split Squat", "Legs", "Dumbbell", "Intermediate", "High", "strength"],
  ["Lying Leg Curl", "Legs", "Machine", "Beginner", "Low", "strength"],
  ["Leg Extension", "Legs", "Machine", "Beginner", "Low", "strength"],
  ["Standing Calf Raise", "Legs", "Machine", "Beginner", "Low", "strength"],
  ["Barbell Hip Thrust", "Legs", "Barbell", "Intermediate", "Medium", "strength"],
  ["Goblet Squat", "Legs", "Kettlebell", "Beginner", "Medium", "strength"],
  ["Overhead Press", "Shoulders", "Barbell", "Intermediate", "High", "strength"],
  ["Seated Dumbbell Press", "Shoulders", "Dumbbell", "Beginner", "Medium", "strength"],
  ["Lateral Raise", "Shoulders", "Dumbbell", "Beginner", "Low", "strength"],
  ["Rear Delt Fly", "Shoulders", "Dumbbell", "Beginner", "Low", "strength"],
  ["Arnold Press", "Shoulders", "Dumbbell", "Intermediate", "Medium", "strength"],
  ["Barbell Curl", "Arms", "Barbell", "Beginner", "Low", "strength"],
  ["Hammer Curl", "Arms", "Dumbbell", "Beginner", "Low", "strength"],
  ["Triceps Pushdown", "Arms", "Cable", "Beginner", "Low", "strength"],
  ["Skull Crusher", "Arms", "Barbell", "Intermediate", "Medium", "strength"],
  ["Close-Grip Bench Press", "Arms", "Barbell", "Intermediate", "Medium", "strength"],
  ["Plank Hold", "Core", "Bodyweight", "Beginner", "Low", "time"],
  ["Hanging Leg Raise", "Core", "Bodyweight", "Intermediate", "Medium", "reps"],
  ["Cable Woodchop", "Core", "Cable", "Beginner", "Medium", "strength"],
  ["Ab Wheel Rollout", "Core", "Bodyweight", "Intermediate", "Medium", "reps"],
  ["Russian Twist", "Core", "Bodyweight", "Beginner", "Low", "reps"],
  ["Kettlebell Swing", "Full body", "Kettlebell", "Intermediate", "High", "strength"],
  ["Power Clean", "Full body", "Barbell", "Advanced", "High", "strength"],
  ["Burpees", "Conditioning", "Bodyweight", "Intermediate", "High", "reps"],
  ["Rowing Machine Intervals", "Conditioning", "Machine", "Intermediate", "High", "time"],
  ["Assault Bike Sprints", "Conditioning", "Machine", "Advanced", "High", "time"],
  ["Jump Rope", "Conditioning", "Jump rope", "Beginner", "Medium", "time"],
  ["Box Jump", "Full body", "Plyo box", "Intermediate", "High", "reps"],
  ["Farmer's Carry", "Full body", "Dumbbell", "Beginner", "Medium", "time"],
].map((row) => [...row, "Solo"]);

const BASKETBALL = [
  ["Form Shooting", "Shooting", "Ball & hoop", "Beginner", "Low", "accuracy", "Solo"],
  ["Free Throw Routine", "Shooting", "Ball & hoop", "Beginner", "Low", "accuracy", "Solo"],
  ["Spot-Up Jumpers", "Shooting", "Ball & hoop", "Intermediate", "Medium", "accuracy", "Solo"],
  ["Around the World", "Shooting", "Ball & hoop", "Beginner", "Medium", "accuracy", "Solo"],
  ["Catch-and-Shoot Threes", "Shooting", "Ball & hoop", "Intermediate", "Medium", "accuracy", "Partner"],
  ["Pull-Up Jumper off the Dribble", "Shooting", "Ball & hoop", "Advanced", "High", "accuracy", "Solo"],
  ["Step-Back Three", "Shooting", "Ball & hoop", "Advanced", "High", "accuracy", "Solo"],
  ["Elbow Fadeaways", "Shooting", "Ball & hoop", "Advanced", "Medium", "accuracy", "Solo"],
  ["Corner Three Series", "Shooting", "Ball & hoop", "Intermediate", "Medium", "accuracy", "Solo"],
  ["5-Spot Shooting Challenge", "Shooting", "Ball & hoop", "Intermediate", "Medium", "accuracy", "Solo"],
  ["Beat the Pro", "Shooting", "Ball & hoop", "Intermediate", "Medium", "accuracy", "Solo"],
  ["Stationary Pound Dribble", "Ball handling", "Ball", "Beginner", "Low", "time", "Solo"],
  ["Two-Ball Dribbling", "Ball handling", "Ball", "Intermediate", "Medium", "time", "Solo"],
  ["Crossover Series", "Ball handling", "Ball", "Beginner", "Medium", "reps", "Solo"],
  ["Behind-the-Back Combo", "Ball handling", "Ball", "Intermediate", "Medium", "reps", "Solo"],
  ["Cone Weave Dribble", "Ball handling", "Cones", "Intermediate", "High", "time", "Solo"],
  ["Tennis Ball Dribble", "Ball handling", "Ball", "Advanced", "Medium", "time", "Solo"],
  ["Full-Court Speed Dribble", "Ball handling", "Ball", "Intermediate", "High", "reps", "Solo"],
  ["Wall Chest Passes", "Passing", "Ball", "Beginner", "Low", "reps", "Solo"],
  ["Partner Bounce Passes", "Passing", "Ball", "Beginner", "Low", "reps", "Partner"],
  ["Outlet Pass Drill", "Passing", "Ball", "Intermediate", "Medium", "accuracy", "Partner"],
  ["Three-Man Weave", "Passing", "Ball & hoop", "Intermediate", "High", "reps", "Team"],
  ["No-Look Pass Reads", "Passing", "Ball", "Advanced", "Medium", "accuracy", "Partner"],
  ["Mikan Drill", "Finishing", "Ball & hoop", "Beginner", "Medium", "accuracy", "Solo"],
  ["Reverse Layups", "Finishing", "Ball & hoop", "Intermediate", "Medium", "accuracy", "Solo"],
  ["Euro Step Finishes", "Finishing", "Ball & hoop", "Intermediate", "High", "accuracy", "Solo"],
  ["Floater Series", "Finishing", "Ball & hoop", "Advanced", "Medium", "accuracy", "Solo"],
  ["Contact Layups with Pad", "Finishing", "Ball & hoop", "Advanced", "High", "accuracy", "Partner"],
  ["Defensive Slides", "Defense", "Cones", "Beginner", "High", "time", "Solo"],
  ["Closeout Drill", "Defense", "Cones", "Intermediate", "High", "reps", "Partner"],
  ["Shell Drill", "Defense", "Ball & hoop", "Intermediate", "Medium", "time", "Team"],
  ["Zig-Zag Defense", "Defense", "Ball", "Intermediate", "High", "reps", "Partner"],
  ["Box-Out Drill", "Rebounding", "Ball & hoop", "Beginner", "Medium", "reps", "Partner"],
  ["Tip Drill", "Rebounding", "Ball & hoop", "Intermediate", "Medium", "reps", "Solo"],
  ["Superman Rebounding", "Rebounding", "Ball & hoop", "Intermediate", "High", "reps", "Solo"],
  ["Suicide Sprints", "Conditioning", "Court", "Intermediate", "High", "time", "Solo"],
  ["17s Sprint Test", "Conditioning", "Court", "Advanced", "High", "reps", "Solo"],
  ["Defensive Stance Wall Sit", "Conditioning", "Bodyweight", "Beginner", "Medium", "time", "Solo"],
  ["Vertical Jump Training", "Conditioning", "Plyo box", "Intermediate", "High", "reps", "Solo"],
  ["3-on-3 Half-Court Game", "Conditioning", "Ball & hoop", "Intermediate", "High", "time", "Team"],
];

const FOOTBALL = [
  ["Finishing in the Box", "Shooting", "Ball & goal", "Beginner", "Medium", "accuracy", "Solo"],
  ["Volley Finishing", "Shooting", "Ball & goal", "Intermediate", "Medium", "accuracy", "Partner"],
  ["Long-Range Shots", "Shooting", "Ball & goal", "Intermediate", "Medium", "accuracy", "Solo"],
  ["Penalty Kicks", "Shooting", "Ball & goal", "Beginner", "Low", "accuracy", "Solo"],
  ["Free Kick Practice", "Shooting", "Ball & goal", "Advanced", "Low", "accuracy", "Solo"],
  ["Weak-Foot Finishing", "Shooting", "Ball & goal", "Intermediate", "Medium", "accuracy", "Solo"],
  ["One-on-One vs Keeper", "Shooting", "Ball & goal", "Advanced", "High", "accuracy", "Partner"],
  ["Header Finishing", "Shooting", "Ball & goal", "Intermediate", "Medium", "accuracy", "Partner"],
  ["Cone Slalom Dribble", "Dribbling", "Cones", "Beginner", "Medium", "time", "Solo"],
  ["Inside-Outside Touches", "Dribbling", "Ball", "Beginner", "Low", "reps", "Solo"],
  ["Step-Over Series", "Dribbling", "Ball", "Intermediate", "Medium", "reps", "Solo"],
  ["Elastico Practice", "Dribbling", "Ball", "Advanced", "Medium", "reps", "Solo"],
  ["Speed Dribble Sprints", "Dribbling", "Cones", "Intermediate", "High", "time", "Solo"],
  ["1v1 Box Dribbling", "Dribbling", "Cones", "Intermediate", "High", "accuracy", "Partner"],
  ["Wall Passing", "Passing", "Ball", "Beginner", "Low", "accuracy", "Solo"],
  ["Long Ball Switches", "Passing", "Ball", "Intermediate", "Medium", "accuracy", "Partner"],
  ["Rondo 4v1", "Passing", "Cones", "Intermediate", "Medium", "accuracy", "Team"],
  ["Through-Ball Accuracy", "Passing", "Cones", "Advanced", "Medium", "accuracy", "Partner"],
  ["Crossing from the Wing", "Passing", "Ball & goal", "Intermediate", "Medium", "accuracy", "Partner"],
  ["Triangle Passing", "Passing", "Cones", "Beginner", "Medium", "reps", "Team"],
  ["Ball Juggling", "First touch", "Ball", "Beginner", "Low", "reps", "Solo"],
  ["Aerial Control", "First touch", "Ball", "Intermediate", "Low", "reps", "Solo"],
  ["Receive and Turn", "First touch", "Ball", "Intermediate", "Medium", "reps", "Partner"],
  ["Rebounder First Touch", "First touch", "Rebounder", "Beginner", "Low", "reps", "Solo"],
  ["Jockeying Drill", "Defending", "Cones", "Beginner", "Medium", "time", "Partner"],
  ["Tackle Timing", "Defending", "Ball", "Intermediate", "High", "reps", "Partner"],
  ["Recovery Runs", "Defending", "Cones", "Intermediate", "High", "reps", "Solo"],
  ["Heading Clearances", "Defending", "Ball", "Intermediate", "Medium", "reps", "Partner"],
  ["Shot Stopping", "Goalkeeping", "Ball & goal", "Intermediate", "High", "accuracy", "Partner"],
  ["Diving Saves", "Goalkeeping", "Ball & goal", "Advanced", "High", "accuracy", "Partner"],
  ["Goal Kick Distance", "Goalkeeping", "Ball & goal", "Beginner", "Low", "reps", "Solo"],
  ["Cross Claiming", "Goalkeeping", "Ball & goal", "Intermediate", "Medium", "accuracy", "Partner"],
  ["Reaction Saves", "Goalkeeping", "Rebounder", "Advanced", "High", "accuracy", "Partner"],
  ["Beep Test", "Conditioning", "Cones", "Intermediate", "High", "reps", "Solo"],
  ["Agility Ladder Footwork", "Conditioning", "Agility ladder", "Beginner", "Medium", "time", "Solo"],
  ["Interval Sprints", "Conditioning", "Cones", "Intermediate", "High", "time", "Solo"],
  ["Small-Sided Game", "Conditioning", "Ball & goal", "Intermediate", "High", "time", "Team"],
  ["Hill Sprints", "Conditioning", "Bodyweight", "Advanced", "High", "reps", "Solo"],
  ["Shuttle Runs", "Conditioning", "Cones", "Beginner", "High", "time", "Solo"],
  ["Possession Game 5v5", "Passing", "Cones", "Advanced", "High", "time", "Team"],
];

// Text templates per skill: what the drill trains, the steps and two coaching tips.
const SKILL_TEXT = {
  Chest: ["pushing strength in the chest, front shoulders and triceps", ["Set your shoulder blades back and down.", "Lower under control until you feel a stretch across the chest.", "Press back up while keeping your wrists stacked over your elbows.", "Breathe out on the way up and reset before the next rep."], ["Keep a slight arch and your feet planted.", "Stop each set one or two reps before failure."]],
  Back: ["pulling strength in the lats, upper back and grip", ["Brace your core and keep a neutral spine.", "Start the pull by moving the shoulder blades.", "Drive the elbows toward the hips.", "Lower slowly until the arms are long again."], ["Avoid swinging the torso to move the weight.", "Squeeze for a moment at the top of each rep."]],
  Legs: ["lower-body strength in the quads, hamstrings and glutes", ["Set your stance and brace before you move.", "Sit or hinge back while the knees track over the toes.", "Reach full depth with a neutral back.", "Drive through the whole foot to stand up."], ["Film one set from the side to check depth.", "Add weight only when every rep looks the same."]],
  Shoulders: ["shoulder strength and stability", ["Brace the core and squeeze the glutes.", "Move the weight in a smooth path without shrugging.", "Pause briefly at the end range.", "Lower under control."], ["Use lighter weights for raises than you expect.", "Keep the ribs down to protect the lower back."]],
  Arms: ["arm strength in the biceps and triceps", ["Pin the elbows in one position.", "Move only at the elbow joint.", "Squeeze hard at full contraction.", "Take two or three seconds to lower."], ["Leave the ego weight for compound lifts.", "Full range of motion beats heavy partial reps."]],
  Core: ["trunk stability and anti-rotation strength", ["Brace as if someone is about to poke your stomach.", "Keep the pelvis tucked and the ribs down.", "Move slowly and avoid using momentum.", "Breathe steadily throughout the set."], ["Quality beats duration — stop when form breaks.", "Train core at the end of the session."]],
  "Full body": ["total-body power and coordination", ["Warm up the hips and shoulders first.", "Load the hips, then move explosively.", "Keep the bar or weight close to the body.", "Reset fully between reps."], ["Power work goes first in a session, when you are fresh.", "Stop the set as soon as speed drops."]],
  Conditioning: ["aerobic capacity, speed endurance and recovery between efforts", ["Warm up for at least five minutes.", "Work hard during each interval at a pace you can repeat.", "Recover actively between rounds.", "Cool down and stretch afterwards."], ["Track your work so you can beat it next time.", "Hydrate before and after the session."]],
  Shooting: ["shooting technique and consistency under repetition", ["Set your feet before the ball arrives.", "Use the same release point every attempt.", "Follow through toward the target.", "Count makes and attempts honestly."], ["Start close and move back only after a good streak.", "Finish every session with pressure shots."]],
  "Ball handling": ["ball control with both hands and eyes up", ["Get low in an athletic stance.", "Pound the ball hard below the waist.", "Keep your eyes forward, not on the ball.", "Switch hands and repeat every combination."], ["Weak hand gets double the reps.", "Speed up only when the ball stays under control."]],
  Passing: ["passing accuracy, timing and decision making", ["Face the target and step into the pass.", "Pass with the correct surface and a firm pace.", "Move into a new space after each pass.", "Communicate with partners on every touch."], ["Accuracy first, then speed.", "Disguise the pass by looking away late."]],
  Finishing: ["finishing around the rim with both hands", ["Approach with controlled steps.", "Protect the ball with your body.", "Use the backboard when the angle allows.", "Land balanced and ready for a rebound."], ["Alternate hands every round.", "Add a defender pad once you hit 80%."]],
  Defense: ["defensive footwork, positioning and effort", ["Stay low with a wide base.", "Slide without crossing your feet.", "Keep hands active and eyes on the hips.", "Recover to the starting spot after each rep."], ["Talk constantly — defense is communication.", "Short, intense rounds beat long tired ones."]],
  Rebounding: ["rebounding timing, contact and second jumps", ["Find a body and make contact first.", "Hold the box-out until the ball hits the rim.", "Jump with two hands up.", "Chin the ball when you land."], ["Assume every shot is a miss.", "Explode off two feet whenever possible."]],
  Dribbling: ["close control and changes of direction at speed", ["Keep the ball within one step.", "Use both feet and all surfaces of the foot.", "Lift your head between touches.", "Accelerate out of every move."], ["Master the move slowly before adding speed.", "Finish each rep with a pass or shot."]],
  "First touch": ["receiving the ball cleanly and setting up the next action", ["Open your body before the ball arrives.", "Cushion the ball with a relaxed surface.", "Take the first touch away from pressure.", "Play the next action within two touches."], ["Use the weaker foot in every other round.", "Vary the height and speed of the ball."]],
  Defending: ["one-on-one defending, positioning and timing", ["Approach quickly, then slow down for the last steps.", "Stay side-on to show the attacker one way.", "Be patient and wait for a heavy touch.", "Commit to the tackle only when sure."], ["Never dive in on the halfway line.", "Recover goal-side after every rep."]],
  Goalkeeping: ["shot stopping, handling and distribution", ["Set your stance before the shot.", "Move your feet before you dive.", "Attack the ball with both hands.", "Secure the ball or push it wide."], ["Count saves and shots faced to track progress.", "Warm up the hands and hips first."]],
};

const TARGETS = {
  strength: { sets: 4, reps: 8, weightKg: 20 },
  accuracy: { attempts: 25 },
  reps: { sets: 3, reps: 12 },
  time: { minutes: 10 },
};
const MET = { Low: 3.5, Medium: 6, High: 8.5 };
const DURATION = { strength: 12, accuracy: 15, reps: 8, time: 10 };

// A tiny deterministic random number generator, so every run produces the same file.
let seed = 42;
function random() {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
}

const rows = [
  ...GYM.map((row) => ["Gym", ...row]),
  ...BASKETBALL.map((row) => ["Basketball", ...row]),
  ...FOOTBALL.map((row) => ["Football", ...row]),
];

const drills = rows.map(([sport, name, skill, equipment, difficulty, intensity, metric, players], index) => {
  const [focus, instructions, tips] = SKILL_TEXT[skill];
  const durationMin = DURATION[metric] + Math.round(random() * 10);
  const target = { ...TARGETS[metric] };
  if (metric === "accuracy" && difficulty === "Advanced") target.attempts = 20;
  if (metric === "accuracy" && difficulty === "Beginner") target.attempts = 50;
  if (metric === "time") target.minutes = Math.max(3, Math.round(durationMin / 2));
  return {
    id: index + 1,
    name,
    sport,
    skill,
    equipment,
    difficulty,
    intensity,
    metric,
    players,
    durationMin,
    met: MET[intensity],
    target,
    popularity: 40 + Math.round(random() * 59),
    rating: Math.round((3.4 + random() * 1.6) * 10) / 10,
    description: `${name} is ${difficulty === "Intermediate" || difficulty === "Advanced" ? "an" : "a"} ${difficulty.toLowerCase()} ${sport.toLowerCase()} drill that builds ${focus}. ` +
      `It works best ${players === "Solo" ? "on your own" : players === "Partner" ? "with a partner" : "in a small group"} ` +
      `and takes about ${durationMin} minutes.`,
    instructions,
    tips,
  };
});

mkdirSync("public/api", { recursive: true });
writeFileSync("public/api/drills.json", JSON.stringify(drills, null, 1));
console.log(`Wrote ${drills.length} drills to public/api/drills.json`);
