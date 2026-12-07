
import Link from "next/link";
import type { Product } from "@/types/product";
import ProductImpressionTracker from "@/components/analytics/ProductImpressionTracker";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const formattedPrice = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(product.price));

  const image = [...product.images].sort(
    (a, b) => a.position - b.position
  )[0];

  return (
    <ProductImpressionTracker productId={product.id}>
      <div
        className="
          group overflow-hidden rounded-2xl
          border border-[#EAE3D7]
          bg-[#F5F1E8]
          shadow-[6px_6px_14px_#ded9d0,-6px_-6px_14px_#ffffff]
          transition-all duration-300
          hover:-translate-y-1
          hover:shadow-[9px_9px_20px_#d9d3c9,-9px_-9px_20px_#ffffff]
        "
      >
        <Link href={`/products/${product.slug}`}>
          <div className="relative aspect-square overflow-hidden bg-[#EEE9DF] p-3">
            <div className="h-full w-full overflow-hidden rounded-xl bg-[#F5F1E8] shadow-[inset_3px_3px_7px_#dcd6cc,inset_-3px_-3px_7px_#ffffff]">
              {image ? (
                <img
                  src={image.url}
                  alt={image.alt || product.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-[#9A9285]">
                  No image available
                </div>
              )}
            </div>

            {product.stock === 0 && (
              <span className="absolute left-5 top-5 rounded-full bg-[#E9D9D1] px-3 py-1.5 text-xs font-medium text-[#8A5143] shadow-sm">
                Out of Stock
              </span>
            )}
          </div>
        </Link>

        <div className="space-y-4 p-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A7835B]">
              {product.category.name}
            </p>

            <Link href={`/products/${product.slug}`}>
              <h3 className="mt-2 line-clamp-2 text-base font-semibold tracking-tight text-[#292923] transition-colors hover:text-[#A7835B]">
                {product.name}
              </h3>
            </Link>

            <p className="mt-1.5 text-xs text-[#8C887F]">
              Sold by {product.store.name}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2">
            <p className="text-lg font-bold tracking-tight text-[#292923]">
              {formattedPrice}
            </p>

            <span
              className={`text-[11px] font-medium ${
                product.stock > 0
                  ? "text-[#75836A]"
                  : "text-[#A45E50]"
              }`}
            >
              {product.stock > 0
                ? `${product.stock} available`
                : "Unavailable"}
            </span>
          </div>

          <Link
            href={`/products/${product.slug}`}
            className="
              block w-full rounded-xl
              border border-[#A7835B]/30
              bg-[#292923]
              px-4 py-3
              text-center text-sm font-medium
              tracking-wide text-[#F5F1E8]
              shadow-[3px_3px_7px_#d7d1c7,-3px_-3px_7px_#ffffff]
              transition-all duration-300
              hover:bg-[#A7835B]
              hover:shadow-md
              active:scale-[0.98]
            "
          >
            View Details
          </Link>
        </div>
      </div>
    </ProductImpressionTracker>
  );
}
