
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Starting database seeding...");

  const hashedPassword = await bcrypt.hash("Demo@123", 12);

  // 1. Create users
  const admin = await prisma.user.upsert({
    where: { email: "admin@demo.com" },
    update: {},
    create: {
      name: "Marketplace Admin",
      email: "admin@demo.com",
      password: hashedPassword,
      role: "ADMIN",
    },
  });

  const sellers = [];

  for (let i = 1; i <= 3; i++) {
    const seller = await prisma.user.upsert({
      where: { email: `seller${i}@demo.com` },
      update: {},
      create: {
        name: `Seller ${i}`,
        email: `seller${i}@demo.com`,
        password: hashedPassword,
        role: "SELLER",
      },
    });

    sellers.push(seller);
  }

  for (let i = 1; i <= 2; i++) {
    await prisma.user.upsert({
      where: { email: `customer${i}@demo.com` },
      update: {},
      create: {
        name: `Customer ${i}`,
        email: `customer${i}@demo.com`,
        password: hashedPassword,
        role: "CUSTOMER",
      },
    });
  }

  // 2. Create stores
  const storeNames = [
    "Tech World",
    "Fashion Hub",
    "Home Essentials",
  ];

  const stores = [];

  for (let i = 0; i < sellers.length; i++) {
    const store = await prisma.store.upsert({
      where: { ownerId: sellers[i].id },
      update: {},
      create: {
        name: storeNames[i],
        slug: storeNames[i]
          .toLowerCase()
          .replaceAll(" ", "-"),
        description: `Welcome to ${storeNames[i]}`,
        ownerId: sellers[i].id,
      },
    });

    stores.push(store);
  }

  // 3. Create categories
  const categoryNames = [
    "Electronics",
    "Fashion",
    "Home & Living",
    "Accessories",
    "Books",
  ];

  const categories = [];

  for (const name of categoryNames) {
    const category = await prisma.category.upsert({
      where: {
        slug: name.toLowerCase().replaceAll(" ", "-").replace("&", "and"),
      },
      update: {},
      create: {
        name,
        slug: name.toLowerCase().replaceAll(" ", "-").replace("&", "and"),
      },
    });

    categories.push(category);
  }

  // 4. Create products
  const products = [
    {
      name: "Wireless Headphones",
      price: "2499.00",
      stock: 25,
      store: stores[0],
      category: categories[0],
    },
    {
      name: "Smart Watch",
      price: "3999.00",
      stock: 15,
      store: stores[0],
      category: categories[0],
    },
    {
      name: "Bluetooth Speaker",
      price: "1799.00",
      stock: 30,
      store: stores[0],
      category: categories[0],
    },
    {
      name: "Casual T-Shirt",
      price: "699.00",
      stock: 40,
      store: stores[1],
      category: categories[1],
    },
    {
      name: "Denim Jacket",
      price: "1999.00",
      stock: 20,
      store: stores[1],
      category: categories[1],
    },
    {
      name: "Leather Wallet",
      price: "899.00",
      stock: 35,
      store: stores[1],
      category: categories[3],
    },
    {
      name: "Table Lamp",
      price: "1299.00",
      stock: 18,
      store: stores[2],
      category: categories[2],
    },
    {
      name: "Coffee Mug Set",
      price: "599.00",
      stock: 50,
      store: stores[2],
      category: categories[2],
    },
    {
      name: "Desk Organizer",
      price: "499.00",
      stock: 25,
      store: stores[2],
      category: categories[2],
    },
  ];

  for (const product of products) {
    const slug = product.name
      .toLowerCase()
      .replaceAll(" ", "-");

    await prisma.product.upsert({
      where: { slug },
      update: {},
      create: {
        name: product.name,
        slug,
        description: `High-quality ${product.name} available at a great price.`,
        price: product.price,
        stock: product.stock,
        storeId: product.store.id,
        categoryId: product.category.id,
      },
    });
  }

  // 5. Create subscription plans
  const freePlan = await prisma.subscriptionPlan.upsert({
    where: { type: "FREE" },
    update: {},
    create: {
      type: "FREE",
      productLimit: 10,
      analyticsDays: 7,
    },
  });

  await prisma.subscriptionPlan.upsert({
    where: { type: "PRO" },
    update: {},
    create: {
      type: "PRO",
      productLimit: 100,
      analyticsDays: 90,
    },
  });

  // 6. Assign free plan to sellers
  for (const store of stores) {
    await prisma.sellerSubscription.upsert({
      where: { storeId: store.id },
      update: {},
      create: {
        storeId: store.id,
        planId: freePlan.id,
      },
    });
  }

  console.log("Database seeding completed!");
  console.log("Admin:", admin.email);
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
