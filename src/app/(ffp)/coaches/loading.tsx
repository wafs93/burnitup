export default function Loading() {
  return (
    <div className="flex min-h-[70svh] items-center justify-center pt-24" role="status" aria-label="Loading">
      <div className="flex flex-col items-center gap-4">
        <div className="h-1 w-40 overflow-hidden bg-ink/10">
          <div className="h-full w-1/3 bg-primary" style={{ animation: "loadbar 1.1s ease-in-out infinite" }} />
        </div>
        <span className="eyebrow text-ink/40">Warming up</span>
      </div>
      <style>{`@keyframes loadbar{0%{transform:translateX(-100%)}100%{transform:translateX(300%)}}`}</style>
    </div>
  );
}
