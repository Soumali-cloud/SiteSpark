export function BrowserFrame({ url, children, className = "" }: { url: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl shadow-stone-900/10 ${className}`}>
      <div className="flex items-center gap-2 border-b border-stone-200 bg-stone-100 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
        <span className="ml-3 flex-1 truncate rounded-md bg-white px-3 py-1 text-xs text-stone-500">{url}</span>
      </div>
      {children}
    </div>
  );
}
