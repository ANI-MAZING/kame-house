export default function FieldIcon({ name, className }: { name: string; className?: string }) {
  const paths: Record<string, React.ReactNode> = {
    cloud: <path d="M7 18h11a4 4 0 0 0 .3-8 6.2 6.2 0 0 0-11.7-1A4.6 4.6 0 0 0 7 18Z" />,
    code: <><path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" /></>,
    spark: <><path d="m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4L12 3Z" /><path d="m20 2 .7 2.3L23 5l-2.3.7L20 8l-.7-2.3L17 5l2.3-.7Z" /></>,
    react: <><ellipse cx="12" cy="12" rx="10" ry="4" /><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" /><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" /><circle cx="12" cy="12" r="1.5" fill="currentColor" /></>,
    box: <><path d="m12 3 9 5v9l-9 5-9-5V8l9-5ZM3 8l9 5 9-5M12 13v9M7.5 5.5l9 5" /></>,
    branch: <><circle cx="7" cy="5" r="2" /><circle cx="17" cy="6" r="2" /><circle cx="7" cy="20" r="2" /><path d="M7 7v11M17 8v2a5 5 0 0 1-5 5H7" /></>,
    leaf: <><path d="M12 21v-9M12 15C3 17 2 9 3 6c7 0 10 3 9 9ZM12 11c0-7 5-9 10-9 0 7-2 11-10 9Z" /></>,
    book: <><path d="M12 5c-3-2-7-2-10-1v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-3-1-7-1-10 1ZM12 5v15" /></>,
    mail: <><rect x="2" y="5" width="20" height="15" rx="2" /><path d="m3 6 9 8 9-8" /></>,
    person: <><circle cx="12" cy="7" r="4" /><path d="M4 22v-3a8 8 0 0 1 16 0v3" /></>,
    arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  };
  if (name === "aws") return <span className={`letter-icon ${className || ""}`} aria-hidden="true">aws<svg viewBox="0 0 40 12" aria-hidden="true"><path d="M3 2Q19 13 35 2m-7 0 8-1-2 7" fill="none" stroke="currentColor" strokeWidth="2" /></svg></span>;
  if (!paths[name]) return <span className={`letter-icon ${className || ""}`} aria-hidden="true">{name}</span>;
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
