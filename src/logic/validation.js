// Form validation rules. Each function returns an object of error messages:
// {} means "everything is valid", { email: "..." } means the email field has a problem.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Used by the signup form to show a live checklist under the password field.
export function passwordChecks(password) {
  return [
    { label: "At least 8 characters", ok: password.length >= 8 },
    { label: "At least one number", ok: /\d/.test(password) },
    { label: "At least one special character (!@#$…)", ok: /[^A-Za-z0-9]/.test(password) },
  ];
}

export function validateSignup({ name, email, password, confirm }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = "Enter your name (at least 2 characters).";
  if (!EMAIL_PATTERN.test(email.trim())) errors.email = "Enter a valid email, like name@example.com.";
  if (!passwordChecks(password).every((check) => check.ok)) {
    errors.password = "Password needs 8+ characters, a number and a special character.";
  }
  if (!confirm) errors.confirm = "Repeat the password.";
  else if (confirm !== password) errors.confirm = "Passwords do not match.";
  return errors;
}

export function validateLogin({ email, password }) {
  const errors = {};
  if (!EMAIL_PATTERN.test(email.trim())) errors.email = "Enter a valid email.";
  if (!password) errors.password = "Enter your password.";
  return errors;
}

function isWholeNumber(value, min, max) {
  const number = Number(value);
  return value !== "" && Number.isInteger(number) && number >= min && number <= max;
}

export function validatePlan({ name, goal, notes, items }) {
  const errors = {};
  if (name.trim().length < 3) errors.name = "Give the plan a name (at least 3 characters).";
  if (name.trim().length > 50) errors.name = "Keep the name under 50 characters.";
  if (!goal) errors.goal = "Choose a goal.";
  if (notes.length > 300) errors.notes = "Notes can have at most 300 characters.";
  if (items.length === 0) errors.items = "Add at least one drill.";
  if (items.length > 12) errors.items = "A plan can have at most 12 drills.";

  // Every target must be a sensible number.
  const badItem = items.find((item) =>
    Object.entries(item.target).some(([key, value]) =>
      key === "weightKg" ? !isWholeNumber(value, 0, 500) : !isWholeNumber(value, 1, 200),
    ),
  );
  if (badItem) errors.items = `Check the targets of "${badItem.name}" (whole numbers, weight 0–500 kg).`;
  return errors;
}

export function validateGame({ sport, opponent, date, durationMin, teamScore, opponentScore }) {
  const errors = {};
  if (!sport) errors.sport = "Choose a sport.";
  if (opponent.trim().length < 2) errors.opponent = "Enter the opponent's name.";
  if (!date) errors.date = "Choose the date.";
  else if (new Date(date) > new Date()) errors.date = "The game cannot be in the future.";
  if (!isWholeNumber(durationMin, 5, 300)) errors.durationMin = "Minutes played: a whole number from 5 to 300.";
  if (!isWholeNumber(teamScore, 0, 300)) errors.teamScore = "Enter a score from 0 to 300.";
  if (!isWholeNumber(opponentScore, 0, 300)) errors.opponentScore = "Enter a score from 0 to 300.";
  return errors;
}

export function validateProfile({ name, bodyweightKg, weeklyGoal }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = "Enter your name (at least 2 characters).";
  if (!isWholeNumber(bodyweightKg, 30, 250)) errors.bodyweightKg = "Body weight: a whole number from 30 to 250 kg.";
  if (!isWholeNumber(weeklyGoal, 1, 14)) errors.weeklyGoal = "Weekly goal: from 1 to 14 sessions.";
  return errors;
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}
