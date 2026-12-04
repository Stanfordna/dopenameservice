const geminiApiBaseUrl = 'https://generativelanguage.googleapis.com/v1beta/models'
const geminiModel = 'gemini-3.5-flash-lite'

type GeminiResponse = {
  candidates?: Array<{
    finishReason?: string
    content?: {
      parts?: Array<{ text?: string }>
    }
  }>
}

/** Request JSON from Gemini without exposing the API key to browser code. */
export async function generateGeminiJson<T>(
  apiKey: string,
  prompt: string,
  responseSchema: Record<string, unknown>,
): Promise<T> {
  const response = await fetch(`${geminiApiBaseUrl}/${geminiModel}:generateContent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema,
      },
    }),
    signal: AbortSignal.timeout(30_000),
  })

  if (!response.ok) {
    throw new Error(`Gemini request returned HTTP ${response.status}`)
  }

  const result = await response.json() as GeminiResponse
  const candidate = result.candidates?.[0]
  if (candidate?.finishReason === 'MAX_TOKENS') {
    throw new Error('Gemini reached the output token limit before completing its JSON response')
  }
  const generatedText = candidate?.content?.parts
    ?.map((part) => part.text ?? '')
    .join('')

  if (!generatedText) {
    throw new Error('Gemini returned no generated text')
  }

  try {
    return JSON.parse(generatedText) as T
  } catch {
    throw new Error('Gemini returned invalid JSON')
  }
}
