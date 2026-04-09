"use client";

import { useState, useCallback, useEffect } from "react";
import {
  Card,
  BetType,
  createDeck,
  shuffleDeck,
  evaluateBet,
} from "@/utils/deck";

// ─── Types ───

interface Player {
  name: string;
  totalSips: number;
}

interface TurnCard {
  card: Card;
  bet: BetType;
  won: boolean;
}

type GamePhase = "setup" | "playing" | "revealing" | "turn_lost" | "turn_passed";

// ─── Card Component ───

function CardDisplay({
  card,
  flipping,
  faceDown,
  size = "lg",
}: {
  card: Card | null;
  flipping?: boolean;
  faceDown?: boolean;
  size?: "sm" | "lg";
}) {
  const isSmall = size === "sm";
  const w = isSmall ? "w-12 h-16" : "w-28 h-40 sm:w-32 sm:h-44";

  if (!card || faceDown) {
    return (
      <div
        className={`${w} rounded-xl border-2 border-neutral-700 flex items-center justify-center shrink-0 ${
          flipping ? "animate-card-flip" : ""
        }`}
        style={{
          background:
            "repeating-conic-gradient(#1a1a2e 0% 25%, #16213e 0% 50%) 0 0 / 10px 10px",
        }}
      >
        <span className="text-lg opacity-30">🂠</span>
      </div>
    );
  }

  const textColor = card.color === "red" ? "text-red-500" : "text-neutral-900";

  return (
    <div
      className={`${w} rounded-xl border-2 bg-white flex flex-col items-center justify-center shrink-0 transition-all duration-300 ${
        flipping ? "animate-card-flip" : ""
      } ${card.color === "red" ? "border-red-400/40" : "border-neutral-400/40"}`}
      style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.4)" }}
    >
      {isSmall ? (
        <div className={`${textColor} font-bold text-sm leading-none`}>
          <span>{card.label}</span>
          <span className="text-xs">{card.symbol}</span>
        </div>
      ) : (
        <>
          <div
            className={`${textColor} text-3xl sm:text-4xl font-black`}
            style={{ fontFamily: "Playfair Display, serif" }}
          >
            {card.label}
          </div>
          <div className={`${textColor} text-2xl sm:text-3xl mt-1`}>
            {card.symbol}
          </div>
        </>
      )}
    </div>
  );
}

// ─── Purple Confetti ───

function PurpleConfetti({ active }: { active: boolean }) {
  const [particles, setParticles] = useState<
    { id: number; x: number; color: string; delay: number; size: number; round: boolean }[]
  >([]);

  useEffect(() => {
    if (!active) {
      setParticles([]);
      return;
    }
    setParticles(
      Array.from({ length: 50 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        color: ["#9333ea", "#a855f7", "#7c3aed", "#d4af37", "#c084fc", "#6d28d9"][
          Math.floor(Math.random() * 6)
        ],
        delay: Math.random() * 1.2,
        size: 5 + Math.random() * 8,
        round: Math.random() > 0.5,
      }))
    );
  }, [active]);

  if (!active || particles.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute animate-confetti"
          style={{
            left: `${p.x}%`,
            top: "-20px",
            width: `${p.size}px`,
            height: `${p.size}px`,
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            borderRadius: p.round ? "50%" : "2px",
          }}
        />
      ))}
    </div>
  );
}

// ─── Bet Button ───

function BetButton({
  label,
  sublabel,
  onClick,
  disabled,
  variant,
}: {
  label: string;
  sublabel: string;
  onClick: () => void;
  disabled: boolean;
  variant: "red" | "black" | "up" | "down" | "purple" | "contre";
}) {
  const styles: Record<string, string> = {
    red: "border-red-600 text-red-400 hover:bg-red-900/30",
    black: "border-neutral-500 text-neutral-300 hover:bg-neutral-800",
    up: "border-emerald-600 text-emerald-400 hover:bg-emerald-900/30",
    down: "border-orange-600 text-orange-400 hover:bg-orange-900/30",
    purple: "border-purple-500 text-purple-300 hover:bg-purple-900/30 purple-glow",
    contre: "border-fuchsia-600 text-fuchsia-300 hover:bg-fuchsia-900/30",
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex flex-col items-center justify-center rounded-xl border-2 px-3 py-3 transition-all duration-200 active:scale-95 disabled:opacity-20 disabled:cursor-not-allowed ${styles[variant]}`}
    >
      <span className="font-bold text-sm tracking-wider">{label}</span>
      <span className="text-[10px] opacity-60 mt-0.5">{sublabel}</span>
    </button>
  );
}

// ─── Player Setup ───

function PurplePlayerSetup({ onStart }: { onStart: (names: string[]) => void }) {
  const [names, setNames] = useState<string[]>(["", ""]);

  const addPlayer = () => {
    if (names.length < 6) setNames([...names, ""]);
  };

  const removePlayer = (index: number) => {
    if (names.length > 2) setNames(names.filter((_, i) => i !== index));
  };

  const updateName = (index: number, value: string) => {
    const updated = [...names];
    updated[index] = value;
    setNames(updated);
  };

  const canStart = names.every((n) => n.trim().length > 0);

  return (
    <div className="animate-fade-in-up max-w-lg mx-auto w-full px-4">
      <div className="text-center mb-8">
        <div className="text-6xl mb-4">🃏</div>
        <h1
          className="text-4xl md:text-5xl font-black tracking-wider mb-2"
          style={{ fontFamily: "Playfair Display, serif", color: "#9333ea" }}
        >
          PURPLE
        </h1>
        <p className="text-neutral-400 text-sm tracking-widest uppercase">
          Jeu d&apos;alcool — Prédis ou bois
        </p>
      </div>

      <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-6 backdrop-blur-sm">
        <h2 className="text-lg font-bold mb-4 tracking-wider" style={{ color: "#9333ea" }}>
          JOUEURS ({names.length}/6)
        </h2>

        <div className="space-y-3">
          {names.map((name, i) => (
            <div key={i} className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-full border-2 border-dashed flex items-center justify-center text-xs font-bold shrink-0"
                style={{ borderColor: "#9333ea", color: "#9333ea" }}
              >
                {i + 1}
              </div>
              <input
                type="text"
                value={name}
                onChange={(e) => updateName(i, e.target.value)}
                placeholder={`Joueur ${i + 1}`}
                maxLength={15}
                className="flex-1 bg-neutral-800 border border-neutral-700 rounded-lg px-4 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-purple-500 transition-colors text-sm"
              />
              {names.length > 2 && (
                <button
                  onClick={() => removePlayer(i)}
                  className="text-neutral-500 hover:text-red-500 transition-colors text-xl leading-none px-2"
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>

        {names.length < 6 && (
          <button
            onClick={addPlayer}
            className="mt-3 w-full py-2 border border-dashed border-neutral-600 rounded-lg text-neutral-400 hover:border-purple-500 hover:text-purple-400 transition-colors text-sm tracking-wider"
          >
            + AJOUTER UN JOUEUR
          </button>
        )}

        <button
          onClick={() => onStart(names.map((n) => n.trim()))}
          disabled={!canStart}
          className="mt-6 w-full py-3 rounded-xl font-bold tracking-widest text-sm transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed active:scale-95 border-2 border-purple-500 text-purple-300 hover:bg-purple-500 hover:text-white purple-glow"
        >
          COMMENCER LA PARTIE
        </button>
      </div>
    </div>
  );
}

// ─── Main Game ───

export default function PurpleGame({ onBack }: { onBack: () => void }) {
  // Deck
  const [deck, setDeck] = useState<Card[]>([]);
  const [deckIndex, setDeckIndex] = useState(0);

  // Players
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentPlayerIdx, setCurrentPlayerIdx] = useState(0);

  // Table: the last card visible to everyone
  const [tableCard, setTableCard] = useState<Card | null>(null);

  // Current turn state
  const [turnSuccesses, setTurnSuccesses] = useState(0);
  const [turnCards, setTurnCards] = useState<TurnCard[]>([]);
  const [revealedCards, setRevealedCards] = useState<Card[]>([]);
  const [lastBetResult, setLastBetResult] = useState<boolean | null>(null);

  // Game state
  const [phase, setPhase] = useState<GamePhase>("setup");
  const [isFlipping, setIsFlipping] = useState(false);
  const [screenShake, setScreenShake] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Scoreboard history
  const [drinkLog, setDrinkLog] = useState<{ name: string; sips: number }[]>([]);

  const currentPlayer = players[currentPlayerIdx];
  const isFirstCard = tableCard === null;
  const sipsAtRisk = turnCards.length;
  const canRetire = turnSuccesses >= 3;

  const retire = () => {
    if (phase !== "playing" || !canRetire) return;
    playSound("pass");
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 2500);
    setPhase("turn_passed");
  };

  const playSound = useCallback(
    (type: "flip" | "win" | "lose" | "pass") => {
      if (!soundEnabled) return;
      try {
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        switch (type) {
          case "flip":
            osc.frequency.value = 600;
            gain.gain.value = 0.08;
            osc.start();
            osc.stop(ctx.currentTime + 0.06);
            break;
          case "win":
            osc.frequency.value = 523;
            gain.gain.value = 0.1;
            osc.start();
            osc.frequency.setValueAtTime(659, ctx.currentTime + 0.1);
            osc.frequency.setValueAtTime(784, ctx.currentTime + 0.2);
            osc.stop(ctx.currentTime + 0.3);
            break;
          case "lose":
            osc.type = "sawtooth";
            osc.frequency.value = 200;
            gain.gain.value = 0.15;
            osc.start();
            osc.frequency.linearRampToValueAtTime(80, ctx.currentTime + 0.4);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
            osc.stop(ctx.currentTime + 0.4);
            break;
          case "pass":
            osc.frequency.value = 400;
            gain.gain.value = 0.1;
            osc.start();
            osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.3);
            osc.stop(ctx.currentTime + 0.35);
            break;
        }
      } catch {
        // Audio not available
      }
    },
    [soundEnabled]
  );

  // Draw N cards from deck, reshuffle if needed
  const drawCards = (count: number): { cards: Card[]; newDeck: Card[]; newIndex: number } => {
    let currentDeck = deck;
    let idx = deckIndex;
    const cards: Card[] = [];

    for (let i = 0; i < count; i++) {
      if (idx >= currentDeck.length) {
        currentDeck = shuffleDeck(createDeck());
        idx = 0;
      }
      cards.push(currentDeck[idx]);
      idx++;
    }

    return { cards, newDeck: currentDeck, newIndex: idx };
  };

  const startGame = (names: string[]) => {
    const newPlayers = names.map((name) => ({ name, totalSips: 0 }));
    const newDeck = shuffleDeck(createDeck());

    setPlayers(newPlayers);
    setDeck(newDeck);
    setDeckIndex(0);
    setCurrentPlayerIdx(0);
    setTableCard(null);
    setTurnSuccesses(0);
    setTurnCards([]);
    setRevealedCards([]);
    setLastBetResult(null);
    setPhase("playing");
    setDrinkLog([]);
    setShowConfetti(false);
  };

  const placeBet = (bet: BetType) => {
    if (phase !== "playing") return;

    const isDoubleBet = bet === "purple" || bet === "contre_purple";
    const drawCount = isDoubleBet ? 2 : 1;
    const { cards, newDeck, newIndex } = drawCards(drawCount);

    setDeck(newDeck);
    setDeckIndex(newIndex);
    setPhase("revealing");
    setIsFlipping(true);
    playSound("flip");

    setTimeout(() => {
      let won: boolean;

      if (isDoubleBet) {
        // Purple: 2 cards of different colors. Contre: 2 cards of same color.
        const [card1, card2] = cards;
        won = bet === "purple"
          ? card1.color !== card2.color
          : card1.color === card2.color;
      } else if (isFirstCard) {
        // First card ever: only rouge/noir
        won =
          (bet === "rouge" && cards[0].color === "red") ||
          (bet === "noir" && cards[0].color === "black");
      } else {
        won = evaluateBet(bet, tableCard!, cards[0]);
      }

      setRevealedCards(cards);
      setIsFlipping(false);
      setLastBetResult(won);

      const lastCard = cards[cards.length - 1];
      const newEntries: TurnCard[] = cards.map((c) => ({ card: c, bet, won }));
      const newTurnCards = [...turnCards, ...newEntries];
      setTurnCards(newTurnCards);

      if (won) {
        playSound("win");

        const newSuccesses = turnSuccesses + (isDoubleBet ? 2 : 1);
        setTurnSuccesses(newSuccesses);

        // Always continue — player decides when to retire
        setTimeout(() => {
          setTableCard(lastCard);
          setRevealedCards([]);
          setLastBetResult(null);
          setPhase("playing");
        }, 1200);
      } else {
        // Failed! Drink sips = number of cards drawn this turn, then replay
        playSound("lose");
        setScreenShake(true);
        setTimeout(() => setScreenShake(false), 600);

        const sips = newTurnCards.length;

        setTimeout(() => {
          setTableCard(lastCard);

          setPlayers((prev) =>
            prev.map((p, i) =>
              i === currentPlayerIdx
                ? { ...p, totalSips: p.totalSips + sips }
                : p
            )
          );

          setDrinkLog((prev) => [
            ...prev,
            { name: currentPlayer.name, sips },
          ]);

          // Reset turn but same player replays
          setTurnSuccesses(0);
          setTurnCards([]);
          setRevealedCards([]);
          setLastBetResult(null);
          setPhase("turn_lost");
        }, 1500);
      }
    }, 1000);
  };

  const nextTurn = () => {
    const nextIdx = (currentPlayerIdx + 1) % players.length;
    setCurrentPlayerIdx(nextIdx);
    setTurnSuccesses(0);
    setTurnCards([]);
    setRevealedCards([]);
    setLastBetResult(null);
    setPhase("playing");
  };

  const resetGame = () => {
    setPhase("setup");
    setPlayers([]);
    setDeck([]);
    setDeckIndex(0);
    setTableCard(null);
    setTurnSuccesses(0);
    setTurnCards([]);
    setRevealedCards([]);
    setLastBetResult(null);
    setDrinkLog([]);
    setShowConfetti(false);
  };

  // Only rouge/noir when no table card
  const onlyColorBets = isFirstCard;

  return (
    <div
      className={`flex-1 flex flex-col items-center p-4 gap-4 relative min-h-screen ${
        screenShake ? "animate-shake" : ""
      }`}
    >
      <PurpleConfetti active={showConfetti} />

      {/* Header */}
      <div className="w-full max-w-2xl flex items-center justify-between">
        <button
          onClick={onBack}
          className="text-neutral-500 hover:text-[#d4af37] transition-colors text-sm tracking-wider"
        >
          ← RETOUR
        </button>
        <h1
          className="text-2xl md:text-3xl font-black tracking-wider"
          style={{ fontFamily: "Playfair Display, serif", color: "#9333ea" }}
        >
          PURPLE
        </h1>
        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="text-xl opacity-50 hover:opacity-100 transition-opacity"
        >
          {soundEnabled ? "🔊" : "🔇"}
        </button>
      </div>

      {/* Setup */}
      {phase === "setup" && <PurplePlayerSetup onStart={startGame} />}

      {/* Game in progress */}
      {phase !== "setup" && (
        <>
          {/* Player indicator + stats */}
          <div className="w-full max-w-2xl">
            {/* Current player banner */}
            <div className="flex items-center justify-between bg-neutral-900/70 border border-neutral-800 rounded-xl p-3 mb-3">
              <div>
                <div className="text-[10px] text-neutral-500 tracking-widest">TOUR DE</div>
                <div className="text-lg font-black text-purple-400">
                  {currentPlayer?.name}
                </div>
              </div>
              <div className="flex items-center gap-4 text-center">
                <div>
                  <div className="text-[10px] text-neutral-500 tracking-widest">PROGRÈS</div>
                  <div className="flex gap-1 mt-1">
                    {[1, 2, 3].map((n) => (
                      <div
                        key={n}
                        className={`w-5 h-5 rounded-full border-2 transition-all duration-300 ${
                          turnSuccesses >= n
                            ? "bg-purple-500 border-purple-400"
                            : "border-neutral-600"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-neutral-500 tracking-widest">RISQUE</div>
                  <div className="text-lg font-black text-red-400">
                    🍺 {sipsAtRisk}
                  </div>
                </div>
              </div>
            </div>

            {/* Player list */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {players.map((p, i) => (
                <div
                  key={i}
                  className={`shrink-0 rounded-lg border px-3 py-2 text-center transition-all duration-300 ${
                    i === currentPlayerIdx
                      ? "border-purple-500 bg-purple-900/20"
                      : "border-neutral-800 bg-neutral-900/50"
                  }`}
                >
                  <div
                    className={`text-xs font-bold truncate max-w-[80px] ${
                      i === currentPlayerIdx ? "text-purple-300" : "text-neutral-400"
                    }`}
                  >
                    {p.name}
                  </div>
                  <div className="text-[10px] text-neutral-500 mt-0.5">
                    🍺 {p.totalSips}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cards area */}
          <div className="flex items-center gap-4 sm:gap-6 my-2">
            <div className="flex flex-col items-center gap-1">
              <span className="text-[10px] text-neutral-500 tracking-widest">
                {isFirstCard ? "PAS DE CARTE" : "SUR LA TABLE"}
              </span>
              {isFirstCard ? (
                <div className="w-28 h-40 sm:w-32 sm:h-44 rounded-xl border-2 border-dashed border-neutral-700 flex items-center justify-center">
                  <span className="text-neutral-600 text-3xl">?</span>
                </div>
              ) : (
                <CardDisplay card={tableCard} size="lg" />
              )}
            </div>

            <div className="text-2xl text-neutral-600">→</div>

            <div className="flex flex-col items-center gap-1">
              <span className="text-[10px] text-neutral-500 tracking-widest">
                {revealedCards.length === 2 ? "TIRÉES" : "SUIVANTE"}
              </span>
              <div className="flex gap-2">
                {phase === "revealing" && revealedCards.length === 0 ? (
                  <>
                    <CardDisplay card={null} faceDown flipping={isFlipping} size="lg" />
                  </>
                ) : revealedCards.length > 0 ? (
                  revealedCards.map((c, i) => (
                    <CardDisplay key={i} card={c} size="lg" />
                  ))
                ) : (
                  <CardDisplay card={null} faceDown size="lg" />
                )}
              </div>
            </div>
          </div>

          {/* Result feedback */}
          {lastBetResult !== null && phase !== "playing" && (
            <div
              className={`text-center animate-fade-in-up ${
                lastBetResult ? "text-emerald-400" : "text-red-500"
              }`}
            >
              <div className="text-2xl font-black">
                {lastBetResult ? "CORRECT ✓" : "RATÉ ✗"}
              </div>
            </div>
          )}

          {/* Suspense bar during reveal */}
          {phase === "revealing" && revealedCards.length === 0 && (
            <div className="w-full max-w-sm">
              <div className="text-center text-xs text-neutral-500 tracking-widest mb-2">
                Le destin décide...
              </div>
              <div className="h-2 bg-neutral-800 rounded-full overflow-hidden border border-neutral-700">
                <div
                  className="h-full rounded-full animate-suspense"
                  style={{
                    background: "linear-gradient(90deg, #9333ea, #d4af37, #cc0000)",
                  }}
                />
              </div>
            </div>
          )}

          {/* Bet buttons */}
          {phase === "playing" && (
            <div className="w-full max-w-2xl animate-fade-in-up">
              {onlyColorBets ? (
                <>
                  <p className="text-center text-xs text-neutral-500 tracking-widest mb-3">
                    Première carte — choisis une couleur
                  </p>
                  <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
                    <BetButton
                      label="ROUGE"
                      sublabel="♥ ♦"
                      variant="red"
                      disabled={false}
                      onClick={() => placeBet("rouge")}
                    />
                    <BetButton
                      label="NOIR"
                      sublabel="♠ ♣"
                      variant="black"
                      disabled={false}
                      onClick={() => placeBet("noir")}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    <BetButton
                      label="ROUGE"
                      sublabel="♥ ♦"
                      variant="red"
                      disabled={false}
                      onClick={() => placeBet("rouge")}
                    />
                    <BetButton
                      label="NOIR"
                      sublabel="♠ ♣"
                      variant="black"
                      disabled={false}
                      onClick={() => placeBet("noir")}
                    />
                    <BetButton
                      label="+ HAUT"
                      sublabel={`> ${tableCard?.label}`}
                      variant="up"
                      disabled={false}
                      onClick={() => placeBet("plus_haut")}
                    />
                    <BetButton
                      label="+ BAS"
                      sublabel={`< ${tableCard?.label}`}
                      variant="down"
                      disabled={false}
                      onClick={() => placeBet("plus_bas")}
                    />
                    <BetButton
                      label="PURPLE"
                      sublabel="Diff. couleur"
                      variant="purple"
                      disabled={false}
                      onClick={() => placeBet("purple")}
                    />
                    <BetButton
                      label="CONTRE"
                      sublabel="Même couleur"
                      variant="contre"
                      disabled={false}
                      onClick={() => placeBet("contre_purple")}
                    />
                  </div>

                  {canRetire && (
                    <button
                      onClick={retire}
                      className="mt-3 w-full py-3 rounded-xl font-bold tracking-widest text-sm transition-all duration-300 active:scale-95 bg-gradient-to-r from-emerald-700 to-emerald-600 text-white hover:from-emerald-600 hover:to-emerald-500"
                      style={{ boxShadow: "0 0 20px rgba(16, 185, 129, 0.3)" }}
                    >
                      ✨ SE RETIRER — 0 gorgée
                    </button>
                  )}
                </>
              )}
            </div>
          )}

          {/* Turn lost screen */}
          {phase === "turn_lost" && (
            <div className="animate-fade-in-up text-center">
              <div className="text-5xl mb-3">🍺</div>
              <h2 className="text-2xl font-black tracking-wider mb-1" style={{ color: "#cc0000" }}>
                PERDU !
              </h2>
              <p className="text-white text-lg font-bold mb-1">
                {currentPlayer?.name} boit{" "}
                <span className="text-red-400">{drinkLog[drinkLog.length - 1]?.sips ?? 0} gorgée{(drinkLog[drinkLog.length - 1]?.sips ?? 0) > 1 ? "s" : ""}</span>
              </p>
              <p className="text-neutral-500 text-xs mb-6">
                Total : {currentPlayer?.totalSips} gorgées
              </p>
              <button
                onClick={() => setPhase("playing")}
                className="px-8 py-3 rounded-xl font-bold tracking-widest text-sm border-2 border-red-600 text-red-400 hover:bg-red-600 hover:text-white transition-all active:scale-95"
              >
                🔄 RECOMMENCER
              </button>
            </div>
          )}

          {/* Turn passed screen */}
          {phase === "turn_passed" && (
            <div className="animate-fade-in-up text-center">
              <div className="text-5xl mb-3">✨</div>
              <h2 className="text-2xl font-black tracking-wider mb-1" style={{ color: "#9333ea" }}>
                PASSÉ !
              </h2>
              <p className="text-white text-lg font-bold mb-1">
                {currentPlayer?.name} ne boit pas
              </p>
              <p className="text-neutral-500 text-xs mb-6">
                {turnCards.length} carte{turnCards.length > 1 ? "s" : ""} jouée{turnCards.length > 1 ? "s" : ""}
              </p>
              <button
                onClick={nextTurn}
                className="px-8 py-3 rounded-xl font-bold tracking-widest text-sm border-2 border-purple-500 text-purple-300 hover:bg-purple-500 hover:text-white transition-all active:scale-95 purple-glow"
              >
                JOUEUR SUIVANT →
              </button>
            </div>
          )}

          {/* Turn cards history */}
          {turnCards.length > 0 && (phase === "playing" || phase === "revealing") && (
            <div className="w-full max-w-2xl">
              <h3 className="text-xs tracking-widest mb-2 uppercase" style={{ color: "#9333ea" }}>
                Cartes de ce tour
              </h3>
              <div className="flex gap-1.5 overflow-x-auto pb-2">
                {turnCards.map((entry, i) => (
                  <div key={i} className="relative shrink-0">
                    <CardDisplay card={entry.card} size="sm" />
                    <div
                      className={`absolute -top-1 -right-1 w-4 h-4 rounded-full text-[8px] flex items-center justify-center font-bold ${
                        entry.won ? "bg-emerald-500 text-white" : "bg-red-600 text-white"
                      }`}
                    >
                      {entry.won ? "✓" : "✗"}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Drink log */}
          {drinkLog.length > 0 && (
            <div className="w-full max-w-2xl mt-2">
              <h3 className="text-xs tracking-widest mb-2 uppercase text-neutral-500">
                Historique des gorgées
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {drinkLog.map((entry, i) => (
                  <div
                    key={i}
                    className="text-xs px-2 py-1 rounded-md border bg-red-900/20 border-red-800/50 text-red-400"
                  >
                    <span className="font-bold">{entry.name}</span>
                    <span className="ml-1">🍺 {entry.sips}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Deck info + quit */}
          <div className="w-full max-w-2xl flex items-center justify-between mt-2 text-xs text-neutral-600">
            <span>{deck.length - deckIndex} cartes restantes</span>
            <button
              onClick={resetGame}
              className="text-neutral-500 hover:text-red-400 transition-colors tracking-wider"
            >
              QUITTER
            </button>
          </div>
        </>
      )}

      {/* Decorative suits */}
      <div className="fixed bottom-4 left-4 opacity-10 hidden md:flex gap-2 text-2xl">
        <span style={{ color: "#9333ea" }}>♠</span>
        <span style={{ color: "#cc0000" }}>♥</span>
        <span style={{ color: "#9333ea" }}>♣</span>
        <span style={{ color: "#cc0000" }}>♦</span>
      </div>
    </div>
  );
}
