// main.js — the parlour door: set up the canvas, build the season (or a staged scene when
// ?shot= names one), wire mouse and keyboard to input.js, and repaint after every action.
// With ?test=play it instead plays a whole season by itself through the real input handlers
// and reports the outcome into the DOM for the headless smoke test.

import { parseParams, createGame } from "./state.js";
import { drawGame, VIEW_W, VIEW_H } from "./draw.js";
import { clickAt, handleKey, handleAction } from "./input.js";
import { shotByName } from "./shots.js";
import { bestWordForTray } from "./rivalBrain.js";
import { featuredRival, standings } from "./season.js";
import { previewScore } from "./renderHud.js";
import { summarise } from "./duelLedger.js";

const params = parseParams(location.search);
const canvas = document.getElementById("game");
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext("2d");

let state = params.shot ? shotByName(params.shot) : createGame(params.seed, params.hard);
if (params.shot && !state) state = createGame(params.seed, params.hard);

function render() {
  drawGame(ctx, state);
  if (params.shot) {
    // Screenshot mode: hand the frame to the capture tool as a JPEG data URL.
    document.title = `shot:${params.shot}`;
    let out = document.getElementById("shot-data");
    if (!out) {
      out = document.createElement("div");
      out.id = "shot-data";
      document.body.appendChild(out);
    }
    out.textContent = canvas.toDataURL("image/jpeg", 0.87);
    // Diagnostics for the capture tool: the staged scene's computed numbers, as JSON.
    let diag = document.getElementById("shot-diag");
    if (!diag) {
      diag = document.createElement("div");
      diag.id = "shot-diag";
      document.body.appendChild(diag);
    }
    const preview = previewScore(state);
    diag.textContent = JSON.stringify({
      shot: params.shot,
      phase: state.phase,
      round: state.round,
      previewLine: preview ? preview.line : null,
      rivalPlan: state.rivalPlan ? `${state.rivalPlan.word} = ${state.rivalPlan.score.total}` : null,
      duskBurn: state.duskBurn ? state.duskBurn.letter : null,
      standings: standings(state).map((r) => `${r.name}:${r.points}`).join(" "),
      ledger: state.ledger.entries.length
        ? { entries: state.ledger.entries.length, summary: summarise(state.ledger, state.purse) }
        : null,
    });
  }
}

function applySignal(signal) {
  if (signal === "new-season") state = createGame((Math.random() * 1e9) | 0, false);
  if (signal === "new-season-hard") state = createGame((Math.random() * 1e9) | 0, true);
}

canvas.addEventListener("click", (ev) => {
  const rect = canvas.getBoundingClientRect();
  const x = (ev.clientX - rect.left) * (VIEW_W / rect.width);
  const y = (ev.clientY - rect.top) * (VIEW_H / rect.height);
  applySignal(clickAt(state, x, y));
  render();
});

window.addEventListener("keydown", (ev) => {
  if (ev.key === "Backspace") ev.preventDefault();
  applySignal(handleKey(state, ev.key));
  render();
});

// The season ledger's next-duel choices are drawn as text on the canvas in the parlour
// style; they are also real controls: R rematches, Shift+R raises the stakes.
window.addEventListener("keydown", (ev) => {
  if (state.phase === "over" && (ev.key === "r" || ev.key === "R")) {
    applySignal(ev.shiftKey ? "new-season-hard" : "new-season");
    render();
  }
});

window.addEventListener("error", (ev) => {
  let log = document.getElementById("error-log");
  if (!log) {
    log = document.createElement("div");
    log.id = "error-log";
    document.body.appendChild(log);
  }
  log.textContent += `${ev.message}\n`;
});

if (params.test === "play") {
  // Headless season: a competent auto-player — best word each round, stake its contract,
  // buy the Second Tray at the first shop — driven entirely through handleAction.
  const report = { rounds: 0, errors: "" };
  try {
    let guard = 0;
    while (state.phase !== "over" && guard++ < 200) {
      if (state.phase === "shop") {
        if (!state.upgrades.has("second-tray") && state.purse.coins >= 40) {
          handleAction(state, { type: "buy", id: "second-tray" });
        }
        handleAction(state, { type: "next-round" });
        continue;
      }
      const best = bestWordForTray(state.tray, state.strip, state.offered);
      if (best) {
        handleAction(state, { type: "contract", id: best.contract.id });
        // Lay the word's tiles by clicking tray regions through the real input path:
        // find each letter's tray index in order and toggle it via handleAction.
        const used = new Set();
        for (const L of best.word) {
          const idx = state.tray.findIndex((t, i) => t === L && !used.has(i));
          if (idx < 0) throw new Error(`tray lost letter ${L} for ${best.word}`);
          used.add(idx);
          handleAction(state, { type: "tray", index: idx });
        }
      }
      handleAction(state, { type: "play" });
      report.rounds += 1;
      render();
    }
    report.phase = state.phase;
    report.yourPoints = state.you.points;
    report.ledgerRounds = state.ledger.entries.length;
    report.featuredLast = featuredRival(state).name;
  } catch (err) {
    report.errors = String(err && err.stack || err);
  }
  const out = document.createElement("div");
  out.id = "test-report";
  out.textContent = JSON.stringify(report);
  document.body.appendChild(out);
}

render();
