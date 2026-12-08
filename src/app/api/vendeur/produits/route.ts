
import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cloudinary } from "@/lib/cloudinary";

const imageSchema = z.object({
  url: z.string().url(),
  publicId: z.string().min(1).max(500),
  altText: z.string().max(200).optional().nullable(),
});

const productSchema = z.object({
  title: z.string().trim().min(2).max(120),
  categoryId: z.string().min(1),
  description: z.string().max(5000).optional().nullable(),
  brand: z.string().max(80).optional().nullable(),
  model: z.string().max(100).optional().nullable(),
  storage: z.string().max(50).optional().nullable(),
  color: z.string().max(50).optional().nullable(),
  batteryHealth: z.number().int().min(0).max(100).optional().nullable(),
  condition: z.enum(["NEW", "LIKE_NEW", "GOOD", "FAIR", "REFURBISHED"]),
  price: z.number().int().positive().max(1000000000),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
  images: z.array(imageSchema).min(1).max(6),
});

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function getSellerStore() {
  const session = await getSession();

  if (!session || session.role !== "SELLER") return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      role: true,
      isActive: true,
      store: { select: { id: true } },
    },
  });

  if (
    !user ||
    !user.isActive ||
    user.role !== "SELLER" ||
    !user.store
  ) {
    return null;
  }

  return {
    userId: user.id,
    storeId: user.store.id,
  };
}

function isValidCloudinaryImage(
  image: z.infer<typeof imageSchema>,
  userId: string
) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;

  if (!cloudName) return false;

  try {
    const url = new URL(image.url);
    const expectedFolder = `phone-web/products/${userId}/`;

    return (
      url.protocol === "https:" &&
      url.hostname === "res.cloudinary.com" &&
      url.pathname.startsWith(`/${cloudName}/image/upload/`) &&
      image.publicId.startsWith(expectedFolder)
    );
  } catch {
    return false;
  }
}

export async function GET() {
  try {
    const seller = await getSellerStore();

    if (!seller) {
      return NextResponse.json(
        { error: "Accès vendeur non autorisé." },
        { status: 401 }
      );
    }

    const products = await prisma.product.findMany({
      where: { storeId: seller.storeId },
      include: {
        category: true,
        images: { orderBy: { position: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ products });
  } catch (error) {
    console.error("Erreur liste produits :", error);

    return NextResponse.json(
      { error: "Impossible de charger les produits." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  let uploadedImages: z.infer<typeof imageSchema>[] = [];

  try {
    const seller = await getSellerStore();

    if (!seller) {
      return NextResponse.json(
        { error: "Accès vendeur non autorisé." },
        { status: 401 }
      );
    }

    const body: unknown = await request.json();
    const parsed = productSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Vérifie les informations du produit.",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    uploadedImages = data.images;

    if (
      !uploadedImages.every((image) =>
        isValidCloudinaryImage(image, seller.userId)
      )
    ) {
      return NextResponse.json(
        { error: "Une ou plusieurs photos ne sont pas valides." },
        { status: 400 }
      );
    }

    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
      select: { id: true },
    });

    if (!category) {
      return NextResponse.json(
        { error: "Cette catégorie n'existe pas." },
        { status: 400 }
      );
    }

    const slugBase = slugify(data.title) || "produit";
    const slug = `${slugBase}-${randomUUID().slice(0, 8)}`;

    const product = await prisma.product.create({
      data: {
        storeId: seller.storeId,
        categoryId: data.categoryId,
        title: data.title,
        slug,
        description: data.description || null,
        brand: data.brand || null,
        model: data.model || null,
        storage: data.storage || null,
        color: data.color || null,
        batteryHealth: data.batteryHealth ?? null,
        condition: data.condition,
        price: data.price,
        status: data.status,
        publishedAt: data.status === "PUBLISHED" ? new Date() : null,
        images: {
          create: data.images.map((image, index) => ({
            url: image.url,
            publicId: image.publicId,
            altText: image.altText || data.title,
            position: index,
          })),
        },
      },
      include: {
        category: true,
        images: { orderBy: { position: "asc" } },
      },
    });

    return NextResponse.json(
      {
        message: "Produit enregistré avec succès.",
        product,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Erreur création produit :", error);

    // Nettoyage des photos si l'enregistrement a échoué.
    await Promise.allSettled(
      uploadedImages.map((image) =>
        cloudinary.uploader.destroy(image.publicId)
      )
    );

    return NextResponse.json(
      { error: "Une erreur est survenue lors de l'enregistrement du produit." },
      { status: 500 }
    );
  }
}
