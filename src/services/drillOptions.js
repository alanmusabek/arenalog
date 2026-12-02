// Values for the filter dropdowns and forms (the same values as in public/api/drills.json).

export const SPORTS = ["Gym", "Basketball", "Football"];

export const SKILLS = {
  Gym: ["Chest", "Back", "Legs", "Shoulders", "Arms", "Core", "Full body", "Conditioning"],
  Basketball: ["Shooting", "Ball handling", "Passing", "Finishing", "Defense", "Rebounding", "Conditioning"],
  Football: ["Shooting", "Dribbling", "Passing", "First touch", "Defending", "Goalkeeping", "Conditioning"],
};
export const ALL_SKILLS = [...new Set(Object.values(SKILLS).flat())].sort();

export const EQUIPMENT = [
  "Agility ladder", "Ball", "Ball & goal", "Ball & hoop", "Barbell", "Bodyweight", "Cable",
  "Cones", "Court", "Dumbbell", "Jump rope", "Kettlebell", "Machine", "Plyo box", "Rebounder",
];
export const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"];
export const INTENSITIES = ["Low", "Medium", "High"];
export const PLAYERS = ["Solo", "Partner", "Team"];

export const SORT_OPTIONS = [
  { value: "name", label: "Name" },
  { value: "popularity", label: "Popularity" },
  { value: "rating", label: "Rating" },
  { value: "duration", label: "Duration" },
  { value: "difficulty", label: "Difficulty" },
];
export const PAGE_SIZES = [6, 12, 24, 48];

export const SPORT_ICONS = { Gym: "🏋️", Basketball: "🏀", Football: "⚽" };

// How a result is logged for each metric (used by the training session screen).
export const METRIC_LABELS = {
  strength: "Sets × reps × kg",
  accuracy: "Made / attempted",
  reps: "Sets × reps",
  time: "Minutes",
};
