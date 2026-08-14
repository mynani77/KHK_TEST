import "./style.css";
import { STATE, ReactionGame } from "./game.js";
import { saveScore, getTop } from "./firebase.js";

const TOP_N = 5;

const app = document.getElementById("app");

function render(state) {
  app.innerHTML = "";
  const screen = document.createElement("div");
  app.appendChild(screen);

  switch (state) {
    case STATE.IDLE:
      renderIdle(screen);
      break;
    case STATE.WAITING:
      renderWaiting(screen);
      break;
    case STATE.READY:
      renderReady(screen);
      break;
    case STATE.RESULT:
      renderResult(screen);
      break;
    case STATE.FAILED:
      renderFailed(screen);
      break;
  }
}

function renderIdle(screen) {
  screen.className = "screen screen--idle";
  screen.innerHTML = `
    <div class="title">반응속도 측정</div>
    <div class="subtitle">화면이 파란색일 때 기다렸다가, 빨간색으로 바뀌면 클릭하세요.</div>
    <button class="btn" id="start-btn">시작</button>
  `;
  const startGame = () => game.start();
  screen.querySelector("#start-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    startGame();
  });
}

function renderWaiting(screen) {
  screen.className = "screen screen--waiting";
  screen.innerHTML = `
    <div class="title">잠시 기다리세요...</div>
    <div class="subtitle">빨간색으로 바뀌면 클릭하세요! (지금 클릭하면 실패)</div>
  `;
  screen.addEventListener("click", () => game.handleClick());
}

function renderReady(screen) {
  screen.className = "screen screen--ready";
  screen.innerHTML = `
    <div class="title">지금 클릭!</div>
  `;
  screen.addEventListener("click", () => game.handleClick());
}

function renderResult(screen) {
  screen.className = "screen screen--result";
  screen.innerHTML = `
    <div class="result-panel">
      <div class="title">${game.lastReactionMs} ms</div>
      <form class="nickname-form" id="save-form">
        <input type="text" id="nickname-input" placeholder="닉네임 (최대 20자)" maxlength="20" required />
        <button class="btn" type="submit">기록 저장</button>
      </form>
      <div class="status-msg" id="save-status"></div>
      <div class="ranking">
        <h3>최고 기록 TOP ${TOP_N}</h3>
        <ol id="ranking-list"><li>불러오는 중...</li></ol>
      </div>
      <button class="btn" id="restart-btn">다시 시작</button>
    </div>
  `;
  screen.querySelector("#restart-btn").addEventListener("click", () => game.reset());

  const form = screen.querySelector("#save-form");
  const statusEl = screen.querySelector("#save-status");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = screen.querySelector("#nickname-input");
    const nickname = input.value.trim();
    if (!nickname) return;

    const submitBtn = form.querySelector("button[type=submit]");
    submitBtn.disabled = true;
    input.disabled = true;
    statusEl.textContent = "저장 중...";
    try {
      await saveScore(nickname, game.lastReactionMs);
      statusEl.textContent = "저장되었습니다!";
      await loadRanking(screen);
    } catch (err) {
      statusEl.textContent = "저장에 실패했습니다. 다시 시도해주세요.";
      submitBtn.disabled = false;
      input.disabled = false;
      console.error(err);
    }
  });

  loadRanking(screen);
}

async function loadRanking(screen) {
  const listEl = screen.querySelector("#ranking-list");
  if (!listEl) return;
  try {
    const top = await getTop(TOP_N);
    listEl.innerHTML = top.length
      ? top.map((r) => `<li>${escapeHtml(r.nickname)} - ${r.ms} ms</li>`).join("")
      : "<li>아직 기록이 없습니다</li>";
  } catch (err) {
    listEl.innerHTML = "<li>랭킹을 불러오지 못했습니다</li>";
    console.error(err);
  }
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function renderFailed(screen) {
  screen.className = "screen screen--failed";
  screen.innerHTML = `
    <div class="title">너무 빨리 클릭했습니다!</div>
    <div class="subtitle">빨간색이 되기 전에는 클릭하지 마세요.</div>
    <button class="btn" id="retry-btn">다시 시작</button>
  `;
  screen.querySelector("#retry-btn").addEventListener("click", () => game.reset());
}

const game = new ReactionGame({ onStateChange: render });
render(game.state);
