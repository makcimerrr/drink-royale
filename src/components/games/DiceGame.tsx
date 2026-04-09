"use client";

import { useState, useCallback } from "react";

interface Player {
  name: string;
  totalSips: number;
}

interface RollResult {
  dice1: number;
  dice2: number;
  sum: number;
  isDouble: boolean;
  message: string;
  targets: string[]; // who drinks
  sips: number;
}

type Phase = "setup" | "ready" | "rolling" | "result";

const DICE_FACES = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

// ─── Player Setup ───

function DicePlayerSetup({ onStart }: { onStart: (names: string[]) => void }) {
  const [names, setNames] = useState<string[]>(["", ""]);

  const addPlayer = () => { if (names.length < 6) setNames([...names, ""]); };
  const removePlayer = (idx: number) => { if (names.length > 2) setNames(names.filter((_, i) => i !== idx)); };
  const updateName = (idx: number, val: string) => { const u = [...names]; u[idx] = val; setNames(u); };
  const canStart = names.every((n) => n.trim().length > 0);

  return (
    <div className="animate-fade-in-up max-w-lg mx-auto w-full px-4">
      <div className="text-center mb-8">
        <div className="text-6xl mb-4">🎲</div>
        <h1 className="text-4xl md:text-5xl font-black tracking-wider mb-2" style={{ fontFamily: "Playfair Display, serif", color: "#10b981" }}>
          DICE DRINK
        </h1>
        <p className="text-neutral-400 text-sm tracking-widest uppercase">Lance les dés — subis le sort</p>
      </div>

      <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-6 backdrop-blur-sm">
        <h2 className="text-lg font-bold mb-4 tracking-wider" style={{ color: "#10b981" }}>
          JOUEURS ({names.length}/6)
        </h2>
        <div className="space-y-3">
          {names.map((name, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full border-2 border-dashed flex items-center justify-center text-xs font-bold shrink-0" style={{ borderColor: "#10b981", color: "#10b981" }}>{i + 1}</div>
              <input type="text" value={name} onChange={(e) => updateName(i, e.target.value)} placeholder={`Joueur ${i + 1}`} maxLength={15} className="flex-1 bg-neutral-800 border border-neutral-700 rounded-lg px-4 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500 transition-colors text-sm" />
              {names.length > 2 && <button onClick={() => removePlayer(i)} className="text-neutral-500 hover:text-red-500 transition-colors text-xl leading-none px-2">×</button>}
            </div>
          ))}
        </div>
        {names.length < 6 && (
          <button onClick={addPlayer} className="mt-3 w-full py-2 border border-dashed border-neutral-600 rounded-lg text-neutral-400 hover:border-emerald-500 hover:text-emerald-400 transition-colors text-sm tracking-wider">+ AJOUTER UN JOUEUR</button>
        )}
        <button onClick={() => onStart(names.map((n) => n.trim()))} disabled={!canStart} className="mt-6 w-full py-3 rounded-xl font-bold tracking-widest text-sm transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed active:scale-95" style={{ background: canStart ? "linear-gradient(135deg, #047857, #10b981)" : undefined, color: canStart ? "#fff" : undefined }}>
          LANCER LA PARTIE
        </button>
      </div>
    </div>
  );
}

// ─── Main Game ───

export default function DiceGame({ onBack }: { onBack: () => void }) {
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentPlayerIdx, setCurrentPlayerIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>("setup");
  const [lastRoll, setLastRoll] = useState<RollResult | null>(null);
  const [animDice, setAnimDice] = useState<[number, number]>([0, 0]);
  const [screenShake, setScreenShake] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [drinkLog, setDrinkLog] = useState<{ name: string; sips: number }[]>([]);

  const currentPlayer = players[currentPlayerIdx];

  const playSound = useCallback(
    (type: "roll" | "result") => {
      if (!soundEnabled) return;
      try {
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        if (type === "roll") {
          osc.frequency.value = 300; gain.gain.value = 0.08; osc.start();
          osc.frequency.linearRampToValueAtTime(600, ctx.currentTime + 0.3);
          osc.stop(ctx.currentTime + 0.3);
        } else {
          osc.frequency.value = 523; gain.gain.value = 0.1; osc.start();
          osc.frequency.setValueAtTime(659, ctx.currentTime + 0.15);
          osc.stop(ctx.currentTime + 0.25);
        }
      } catch { /* */ }
    },
    [soundEnabled]
  );

  const resolveRoll = (d1: number, d2: number, playerIdx: number, allPlayers: Player[]): RollResult => {
    const sum = d1 + d2;
    const isDouble = d1 === d2;
    const playerName = allPlayers[playerIdx].name;
    const leftIdx = (playerIdx + 1) % allPlayers.length;
    const rightIdx = (playerIdx - 1 + allPlayers.length) % allPlayers.length;
    const leftName = allPlayers[leftIdx].name;
    const rightName = allPlayers[rightIdx].name;

    // Snake eyes
    if (d1 === 1 && d2 === 1) {
      return { dice1: d1, dice2: d2, sum, isDouble: true, message: `Snake Eyes ! ${playerName} boit 4 et distribue 4`, targets: [playerName, "distribue"], sips: 4 };
    }

    // Double 6
    if (d1 === 6 && d2 === 6) {
      return { dice1: d1, dice2: d2, sum, isDouble: true, message: "Tout le monde boit 3 !", targets: allPlayers.map((p) => p.name), sips: 3 };
    }

    // Other doubles
    if (isDouble) {
      return { dice1: d1, dice2: d2, sum, isDouble: true, message: `Double ${d1} ! Distribue ${d1} gorgées`, targets: ["distribue"], sips: d1 };
    }

    // Sum = 7
    if (sum === 7) {
      return { dice1: d1, dice2: d2, sum, isDouble: false, message: "7 ! Tout le monde boit 1", targets: allPlayers.map((p) => p.name), sips: 1 };
    }

    // Sum = 3
    if (sum === 3) {
      return { dice1: d1, dice2: d2, sum, isDouble: false, message: `${playerName} boit 2`, targets: [playerName], sips: 2 };
    }

    // Sum = 9
    if (sum === 9) {
      return { dice1: d1, dice2: d2, sum, isDouble: false, message: `${leftName} (à gauche) boit 2`, targets: [leftName], sips: 2 };
    }

    // Sum = 11
    if (sum === 11) {
      return { dice1: d1, dice2: d2, sum, isDouble: false, message: `${rightName} (à droite) boit 2`, targets: [rightName], sips: 2 };
    }

    // Even = give 1
    if (sum % 2 === 0) {
      return { dice1: d1, dice2: d2, sum, isDouble: false, message: `Pair ! Distribue 1 gorgée`, targets: ["distribue"], sips: 1 };
    }

    // Odd = drink 1
    return { dice1: d1, dice2: d2, sum, isDouble: false, message: `Impair ! ${playerName} boit 1`, targets: [playerName], sips: 1 };
  };

  const startGame = (names: string[]) => {
    setPlayers(names.map((n) => ({ name: n, totalSips: 0 })));
    setCurrentPlayerIdx(0);
    setDrinkLog([]);
    setLastRoll(null);
    setPhase("ready");
  };

  const rollDice = () => {
    if (phase !== "ready") return;
    setPhase("rolling");
    playSound("roll");

    // Animate dice for 1 second
    let count = 0;
    const interval = setInterval(() => {
      setAnimDice([Math.floor(Math.random() * 6), Math.floor(Math.random() * 6)]);
      count++;
      if (count >= 12) {
        clearInterval(interval);

        const d1 = Math.floor(Math.random() * 6) + 1;
        const d2 = Math.floor(Math.random() * 6) + 1;
        const result = resolveRoll(d1, d2, currentPlayerIdx, players);
        setLastRoll(result);
        setAnimDice([d1 - 1, d2 - 1]);

        playSound("result");

        // Apply sips to named targets (not "distribue")
        const namedTargets = result.targets.filter((t) => t !== "distribue");
        if (namedTargets.length > 0) {
          setPlayers((prev) =>
            prev.map((p) =>
              namedTargets.includes(p.name)
                ? { ...p, totalSips: p.totalSips + result.sips }
                : p
            )
          );
          namedTargets.forEach((name) => {
            setDrinkLog((prev) => [...prev, { name, sips: result.sips }]);
          });
        }

        if (result.targets.includes(currentPlayer.name) || result.isDouble) {
          setScreenShake(true);
          setTimeout(() => setScreenShake(false), 600);
        }

        setPhase("result");
      }
    }, 80);
  };

  const nextTurn = () => {
    setCurrentPlayerIdx((prev) => (prev + 1) % players.length);
    setLastRoll(null);
    setPhase("ready");
  };

  const resetGame = () => {
    setPhase("setup");
    setPlayers([]);
    setDrinkLog([]);
  };

  const isDistribute = lastRoll?.targets.includes("distribue") ?? false;

  return (
    <div className={`flex-1 flex flex-col items-center p-4 gap-4 relative min-h-screen ${screenShake ? "animate-shake" : ""}`}>
      {/* Header */}
      <div className="w-full max-w-2xl flex items-center justify-between">
        <button onClick={onBack} className="text-neutral-500 hover:text-[#d4af37] transition-colors text-sm tracking-wider">← RETOUR</button>
        <h1 className="text-2xl md:text-3xl font-black tracking-wider" style={{ fontFamily: "Playfair Display, serif", color: "#10b981" }}>DICE DRINK</h1>
        <button onClick={() => setSoundEnabled(!soundEnabled)} className="text-xl opacity-50 hover:opacity-100 transition-opacity">{soundEnabled ? "🔊" : "🔇"}</button>
      </div>

      {phase === "setup" && <DicePlayerSetup onStart={startGame} />}

      {phase !== "setup" && (
        <>
          {/* Player list */}
          <div className="w-full max-w-2xl flex gap-2 overflow-x-auto pb-1">
            {players.map((p, i) => (
              <div key={i} className={`shrink-0 rounded-lg border px-3 py-2 text-center transition-all duration-300 ${i === currentPlayerIdx ? "border-emerald-500 bg-emerald-900/20" : "border-neutral-800 bg-neutral-900/50"}`}>
                <div className={`text-xs font-bold truncate max-w-[80px] ${i === currentPlayerIdx ? "text-emerald-300" : "text-neutral-400"}`}>{p.name}</div>
                <div className="text-[10px] text-neutral-500 mt-0.5">🍺 {p.totalSips}</div>
              </div>
            ))}
          </div>

          {/* Current player */}
          <div className="text-center">
            <div className="text-[10px] text-neutral-500 tracking-widest">TOUR DE</div>
            <div className="text-xl font-black text-emerald-400">{currentPlayer?.name}</div>
          </div>

          {/* Dice display */}
          <div className="flex gap-6 my-4">
            {[0, 1].map((idx) => (
              <div
                key={idx}
                className={`w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white border-2 flex items-center justify-center text-5xl sm:text-6xl transition-all duration-200 ${
                  phase === "rolling" ? "animate-bounce" : ""
                } ${lastRoll?.isDouble ? "border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.3)]" : "border-neutral-300"}`}
              >
                {DICE_FACES[idx === 0 ? animDice[0] : animDice[1]]}
              </div>
            ))}
          </div>

          {/* Sum display */}
          {lastRoll && phase === "result" && (
            <div className="text-center animate-fade-in-up">
              <div className="text-3xl font-black text-white mb-1">{lastRoll.sum}</div>
              {lastRoll.isDouble && (
                <div className="text-xs text-emerald-400 tracking-widest mb-2">DOUBLE !</div>
              )}
            </div>
          )}

          {/* Roll button */}
          {phase === "ready" && (
            <button
              onClick={rollDice}
              className="px-10 py-4 rounded-xl font-black tracking-widest text-lg transition-all duration-200 active:scale-90"
              style={{
                background: "linear-gradient(135deg, #047857, #10b981)",
                color: "#fff",
                boxShadow: "0 0 20px rgba(16,185,129,0.3)",
              }}
            >
              🎲 LANCER
            </button>
          )}

          {/* Result */}
          {phase === "result" && lastRoll && (
            <div className="animate-fade-in-up text-center max-w-sm">
              <div className={`text-lg font-bold mb-1 ${isDistribute ? "text-emerald-400" : "text-red-400"}`}>
                {lastRoll.message}
              </div>
              {isDistribute && (
                <p className="text-neutral-500 text-xs mb-2">
                  {currentPlayer?.name} choisit qui boit
                </p>
              )}
              <button
                onClick={nextTurn}
                className="mt-4 px-8 py-3 rounded-xl font-bold tracking-widest text-sm transition-all active:scale-95"
                style={{ background: "linear-gradient(135deg, #047857, #10b981)", color: "#fff" }}
              >
                JOUEUR SUIVANT →
              </button>
            </div>
          )}

          {/* Drink log */}
          {drinkLog.length > 0 && (
            <div className="w-full max-w-2xl mt-2">
              <h3 className="text-xs tracking-widest mb-2 uppercase text-neutral-500">Historique</h3>
              <div className="flex flex-wrap gap-1.5">
                {drinkLog.map((e, i) => (
                  <div key={i} className="text-xs px-2 py-1 rounded-md border bg-red-900/20 border-red-800/50 text-red-400">
                    <span className="font-bold">{e.name}</span> <span>🍺 {e.sips}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="w-full max-w-2xl flex justify-end mt-2 text-xs">
            <button onClick={resetGame} className="text-neutral-500 hover:text-red-400 transition-colors tracking-wider">QUITTER</button>
          </div>

          {/* Rules reminder */}
          <div className="w-full max-w-2xl mt-2 bg-neutral-900/50 border border-neutral-800 rounded-xl p-3">
            <div className="text-[10px] text-neutral-600 tracking-widest mb-1">RÈGLES</div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-[10px] text-neutral-500">
              <span>🐍 1+1 = bois 4 + distribue 4</span>
              <span>👑 6+6 = tous boivent 3</span>
              <span>🎯 Double = distribue la valeur</span>
              <span>7️⃣ Somme 7 = tous boivent 1</span>
              <span>3️⃣ Somme 3 = bois 2</span>
              <span>9️⃣ Somme 9 = gauche boit 2</span>
              <span>🔟 Somme 11 = droite boit 2</span>
              <span>📊 Pair = distribue 1 / Impair = bois 1</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
