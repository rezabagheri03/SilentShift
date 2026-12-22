type Props = { size?: number; className?: string };

function Icon({ size = 24, className, children }: Props & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {children}
    </svg>
  );
}

export function SettingsGearIcon({ size = 32, className }: Props) {
  return (
    <svg width={size} height={size} viewBox="3.1 3.1 25.8 25.8" fill="none" stroke="currentColor" strokeWidth={1.83} strokeLinejoin="round" className={className} aria-hidden>
      <circle cx="16" cy="16" r="4" />
      <path d="m16 3.1 1.7 2.1 2.7-.6.9 2.6 2.6.9-.6 2.7 2.1 1.7-1.4 2.4 1.4 2.4-2.1 1.7.6 2.7-2.6.9-.9 2.6-2.7-.6L16 28.9l-1.7-2.1-2.7.6-.9-2.6-2.6-.9.6-2.7-2.1-1.7 1.4-2.4-1.4-2.4 2.1-1.7-.6-2.7 2.6-.9.9-2.6 2.7.6L16 3.1Z" />
    </svg>
  );
}

export function SettingsUserIcon({ size = 26, className }: Props) {
  return (
    <Icon size={size} className={className}>
      <circle cx="12" cy="8.67" r="4.33" />
      <path d="M4.33 22.75a7.67 7.67 0 0 1 15.34 0" />
    </Icon>
  );
}

export function SettingsLockIcon({ size = 26, className }: Props) {
  return (
    <Icon size={size} className={className}>
      <rect x="5" y="11.5" width="14" height="9.5" rx="2" />
      <path d="M8.5 11.5V8.5a3.5 3.5 0 0 1 7 0v3" />
    </Icon>
  );
}

export function SettingsSlidersIcon({ size = 26, className }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth={1.84} strokeLinecap="round" className={className} aria-hidden>
      <path d="M3.25 6.5h19.5M3.25 13h19.5M3.25 19.5h19.5" />
      <circle cx="18.42" cy="6.5" r="2.17" fill="#302719" />
      <circle cx="9.75" cy="13" r="2.17" fill="#302719" />
      <circle cx="18.42" cy="19.5" r="2.17" fill="#302719" />
    </svg>
  );
}

export function SettingsCameraIcon({ size = 19, className }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 19 19" fill="none" stroke="currentColor" strokeWidth={1.35} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M1.4 7.1h2.6l1.3-2.35h5.4l1.3 2.35h2.6a1.1 1.1 0 0 1 1.1 1.1v7a1.1 1.1 0 0 1-1.1 1.1H1.4a1.1 1.1 0 0 1-1.1-1.1v-7a1.1 1.1 0 0 1 1.1-1.1Z" />
      <circle cx="9.5" cy="10.3" r="3.15" />
    </svg>
  );
}

export function SettingsUploadIcon({ size = 20, className }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.42} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M10 15V3.5M5.5 8 10 3.5 14.5 8" />
      <path d="M2.5 13.5v3a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-3" />
    </svg>
  );
}

export function SettingsMailIcon({ size = 20, className }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <rect x="1.67" y="3.33" width="16.66" height="13.34" rx="2" />
      <path d="m1.67 5 8.33 5.83L18.33 5" />
    </svg>
  );
}

export function SettingsInfoIcon({ size = 20, className }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" className={className} aria-hidden>
      <circle cx="10" cy="10" r="8.33" />
      <path d="M10 9.17v5" />
      <circle cx="10" cy="6.25" r=".6" fill="currentColor" />
    </svg>
  );
}

export function SettingsEyeIcon({ size = 20, className }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M1.67 10s3-6.67 8.33-6.67S18.33 10 18.33 10s-3 6.67-8.33 6.67S1.67 10 1.67 10Z" />
      <circle cx="10" cy="10" r="2.5" />
    </svg>
  );
}

export function SettingsEyeOffIcon({ size = 20, className }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M8.2 3.5A8.7 8.7 0 0 1 10 3.33c5.33 0 8.33 6.67 8.33 6.67a15.4 15.4 0 0 1-2.16 3.02M5.1 5.1A15.6 15.6 0 0 0 1.67 10s3 6.67 8.33 6.67c1.03 0 1.98-.2 2.85-.55" />
      <path d="M8 8a2.5 2.5 0 0 0 3.54 3.54M2.5 2.5l15 15" />
    </svg>
  );
}

export function SettingsBellIcon({ size = 24, className }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M3 21h18M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6Z" />
      <path d="M10 19.5a2 2 0 0 0 4 0" />
    </svg>
  );
}

export function SettingsCheckIcon({ size = 20, className }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="m3.5 9.2 3.9 4.1L16.5 4.8" />
    </svg>
  );
}

export function SettingsAvatarPlaceholder({ size = 76, className }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 76 76" fill="none" className={className} aria-hidden>
      <circle cx="38" cy="23" r="15" fill="#9c9c9e" />
      <path d="M7 72c0-15.46 13.88-29 31-29s31 13.54 31 29H7Z" fill="#9c9c9e" />
    </svg>
  );
}
