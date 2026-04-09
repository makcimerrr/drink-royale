"use client";

interface ControlsProps {
  onSpin: () => void;
  onShoot: () => void;
  canSpin: boolean;
  canShoot: boolean;
  isSpinning: boolean;
  isShooting: boolean;
  currentPlayerName: string;
}

export default function Controls({
  onSpin,
  onShoot,
  canSpin,
  canShoot,
  isSpinning,
  isShooting,
  currentPlayerName,
}: ControlsProps) {
  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-sm mx-auto">
      <div className="text-center text-neutral-400 text-sm tracking-wider">
        Tour de{" "}
        <span className="text-[#d4af37] font-bold">{currentPlayerName}</span>
      </div>

      <div className="flex gap-3 w-full">
        <button
          onClick={onSpin}
          disabled={!canSpin || isSpinning || isShooting}
          className="flex-1 py-3 rounded-xl font-bold tracking-widest text-sm transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed border-2 border-[#d4af37] text-[#d4af37] hover:bg-[#d4af37]/10 active:scale-95"
        >
          {isSpinning ? "🔄 ROTATION..." : "🎰 TOURNER"}
        </button>

        <button
          onClick={onShoot}
          disabled={!canShoot || isSpinning || isShooting}
          className="flex-1 py-3 rounded-xl font-bold tracking-widest text-sm transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed active:scale-95"
          style={{
            background:
              canShoot && !isSpinning && !isShooting
                ? "linear-gradient(135deg, #8b0000, #cc0000)"
                : undefined,
            color: canShoot && !isSpinning && !isShooting ? "#fff" : undefined,
            boxShadow:
              canShoot && !isSpinning && !isShooting
                ? "0 0 20px rgba(204, 0, 0, 0.4)"
                : undefined,
          }}
        >
          {isShooting ? "⏳ SUSPENSE..." : "🔫 TIRER"}
        </button>
      </div>
    </div>
  );
}
