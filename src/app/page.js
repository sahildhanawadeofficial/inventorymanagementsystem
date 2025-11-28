import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] text-center">
      <h1 className="text-5xl font-bold mb-6 text-slate-800">
        Inventory Management <span className="text-blue-600">Simplified</span>
      </h1>
      <p className="text-xl text-slate-600 mb-8 max-w-2xl">
        Track your products, manage stock levels, and organize your inventory efficiently with our modern dashboard.
      </p>
      <div className="flex gap-4">
        <Link
          href="/dashboard"
          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg text-lg font-semibold transition shadow-lg"
        >
          Go to Dashboard
        </Link>
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 px-8 py-3 rounded-lg text-lg font-semibold transition shadow-sm"
        >
          Learn More
        </a>
      </div>
    </div>
  );
}
