export function Mark() {
  return <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
    <path d="M18 2.8C14.8 8.1 7 15.3 7 23.2a11 11 0 0 0 22 0C29 15.3 21.2 8.1 18 2.8Z" stroke="currentColor" strokeWidth="1.5" />
    <path d="M7.4 23.4c4.1-3.6 7.2-3.6 11.1-1.2 3.4 2.1 6.6 2.7 10 .2" stroke="currentColor" strokeWidth="1.5" />
  </svg>;
}

export function Arrow({ down = false }: { down?: boolean }) {
  return <svg viewBox="0 0 20 20" width="20" height="20" fill="none" aria-hidden="true" style={down ? { transform: 'rotate(90deg)' } : undefined}>
    <path d="M3 10h13m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.35" />
  </svg>;
}
