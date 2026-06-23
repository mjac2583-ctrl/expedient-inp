// components/icons/FileUpIcon.tsx
interface Props {
  size?: number;
  color?: string;
  accentColor?: string;
}

export function FileUpIcon({
  size = 42,
  color = "#94A3B8",
  accentColor = "#F59E0B",
}: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Contorno del documento */}
      <path
        d="M 25 10 L 60 10 L 78 28 L 78 88 L 25 88 Z"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* Doblez interno */}
      <line x1="60" y1="10" x2="60" y2="28" stroke={color} strokeWidth="2.5" />
      <line x1="60" y1="28" x2="78" y2="28" stroke={color} strokeWidth="2.5" />
      {/* Flecha hacia arriba */}
      <line
        x1="51"
        y1="72"
        x2="51"
        y2="44"
        stroke={accentColor}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M 41 54 L 51 44 L 61 54"
        stroke={accentColor}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}