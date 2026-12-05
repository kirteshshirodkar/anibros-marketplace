import { notFound } from "next/navigation";

import { getProductBySlug } from "@/services/product.service";
import ProductDetailsView from "@/components/products/ProductDetailsView";

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;

  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  // createdAt is not needed by the product details UI.
  const productDetails = {
    ...product,
    createdAt: product.createdAt.toISOString(),
  };

  return <ProductDetailsView product={productDetails} />;
}
