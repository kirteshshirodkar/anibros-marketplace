
import "server-only";

import prisma from "@/lib/prisma";
import type { AIProductContext } from "@/types/ai";

const DEFAULT_LIMIT = 6;
const MAX_LIMIT = 12;

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "is",
  "are",
  "do",
  "does",
  "can",
  "could",
  "would",
  "will",
  "me",
  "my",
  "i",
  "you",
  "your",
  "we",
  "our",
  "show",
  "find",
  "search",
  "looking",
  "for",
  "have",
  "has",
  "any",
  "some",
  "please",
  "want",
  "need",
  "recommend",
  "suggest",
  "give",
  "tell",
  "about",
]);

function extractSearchTerms(query: string): string[] {
  const words = query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));

  const normalized = words.map((word) => {
    // Basic plural normalization:
    // watches -> watch, headphones -> headphone
    if (word.endsWith("ches") || word.endsWith("shes")) {
      return word.slice(0, -2);
    }

    if (word.endsWith("s") && !word.endsWith("ss")) {
      return word.slice(0, -1);
    }

    return word;
  });

  return [...new Set(normalized)];
}

export async function searchProductCatalogue(
  searchTerm: string,
  limit = DEFAULT_LIMIT,
): Promise<AIProductContext[]> {
  const terms = extractSearchTerms(searchTerm.trim().slice(0, 120));

  if (terms.length === 0) {
    return [];
  }

  const safeLimit = Math.min(
    Math.max(1, Math.floor(limit)),
    MAX_LIMIT,
  );

  const products = await prisma.product.findMany({
    where: {
      status: "ACTIVE",

      store: {
        is: {
          status: "ACTIVE",
        },
      },

      AND: terms.map((term) => ({
        OR: [
          {
            name: {
              contains: term,
              mode: "insensitive",
            },
          },
          {
            description: {
              contains: term,
              mode: "insensitive",
            },
          },
          {
            category: {
              is: {
                name: {
                  contains: term,
                  mode: "insensitive",
                },
              },
            },
          },
          {
            store: {
              is: {
                name: {
                  contains: term,
                  mode: "insensitive",
                },
              },
            },
          },
        ],
      })),
    },

    take: safeLimit,

    orderBy: {
      name: "asc",
    },

    select: {
      slug: true,
      name: true,
      description: true,
      price: true,
      stock: true,

      category: {
        select: {
          name: true,
        },
      },

      store: {
        select: {
          name: true,
        },
      },

      images: {
        select: {
          url: true,
          alt: true,
        },
        orderBy: {
          position: "asc",
        },
      },

      variants: {
        select: {
          name: true,
          value: true,
          price: true,
          stock: true,
        },
        orderBy: {
          name: "asc",
        },
      },
    },
  });

  return products.map((product) => ({
    slug: product.slug,
    name: product.name,
    description: product.description.slice(0, 600),
    price: product.price.toString(),
    stock: product.stock,
    category: product.category.name,
    store: product.store.name,

    images: product.images.map((image) => ({
      url: image.url,
      alt: image.alt,
    })),

    variants: product.variants.map((variant) => ({
      name: variant.name,
      value: variant.value,
      price: variant.price?.toString() ?? null,
      stock: variant.stock,
    })),
  }));
}


export async function getProductsForComparison(
  slugs: string[],
): Promise<AIProductContext[]> {
  const uniqueSlugs = [...new Set(slugs)];

  const products = await prisma.product.findMany({
    where: {
      slug: {
        in: uniqueSlugs,
      },
      status: "ACTIVE",
      store: {
        is: {
          status: "ACTIVE",
        },
      },
    },

    select: {
      slug: true,
      name: true,
      description: true,
      price: true,
      stock: true,

      category: {
        select: {
          name: true,
        },
      },

      store: {
        select: {
          name: true,
        },
      },

      images: {
        select: {
          url: true,
          alt: true,
        },
        orderBy: {
          position: "asc",
        },
      },

      variants: {
        select: {
          name: true,
          value: true,
          price: true,
          stock: true,
        },
        orderBy: {
          name: "asc",
        },
      },
    },
  });

  // Preserve the order in which the customer selected products.
  const productsBySlug = new Map(
    products.map((product) => [product.slug, product]),
  );

  return uniqueSlugs
    .map((slug) => productsBySlug.get(slug))
    .filter((product) => product !== undefined)
    .map((product) => ({
      slug: product.slug,
      name: product.name,
      description: product.description.slice(0, 600),
      price: product.price.toString(),
      stock: product.stock,
      category: product.category.name,
      store: product.store.name,

      images: product.images.map((image) => ({
        url: image.url,
        alt: image.alt,
      })),

      variants: product.variants.map((variant) => ({
        name: variant.name,
        value: variant.value,
        price: variant.price?.toString() ?? null,
        stock: variant.stock,
      })),
    }));
}

