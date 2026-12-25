import Link from "next/link";

export function Shell({ children, title, eyebrow }: { children: React.ReactNode; title?: string; eyebrow?: string }) {
  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="rounded-full bg-white px-4 py-2 text-sm font-bold text-orange-700 shadow-sm">
          귤머니
        </Link>
        {eyebrow ? <span className="text-sm font-bold text-green-700">{eyebrow}</span> : null}
      </header>
      {title ? <h1 className="mb-5 text-3xl font-black text-stone-900 sm:text-4xl">{title}</h1> : null}
      {children}
    </main>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-lg border border-orange-100 bg-white/90 p-5 shadow-sm ${className}`}>{children}</section>;
}

export function Button({
  children,
  className = "",
  variant = "primary",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "danger" }) {
  const styles = {
    primary: "bg-orange-500 text-white hover:bg-orange-600",
    secondary: "bg-orange-100 text-orange-900 hover:bg-orange-200",
    danger: "bg-red-100 text-red-800 hover:bg-red-200",
  };
  return (
    <button
      className={`focus-ring min-h-11 rounded-lg px-4 py-2 font-bold transition disabled:cursor-not-allowed disabled:opacity-45 ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function LinkButton({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={`focus-ring flex min-h-12 items-center justify-center rounded-lg bg-orange-500 px-4 py-3 text-center font-black text-white shadow-sm transition hover:bg-orange-600 ${className}`}
    >
      {children}
    </Link>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="grid gap-2 text-sm font-bold text-stone-700">
      {label}
      {children}
    </label>
  );
}

export const inputClass =
  "focus-ring min-h-11 rounded-lg border border-orange-200 bg-white px-3 py-2 text-base text-stone-900";

export function Money({ value, signed = false }: { value: number; signed?: boolean }) {
  const prefix = signed && value > 0 ? "+" : "";
  return <span className="font-black tabular-nums">{prefix}{value.toLocaleString()}귤</span>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-lg border border-dashed border-orange-200 bg-orange-50/60 p-6 text-center font-bold text-stone-500">{children}</div>;
}
