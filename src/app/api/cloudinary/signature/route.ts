
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";


export async function POST() {
  try {
    const session = await getSession();

    if (!session || session.role !== "SELLER") {
      return NextResponse.json(
        { error: "Tu dois être connecté comme vendeur." },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        role: true,
        isActive: true,
        store: { select: { id: true } },
      },
    });

    if (!user || !user.isActive || user.role !== "SELLER" || !user.store) {
      return NextResponse.json(
        { error: "Compte vendeur introuvable ou désactivé." },
        { status: 403 }
      );
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      console.error("Configuration Cloudinary incomplète.");

      return NextResponse.json(
        { error: "Le service de photos est momentanément indisponible." },
        { status: 500 }
      );
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = `phone-web/products/${user.id}`;

    const paramsToSign = {
      timestamp,
      folder,
      allowed_formats: "jpg,jpeg,png,webp",
      unique_filename: true,
      overwrite: false,
    };

    const { v2: cloudinary } = await import("cloudinary");

    const signature = cloudinary.utils.api_sign_request(
      paramsToSign,
      apiSecret
    );

    return NextResponse.json({
      cloudName,
      apiKey,
      timestamp,
      folder,
      signature,
      params: paramsToSign,
    });
  } catch (error) {
    console.error("Erreur signature Cloudinary :", error);

    return NextResponse.json(
      { error: "Impossible de préparer l'envoi des photos." },
      { status: 500 }
    );
  }
}
