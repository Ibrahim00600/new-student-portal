export default function AttendanceLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-orange-50 to-gray-50 p-4 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header Skeleton */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="h-8 w-48 animate-pulse rounded bg-gray-200" />
            <div className="h-4 w-64 animate-pulse rounded bg-gray-100" />
          </div>
          <div className="h-10 w-32 animate-pulse rounded bg-gray-200" />
        </div>

        {/* Stats Cards Skeleton */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="rounded-lg border bg-white p-4 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 animate-pulse rounded-full bg-gray-200" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-28 animate-pulse rounded bg-gray-200" />
                  <div className="h-6 w-16 animate-pulse rounded bg-gray-300" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Content Card Skeleton */}
        <div className="rounded-lg border bg-white p-6 shadow-sm">
          <div className="space-y-4">
            <div className="h-6 w-40 animate-pulse rounded bg-gray-200" />
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="h-20 animate-pulse rounded bg-gray-100"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
