export default function MaintenancePage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#09090b] text-white px-6">
      <div className="max-w-lg text-center">
        <div className="text-6xl mb-6">🛠️</div>

        <h1 className="text-4xl font-bold mb-4">
          We'll Be Back Soon!
        </h1>

        <p className="text-gray-400 text-lg mb-8">
          We're currently performing scheduled maintenance
          to improve your experience. Please check back soon.
        </p>

        <div className="inline-flex items-center gap-2 text-sm text-gray-500">
          <span className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
          Under Maintenance
        </div>
      </div>
    </main>
  );
}