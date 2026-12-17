function updateTimer() {
  $("timer-text").textContent = timeLeft + " s";
  const bar = $("timer-bar");
  bar.style.width = (timeLeft / TIME_LIMIT) * 100 + "%";
  bar.classList.toggle("low", timeLeft <= 5);
}

function choose(index) {
  if (locked) return;
  locked = true;
  clearInterval(timerId);
  const q = questions[current];
  const isRight = index === q.correct;
  const result = game.answer(isRight);

  const buttons = $("options").children;
  for (let i = 0; i < buttons.length; i++) {
    buttons[i].disabled = true;
    if (i === q.correct) buttons[i].classList.add("right");
    else if (i === index) buttons[i].classList.add("wrong");
  }
  let msg;
  if (index === -1) msg = "Time is up!";
  else if (isRight)
    msg =
      "Correct! +" + result.gained + (result.bonus ? " (streak bonus +5)" : "");
  else msg = "Wrong answer.";
  if (!isRight && game.lives === 1) msg += " One life left.";
  $("feedback").textContent = msg;
  renderHud();

  setTimeout(() => {
    if (result.over) finishGame();
    else {
      current++;
      renderQuestion();
    }
  }, 1400);
}

async function finishGame() {
  showScreen("screen-result");
  const lost = game.lives <= 0;
  $("result-title").textContent = lost ? "No lives left" : "Quiz complete!";
  $("result-text").textContent =
    nickname +
    ", your score is " +
    game.score +
    " points (" +
    game.answered +
    " questions answered).";
  const st = $("save-status");
  st.className = "status-inline";
  st.textContent = "Saving your score...";
  try {
    await api("scores", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ nickname, score: game.score }),
    });
    st.className = "status-inline success";
    st.textContent = "Score saved!";
  } catch (e) {
    st.className = "status-inline error";
    st.textContent = "Could not save score. " + e.message;
  }
  loadBoard();
}

// ---------- Leaderboard ----------
async function loadBoard() {
  const st = $("board-status");
  const list = $("board-list");
  list.innerHTML = "";
  st.className = "status-inline";
  if (!configured()) {
    st.className = "status-inline error";
    st.textContent = "Database is not connected yet.";
    return;
  }
  st.textContent = "Loading top 10...";
  try {
    const rows = await api(
      "scores?select=nickname,score&order=score.desc&limit=10"
    );
    const top = topScores(rows, 10);
    if (top.length === 0) {
      st.textContent = "No scores yet. Be the first to play!";
      return;
    }
    st.textContent = "";
    top.forEach((r) => {
      const li = document.createElement("li");
      const name = document.createElement("span");
      name.textContent = r.nickname;
      const pts = document.createElement("span");
      pts.className = "pts";
      pts.textContent = r.score + " pts";
      li.append(name, pts);
      list.appendChild(li);
    });
  } catch (e) {
    st.className = "status-inline error";
    st.textContent = "Could not load the leaderboard. " + e.message;
  }
}

$("btn-start").addEventListener("click", startGame);
$("nickname").addEventListener("keydown", (e) => {
  if (e.key === "Enter") startGame();
});
$("btn-again").addEventListener("click", () => showScreen("screen-start"));
$("btn-refresh").addEventListener("click", loadBoard);

loadQuestions();
loadBoard();
