import Image from "next/image";
import type { CSSProperties } from "react";

export interface Celebration {
  /** Muda a cada parabéns, para a animação recomeçar. */
  id: number;
  streak: number;
}

const CONFETTI_COLORS = ["bg-primary", "bg-accent", "bg-energy", "bg-primary-soft"];

// Posições fixas (o render precisa ser puro): um anel achatado em volta do aviso.
const CONFETTI = Array.from({ length: 18 }, (_, piece) => {
  const angle = (piece / 18) * 2 * Math.PI;
  const distance = 60 + (piece % 3) * 22;
  return {
    x: Math.round(Math.cos(angle) * distance * 2),
    y: Math.round(Math.sin(angle) * distance),
    rotate: (piece * 67) % 360,
    delay: (piece % 4) * 45,
    color: CONFETTI_COLORS[piece % CONFETTI_COLORS.length],
  };
});

function message(streak: number): { title: string; text: string } {
  if (streak >= 9) return { title: "Imparável!", text: `${streak} acertos seguidos. Que fase!` };
  if (streak >= 6) {
    return { title: "Que sequência!", text: `${streak} acertos seguidos. Você está voando!` };
  }
  return { title: "Mandou bem!", text: `${streak} acertos seguidos. Continue assim!` };
}

/**
 * Parabéns por acertos seguidos. A região `status` fica sempre na página, para
 * o leitor de tela anunciar o aviso quando ele aparece.
 */
export function StreakCelebration({ celebration }: { celebration: Celebration | null }) {
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 top-20 z-30 flex justify-center px-4"
    >
      {celebration && <Toast key={celebration.id} streak={celebration.streak} />}
    </div>
  );
}

function Toast({ streak }: { streak: number }) {
  const { title, text } = message(streak);
  return (
    <div className="relative flex items-center gap-3 rounded-2xl bg-night py-3 pr-5 pl-3 text-white shadow-2xl shadow-primary/30 ring-1 ring-white/10 motion-safe:animate-pop-in">
      <span aria-hidden="true" className="absolute top-1/2 left-1/2 motion-reduce:hidden">
        {CONFETTI.map((piece, index) => (
          <span
            key={index}
            className={`absolute size-2 animate-confetti rounded-xs ${piece.color}`}
            style={
              {
                "--confetti-x": `${piece.x}px`,
                "--confetti-y": `${piece.y}px`,
                "--confetti-rotate": `${piece.rotate}deg`,
                animationDelay: `${piece.delay}ms`,
              } as CSSProperties
            }
          />
        ))}
      </span>
      <Image
        src="/brand/estudai-robo.svg"
        alt=""
        width={48}
        height={48}
        className="motion-safe:animate-wiggle"
      />
      <span>
        <span className="block font-display text-lg font-bold">{title}</span>
        <span className="block text-sm text-white/80">{text}</span>
      </span>
    </div>
  );
}
