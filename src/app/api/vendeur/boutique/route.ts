import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const storeSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(2000).nullable(),
  whatsappNumber: z
    .string()
    .trim()
    .min(8)
    .max(25)
    .transform((value) => value.replace(/\D/g, ""))
    .refine(
      (value) => value.length >= 8 && value.length <= 15,
      "Numéro WhatsApp invalide."
    ),
  city: z.string().trim().max(100).nullable(),
  isPublished: z.boolean(),
});

async function getSellerStore() {
  const session = await getSession();

  if (!session || session.role !== "SELLER") return null;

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

export async function PATCH(request: NextRequest) {
  try {
    const seller = await getSellerStore();

    if (!seller) {
      return NextResponse.json(
        { error: "Accès vendeur non autorisé." },
        { status: 401 }
      );
    }

    const body: unknown = await request.json();
    const parsed = storeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Vérifie les informations de ta boutique.",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const store = await prisma.store.update({
      where: { id: seller.storeId },
      data: parsed.data,
      select: {
        name: true,
        slug: true,
        description: true,
        whatsappNumber: true,
        city: true,
        isPublished: true,
      },
    });

    return NextResponse.json({
      message: "Ta boutique a été mise à jour.",
      store,
    });
  } catch (error) {
    console.error("Erreur modification boutique :", error);

    return NextResponse.json(
      { error: "Impossible de modifier ta boutique." },
      { status: 500 }
    );
  }
}
