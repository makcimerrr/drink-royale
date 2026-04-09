"use client";

import { useState, useCallback, useRef } from "react";
import PlayerSetup from "./PlayerSetup";
import PlayerList from "./PlayerList";
import Revolver from "./Revolver";
import Controls from "./Controls";
import SuspenseBar from "./SuspenseBar";
import ShotHistory, { ShotRecord } from "./ShotHistory";
import VictoryScreen from "./VictoryScreen";

export interface Player {
  id: number;
  name: string;
  eliminated: boolean;
  shots: number;
}

type GamePhase = "setup" | "playing" | "finished";

export default function Game() {
  const [phase, setPhase] = useState<GamePhase>("setup");
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [bulletChamber, setBulletChamber] = useState(0);
  const [currentChamber, setCurrentChamber] = useState(0);
  const [hasSpun, setHasSpun] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [isShooting, setIsShooting] = useState(false);
  const [lastResult, setLastResult] = useState<"safe" | "bang" | null>(null);
  const [history, setHistory] = useState<ShotRecord[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [flashScreen, setFlashScreen] = useState(false);
  const roundRef = useRef(1);

  const playSound = useCallback(
    (type: "click" | "bang" | "spin") => {
      if (!soundEnabled) return;
      try {
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        if (type === "click") {
          osc.frequency.value = 800;
          gain.gain.value = 0.1;
          osc.start();
          osc.stop(ctx.currentTime + 0.05);
        } else if (type === "bang") {
          osc.type = "sawtooth";
          osc.frequency.value = 150;
          gain.gain.value = 0.3;
          osc.start();
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
          osc.stop(ctx.currentTime + 0.3);
        } else {
          osc.frequency.value = 400;
          gain.gain.value = 0.08;
          osc.start();
          osc.frequency.linearRampToValueAtTime(100, ctx.currentTime + 0.8);
          osc.stop(ctx.currentTime + 0.8);
        }
      } catch {
        // Audio not available
      }
    },
    [soundEnabled]
  );

  const startGame = (names: string[]) => {
    const newPlayers: Player[] = names.map((name, i) => ({
      id: i,
      name,
      eliminated: false,
      shots: 0,
    }));
    setPlayers(newPlayers);
    setBulletChamber(Math.floor(Math.random() * 6));
    setCurrentChamber(0);
    setCurrentPlayerIndex(0);
    setHasSpun(false);
    setPhase("playing");
    setHistory([]);
    setLastResult(null);
    roundRef.current = 1;
  };

  const spinBarrel = () => {
    setIsSpinning(true);
    setLastResult(null);
    playSound("spin");

    const newBullet = Math.floor(Math.random() * 6);
    const newChamber = Math.floor(Math.random() * 6);

    setTimeout(() => {
      setBulletChamber(newBullet);
      setCurrentChamber(newChamber);
      setIsSpinning(false);
      setHasSpun(true);
    }, 1500);
  };

  const getNextAlivePlayer = (fromIndex: number): number => {
    let next = (fromIndex + 1) % players.length;
    while (players[next].eliminated) {
      next = (next + 1) % players.length;
    }
    return next;
  };

  const shoot = () => {
    setIsShooting(true);
    setLastResult(null);

    setTimeout(() => {
      const hit = currentChamber === bulletChamber;
      const currentPlayer = players[currentPlayerIndex];

      if (hit) {
        playSound("bang");
        setLastResult("bang");
        setFlashScreen(true);
        setTimeout(() => setFlashScreen(false), 900);

        const updatedPlayers = players.map((p) =>
          p.id === currentPlayer.id ? { ...p, eliminated: true } : p
        );

        setHistory((prev) => [
          ...prev,
          {
            playerName: currentPlayer.name,
            result: "bang",
            chamber: currentChamber,
            round: roundRef.current,
          },
        ]);

        setPlayers(updatedPlayers);

        const alive = updatedPlayers.filter((p) => !p.eliminated);
        if (alive.length <= 1) {
          setTimeout(() => {
            setPhase("finished");
            setIsShooting(false);
          }, 1500);
          return;
        }

        setTimeout(() => {
          const nextIndex = getNextAlivePlayer(currentPlayerIndex);
          setCurrentPlayerIndex(nextIndex);
          setHasSpun(false);
          setIsShooting(false);
          // New barrel for new round
          setBulletChamber(Math.floor(Math.random() * 6));
          setCurrentChamber(0);
          roundRef.current += 1;
        }, 2000);
      } else {
        playSound("click");
        setLastResult("safe");

        setPlayers((prev) =>
          prev.map((p) =>
            p.id === currentPlayer.id ? { ...p, shots: p.shots + 1 } : p
          )
        );

        setHistory((prev) => [
          ...prev,
          {
            playerName: currentPlayer.name,
            result: "safe",
            chamber: currentChamber,
            round: roundRef.current,
          },
        ]);

        setTimeout(() => {
          const nextChamber = (currentChamber + 1) % 6;
          setCurrentChamber(nextChamber);
          const nextIndex = getNextAlivePlayer(currentPlayerIndex);
          setCurrentPlayerIndex(nextIndex);
          setHasSpun(true); // barrel not re-spun, next chamber loaded
          setIsShooting(false);
        }, 1500);
      }
    }, 2000);
  };

  const newGame = () => {
    setPhase("setup");
    setPlayers([]);
    setHistory([]);
    setLastResult(null);
    setHasSpun(false);
    setIsSpinning(false);
    setIsShooting(false);
  };

  const winner = players.find(
    (p) => !p.eliminated && phase === "finished"
  );

  return (
    <div
      className={`flex-1 flex flex-col items-center justify-center p-4 gap-6 relative ${
        flashScreen ? "animate-flash-red" : ""
      }`}
    >
      {/* Sound toggle */}
      {phase !== "setup" && (
        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="absolute top-4 right-4 text-xl opacity-50 hover:opacity-100 transition-opacity"
          title={soundEnabled ? "Couper le son" : "Activer le son"}
        >
          {soundEnabled ? "🔊" : "🔇"}
        </button>
      )}

      {phase === "setup" && <PlayerSetup onStart={startGame} />}

      {phase === "playing" && (
        <>
          <div className="text-center">
            <h1
              className="text-2xl md:text-3xl font-black tracking-wider"
              style={{
                fontFamily: "Playfair Display, serif",
                color: "#d4af37",
              }}
            >
              ROULETTE RUSSE
            </h1>
            <p className="text-neutral-500 text-xs tracking-widest mt-1">
              ROUND {roundRef.current} —{" "}
              {players.filter((p) => !p.eliminated).length} survivant
              {players.filter((p) => !p.eliminated).length > 1 ? "s" : ""}
            </p>
          </div>

          <PlayerList
            players={players}
            currentPlayerIndex={currentPlayerIndex}
            isSpinning={isSpinning}
          />

          <Revolver
            isSpinning={isSpinning}
            currentChamber={currentChamber}
            lastResult={lastResult}
          />

          <SuspenseBar active={isShooting} />

          <Controls
            onSpin={spinBarrel}
            onShoot={shoot}
            canSpin={!hasSpun}
            canShoot={hasSpun}
            isSpinning={isSpinning}
            isShooting={isShooting}
            currentPlayerName={players[currentPlayerIndex]?.name || ""}
          />

          <ShotHistory history={history} />

          {/* Decorative chips */}
          <div className="fixed bottom-4 left-4 opacity-10 hidden md:flex gap-2">
            {["$5", "$25", "$100"].map((val, i) => (
              <div
                key={i}
                className="chip"
                style={{
                  borderColor: ["#cc0000", "#1a472a", "#000"][i],
                  color: ["#cc0000", "#1a472a", "#d4af37"][i],
                  fontSize: "8px",
                }}
              >
                {val}
              </div>
            ))}
          </div>
        </>
      )}

      {phase === "finished" && winner && (
        <VictoryScreen winnerName={winner.name} onNewGame={newGame} />
      )}
    </div>
  );
}
