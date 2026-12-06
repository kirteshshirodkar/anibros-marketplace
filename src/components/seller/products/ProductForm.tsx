"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  X,
  Plus,
  Trash2,
  ImagePlus,
  Package,
  Layers,
  Loader2,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

import type {
  SellerCategory,
  SellerProduct,
  SellerProductStatus,
} from "@/types/seller-product";

interface ProductImageInput {
  url: string;
  publicId: string | null;
  alt: string;
}
interface ProductVariantInput {
  name: string;
  value: string;
  price: string;
  stock: number;
}

export interface ProductFormData {
  name: string;
  description: string;
  price: string;
  stock: number;
  categoryId: string;
  status: SellerProductStatus;
  images: {
    publicId: string | null;
    url: string;
    alt?: string | null;
  }[];
  variants: {
    name: string;
    value: string;
    price?: string | null;
    stock: number;
  }[];
}

interface ProductFormProps {
  categories: SellerCategory[];
  product?: SellerProduct | null;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (data: ProductFormData) => Promise<void>;
}

const emptyForm = {
  name: "",
  description: "",
  price: "",
  stock: 0,
  categoryId: "",
  status: "ACTIVE" as SellerProductStatus,
};

export default function ProductForm({
  categories,
  product,
  isSaving,
  onClose,
  onSubmit,
}: ProductFormProps) {
  const isEditing = Boolean(product);

  const [form, setForm] = useState(emptyForm);
  const [images, setImages] = useState<ProductImageInput[]>([]);
  const [variants, setVariants] = useState<ProductVariantInput[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  // Populate the form when editing an existing product.
  useEffect(() => {
    if (product) {
      setForm({
        name: product.name,
        description: product.description,
        price: product.price,
        stock: product.stock,
        categoryId: product.category.id,
        status: product.status,
      });

      setImages(
        product.images.map((image) => ({
          url: image.url,
          publicId: image.publicId ?? null,
          alt: image.alt ?? "",
        })),
      );

      setVariants(
        product.variants.map((variant) => ({
          name: variant.name,
          value: variant.value,
          price: variant.price ?? "",
          stock: variant.stock,
        })),
      );
    } else {
      setForm(emptyForm);
      setImages([]);
      setVariants([]);
    }

    setErrors({});
    setSubmitError("");
  }, [product]);

  function updateField<K extends keyof typeof emptyForm>(
    field: K,
    value: (typeof emptyForm)[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: "",
    }));
  }

  // Image handlers
  async function handleImageUpload(files: FileList | null) {
    if (!files || files.length === 0) return;

    setUploadError("");

    const selectedFiles = Array.from(files);

    if (images.length + selectedFiles.length > 10) {
      setUploadError("You can upload a maximum of 10 product images.");
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
    ];

    setIsUploading(true);

    try {
      for (const file of selectedFiles) {
        if (!allowedTypes.includes(file.type)) {
          throw new Error(
            `${file.name}: Only JPG, PNG, WEBP and AVIF images are allowed.`,
          );
        }

        if (file.size > 5 * 1024 * 1024) {
          throw new Error(`${file.name}: Image size cannot exceed 5 MB.`);
        }

        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch("/api/seller/uploads", {
          method: "POST",
          body: formData,
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Image upload failed.");
        }

        setImages((previous) => [
          ...previous,
          {
            url: result.image.url,
            publicId: result.image.publicId,
            alt: "",
          },
        ]);
      }
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : "Unable to upload images.",
      );
    } finally {
      setIsUploading(false);
    }
  }

  function updateImageAlt(index: number, value: string) {
    setImages((previous) =>
      previous.map((image, i) =>
        i === index ? { ...image, alt: value } : image,
      ),
    );
  }

  function removeImage(index: number) {
    setImages((previous) => previous.filter((_, i) => i !== index));
  }

  function moveImage(index: number, direction: "up" | "down") {
    setImages((previous) => {
      const newImages = [...previous];

      const newIndex = direction === "up" ? index - 1 : index + 1;

      if (newIndex < 0 || newIndex >= newImages.length) {
        return previous;
      }

      [newImages[index], newImages[newIndex]] = [
        newImages[newIndex],
        newImages[index],
      ];

      return newImages;
    });
  }

  function setMainImage(index: number) {
    if (index === 0) return;

    setImages((previous) => {
      const newImages = [...previous];
      const [selectedImage] = newImages.splice(index, 1);

      newImages.unshift(selectedImage);

      return newImages;
    });
  }

  // Variant handlers
  function addVariant() {
    setVariants((previous) => [
      ...previous,
      {
        name: "",
        value: "",
        price: "",
        stock: 0,
      },
    ]);
  }

  function updateVariant(
    index: number,
    field: keyof ProductVariantInput,
    value: string | number,
  ) {
    setVariants((previous) =>
      previous.map((variant, i) =>
        i === index ? { ...variant, [field]: value } : variant,
      ),
    );
  }

  function removeVariant(index: number) {
    setVariants((previous) => previous.filter((_, i) => i !== index));
  }

  function validateForm() {
    const newErrors: Record<string, string> = {};

    if (form.name.trim().length < 3) {
      newErrors.name = "Product name must contain at least 3 characters.";
    }

    if (form.description.trim().length < 10) {
      newErrors.description =
        "Description must contain at least 10 characters.";
    }

    const price = Number(form.price);

    if (!form.price || !Number.isFinite(price) || price <= 0) {
      newErrors.price = "Enter a valid price greater than zero.";
    } else if (!/^\d+(\.\d{1,2})?$/.test(form.price)) {
      newErrors.price = "Price can have a maximum of 2 decimal places.";
    }

    if (!Number.isInteger(form.stock) || form.stock < 0) {
      newErrors.stock = "Stock must be a non-negative whole number.";
    }

    if (!form.categoryId) {
      newErrors.categoryId = "Please select a category.";
    }
    if (images.length > 10) {
      newErrors.images = "You can upload a maximum of 10 images.";
    }

    images.forEach((image, index) => {
      if (!image.url.trim()) {
        newErrors[`image-${index}`] = "Image URL is required.";
        return;
      }

      try {
        const url = new URL(image.url);
        if (!["http:", "https:"].includes(url.protocol)) {
          newErrors[`image-${index}`] = "Enter a valid HTTP or HTTPS URL.";
        }
      } catch {
        newErrors[`image-${index}`] = "Enter a valid image URL.";
      }
    });

    variants.forEach((variant, index) => {
      if (!variant.name.trim()) {
        newErrors[`variant-name-${index}`] = "Variant name is required.";
      }

      if (!variant.value.trim()) {
        newErrors[`variant-value-${index}`] = "Variant value is required.";
      }

      if (
        variant.price.trim() &&
        (!/^\d+(\.\d{1,2})?$/.test(variant.price) || Number(variant.price) <= 0)
      ) {
        newErrors[`variant-price-${index}`] = "Enter a valid variant price.";
      }

      if (!Number.isInteger(variant.stock) || variant.stock < 0) {
        newErrors[`variant-stock-${index}`] =
          "Stock must be a non-negative whole number.";
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");

    if (isUploading) {
      setSubmitError("Please wait until image uploads finish.");
      return;
    }

    if (!validateForm()) return;

    const payload: ProductFormData = {
      ...form,
      name: form.name.trim(),
      description: form.description.trim(),

      images: images.map((image) => ({
        url: image.url,
        publicId: image.publicId,
        alt: image.alt.trim() || null,
      })),

      variants: variants.map((variant) => ({
        name: variant.name.trim(),
        value: variant.value.trim(),
        price: variant.price.trim() || null,
        stock: variant.stock,
      })),
    };

    try {
      await onSubmit(payload);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Unable to save product. Please try again.",
      );
    }
  }

  const inputClass =
    "w-full rounded-xl border border-[#DCD8CE] bg-[#F3F0E8] px-4 py-3 text-sm text-[#292923] outline-none transition focus:border-[#B69A70] focus:ring-2 focus:ring-[#B69A70]/20";

  const labelClass = "mb-2 block text-sm font-medium text-[#49483F]";

  const errorClass = "mt-1 text-xs text-red-600";

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSaving) {
          onClose();
        }
      }}
    >
      <div className="my-auto w-full max-w-3xl overflow-hidden rounded-3xl border border-white/50 bg-[#F3F0E8] shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#DCD8CE] bg-[#F3F0E8] px-5 py-5 sm:px-8">
          <div>
            <h2 className="text-xl font-semibold text-[#292923]">
              {isEditing ? "Edit Product" : "Add New Product"}
            </h2>
            <p className="mt-1 text-sm text-[#858174]">
              {isEditing
                ? "Update your product information."
                : "Add a new product to your store."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="rounded-full p-2 text-[#777467] transition hover:bg-[#E5E1D8] hover:text-[#292923] disabled:opacity-50"
            aria-label="Close product form"
          >
            <X size={21} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-8 px-5 py-6 sm:px-8">
            {/* Basic information */}
            <section>
              <div className="mb-5 flex items-center gap-2">
                <Package size={19} className="text-[#B69A70]" />
                <h3 className="font-semibold text-[#292923]">
                  Basic Information
                </h3>
              </div>

              <div className="space-y-5">
                <div>
                  <label className={labelClass}>Product Name *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="Enter product name"
                    maxLength={150}
                    className={inputClass}
                  />
                  {errors.name && <p className={errorClass}>{errors.name}</p>}
                </div>

                <div>
                  <label className={labelClass}>Description *</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    placeholder="Describe your product..."
                    rows={5}
                    maxLength={5000}
                    className={`${inputClass} resize-y`}
                  />
                  <p className="mt-1 text-right text-xs text-[#999487]">
                    {form.description.length}/5000
                  </p>
                  {errors.description && (
                    <p className={errorClass}>{errors.description}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Price (₹) *</label>
                    <input
                      type="number"
                      value={form.price}
                      onChange={(e) => updateField("price", e.target.value)}
                      placeholder="0.00"
                      min="0.01"
                      step="0.01"
                      className={inputClass}
                    />
                    {errors.price && (
                      <p className={errorClass}>{errors.price}</p>
                    )}
                  </div>

                  <div>
                    <label className={labelClass}>Available Stock *</label>
                    <input
                      type="number"
                      value={form.stock}
                      onChange={(e) =>
                        updateField(
                          "stock",
                          e.target.value === "" ? 0 : Number(e.target.value),
                        )
                      }
                      min="0"
                      step="1"
                      className={inputClass}
                    />
                    {errors.stock && (
                      <p className={errorClass}>{errors.stock}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Category *</label>
                    <select
                      value={form.categoryId}
                      onChange={(e) =>
                        updateField("categoryId", e.target.value)
                      }
                      className={inputClass}
                    >
                      <option value="">Select category</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                    {errors.categoryId && (
                      <p className={errorClass}>{errors.categoryId}</p>
                    )}
                  </div>

                  <div>
                    <label className={labelClass}>Product Status</label>
                    <select
                      value={form.status}
                      onChange={(e) =>
                        updateField(
                          "status",
                          e.target.value as SellerProductStatus,
                        )
                      }
                      className={inputClass}
                    >
                      <option value="ACTIVE">Active</option>
                      <option value="ON_HOLD">On Hold</option>
                      <option value="ARCHIVED">Archived</option>
                    </select>
                  </div>
                </div>
              </div>
            </section>

            {/* Product images */}
            <section className="border-t border-[#DCD8CE] pt-7">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <ImagePlus size={19} className="text-[#B69A70]" />

                  <div>
                    <h3 className="font-semibold text-[#292923]">
                      Product Images
                    </h3>

                    <p className="text-xs text-[#858174]">
                      Upload up to 10 images. Maximum 5 MB per image.
                    </p>
                  </div>
                </div>

                <label
                  className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#E5E1D8] px-3 py-2 text-sm font-medium text-[#62543E] transition hover:bg-[#DDD7CA] ${
                    isUploading || images.length >= 10
                      ? "cursor-not-allowed opacity-50"
                      : ""
                  }`}
                >
                  {isUploading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Plus size={16} />
                  )}

                  {isUploading ? "Uploading..." : "Upload Images"}

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    multiple
                    disabled={isUploading || images.length >= 10 || isSaving}
                    className="hidden"
                    onChange={(event) => {
                      void handleImageUpload(event.target.files);
                      event.target.value = "";
                    }}
                  />
                </label>
              </div>

              {uploadError && (
                <div
                  role="alert"
                  className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {uploadError}
                </div>
              )}

              {images.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#CFC9BC] px-4 py-10 text-center">
                  <ImagePlus
                    size={30}
                    className="mx-auto mb-2 text-[#B69A70]"
                  />

                  <p className="text-sm text-[#858174]">
                    No product images uploaded yet.
                  </p>

                  <p className="mt-1 text-xs text-[#999487]">
                    Select JPG, PNG, WEBP or AVIF files.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {images.map((image, index) => (
                    <div
                      key={`${image.publicId ?? image.url}-${index}`}
                      className={`overflow-hidden rounded-2xl border bg-[#EAE7DF] ${
                        index === 0
                          ? "border-[#B69A70] ring-2 ring-[#B69A70]/20"
                          : "border-[#DCD8CE]"
                      }`}
                    >
                      {/* Image preview */}
                      <div className="relative aspect-square bg-white">
                        <img
                          src={image.url}
                          alt={image.alt || `Product image ${index + 1}`}
                          className="h-full w-full object-cover"
                        />

                        {index === 0 && (
                          <span className="absolute left-2 top-2 rounded-lg bg-[#292923] px-2.5 py-1 text-xs font-semibold text-white shadow">
                            Main image
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          disabled={isSaving || isUploading}
                          className="absolute right-2 top-2 rounded-lg bg-white/90 p-2 text-red-500 shadow transition hover:bg-white disabled:opacity-50"
                          aria-label={`Remove image ${index + 1}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      <div className="space-y-3 p-3">
                        <p className="text-xs font-medium text-[#49483F]">
                          Image {index + 1}
                        </p>

                        {/* Main image and ordering controls */}
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => moveImage(index, "up")}
                            disabled={index === 0 || isSaving || isUploading}
                            className="flex flex-1 items-center justify-center rounded-lg border border-[#DCD8CE] bg-[#F3F0E8] py-2 text-[#62543E] transition hover:bg-[#DDD7CA] disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label={`Move image ${index + 1} left`}
                          >
                            <ArrowUp size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() => moveImage(index, "down")}
                            disabled={
                              index === images.length - 1 ||
                              isSaving ||
                              isUploading
                            }
                            className="flex flex-1 items-center justify-center rounded-lg border border-[#DCD8CE] bg-[#F3F0E8] py-2 text-[#62543E] transition hover:bg-[#DDD7CA] disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label={`Move image ${index + 1} right`}
                          >
                            <ArrowDown size={15} />
                          </button>
                        </div>

                        {index !== 0 && (
                          <button
                            type="button"
                            onClick={() => setMainImage(index)}
                            disabled={isSaving || isUploading}
                            className="w-full rounded-lg bg-[#292923] px-2 py-2 text-xs font-medium text-white transition hover:bg-[#454439] disabled:opacity-50"
                          >
                            Set as main image
                          </button>
                        )}

                        {/* Alt text */}
                        <input
                          type="text"
                          value={image.alt}
                          onChange={(event) =>
                            updateImageAlt(index, event.target.value)
                          }
                          placeholder="Image description (optional)"
                          maxLength={200}
                          disabled={isSaving || isUploading}
                          className="w-full rounded-lg border border-[#DCD8CE] bg-[#F3F0E8] px-3 py-2 text-xs text-[#292923] outline-none focus:border-[#B69A70]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <p className="mt-3 text-right text-xs text-[#858174]">
                {images.length}/10 images
              </p>
            </section>

            {/* Product variants */}
            <section className="border-t border-[#DCD8CE] pt-7">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Layers size={19} className="text-[#B69A70]" />
                  <div>
                    <h3 className="font-semibold text-[#292923]">
                      Product Variants
                    </h3>
                    <p className="text-xs text-[#858174]">
                      Add sizes, colors or other variations.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={addVariant}
                  className="flex shrink-0 items-center gap-1.5 rounded-xl bg-[#E5E1D8] px-3 py-2 text-sm font-medium text-[#62543E] transition hover:bg-[#DDD7CA]"
                >
                  <Plus size={16} />
                  Add Variant
                </button>
              </div>

              {variants.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#CFC9BC] px-4 py-8 text-center">
                  <Layers size={28} className="mx-auto mb-2 text-[#B69A70]" />
                  <p className="text-sm text-[#858174]">
                    No variants added. This product will use its main price and
                    stock.
                  </p>
                  <button
                    type="button"
                    onClick={addVariant}
                    className="mt-2 text-sm font-medium text-[#9B8058] hover:underline"
                  >
                    Add a variant
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {variants.map((variant, index) => (
                    <div
                      key={index}
                      className="rounded-2xl border border-[#DCD8CE] bg-[#EAE7DF] p-4"
                    >
                      <div className="mb-4 flex items-center justify-between">
                        <span className="text-sm font-medium text-[#49483F]">
                          Variant {index + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeVariant(index)}
                          className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                          aria-label={`Remove variant ${index + 1}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className={labelClass}>Variant Name *</label>
                          <input
                            type="text"
                            value={variant.name}
                            onChange={(e) =>
                              updateVariant(index, "name", e.target.value)
                            }
                            placeholder="e.g. Size"
                            className={inputClass}
                          />
                          {errors[`variant-name-${index}`] && (
                            <p className={errorClass}>
                              {errors[`variant-name-${index}`]}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className={labelClass}>Variant Value *</label>
                          <input
                            type="text"
                            value={variant.value}
                            onChange={(e) =>
                              updateVariant(index, "value", e.target.value)
                            }
                            placeholder="e.g. Large"
                            className={inputClass}
                          />
                          {errors[`variant-value-${index}`] && (
                            <p className={errorClass}>
                              {errors[`variant-value-${index}`]}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className={labelClass}>
                            Additional Price (₹)
                          </label>
                          <input
                            type="number"
                            value={variant.price}
                            onChange={(e) =>
                              updateVariant(index, "price", e.target.value)
                            }
                            placeholder="Leave empty for no override"
                            min="0.01"
                            step="0.01"
                            className={inputClass}
                          />
                          {errors[`variant-price-${index}`] && (
                            <p className={errorClass}>
                              {errors[`variant-price-${index}`]}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className={labelClass}>Variant Stock</label>
                          <input
                            type="number"
                            value={variant.stock}
                            onChange={(e) =>
                              updateVariant(
                                index,
                                "stock",
                                e.target.value === ""
                                  ? 0
                                  : Number(e.target.value),
                              )
                            }
                            min="0"
                            step="1"
                            className={inputClass}
                          />
                          {errors[`variant-stock-${index}`] && (
                            <p className={errorClass}>
                              {errors[`variant-stock-${index}`]}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {submitError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {submitError}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 flex flex-col-reverse gap-3 border-t border-[#DCD8CE] bg-[#F3F0E8] px-5 py-5 sm:flex-row sm:justify-end sm:px-8">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-xl border border-[#D1CCBF] px-5 py-3 text-sm font-medium text-[#625F55] transition hover:bg-[#EAE7DF] disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving || isUploading || categories.length === 0}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#292923] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#454439] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Plus size={17} />
                  {isEditing ? "Save Changes" : "Create Product"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
