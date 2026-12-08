
"use client";

import { useRef, useState } from "react";
import { ImagePlus, X, LoaderCircle, UploadCloud } from "lucide-react";

export type UploadedProductImage = {
  url: string;
  publicId: string;
};

type Props = {
  value: UploadedProductImage[];
  onChange: (images: UploadedProductImage[]) => void;
  maxImages?: number;
};

type CloudinarySignature = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
};

export default function ProductImageUploader({
  value,
  onChange,
  maxImages = 6,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function uploadImages(files: FileList | null) {
    if (!files || files.length === 0) return;

    setError("");

    const selectedFiles = Array.from(files);
    const remaining = maxImages - value.length;

    if (remaining <= 0) {
      setError(`Tu peux ajouter au maximum ${maxImages} photos.`);
      return;
    }

    if (selectedFiles.length > remaining) {
      setError(`Tu peux encore ajouter ${remaining} photo(s).`);
      return;
    }

    for (const file of selectedFiles) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setError("Formats acceptés : JPG, PNG et WEBP.");
        return;
      }

      if (file.size > 8 * 1024 * 1024) {
        setError("Chaque photo doit faire moins de 8 Mo.");
        return;
      }
    }

    setUploading(true);

    try {
      const uploaded: UploadedProductImage[] = [];

      for (const file of selectedFiles) {
        const signatureResponse = await fetch("/api/uploads/signature", {
          method: "POST",
        });

        const signatureData = await signatureResponse.json();

        if (!signatureResponse.ok) {
          throw new Error(signatureData.error || "Signature refusée.");
        }

        const credentials = signatureData as CloudinarySignature;

        const formData = new FormData();
        formData.append("file", file);
        formData.append("api_key", credentials.apiKey);
        formData.append("timestamp", String(credentials.timestamp));
        formData.append("folder", credentials.folder);
        formData.append("signature", credentials.signature);

        const uploadResponse = await fetch(
          `https://api.cloudinary.com/v1_1/${credentials.cloudName}/image/upload`,
          {
            method: "POST",
            body: formData,
          }
        );

        const result = await uploadResponse.json();

        if (!uploadResponse.ok) {
          throw new Error(
            result.error?.message || "Une photo n'a pas pu être envoyée."
          );
        }

        uploaded.push({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }

      onChange([...value, ...uploaded]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue pendant l'envoi."
      );
    } finally {
      setUploading(false);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  function removeImage(index: number) {
    onChange(value.filter((_, imageIndex) => imageIndex !== index));
  }

  return (
    <div className="space-y-4">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={(event) => uploadImages(event.target.files)}
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {value.map((image, index) => (
          <div
            key={image.publicId}
            className="group relative aspect-square overflow-hidden rounded-xl border border-white/10 bg-[#111]"
          >
            <img
              src={image.url}
              alt={`Photo du produit ${index + 1}`}
              className="h-full w-full object-cover"
            />

            <button
              type="button"
              onClick={() => removeImage(index)}
              aria-label={`Retirer la photo ${index + 1}`}
              className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/80 text-white transition-colors hover:bg-red-600"
            >
              <X size={16} />
            </button>

            {index === 0 && (
              <span className="absolute bottom-2 left-2 rounded-full bg-[#8052ff] px-3 py-1 text-[10px] text-white">
                Photo principale
              </span>
            )}
          </div>
        ))}

        {value.length < maxImages && (
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="flex aspect-square flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-white/25 bg-white/[0.02] text-[#aaa] transition-colors hover:border-[#8052ff] hover:text-white disabled:opacity-50"
          >
            {uploading ? (
              <LoaderCircle size={25} className="animate-spin text-[#8052ff]" />
            ) : (
              <ImagePlus size={27} className="text-[#8052ff]" />
            )}

            <span className="px-2 text-center text-xs">
              {uploading ? "Envoi en cours..." : "Ajouter une photo"}
            </span>
          </button>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-[#888]">
        <span>
          {value.length}/{maxImages} photos
        </span>
        <span>JPG, PNG ou WEBP · 8 Mo maximum</span>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}

      {uploading && (
        <p className="flex items-center gap-2 text-xs text-[#bdbdbd]">
          <UploadCloud size={15} className="text-[#8052ff]" />
          Envoi sécurisé vers Cloudinary...
        </p>
      )}
    </div>
  );
}
