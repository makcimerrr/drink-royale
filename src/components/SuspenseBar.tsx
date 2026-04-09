"use client";

interface SuspenseBarProps {
  active: boolean;
}

export default function SuspenseBar({ active }: SuspenseBarProps) {
  if (!active) return null;

  return (
    <div className="w-full max-w-sm mx-auto">
      <div className="text-center text-xs text-neutral-500 tracking-widest mb-2 uppercase">
        Le destin décide...
      </div>
      <div className="h-2 bg-neutral-800 rounded-full overflow-hidden border border-neutral-700">
        <div
          className="h-full rounded-full animate-suspense"
          style={{
            background: "linear-gradient(90deg, #d4af37, #cc0000, #8b0000)",
          }}
        />
      </div>
    </div>
  );
}
