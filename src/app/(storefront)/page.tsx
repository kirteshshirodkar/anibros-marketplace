
import Link from "next/link";

import { getProducts } from "@/services/product.service";
import ProductCard from "@/components/products/ProductCard";

export default async function Home() {
  const { products } = await getProducts({
    sort: "newest",
    page: 1,
    limit: 8,
  });

  return (
    <main className="min-h-screen bg-[#F5F1E8] text-[#292923]">

      {/* Featured Products Section */}
      <section className="px-6 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl">

          <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#A7835B]">
                Explore Our Collection
              </p>

              <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#292923] sm:text-4xl">
                Discover Products
                <span className="block text-[#A7835B]">
                  Worth Loving.
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-7 text-[#8C887F]">
                Explore our latest collection of products from
                trusted marketplace sellers.
              </p>
            </div>

            <Link
              href="/products"
              className="
                inline-flex w-fit items-center gap-2
                rounded-xl bg-[#292923]
                px-6 py-3.5 text-sm font-semibold
                text-[#F5F1E8]
                transition-all duration-300
                hover:bg-[#A7835B]
                active:scale-[0.98]
              "
            >
              View All Products →
            </Link>

          </div>

          {/* Products Grid */}
          {products.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>
          ) : (
            <div className="
              rounded-2xl border border-[#EAE3D7]
              bg-[#F5F1E8] px-6 py-16 text-center
              shadow-[inset_5px_5px_12px_#ded9d0,inset_-5px_-5px_12px_#ffffff]
            ">
              <p className="text-lg font-semibold text-[#292923]">
                No products available yet.
              </p>

              <p className="mt-2 text-sm text-[#8C887F]">
                Check back soon for new products.
              </p>
            </div>
          )}

        </div>
      </section>

      {/* Collection Section */}
      <section className="border-t border-[#EAE3D7] px-6 py-20">
        <div className="mx-auto max-w-7xl text-center">

          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#A7835B]">
            Explore More
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#292923]">
            Find Your Next Favourite
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#8C887F]">
            Browse our marketplace and discover products
            across different categories.
          </p>

          <Link
            href="/products"
            className="
              mt-8 inline-block rounded-xl bg-[#292923]
              px-8 py-3.5 text-sm font-semibold
              text-[#F5F1E8] transition
              hover:bg-[#A7835B]
              active:scale-[0.98]
            "
          >
            Browse All Products →
          </Link>

        </div>
      </section>

      {/* Benefits Section */}
      <section className="px-6 pb-20">
        <div className="mx-auto grid max-w-7xl gap-6 sm:grid-cols-3">

          {[
            {
              title: "Curated Collection",
              description:
                "Discover a variety of products from our marketplace.",
              icon: "✦",
            },
            {
              title: "Trusted Sellers",
              description:
                "Explore products offered by marketplace sellers.",
              icon: "◇",
            },
            {
              title: "Easy Shopping",
              description:
                "Enjoy a simple and convenient shopping experience.",
              icon: "→",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="
                rounded-2xl border border-[#EAE3D7]
                bg-[#F5F1E8] p-7
                shadow-[7px_7px_16px_#ded9d0,-7px_-7px_16px_#ffffff]
                transition-transform duration-300
                hover:-translate-y-1
              "
            >
              <span className="text-3xl text-[#A7835B]">
                {item.icon}
              </span>

              <h3 className="mt-5 text-lg font-semibold text-[#292923]">
                {item.title}
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#8C887F]">
                {item.description}
              </p>
            </div>
          ))}

        </div>
      </section>

    </main>
  );
}
