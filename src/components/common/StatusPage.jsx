export default function StatusPage({ code, title, message, fullScreen = true, children }) {
  return (
    <main
      className={`flex flex-col items-center justify-center px-6 py-16 text-center ${
        fullScreen ? 'min-h-screen' : 'min-h-[60vh]'
      }`}
    >
      {code && <p className="font-display text-8xl font-bold text-brand-800">{code}</p>}
      <h1 className="mt-3 text-2xl font-medium text-ink">{title}</h1>
      <p className="mt-2 max-w-sm text-sm text-muted">{message}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div>
    </main>
  );
}
