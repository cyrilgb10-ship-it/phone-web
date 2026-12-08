import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";


const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(150),
  whatsappNumber: z.string().trim(),
  password: z.string().min(8).max(72),
  storeName: z.string().trim().min(2).max(80),
  city: z.string().trim().max(80).optional(),
});

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: parsed.error.issues[0]?.message ?? "Informations invalides.",
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const email = data.email.toLowerCase();
    const whatsappNumber = data.whatsappNumber.replace(/\D/g, "");

    if (!/^228\d{8}$/.test(whatsappNumber)) {
      return NextResponse.json(
        {
          success: false,
          message: "Entre un numéro WhatsApp togolais valide au format 228XXXXXXXX.",
        },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          name: data.name,
          email,
          phone: whatsappNumber,
          passwordHash,
          role: "SELLER",
        },
      });

      await tx.store.create({
        data: {
          userId: newUser.id,
          name: data.storeName,
          slug: `${slugify(data.storeName) || "boutique"}-${newUser.id.slice(-6)}`,
          whatsappNumber,
          city: data.city || null,
          country: "Togo",
          isPublished: false,
        },
      });

      return newUser;
    });

    await createSession(user.id, "SELLER");

    return NextResponse.json(
      {
        success: true,
        message: "Ton compte et ta boutique ont été créés.",
        redirect: "/vendeur/dashboard",
      },
      { status: 201 }
    );
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Cette adresse e-mail est déjà utilisée.",
        },
        { status: 409 }
      );
    }

    console.error("Registration error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Une erreur est survenue pendant l'inscription.",
      },
      { status: 500 }
    );
  }
}
