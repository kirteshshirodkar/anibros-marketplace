
import ProductCard from "./ProductCard";
import type { Product } from "@/types/product";

interface ProductGridProps {
  products: Product[];
  loading: boolean;
}

export default function ProductGrid({
  products,
  loading,
}: ProductGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="
              animate-pulse overflow-hidden rounded-2xl
              border border-[#EAE3D7]
              bg-[#F5F1E8]
              shadow-[6px_6px_14px_#ded9d0,-6px_-6px_14px_#ffffff]
            "
          >
            {/* Image Skeleton */}
            <div className="aspect-square bg-[#EEE9DF] p-3">
              <div
                className="
                  h-full w-full rounded-xl
                  bg-[#F5F1E8]
                  shadow-[inset_3px_3px_7px_#dcd6cc,inset_-3px_-3px_7px_#ffffff]
                "
              />
            </div>

            {/* Content Skeleton */}
            <div className="space-y-4 p-5">
              <div className="h-3 w-1/3 rounded-full bg-[#DED7CA]" />
              <div className="h-5 w-3/4 rounded-full bg-[#DED7CA]" />
              <div className="h-3 w-1/2 rounded-full bg-[#E5DED2]" />
              <div className="h-5 w-1/3 rounded-full bg-[#DED7CA]" />
              <div className="h-11 rounded-xl bg-[#DED7CA]" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div
        className="
          rounded-2xl border border-dashed border-[#D8CEBE]
          bg-[#F5F1E8] px-6 py-16 text-center
          shadow-[inset_4px_4px_10px_#e1dbd1,inset_-4px_-4px_10px_#ffffff]
        "
      >
        <div
          className="
            mx-auto flex h-16 w-16 items-center justify-center
            rounded-full bg-[#F5F1E8]
            text-2xl text-[#A7835B]
            shadow-[5px_5px_10px_#ded9d0,-5px_-5px_10px_#ffffff]
          "
        >
          ⌕
        </div>

        <h3 className="mt-5 text-lg font-semibold text-[#292923]">
          No products found
        </h3>

        <p className="mt-2 text-sm text-[#8C887F]">
          Try changing your search or filters.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
