import { put, del, head } from "@vercel/blob"

export async function uploadToBlob(filename: string, file: Buffer | Blob, contentType: string) {
  try {
    const blob = await put(filename, file, {
      contentType,
      access: "public",
    })
    return blob
  } catch (error) {
    console.error("[v0] Blob upload error:", error)
    throw new Error("Failed to upload file to blob storage")
  }
}

export async function deleteFromBlob(url: string) {
  try {
    await del(url)
  } catch (error) {
    console.error("[v0] Blob delete error:", error)
    throw new Error("Failed to delete file from blob storage")
  }
}

export async function getBlobMetadata(url: string) {
  try {
    const metadata = await head(url)
    return metadata
  } catch (error) {
    console.error("[v0] Blob metadata error:", error)
    return null
  }
}
