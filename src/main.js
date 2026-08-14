import "./style.css";
import { STATE, ReactionGame } from "./game.js";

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
      <button class="btn" id="restart-btn">다시 시작</button>
    </div>
  `;
  screen.querySelector("#restart-btn").addEventListener("click", () => game.reset());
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
