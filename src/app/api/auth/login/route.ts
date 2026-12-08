import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";


const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(72),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Adresse e-mail ou mot de passe invalide." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email.toLowerCase() },
    });

    if (!user || !user.isActive) {
      return NextResponse.json(
        { success: false, message: "Identifiants incorrects." },
        { status: 401 }
      );
    }

    const passwordIsValid = await bcrypt.compare(
      parsed.data.password,
      user.passwordHash
    );

    if (!passwordIsValid) {
      return NextResponse.json(
        { success: false, message: "Identifiants incorrects." },
        { status: 401 }
      );
    }

    await createSession(user.id, user.role);

    return NextResponse.json({
      success: true,
      message: "Connexion réussie.",
      redirect: user.role === "ADMIN"
        ? "/admin"
        : "/vendeur/dashboard",
    });
  } catch (error) {
    console.error("Login error:", error);

    return NextResponse.json(
      { success: false, message: "Impossible de se connecter pour le moment." },
      { status: 500 }
    );
  }
}
