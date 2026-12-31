export function SchoolCrest({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M5 10.5C5 7.46243 7.46243 5 10.5 5H21.5C24.5376 5 27 7.46243 27 10.5V16.5C27 22.8513 21.8513 27.5 16 28.5C10.1487 27.5 5 22.8513 5 16.5V10.5Z"
        stroke="#1B4D3E"
        strokeWidth="1.6"
        fill="#E9F0EC"
      />
      <path
        d="M11 21V15.5C11 12.7386 13.2386 10.5 16 10.5C18.7614 10.5 21 12.7386 21 15.5V21"
        stroke="#1B4D3E"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M16 14C16 14 13.8 15.6 13.8 17.8C13.8 19.2 14.8 20.2 16 20.5C17.2 20.2 18.2 19.2 18.2 17.8C18.2 15.6 16 14 16 14Z"
        fill="#9A7B3E"
      />
    </svg>
  );
}
