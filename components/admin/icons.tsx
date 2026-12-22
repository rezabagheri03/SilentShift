// Admin-only icon set (24×24, currentColor). Public site icons live in components/ui/Icons.tsx.
type Props = React.SVGProps<SVGSVGElement> & { size?: number };

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  xmlns: "http://www.w3.org/2000/svg",
  "aria-hidden": true,
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

export function GridIcon({ size = 24, ...p }: Props) {
  return (
    <svg {...base(size)} {...p}>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

export function FolderIcon({ size = 24, ...p }: Props) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h3.2c.7 0 1.3.3 1.8.8l.9.9h7.1A2.5 2.5 0 0 1 21 9.2v8.3A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5v-10Z" />
    </svg>
  );
}

export function FileIcon({ size = 24, ...p }: Props) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M13 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9l-6-6Z" />
      <path d="M13 3v6h6" />
    </svg>
  );
}

export function MailIcon({ size = 24, ...p }: Props) {
  return (
    <svg {...base(size)} {...p}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 7 7.6 5.4a1.5 1.5 0 0 0 1.8 0L20.5 7" />
    </svg>
  );
}

export function BellIcon({ size = 24, ...p }: Props) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M18 15.5V11a6 6 0 1 0-12 0v4.5L4.5 18h15L18 15.5Z" />
      <path d="M10 21h4" />
    </svg>
  );
}

export function GearIcon({ size = 24, ...p }: Props) {
  return (
    <svg {...base(size)} {...p}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.3a2 2 0 1 1-4 0v-.2a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15a2 2 0 1 1 0-4h.2A1.7 1.7 0 0 0 4.4 8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4.6V4a2 2 0 1 1 4 0v.2a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.3a2 2 0 1 1 0 4h-.2a1.7 1.7 0 0 0-1.6 1Z" />
    </svg>
  );
}

export function LogoutIcon({ size = 24, ...p }: Props) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
    </svg>
  );
}

export function CalendarIcon({ size = 24, ...p }: Props) {
  return (
    <svg {...base(size)} {...p}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  );
}

export function ImageIcon({ size = 24, ...p }: Props) {
  return (
    <svg {...base(size)} {...p}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="9.5" r="1.5" />
      <path d="m4 17 5-4.5 4 3.5 2.5-2L20 17.5" />
    </svg>
  );
}

export function TrashIcon({ size = 24, ...p }: Props) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
      <path d="M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}

export function PencilIcon({ size = 24, ...p }: Props) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M4 20h4l10-10a2.5 2.5 0 0 0-3.5-3.5L4.5 16.5 4 20Z" />
      <path d="m13.5 6.5 4 4" />
    </svg>
  );
}

export function CopyIcon({ size = 24, ...p }: Props) {
  return (
    <svg {...base(size)} {...p}>
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M15 5.5A1.5 1.5 0 0 0 13.5 4H5a1 1 0 0 0-1 1v8.5A1.5 1.5 0 0 0 5.5 15" />
    </svg>
  );
}

export function DotsIcon({ size = 24, ...p }: Props) {
  return (
    <svg {...base(size)} {...p} fill="currentColor" stroke="none">
      <circle cx="12" cy="5" r="1.7" />
      <circle cx="12" cy="12" r="1.7" />
      <circle cx="12" cy="19" r="1.7" />
    </svg>
  );
}

export function CheckCircleIcon({ size = 24, ...p }: Props) {
  return (
    <svg {...base(size)} {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.5 2.5 2.5L16 9.5" />
    </svg>
  );
}

export function UserIcon({ size = 24, ...p }: Props) {
  return (
    <svg {...base(size)} {...p}>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c.8-3.3 3.6-5 7-5s6.2 1.7 7 5" />
    </svg>
  );
}

export function LockIcon({ size = 24, ...p }: Props) {
  return (
    <svg {...base(size)} {...p}>
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

export function SendIcon({ size = 24, ...p }: Props) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M21 3 10.5 13.5M21 3l-6.5 18-4-8.5L2 8.5 21 3Z" />
    </svg>
  );
}

export function PulseIcon({ size = 24, ...p }: Props) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M2 12h4l2.5-6 4 12 3-8 2 2h4.5" />
    </svg>
  );
}

export function ArrowLeftIcon({ size = 24, ...p }: Props) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M20 12H4M10 6l-6 6 6 6" />
    </svg>
  );
}

export function HeadphonesIcon({ size = 24, ...p }: Props) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
      <rect x="2.5" y="14" width="4.5" height="6.5" rx="1.6" />
      <rect x="17" y="14" width="4.5" height="6.5" rx="1.6" />
    </svg>
  );
}

export function EyeIcon({ size = 24, ...p }: Props) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function SlidersIcon({ size = 24, ...p }: Props) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M4 7h16M4 17h16" />
      <circle cx="9" cy="7" r="2.5" fill="currentColor" stroke="none" />
      <circle cx="15" cy="17" r="2.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function HomeIcon({ size = 24, ...p }: Props) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-8.5Z" />
      <path d="M9.5 20.5v-6h5v6" />
    </svg>
  );
}
