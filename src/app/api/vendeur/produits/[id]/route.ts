import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cloudinary } from "@/lib/cloudinary";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function getSellerStore() {
  const session = await getSession();

  if (!session || session.role !== "SELLER") {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      role: true,
      isActive: true,
      store: {
        select: { id: true },
      },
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

const updateSchema = z.object({
  availability: z
    .enum(["AVAILABLE", "RESERVED", "SOLD"])
    .optional(),
  status: z
    .enum(["DRAFT", "PUBLISHED"])
    .optional(),
}).refine(
  (data) =>
    data.availability !== undefined ||
    data.status !== undefined,
  {
    message: "Aucune modification fournie.",
  }
);

export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const seller = await getSellerStore();

    if (!seller) {
      return NextResponse.json(
        { error: "Accès vendeur non autorisé." },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    const body: unknown = await request.json();
    const parsed = updateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Informations de modification invalides.",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const updateData: {
      availability?: "AVAILABLE" | "RESERVED" | "SOLD";
      status?: "DRAFT" | "PUBLISHED";
      publishedAt?: Date | null;
    } = {};

    if (data.availability !== undefined) {
      updateData.availability = data.availability;
    }

    if (data.status !== undefined) {
      updateData.status = data.status;
      updateData.publishedAt =
        data.status === "PUBLISHED" ? new Date() : null;
    }

    const result = await prisma.product.updateMany({
      where: {
        id,
        storeId: seller.storeId,
      },
      data: updateData,
    });

    if (result.count === 0) {
      return NextResponse.json(
        { error: "Produit introuvable dans votre boutique." },
        { status: 404 }
      );
    }

    const product = await prisma.product.findFirst({
      where: {
        id,
        storeId: seller.storeId,
      },
      include: {
        category: true,
        images: {
          orderBy: { position: "asc" },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Produit modifié avec succès.",
      product,
    });
  } catch (error) {
    console.error("Erreur modification produit :", error);

    return NextResponse.json(
      { error: "Impossible de modifier ce produit." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const seller = await getSellerStore();

    if (!seller) {
      return NextResponse.json(
        { error: "Accès vendeur non autorisé." },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    const product = await prisma.product.findFirst({
      where: {
        id,
        storeId: seller.storeId,
      },
      include: {
        images: {
          select: {
            publicId: true,
          },
        },
      },
    });

    if (!product) {
      return NextResponse.json(
        { error: "Produit introuvable dans votre boutique." },
        { status: 404 }
      );
    }

    const result = await prisma.product.deleteMany({
      where: {
        id,
        storeId: seller.storeId,
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { error: "Le produit n'a pas pu être supprimé." },
        { status: 404 }
      );
    }

    const cleanup = await Promise.allSettled(
      product.images.map((image) =>
        cloudinary.uploader.destroy(image.publicId)
      )
    );

    const failedImages = cleanup.filter(
      (item) => item.status === "rejected"
    );

    if (failedImages.length > 0) {
      console.error(
        "Certaines images Cloudinary n'ont pas été supprimées :",
        failedImages
      );
    }

    return NextResponse.json({
      success: true,
      message: "Produit supprimé avec succès.",
    });
  } catch (error) {
    console.error("Erreur suppression produit :", error);

    return NextResponse.json(
      { error: "Impossible de supprimer ce produit." },
      { status: 500 }
    );
  }
}
