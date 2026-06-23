// components/icons/PdfIcon.tsx
interface Props {
  size?: number;
  color?: string;
}

export function PdfIcon({ size = 34, color = "#EF4444" }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Fondo */}
      <rect
        x="0"
        y="0"
        width="100"
        height="100"
        rx="6"
        fill={color}
        fillOpacity="0.2"
      />
      {/* Borde */}
      <rect
        x="2"
        y="2"
        width="96"
        height="96"
        rx="6"
        stroke={color}
        strokeWidth="2"
        fill="none"
      />
      {/* Líneas de "texto" */}
      <line x1="25" y1="35" x2="75" y2="35" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      <line x1="25" y1="55" x2="75" y2="55" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      <line x1="25" y1="72" x2="55" y2="72" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}