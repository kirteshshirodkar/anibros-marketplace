
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#F5F1E8] text-[#292923]">

      {/* Hero Section */}
      <section className="relative overflow-hidden px-6 py-24 sm:py-32">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">

          {/* Hero Content */}
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#A7835B]">
              Welcome to Our Marketplace
            </p>

            <h1 className="mt-6 max-w-xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Discover Products
              <span className="block text-[#A7835B]">
                Worth Loving.
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-8 text-[#8C887F]">
              Explore a curated collection of products from
              trusted sellers. Find quality, style, and value
              in one place.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/products"
                className="
                  rounded-xl bg-[#292923] px-8 py-4
                  text-sm font-semibold tracking-wide text-[#F5F1E8]
                  shadow-[5px_5px_12px_#d5cfc5,-5px_-5px_12px_#ffffff]
                  transition-all duration-300
                  hover:bg-[#A7835B]
                  active:scale-[0.98]
                "
              >
                Shop Now →
              </Link>

              <Link
                href="/products"
                className="
                  rounded-xl border border-[#E2DACE]
                  bg-[#F5F1E8] px-8 py-4
                  text-sm font-semibold text-[#777166]
                  shadow-[5px_5px_12px_#ded9d0,-5px_-5px_12px_#ffffff]
                  transition-all duration-300
                  hover:text-[#A7835B]
                  active:scale-[0.98]
                "
              >
                Explore Collection
              </Link>
            </div>
          </div>

          {/* Hero Visual */}
          <div className="relative">
            <div
              className="
                relative flex aspect-square items-center justify-center
                rounded-[2rem] border border-[#EAE3D7]
                bg-[#F5F1E8] p-8
                shadow-[12px_12px_28px_#ded9d0,-12px_-12px_28px_#ffffff]
              "
            >
              <div
                className="
                  flex h-full w-full flex-col items-center
                  justify-center rounded-[1.5rem]
                  bg-[#EEE9DF]
                  shadow-[inset_6px_6px_14px_#dcd6cc,inset_-6px_-6px_14px_#ffffff]
                "
              >
                <span className="text-7xl text-[#A7835B]">✦</span>

                <p className="mt-6 text-center text-2xl font-semibold tracking-tight text-[#292923]">
                  Curated for You
                </p>

                <p className="mt-2 text-sm text-[#8C887F]">
                  Discover something special
                </p>
              </div>

              <div
                className="
                  absolute -bottom-5 -left-4 rounded-2xl
                  border border-[#EAE3D7] bg-[#F5F1E8]
                  px-5 py-4
                  shadow-[6px_6px_14px_#ded9d0,-6px_-6px_14px_#ffffff]
                "
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-[#A7835B]">
                  Your Marketplace
                </p>
                <p className="mt-1 text-sm font-bold text-[#292923]">
                  Quality Meets Style
                </p>
              </div>
            </div>
          </div>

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
