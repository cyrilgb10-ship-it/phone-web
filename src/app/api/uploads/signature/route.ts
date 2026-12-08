
import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST() {
  try {
    const session = await getSession();

    if (!session || session.role !== "SELLER") {
      return NextResponse.json(
        { error: "Connexion vendeur requise." },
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
        { error: "Compte vendeur invalide." },
        { status: 403 }
      );
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      console.error("Configuration Cloudinary incomplète.");

      return NextResponse.json(
        { error: "Le stockage des images n'est pas configuré." },
        { status: 500 }
      );
    }

    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = `phone-web/products/${user.id}`;

    const signature = cloudinary.utils.api_sign_request(
      { timestamp, folder },
      apiSecret
    );

    return NextResponse.json({
      cloudName,
      apiKey,
      timestamp,
      folder,
      signature,
    });
  } catch (error) {
    console.error("Erreur signature Cloudinary :", error);

    return NextResponse.json(
      { error: "Impossible de préparer l'envoi des images." },
      { status: 500 }
    );
  }
}
