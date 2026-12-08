
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, LoaderCircle, X } from "lucide-react";

type Category = {
  id: string;
  name: string;
};

type UploadedImage = {
  url: string;
  publicId: string;
  altText: string;
};

type CloudinarySignature = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
  params: Record<string, string | number | boolean>;
};

const conditions = [
  { value: "NEW", label: "Neuf" },
  { value: "LIKE_NEW", label: "Comme neuf" },
  { value: "GOOD", label: "Bon état" },
  { value: "FAIR", label: "État acceptable" },
  { value: "REFURBISHED", label: "Reconditionné" },
];

export default function ProductForm({
  categories,
}: {
  categories: Category[];
}) {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [storage, setStorage] = useState("");
  const [color, setColor] = useState("");
  const [batteryHealth, setBatteryHealth] = useState("");
  const [condition, setCondition] = useState("GOOD");
  const [price, setPrice] = useState("");
  const [status, setStatus] = useState("DRAFT");
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const previews = useMemo(
    () => files.map((file) => URL.createObjectURL(file)),
    [files]
  );

  useEffect(() => {
    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previews]);

  function handleFiles(selectedFiles: FileList | null) {
    if (!selectedFiles) return;

    const newFiles = Array.from(selectedFiles);
    const combined = [...files, ...newFiles];

    if (combined.length > 6) {
      setError("Tu peux ajouter au maximum 6 photos.");
      return;
    }

    const validTypes = ["image/jpeg", "image/png", "image/webp"];

    if (
      newFiles.some(
        (file) =>
          !validTypes.includes(file.type) ||
          file.size > 8 * 1024 * 1024
      )
    ) {
      setError("Utilise des images JPG, PNG ou WEBP de 8 Mo maximum.");
      return;
    }

    setError("");
    setFiles(combined);
  }

  function removeFile(index: number) {
    setFiles((current) => current.filter((_, i) => i !== index));
  }

  async function uploadImage(
    file: File,
    signatureData: CloudinarySignature
  ): Promise<UploadedImage> {
    const formData = new FormData();

    formData.append("file", file);
    formData.append("api_key", signatureData.apiKey);
    formData.append("signature", signatureData.signature);

    for (const [key, value] of Object.entries(signatureData.params)) {
      formData.append(key, String(value));
    }

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/image/upload`,
      {
        method: "POST",
        body: formData,
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error?.message || "Une photo n'a pas pu être envoyée."
      );
    }

    return {
      url: result.secure_url,
      publicId: result.public_id,
      altText: file.name,
    };
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!files.length) {
      setError("Ajoute au moins une photo du produit.");
      return;
    }

    if (!categoryId) {
      setError("Sélectionne une catégorie.");
      return;
    }

    if (Number(price) <= 0 || !Number.isSafeInteger(Number(price))) {
      setError("Saisis un prix valide en FCFA.");
      return;
    }

    setLoading(true);

    try {
      const signatureResponse = await fetch(
        "/api/cloudinary/signature",
        { method: "POST" }
      );

      const signatureData = await signatureResponse.json();

      if (!signatureResponse.ok) {
        throw new Error(
          signatureData.error || "Impossible de préparer les photos."
        );
      }

      const uploadedImages: UploadedImage[] = [];

      for (const file of files) {
        const uploaded = await uploadImage(file, signatureData);
        uploadedImages.push(uploaded);
      }

      const productResponse = await fetch("/api/vendeur/produits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          categoryId,
          description,
          brand,
          model,
          storage,
          color,
          batteryHealth:
            batteryHealth.trim() === "" ? null : Number(batteryHealth),
          condition,
          price: Number(price),
          status,
          images: uploadedImages,
        }),
      });

      const productData = await productResponse.json();

      if (!productResponse.ok) {
        throw new Error(
          productData.error || "Impossible d'enregistrer le produit."
        );
      }

      setSuccess("Ton produit a été enregistré avec succès.");

      router.push("/vendeur/produits");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Une erreur inattendue est survenue."
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full border-b border-white/20 bg-transparent py-3 text-base text-white outline-none transition-colors placeholder:text-[#666] focus:border-[#8052ff]";

  const labelClass =
    "mb-2 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#999]";

  return (
    <form onSubmit={handleSubmit} className="space-y-10">
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <label className={labelClass}>Nom du produit *</label>
          <input
            className={inputClass}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex : iPhone 13 Pro Max"
            required
            maxLength={120}
          />
        </div>

        <div>
          <label className={labelClass}>Catégorie *</label>
          <select
            className={inputClass}
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            required
          >
            <option value="" className="bg-black">Choisir une catégorie</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id} className="bg-black">
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>Marque</label>
          <input
            className={inputClass}
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="Apple, Samsung, Tecno..."
          />
        </div>

        <div>
          <label className={labelClass}>Modèle</label>
          <input
            className={inputClass}
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder="Ex : 13 Pro Max"
          />
        </div>

        <div>
          <label className={labelClass}>Stockage</label>
          <input
            className={inputClass}
            value={storage}
            onChange={(e) => setStorage(e.target.value)}
            placeholder="Ex : 256 Go"
          />
        </div>

        <div>
          <label className={labelClass}>Couleur</label>
          <input
            className={inputClass}
            value={color}
            onChange={(e) => setColor(e.target.value)}
            placeholder="Ex : Noir, argent..."
          />
        </div>

        <div>
          <label className={labelClass}>Santé de batterie (%)</label>
          <input
            className={inputClass}
            type="number"
            min="0"
            max="100"
            value={batteryHealth}
            onChange={(e) => setBatteryHealth(e.target.value)}
            placeholder="Ex : 87"
          />
        </div>

        <div>
          <label className={labelClass}>État du produit *</label>
          <select
            className={inputClass}
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
          >
            {conditions.map((item) => (
              <option
                key={item.value}
                value={item.value}
                className="bg-black"
              >
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>Prix de vente (FCFA) *</label>
          <input
            className={inputClass}
            type="number"
            min="1"
            step="1"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Ex : 250000"
            required
          />
        </div>

        <div>
          <label className={labelClass}>Visibilité</label>
          <select
            className={inputClass}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="DRAFT" className="bg-black">Enregistrer comme brouillon</option>
            <option value="PUBLISHED" className="bg-black">Publier immédiatement</option>
          </select>
        </div>
      </div>

      <div>
        <label className={labelClass}>Description du produit</label>
        <textarea
          className={`${inputClass} min-h-28 resize-y`}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Présente les caractéristiques et les détails du produit..."
          maxLength={5000}
        />
      </div>

      <div>
        <label className={labelClass}>Photos du produit * · 6 maximum</label>

        <label className="flex min-h-36 cursor-pointer flex-col items-center justify-center border border-dashed border-white/25 px-5 py-7 text-center transition-colors hover:border-[#8052ff]">
          <ImagePlus size={28} className="mb-3 text-[#8052ff]" />
          <span className="text-sm text-white">Ajouter des photos</span>
          <span className="mt-2 text-xs text-[#888]">
            JPG, PNG ou WEBP · 8 Mo maximum par photo
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="sr-only"
            onChange={(e) => {
              handleFiles(e.target.files);
              e.currentTarget.value = "";
            }}
          />
        </label>

        {previews.length > 0 && (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {previews.map((preview, index) => (
              <div key={preview} className="relative">
                <img
                  src={preview}
                  alt={`Aperçu ${index + 1}`}
                  className="aspect-square w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  aria-label={`Supprimer la photo ${index + 1}`}
                  className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/80 text-white"
                >
                  <X size={16} />
                </button>
                {index === 0 && (
                  <span className="absolute bottom-2 left-2 bg-[#8052ff] px-2 py-1 text-[10px] text-white">
                    Photo principale
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-400">{error}</p>
      )}

      {success && (
        <p role="status" className="text-sm text-emerald-400">{success}</p>
      )}

      <button
        type="submit"
        disabled={loading || categories.length === 0}
        className="inline-flex min-h-[52px] w-full items-center justify-center gap-3 rounded-full bg-[#8052ff] px-8 text-sm font-medium text-white transition-colors hover:bg-[#6940e8] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
      >
        {loading ? (
          <>
            <LoaderCircle size={18} className="animate-spin" />
            Envoi des photos et enregistrement...
          </>
        ) : (
          "Enregistrer le produit"
        )}
      </button>
    </form>
  );
}
