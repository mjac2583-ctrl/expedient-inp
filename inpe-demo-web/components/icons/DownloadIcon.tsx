// components/icons/DownloadIcon.tsx
interface Props {
  size?: number;
  color?: string;
}

export function DownloadIcon({ size = 18, color = "#94A3B8" }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Flecha hacia abajo */}
      <line
        x1="50"
        y1="15"
        x2="50"
        y2="65"
        stroke={color}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M 30 50 L 50 65 L 70 50"
        stroke={color}
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* Barra inferior */}
      <line
        x1="20"
        y1="85"
        x2="80"
        y2="85"
        stroke={color}
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}