import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center">
      <span className="text-7xl">🔍</span>
      <h1 className="text-4xl font-bold text-gray-900">404</h1>
      <p className="text-gray-500">This page could not be found.</p>
      <Link
        href="/"
        className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-semibold transition-colors"
      >
        Go to Dashboard
      </Link>
    </div>
  );
}
