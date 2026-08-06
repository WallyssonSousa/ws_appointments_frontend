export function Squiggle({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      preserveAspectRatio="none"
    >
      <path
        d="M2 14.5C22 6 34 4 52 10.5C70 17 84 17.5 102 10C120 2.5 136 3 154 9.5C168 14.5 182 15.5 198 8"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}
