// logic.js — game rules only (no page code)
// Project 1: Quiz Arena. Special rule 4: 2 lives, the second wrong answer ends the game.

const POINTS_RIGHT = 10; // points per right answer
const STREAK_BONUS = 5; // bonus after every 3 right answers in a row
const STREAK_EVERY = 3;
const START_LIVES = 2; // special rule: 2 lives
const QUESTION_COUNT = 8;
const TIME_LIMIT = 20; // seconds per question

// Fisher-Yates shuffle, returns a new array
function shuffle(arr, rng = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Take n random questions
function pickQuestions(all, n = QUESTION_COUNT, rng = Math.random) {
  return shuffle(all, rng).slice(0, n);
}

// Database row -> question object used by the app
function normalizeQuestion(row) {
  return {
    id: row.id,
    text: row.question,
    options: [row.option_a, row.option_b, row.option_c, row.option_d],
    correct: row.correct_index,
  };
}

function validateNickname(name) {
  const value = (name || "").trim();
  if (value.length < 2)
    return { ok: false, message: "Nickname must have at least 2 characters." };
  if (value.length > 20)
    return { ok: false, message: "Nickname must have at most 20 characters." };
  return { ok: true, value };
}

// Keep the best 10 scores, highest first
function topScores(rows, n = 10) {
  return rows
    .slice()
    .sort((a, b) => b.score - a.score)
    .slice(0, n);
}

class QuizGame {
  constructor(total = QUESTION_COUNT) {
    this.total = total;
    this.lives = START_LIVES;
    this.score = 0;
    this.streak = 0;
    this.answered = 0;
    this.over = false;
  }

  // correct = true/false. A timeout counts as false.
  answer(correct) {
    if (this.over)
      return {
        correct,
        gained: 0,
        bonus: false,
        lives: this.lives,
        over: true,
      };
    this.answered++;
    let gained = 0;
    let bonus = false;
    if (correct) {
      this.streak++;
      gained = POINTS_RIGHT;
      if (this.streak % STREAK_EVERY === 0) {
        gained += STREAK_BONUS;
        bonus = true;
      }
      this.score += gained;
    } else {
      this.streak = 0;
      this.lives--;
    }
    if (this.lives <= 0 || this.answered >= this.total) this.over = true;
    return { correct, gained, bonus, lives: this.lives, over: this.over };
  }
}

if (typeof module !== "undefined") {
  module.exports = {
    QuizGame,
    shuffle,
    pickQuestions,
    normalizeQuestion,
    validateNickname,
    topScores,
  };
}
