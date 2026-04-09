"use client";

import { useState, useCallback, useEffect } from "react";
import { Card, createDeck, shuffleDeck } from "@/utils/deck";

interface Player {
  name: string;
  totalSips: number;
}

interface DrawnCard {
  card: Card;
  playerName: string;
  rule: Rule;
}

interface Rule {
  title: string;
  description: string;
  emoji: string;
  color: string;
}

type Phase = "setup" | "ready" | "flipping" | "revealed" | "finished";

const RULES: Record<number, Rule> = {
  1:  { title: "CASCADE",     description: "Tout le monde boit en cascade. Le tireur commence, le suivant ne peut s'arrêter que quand le précédent a fini.", emoji: "🌊", color: "#3b82f6" },
  2:  { title: "À TOI",       description: "Choisis quelqu'un qui boit 2 gorgées.",                                                                        emoji: "👉", color: "#f97316" },
  3:  { title: "À MOI",       description: "Tu bois 3 gorgées.",                                                                                            emoji: "🫵", color: "#ef4444" },
  4:  { title: "PAR TERRE",   description: "Dernier à toucher le sol boit 2 gorgées.",                                                                      emoji: "⬇️", color: "#84cc16" },
  5:  { title: "LES GARS",    description: "Tous les gars boivent 2 gorgées.",                                                                              emoji: "🧔", color: "#06b6d4" },
  6:  { title: "LES FILLES",  description: "Toutes les filles boivent 2 gorgées.",                                                                          emoji: "💃", color: "#ec4899" },
  7:  { title: "AU CIEL",     description: "Dernier à lever la main boit 2 gorgées.",                                                                       emoji: "☝️", color: "#a855f7" },
  8:  { title: "BINÔME",      description: "Choisis un binôme. Quand l'un boit, l'autre aussi jusqu'à la fin de la partie.",                                emoji: "🤝", color: "#f59e0b" },
  9:  { title: "RIME",        description: "Dis un mot. Chacun doit trouver une rime. Celui qui échoue boit 2.",                                            emoji: "🎤", color: "#10b981" },
  10: { title: "CATÉGORIE",   description: "Choisis une catégorie. Chacun doit nommer un élément. Celui qui échoue boit 2.",                                emoji: "📋", color: "#8b5cf6" },
  11: { title: "RÈGLE",       description: "Invente une règle qui reste active jusqu'à la fin. Qui oublie boit 2.",                                         emoji: "📜", color: "#d4af37" },
  12: { title: "QUESTION",    description: "Tu deviens Question Master. Si quelqu'un répond à ta question, il boit 1. Actif jusqu'au prochain Q.",          emoji: "❓", color: "#0ea5e9" },
  13: { title: "KING'S CUP",  description: "Verse un peu de ton verre dans le King's Cup. Au 4ème Roi, celui qui tire boit le King's Cup entier.",          emoji: "👑", color: "#d4af37" },
};

// ─── Card Display ───

function CardDisplay({
  card,
  flipping,
  faceDown,
  large,
}: {
  card: Card | null;
  flipping?: boolean;
  faceDown?: boolean;
  large?: boolean;
}) {
  const w = large ? "w-36 h-52 sm:w-44 sm:h-60" : "w-12 h-16";

  if (!card || faceDown) {
    return (
      <div
        className={`${w} rounded-xl border-2 border-neutral-700 flex items-center justify-center shrink-0 ${
          flipping ? "animate-card-flip" : ""
        }`}
        style={{
          background: "repeating-conic-gradient(#1a1a2e 0% 25%, #16213e 0% 50%) 0 0 / 10px 10px",
        }}
      >
        <span className={large ? "text-3xl" : "text-lg"} style={{ opacity: 0.3 }}>🂠</span>
      </div>
    );
  }

  const textColor = card.color === "red" ? "text-red-500" : "text-neutral-900";

  return (
    <div
      className={`${w} rounded-xl border-2 bg-white flex flex-col items-center justify-center shrink-0 transition-all duration-300 ${
        flipping ? "animate-card-flip" : ""
      } ${card.color === "red" ? "border-red-400/40" : "border-neutral-400/40"}`}
      style={{ boxShadow: "0 4px 24px rgba(0,0,0,0.5)" }}
    >
      {large ? (
        <>
          <div className={`${textColor} text-4xl sm:text-5xl font-black`} style={{ fontFamily: "Playfair Display, serif" }}>
            {card.label}
          </div>
          <div className={`${textColor} text-3xl sm:text-4xl mt-1`}>{card.symbol}</div>
        </>
      ) : (
        <div className={`${textColor} font-bold text-sm leading-none`}>
          <span>{card.label}</span>
          <span className="text-xs">{card.symbol}</span>
        </div>
      )}
    </div>
  );
}

// ─── Player Setup ───

function KingsPlayerSetup({ onStart }: { onStart: (names: string[]) => void }) {
  const [names, setNames] = useState<string[]>(["", ""]);

  const addPlayer = () => { if (names.length < 10) setNames([...names, ""]); };
  const removePlayer = (idx: number) => { if (names.length > 2) setNames(names.filter((_, i) => i !== idx)); };
  const updateName = (idx: number, val: string) => { const u = [...names]; u[idx] = val; setNames(u); };
  const canStart = names.every((n) => n.trim().length > 0);

  return (
    <div className="animate-fade-in-up max-w-lg mx-auto w-full px-4">
      <div className="text-center mb-8">
        <div className="text-6xl mb-4">👑</div>
        <h1 className="text-4xl md:text-5xl font-black tracking-wider mb-2" style={{ fontFamily: "Playfair Display, serif", color: "#d4af37" }}>
          KING&apos;S CUP
        </h1>
        <p className="text-neutral-400 text-sm tracking-widest uppercase">
          Chaque carte a sa règle
        </p>
      </div>

      <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-6 backdrop-blur-sm">
        <h2 className="text-lg font-bold mb-4 tracking-wider" style={{ color: "#d4af37" }}>
          JOUEURS ({names.length}/10)
        </h2>
        <div className="space-y-3">
          {names.map((name, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full border-2 border-dashed flex items-center justify-center text-xs font-bold shrink-0" style={{ borderColor: "#d4af37", color: "#d4af37" }}>{i + 1}</div>
              <input type="text" value={name} onChange={(e) => updateName(i, e.target.value)} placeholder={`Joueur ${i + 1}`} maxLength={15} className="flex-1 bg-neutral-800 border border-neutral-700 rounded-lg px-4 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-[#d4af37] transition-colors text-sm" />
              {names.length > 2 && <button onClick={() => removePlayer(i)} className="text-neutral-500 hover:text-red-500 transition-colors text-xl leading-none px-2">×</button>}
            </div>
          ))}
        </div>
        {names.length < 10 && (
          <button onClick={addPlayer} className="mt-3 w-full py-2 border border-dashed border-neutral-600 rounded-lg text-neutral-400 hover:border-[#d4af37] hover:text-[#d4af37] transition-colors text-sm tracking-wider">+ AJOUTER UN JOUEUR</button>
        )}
        <button onClick={() => onStart(names.map((n) => n.trim()))} disabled={!canStart} className="mt-6 w-full py-3 rounded-xl font-bold tracking-widest text-sm transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed active:scale-95" style={{ background: canStart ? "linear-gradient(135deg, #92400e, #d4af37)" : undefined, color: canStart ? "#000" : undefined }}>
          COMMENCER
        </button>
      </div>
    </div>
  );
}

// ─── Main Game ───

export default function KingsCupGame({ onBack }: { onBack: () => void }) {
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentPlayerIdx, setCurrentPlayerIdx] = useState(0);
  const [deck, setDeck] = useState<Card[]>([]);
  const [deckIndex, setDeckIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("setup");
  const [currentCard, setCurrentCard] = useState<Card | null>(null);
  const [currentRule, setCurrentRule] = useState<Rule | null>(null);
  const [kingsDrawn, setKingsDrawn] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);
  const [history, setHistory] = useState<DrawnCard[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeRules, setActiveRules] = useState<string[]>([]);

  const currentPlayer = players[currentPlayerIdx];
  const cardsLeft = deck.length - deckIndex;

  const playSound = useCallback(
    (type: "flip" | "king" | "rule") => {
      if (!soundEnabled) return;
      try {
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        switch (type) {
          case "flip":
            osc.frequency.value = 600; gain.gain.value = 0.08; osc.start(); osc.stop(ctx.currentTime + 0.06); break;
          case "king":
            osc.frequency.value = 261; gain.gain.value = 0.12; osc.start();
            osc.frequency.setValueAtTime(329, ctx.currentTime + 0.15);
            osc.frequency.setValueAtTime(392, ctx.currentTime + 0.3);
            osc.frequency.setValueAtTime(523, ctx.currentTime + 0.45);
            osc.stop(ctx.currentTime + 0.6); break;
          case "rule":
            osc.frequency.value = 440; gain.gain.value = 0.08; osc.start();
            osc.frequency.setValueAtTime(550, ctx.currentTime + 0.1);
            osc.stop(ctx.currentTime + 0.15); break;
        }
      } catch { /* */ }
    },
    [soundEnabled]
  );

  const startGame = (names: string[]) => {
    const d = shuffleDeck(createDeck());
    setPlayers(names.map((n) => ({ name: n, totalSips: 0 })));
    setDeck(d);
    setDeckIndex(0);
    setCurrentPlayerIdx(0);
    setKingsDrawn(0);
    setHistory([]);
    setActiveRules([]);
    setPhase("ready");
  };

  const drawCard = () => {
    if (phase !== "ready" || deckIndex >= deck.length) return;

    setIsFlipping(true);
    setPhase("flipping");
    playSound("flip");

    setTimeout(() => {
      const card = deck[deckIndex];
      const rule = RULES[card.rank];
      setCurrentCard(card);
      setCurrentRule(rule);
      setIsFlipping(false);
      setDeckIndex((i) => i + 1);

      let newKings = kingsDrawn;
      if (card.rank === 13) {
        newKings = kingsDrawn + 1;
        setKingsDrawn(newKings);
        playSound("king");
      } else {
        playSound("rule");
      }

      // Track active rules for J (rules) and Q (question master)
      if (card.rank === 11) {
        setActiveRules((prev) => [...prev, `Règle de ${currentPlayer.name}`]);
      }

      setHistory((prev) => [...prev, { card, playerName: currentPlayer.name, rule }]);

      if (newKings >= 4) {
        setPhase("finished");
      } else if (deckIndex + 1 >= deck.length) {
        setPhase("finished");
      } else {
        setPhase("revealed");
      }
    }, 800);
  };

  const nextTurn = () => {
    setCurrentPlayerIdx((prev) => (prev + 1) % players.length);
    setCurrentCard(null);
    setCurrentRule(null);
    setPhase("ready");
  };

  const resetGame = () => {
    setPhase("setup");
    setPlayers([]);
    setHistory([]);
    setActiveRules([]);
  };

  // King's cup visual
  const kingsCupFill = (kingsDrawn / 4) * 100;

  return (
    <div className="flex-1 flex flex-col items-center p-4 gap-4 relative min-h-screen">
      {/* Header */}
      <div className="w-full max-w-2xl flex items-center justify-between">
        <button onClick={onBack} className="text-neutral-500 hover:text-[#d4af37] transition-colors text-sm tracking-wider">← RETOUR</button>
        <h1 className="text-2xl md:text-3xl font-black tracking-wider" style={{ fontFamily: "Playfair Display, serif", color: "#d4af37" }}>KING&apos;S CUP</h1>
        <button onClick={() => setSoundEnabled(!soundEnabled)} className="text-xl opacity-50 hover:opacity-100 transition-opacity">{soundEnabled ? "🔊" : "🔇"}</button>
      </div>

      {phase === "setup" && <KingsPlayerSetup onStart={startGame} />}

      {phase !== "setup" && (
        <>
          {/* Player list */}
          <div className="w-full max-w-2xl flex gap-2 overflow-x-auto pb-1">
            {players.map((p, i) => (
              <div key={i} className={`shrink-0 rounded-lg border px-3 py-2 text-center transition-all duration-300 ${i === currentPlayerIdx ? "border-[#d4af37] bg-yellow-900/20" : "border-neutral-800 bg-neutral-900/50"}`}>
                <div className={`text-xs font-bold truncate max-w-[80px] ${i === currentPlayerIdx ? "text-[#d4af37]" : "text-neutral-400"}`}>{p.name}</div>
              </div>
            ))}
          </div>

          {/* Kings Cup indicator + cards left */}
          <div className="w-full max-w-2xl flex items-center gap-4">
            <div className="flex-1 bg-neutral-900/70 border border-neutral-800 rounded-xl p-3 flex items-center gap-3">
              <div className="text-2xl">🏆</div>
              <div className="flex-1">
                <div className="text-[10px] text-neutral-500 tracking-widest">KING&apos;S CUP</div>
                <div className="h-2 bg-neutral-800 rounded-full overflow-hidden mt-1">
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${kingsCupFill}%`, background: "linear-gradient(90deg, #d4af37, #f59e0b)" }} />
                </div>
                <div className="text-[10px] text-neutral-500 mt-1">{kingsDrawn}/4 Rois</div>
              </div>
            </div>
            <div className="bg-neutral-900/70 border border-neutral-800 rounded-xl p-3 text-center">
              <div className="text-[10px] text-neutral-500 tracking-widest">CARTES</div>
              <div className="text-lg font-black text-neutral-300">{cardsLeft}</div>
            </div>
          </div>

          {/* Current player */}
          {phase !== "finished" && (
            <div className="text-center">
              <div className="text-[10px] text-neutral-500 tracking-widest">TOUR DE</div>
              <div className="text-xl font-black text-[#d4af37]">{currentPlayer?.name}</div>
            </div>
          )}

          {/* Card area */}
          <div className="my-2 flex flex-col items-center gap-4">
            {phase === "ready" && (
              <div className="animate-fade-in-up flex flex-col items-center gap-4">
                <CardDisplay card={null} faceDown large />
                <button
                  onClick={drawCard}
                  className="px-10 py-4 rounded-xl font-black tracking-widest text-lg transition-all duration-200 active:scale-90"
                  style={{ background: "linear-gradient(135deg, #92400e, #d4af37)", color: "#000", boxShadow: "0 0 20px rgba(212,175,55,0.3)" }}
                >
                  🃏 TIRER UNE CARTE
                </button>
              </div>
            )}

            {phase === "flipping" && (
              <CardDisplay card={null} faceDown flipping={isFlipping} large />
            )}

            {(phase === "revealed" || phase === "finished") && currentCard && currentRule && (
              <div className="animate-fade-in-up flex flex-col items-center gap-4">
                <CardDisplay card={currentCard} large />

                {/* Rule box */}
                <div className="w-full max-w-sm bg-neutral-900/80 border rounded-2xl p-5 text-center" style={{ borderColor: currentRule.color + "60" }}>
                  <div className="text-3xl mb-2">{currentRule.emoji}</div>
                  <h3 className="text-xl font-black tracking-wider mb-2" style={{ color: currentRule.color }}>
                    {currentRule.title}
                  </h3>
                  <p className="text-neutral-300 text-sm leading-relaxed">
                    {currentRule.description}
                  </p>
                  {currentCard.rank === 13 && (
                    <div className="mt-3 text-xs font-bold" style={{ color: "#d4af37" }}>
                      {kingsDrawn < 4 ? `👑 Roi ${kingsDrawn}/4` : "👑 4ème ROI — BOIS LE KING'S CUP !"}
                    </div>
                  )}
                </div>

                {phase === "revealed" && (
                  <button
                    onClick={nextTurn}
                    className="px-8 py-3 rounded-xl font-bold tracking-widest text-sm transition-all active:scale-95 border-2 border-[#d4af37] text-[#d4af37] hover:bg-[#d4af37] hover:text-black"
                  >
                    JOUEUR SUIVANT →
                  </button>
                )}
              </div>
            )}

            {/* Game over */}
            {phase === "finished" && (
              <div className="animate-fade-in-up text-center mt-4">
                <div className="text-4xl mb-2">🎉</div>
                <h2 className="text-2xl font-black tracking-wider mb-2" style={{ color: "#d4af37" }}>
                  {kingsDrawn >= 4 ? "LE KING'S CUP A ÉTÉ BU !" : "PLUS DE CARTES !"}
                </h2>
                {kingsDrawn >= 4 && (
                  <p className="text-white text-lg font-bold mb-4">
                    {currentPlayer?.name} boit le King&apos;s Cup 🏆
                  </p>
                )}
                <div className="flex gap-3 justify-center">
                  <button onClick={() => startGame(players.map((p) => p.name))} className="px-6 py-2.5 rounded-xl font-bold tracking-widest text-sm border-2 border-[#d4af37] text-[#d4af37] hover:bg-[#d4af37] hover:text-black transition-all active:scale-95">
                    REJOUER
                  </button>
                  <button onClick={resetGame} className="px-6 py-2.5 rounded-xl font-bold tracking-widest text-sm border-2 border-neutral-700 text-neutral-400 hover:border-neutral-500 transition-all active:scale-95">
                    MENU
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Active rules */}
          {activeRules.length > 0 && (
            <div className="w-full max-w-2xl">
              <h3 className="text-xs tracking-widest mb-2 uppercase" style={{ color: "#d4af37" }}>Règles actives</h3>
              <div className="flex flex-wrap gap-1.5">
                {activeRules.map((r, i) => (
                  <div key={i} className="text-xs px-2 py-1 rounded-md border bg-yellow-900/20 border-yellow-800/50 text-yellow-400">
                    📜 {r}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* History */}
          {history.length > 0 && (
            <div className="w-full max-w-2xl mt-2">
              <h3 className="text-xs tracking-widest mb-2 uppercase text-neutral-500">Historique</h3>
              <div className="flex gap-1.5 overflow-x-auto pb-2">
                {history.map((entry, i) => (
                  <div key={i} className="relative shrink-0">
                    <CardDisplay card={entry.card} />
                    <div className="absolute -bottom-1 left-0 right-0 text-[7px] text-neutral-500 text-center truncate">
                      {entry.playerName}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Rules reference + quit */}
          <div className="w-full max-w-2xl mt-2 bg-neutral-900/50 border border-neutral-800 rounded-xl p-3">
            <div className="text-[10px] text-neutral-600 tracking-widest mb-2">AIDE-MÉMOIRE</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1 text-[10px] text-neutral-500">
              <span>A = 🌊 Cascade</span>
              <span>2 = 👉 À toi</span>
              <span>3 = 🫵 À moi</span>
              <span>4 = ⬇️ Par terre</span>
              <span>5 = 🧔 Les gars</span>
              <span>6 = 💃 Les filles</span>
              <span>7 = ☝️ Au ciel</span>
              <span>8 = 🤝 Binôme</span>
              <span>9 = 🎤 Rime</span>
              <span>10 = 📋 Catégorie</span>
              <span>J = 📜 Règle</span>
              <span>Q = ❓ Question</span>
              <span>K = 👑 King&apos;s Cup</span>
            </div>
          </div>

          <div className="w-full max-w-2xl flex justify-end mt-1 text-xs">
            <button onClick={resetGame} className="text-neutral-500 hover:text-red-400 transition-colors tracking-wider">QUITTER</button>
          </div>
        </>
      )}
    </div>
  );
}
