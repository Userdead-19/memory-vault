// Mock AI helper - will be replaced with Vercel AI Gateway / Azure Cognitive Services
import { generateText } from "ai"

export async function generateTags(
  title: string,
  description: string,
  fileType: "image" | "video" | "audio",
): Promise<string[]> {
  try {
    const prompt = `Generate 5 relevant tags for a ${fileType} with title "${title}" and description "${description}". Return only comma-separated tags, no explanations.`

    const { text } = await generateText({
      model: "openai/gpt-4o-mini",
      prompt,
    })

    return text
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .filter((tag) => tag.length > 0)
      .slice(0, 5)
  } catch (error) {
    console.error("[v0] AI tagging error:", error)
    // Fallback tags
    return [fileType, "memory", "personal"]
  }
}

export async function generateSummary(text: string, type: "transcript" | "description"): Promise<string> {
  try {
    const prompt = `Create a brief 1-2 sentence summary of this ${type}: "${text}"`

    const { text: summary } = await generateText({
      model: "openai/gpt-4o-mini",
      prompt,
    })

    return summary
  } catch (error) {
    console.error("[v0] AI summary error:", error)
    return text.substring(0, 150) + "..."
  }
}

export async function generateDescription(fileType: "image" | "video" | "audio", fileName: string): Promise<string> {
  try {
    const prompt = `Generate a brief description for a ${fileType} file named "${fileName}". Keep it under 100 words.`

    const { text } = await generateText({
      model: "openai/gpt-4o-mini",
      prompt,
    })

    return text
  } catch (error) {
    console.error("[v0] AI description error:", error)
    return `A ${fileType} file: ${fileName}`
  }
}
