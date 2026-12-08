import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import SellerProductsManager from "@/components/SellerProductsManager";

export const instant = false;

export default async function SellerProductsPage() {
  await connection();

  const session = await getSession();

  if (!session || session.role !== "SELLER") {
    redirect("/connexion");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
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
    redirect("/connexion");
  }

  return <SellerProductsManager />;
}
