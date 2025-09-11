export default function NotFound() {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-semibold">404 — Not Found</h1>
      <p className="text-neutral-500">We couldn&apos;t find that page.</p>
      <a href="/dashboard" className="underline underline-offset-4">Back to dashboard</a>
    </main>
  );
}