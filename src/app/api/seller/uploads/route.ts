import { NextRequest, NextResponse } from "next/server";

import type { UploadApiResponse } from "cloudinary";

import { requireSeller } from "@/lib/auth/seller";
import cloudinaryClient from "@/lib/cloudinary";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

function getAuthStatus(message: string) {
  if (message === "UNAUTHORIZED") return 401;
  if (message === "FORBIDDEN") return 403;
  if (message === "STORE_NOT_FOUND") return 404;
  return 500;
}

export async function POST(request: NextRequest) {
  try {
    const { store } = await requireSeller();

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select an image to upload.",
        },
        { status: 400 },
      );
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          message: "Only JPG, PNG, WEBP and AVIF images are allowed.",
        },
        { status: 400 },
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          message: "Image must be between 1 byte and 5 MB.",
        },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    const uploadResult = await new Promise<UploadApiResponse>(
      (resolve, reject) => {
        const uploadStream = cloudinaryClient.uploader.upload_stream(
          {
            folder: `anibros/stores/${store.id}/products`,
            resource_type: "image",
            allowed_formats: ["jpg", "jpeg", "png", "webp", "avif"],
          },
          (error, result) => {
            if (error) {
              reject(error);
              return;
            }

            if (!result) {
              reject(new Error("Cloudinary returned no upload result."));
              return;
            }

            resolve(result);
          },
        );

        uploadStream.end(buffer);
      },
    );

    return NextResponse.json(
      {
        success: true,
        image: {
          url: uploadResult.secure_url,
          publicId: uploadResult.public_id,
          format: uploadResult.format,
          width: uploadResult.width,
          height: uploadResult.height,
        },
        message: "Image uploaded successfully.",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Seller image upload error:", error);

    const message =
      error instanceof Error ? error.message : "Image upload failed.";

    return NextResponse.json(
      {
        success: false,
        message:
          message === "UNAUTHORIZED" ||
          message === "FORBIDDEN" ||
          message === "STORE_NOT_FOUND"
            ? message
            : "Unable to upload image. Please try again.",
      },
      { status: getAuthStatus(message) },
    );
  }
}
