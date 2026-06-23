// components/icons/JusticeScalesIcon.tsx
interface Props {
  size?: number;
  color?: string;
}

export function JusticeScalesIcon({ size = 28, color = "#F59E0B" }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Pilar central */}
      <rect x="46" y="25" width="8" height="55" fill={color} />
      {/* Base */}
      <rect x="32" y="78" width="36" height="8" rx="2" fill={color} />
      {/* Viga horizontal */}
      <rect x="15" y="34" width="70" height="5" fill={color} />
      {/* Cuerda izquierda */}
      <line x1="23" y1="37" x2="17" y2="58" stroke={color} strokeWidth="1.5" />
      <line x1="23" y1="37" x2="29" y2="58" stroke={color} strokeWidth="1.5" />
      {/* Bandeja izquierda */}
      <path
        d="M 15 58 A 8 5 0 0 0 31 58"
        fill={color}
      />
      {/* Cuerda derecha */}
      <line x1="77" y1="37" x2="71" y2="58" stroke={color} strokeWidth="1.5" />
      <line x1="77" y1="37" x2="83" y2="58" stroke={color} strokeWidth="1.5" />
      {/* Bandeja derecha */}
      <path
        d="M 69 58 A 8 5 0 0 0 85 58"
        fill={color}
      />
    </svg>
  );
}