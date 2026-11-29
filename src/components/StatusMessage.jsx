import { Link } from "react-router-dom";

const wrap = "flex min-h-[60vh] flex-col items-center justify-center gap-5 px-6 py-24 text-center text-white";
const primary = "bg-orange-500 px-8 py-3 font-semibold uppercase tracking-[0.14em] text-black hover:!bg-white transition-colors";

export function ErrorState({ message, onRetry }) {
  return (
    <div className={`${wrap} min-h-screen bg-black`} role="alert">
      <h2 className="font-['Oswald'] text-3xl uppercase tracking-[0.06em]">Something went wrong</h2>
      <p className="max-w-md text-zinc-400">{message}</p>
      <div className="flex flex-wrap justify-center gap-3">
        {onRetry && (
          <button type="button" onClick={onRetry} className={primary}>
            Try again
          </button>
        )}
        <Link to="/" className="border border-white/25 px-8 py-3 uppercase tracking-[0.14em] text-white hover:border-orange-500 hover:text-orange-500">
          Home
        </Link>
      </div>
    </div>
  );
}

export function EmptyState({ title, text, actionLabel, onAction }) {
  return (
    <div className={wrap}>
      <h2 className="font-['Oswald'] text-3xl uppercase tracking-[0.06em]">{title}</h2>
      {text && <p className="max-w-md text-zinc-400">{text}</p>}
      {actionLabel && (
        <button type="button" onClick={onAction} className={primary}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
