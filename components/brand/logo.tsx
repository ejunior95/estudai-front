import Image from "next/image";

const SIZES = {
  sm: { icon: 36, text: "text-xl" },
  md: { icon: 48, text: "text-3xl" },
  lg: { icon: 96, text: "text-5xl" },
} as const;

interface LogoProps {
  size?: keyof typeof SIZES;
  className?: string;
}

/**
 * Logo do EstudAI: o robô (`public/brand/estudai-robo.svg`) e o nome, com
 * "Estud" em Azul Noite e "AI" em Roxo Principal.
 */
export function Logo({ size = "md", className = "" }: LogoProps) {
  const { icon, text } = SIZES[size];
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <Image
        src="/brand/estudai-robo.svg"
        alt=""
        width={icon}
        height={icon}
        loading="eager"
      />
      <span className={`font-display font-extrabold tracking-tight ${text}`}>
        <span className="text-ink">Estud</span>
        <span className="text-primary">AI</span>
      </span>
    </span>
  );
}
