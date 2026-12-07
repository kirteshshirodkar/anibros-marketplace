import Link from "next/link";

import ProductImageGallery from "./ProductImageGallery";
import ProductPurchasePanel from "./ProductPurchasePanel";
import ProductViewTracker from "@/components/analytics/ProductViewTracker";
import type { ProductDetails } from "@/types/product";

interface ProductDetailsViewProps {
  product: ProductDetails;
}

export default function ProductDetailsView({
  product,
}: ProductDetailsViewProps) {
  return (
    <main className="min-h-screen bg-[#F5F1E8]">
      <ProductViewTracker productId={product.id} />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-2 text-sm"
        >
          <Link
            href="/"
            className="text-[#8C887F] transition hover:text-[#A7835B]"
          >
            Home
          </Link>

          <span className="text-[#B8AFA1]">/</span>

          <Link
            href="/products"
            className="text-[#8C887F] transition hover:text-[#A7835B]"
          >
            Products
          </Link>

          <span className="text-[#B8AFA1]">/</span>

          <span className="font-medium text-[#292923]">{product.name}</span>
        </nav>

        {/* Product Details */}
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-14">
          {/* Product Gallery */}
          <ProductImageGallery
            images={product.images}
            productName={product.name}
          />

          {/* Product Information */}
          <div className="space-y-7">
            {/* Category and Name */}
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A7835B]">
                {product.category.name}
              </p>

              <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-[#292923] sm:text-4xl">
                {product.name}
              </h1>

              <p className="mt-4 text-sm text-[#8C887F]">
                Sold by{" "}
                <span className="font-semibold text-[#292923]">
                  {product.store.name}
                </span>
              </p>
            </div>

            {/* Divider */}
            <div className="h-px bg-[#E5DED2]" />

            {/* Description */}
            <div>
              <h2 className="text-lg font-semibold text-[#292923]">
                Product Description
              </h2>

              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#777166]">
                {product.description || "No description available."}
              </p>
            </div>

            {/* Purchase Panel */}
            <ProductPurchasePanel product={product} />

            {/* Additional Information */}
            <div
              className="
                rounded-2xl border border-[#EAE3D7]
                bg-[#F5F1E8] p-5
                shadow-[5px_5px_12px_#ded9d0,-5px_-5px_12px_#ffffff]
              "
            >
              <div className="flex items-start gap-3">
                <span className="text-xl text-[#A7835B]">◇</span>

                <div>
                  <h3 className="text-sm font-semibold text-[#292923]">
                    Marketplace Product
                  </h3>

                  <p className="mt-1 text-xs leading-6 text-[#8C887F]">
                    This product is listed by {product.store.name} on our
                    marketplace.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Back to Products */}
        <div className="mt-12 border-t border-[#E5DED2] pt-7">
          <Link
            href="/products"
            className="
              inline-flex items-center gap-2 text-sm
              font-semibold text-[#A7835B]
              transition hover:text-[#292923]
            "
          >
            <span>←</span>
            Continue Shopping
          </Link>
        </div>
      </div>
    </main>
  );
}
