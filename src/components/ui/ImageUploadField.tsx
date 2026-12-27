"use client";

import { useUploadMutation } from "@/features/upload/uploadApi";
import { getApiErrorMessage } from "@/utils/apiError";
import { Image as ImageIcon, Loader2, Upload } from "lucide-react";
import { useEffect, useRef } from "react";
import toast from "react-hot-toast";

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  onUploadingChange?: (uploading: boolean) => void;
}

export default function ImageUploadField({
  label,
  value,
  onChange,
  onUploadingChange,
}: ImageUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadImage, { isLoading: isUploading }] = useUploadMutation();

  useEffect(() => {
    onUploadingChange?.(isUploading);
  }, [isUploading, onUploadingChange]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await uploadImage(formData).unwrap();
      const uploadedUrl = res?.data?.images?.[0] || res?.data?.url || res?.images?.[0];

      if (uploadedUrl) {
        onChange(uploadedUrl);
        toast.success("Image uploaded successfully!");
      } else {
        toast.error("Could not retrieve image URL from server.");
      }
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to upload image."));
    }
  };

  return (
    <div>
      <label className="text-xs font-semibold text-[#2B2927] mb-1.5 block">{label}</label>
      <div className="flex items-center gap-4">
        <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-[#FAF8F4] border border-gray-200 flex items-center justify-center shrink-0">
          {value ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={value} alt="Preview" className="w-full h-full object-cover" />
          ) : (
            <ImageIcon className="w-6 h-6 text-neutral-400" />
          )}
          {isUploading && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <Loader2 className="w-4 h-4 animate-spin text-white" />
            </div>
          )}
        </div>

        <div className="space-y-1.5 w-full">
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={handleFileChange}
          />
          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center w-full gap-2 text-xs font-medium text-[#1E1E1E] bg-[#FAF8F4] hover:bg-neutral-100 border border-gray-200 px-3.5 py-2 rounded-lg transition-all cursor-pointer disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5 text-[#AC6135]" />
            {isUploading ? "Uploading..." : "Upload Image File"}
          </button>
          <p className="text-[11px] text-neutral-400">Supports JPG, PNG, WEBP.</p>
        </div>
      </div>
    </div>
  );
}
