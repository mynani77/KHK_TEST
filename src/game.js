export const STATE = {
  IDLE: "idle",
  WAITING: "waiting",
  READY: "ready",
  RESULT: "result",
  FAILED: "failed",
};

const MIN_DELAY_MS = 1000;
const MAX_DELAY_MS = 12000;

function randomDelayMs() {
  return Math.floor(Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS + 1)) + MIN_DELAY_MS;
}

export class ReactionGame {
  constructor({ onStateChange }) {
    this.state = STATE.IDLE;
    this.onStateChange = onStateChange;
    this.timeoutId = null;
    this.readyAt = null;
    this.lastReactionMs = null;
  }

  start() {
    this._setState(STATE.WAITING);
    this.timeoutId = setTimeout(() => {
      this.readyAt = performance.now();
      this._setState(STATE.READY);
    }, randomDelayMs());
  }

  // 대기/빨간 화면 클릭 처리. 성공/실패 여부를 반환한다.
  handleClick() {
    if (this.state === STATE.WAITING) {
      clearTimeout(this.timeoutId);
      this._setState(STATE.FAILED);
      return;
    }
    if (this.state === STATE.READY) {
      this.lastReactionMs = Math.round(performance.now() - this.readyAt);
      this._setState(STATE.RESULT);
      return;
    }
  }

  reset() {
    clearTimeout(this.timeoutId);
    this.readyAt = null;
    this._setState(STATE.IDLE);
  }

  _setState(next) {
    this.state = next;
    this.onStateChange(next);
  }
}
