export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="rounded-3xl border border-white/70 bg-white/85 px-6 py-5 text-center shadow-soft backdrop-blur">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-forest-200 border-t-forest-700" />
        <p className="mt-4 text-sm font-medium text-forest-800">กำลังเตรียมระบบ...</p>
      </div>
    </div>
  );
}
