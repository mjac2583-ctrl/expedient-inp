// components/icons/CopyIcon.tsx
interface Props {
  size?: number;
  color?: string;
}

export function CopyIcon({ size = 18, color = "#94A3B8" }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Tarjeta de atrás */}
      <rect
        x="10"
        y="10"
        width="55"
        height="55"
        rx="3"
        stroke={color}
        strokeWidth="6"
        fill="none"
      />
      {/* Tarjeta de adelante */}
      <rect
        x="35"
        y="35"
        width="55"
        height="55"
        rx="3"
        stroke={color}
        strokeWidth="6"
        fill="#0F172A"
      />
    </svg>
  );
}