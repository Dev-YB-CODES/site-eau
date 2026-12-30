type IconeProps = { className?: string };

const base = (className = "size-4") => ({
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "square" as const,
  strokeLinejoin: "miter" as const,
  "aria-hidden": true as const,
  focusable: "false" as const,
  className: `shrink-0 ${className}`,
});

export function SetaDireita({ className }: IconeProps) {
  return (
    <svg {...base(className)}>
      <path d="M4 12h15" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

export function SetaEsquerda({ className }: IconeProps) {
  return (
    <svg {...base(className)}>
      <path d="M20 12H5" />
      <path d="m11 6-6 6 6 6" />
    </svg>
  );
}

export function SetaDiagonal({ className }: IconeProps) {
  return (
    <svg {...base(className)}>
      <path d="M7 17 17 7" />
      <path d="M9 7h8v8" />
    </svg>
  );
}

export function IconeWhatsapp({ className = "size-4" }: IconeProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 ${className}`}
    >
      <path d="M20 11.5a8.5 8.5 0 0 1-12.57 7.45L4 20l1.12-3.28A8.5 8.5 0 1 1 20 11.5Z" />
      <path d="M9.6 8.8c-.2-.45-.4-.46-.6-.47h-.5c-.2 0-.5.07-.75.35s-.98.96-.98 2.34 1 2.71 1.15 2.9c.14.18 1.94 3.1 4.8 4.23 2.37.94 2.86.75 3.37.7.51-.05 1.66-.68 1.9-1.33.23-.65.23-1.2.16-1.32-.07-.12-.25-.18-.53-.32s-1.66-.82-1.92-.92c-.26-.1-.45-.14-.64.14-.19.28-.73.92-.9 1.1-.16.19-.33.21-.61.07-.28-.14-1.18-.44-2.25-1.4-.83-.74-1.4-1.66-1.56-1.94-.16-.28-.02-.43.12-.57.13-.13.28-.33.42-.5.14-.16.19-.28.28-.47.1-.19.05-.35-.02-.5-.07-.14-.62-1.53-.86-2.07Z" />
    </svg>
  );
}

export function IconeInstagram({ className }: IconeProps) {
  return (
    <svg {...base(className)}>
      <rect x="4" y="4" width="16" height="16" />
      <circle cx="12" cy="12" r="3.5" />
      <circle cx="16.75" cy="7.25" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconeMapa({ className }: IconeProps) {
  return (
    <svg {...base(className)}>
      <path d="M12 21s-6-5.3-6-10.5a6 6 0 1 1 12 0C18 15.7 12 21 12 21Z" />
      <circle cx="12" cy="10.5" r="2.2" />
    </svg>
  );
}

export function IconeMenu({ className }: IconeProps) {
  return (
    <svg {...base(className)}>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </svg>
  );
}

export function IconeFechar({ className }: IconeProps) {
  return (
    <svg {...base(className)}>
      <path d="M6 6 18 18" />
      <path d="M18 6 6 18" />
    </svg>
  );
}

export function IconeMais({ className }: IconeProps) {
  return (
    <svg {...base(className)}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

export function IconeChevron({ className }: IconeProps) {
  return (
    <svg {...base(className)}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function IconeBusca({ className }: IconeProps) {
  return (
    <svg {...base(className)}>
      <circle cx="11" cy="11" r="6" />
      <path d="m20 20-4.3-4.3" />
    </svg>
  );
}

export function IconeDownload({ className }: IconeProps) {
  return (
    <svg {...base(className)}>
      <path d="M12 4v11" />
      <path d="m7.5 11 4.5 4.5 4.5-4.5" />
      <path d="M5 19h14" />
    </svg>
  );
}

export function IconeSair({ className }: IconeProps) {
  return (
    <svg {...base(className)}>
      <path d="M10 4H5v16h5" />
      <path d="M14 16l4-4-4-4" />
      <path d="M18 12H9" />
    </svg>
  );
}
