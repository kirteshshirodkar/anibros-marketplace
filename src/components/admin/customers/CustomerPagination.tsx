
interface CustomerPaginationProps {
  page: number;
  limit: number;
  totalCustomers: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

export default function CustomerPagination({
  page,
  limit,
  totalCustomers,
  totalPages,
  hasNextPage,
  hasPreviousPage,
  onPageChange,
  onLimitChange,
}: CustomerPaginationProps) {
  const start =
    totalCustomers === 0 ? 0 : (page - 1) * limit + 1;

  const end = Math.min(page * limit, totalCustomers);

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-sm text-gray-500">
          Showing{" "}
          <span className="font-medium text-gray-900">
            {start}-{end}
          </span>{" "}
          of{" "}
          <span className="font-medium text-gray-900">
            {totalCustomers}
          </span>{" "}
          customers
        </p>

        <select
          value={limit}
          onChange={(event) =>
            onLimitChange(Number(event.target.value))
          }
          className="h-9 rounded-lg border border-gray-200 bg-white px-2 text-sm outline-none"
          aria-label="Customers per page"
        >
          <option value={10}>10 / page</option>
          <option value={20}>20 / page</option>
          <option value={50}>50 / page</option>
          <option value={100}>100 / page</option>
        </select>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={!hasPreviousPage}
          onClick={() => onPageChange(page - 1)}
          className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>

        <span className="px-2 text-sm text-gray-600">
          Page {page} of {Math.max(totalPages, 1)}
        </span>

        <button
          type="button"
          disabled={!hasNextPage}
          onClick={() => onPageChange(page + 1)}
          className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}
