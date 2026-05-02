import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-umbrian-stone p-6">
      <div className="bg-white p-8 rounded-3xl shadow-xl text-center max-w-md">
        <p className="text-5xl mb-4" aria-hidden="true">
          🧭
        </p>
        <h1 className="text-xl font-bold text-gray-800 mb-2">Page not found</h1>
        <p className="text-sm text-gray-600 mb-6">
          Looks like you got lost on your pilgrimage.
        </p>
        <Link
          href="/"
          className="inline-block bg-basilica-gold text-white px-6 py-3 rounded-xl font-bold"
        >
          Back home
        </Link>
      </div>
    </main>
  );
}
