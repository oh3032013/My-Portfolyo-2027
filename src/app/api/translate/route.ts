import { Type, type Schema } from "@google/genai";
import { NextResponse } from "next/server";
import { z } from "zod";

import { getAdminContext } from "@/lib/admin";
import { getGeminiClient } from "@/lib/gemini";
import { localeMeta, locales, type Locale } from "@/types";

export const runtime = "nodejs";

const fieldValueSchema = z.union([
  z.string().max(10000),
  z.array(z.string().max(10000)).max(25),
]);

const translateRequestSchema = z.object({
  sourceLocale: z.enum(locales),
  targetLocales: z.array(z.enum(locales)).min(1).max(locales.length),
  fields: z.record(z.string().min(1).max(40), fieldValueSchema),
  context: z.string().trim().max(300).optional(),
});

function buildLocaleObjectSchema(
  fields: Record<string, string | string[]>,
): Schema {
  const properties: Record<string, Schema> = {};
  const required: string[] = [];

  for (const [key, value] of Object.entries(fields)) {
    required.push(key);
    if (Array.isArray(value)) {
      properties[key] = {
        type: Type.ARRAY,
        items: { type: Type.STRING },
      };
    } else {
      properties[key] = { type: Type.STRING };
    }
  }

  return {
    type: Type.OBJECT,
    properties,
    required,
  };
}

export async function POST(request: Request) {
  const { user, isAdmin } = await getAdminContext();

  if (!user || !isAdmin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const ai = getGeminiClient();
  if (!ai) {
    return NextResponse.json(
      {
        error: "not_configured",
        message:
          "GEMINI_API_KEY is not configured. Add it in Settings > Secrets to enable AI translation.",
      },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = translateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid translation payload.", issues: parsed.error.issues },
      { status: 422 },
    );
  }

  const { sourceLocale, targetLocales, fields, context } = parsed.data;
  const destinations = targetLocales.filter((loc) => loc !== sourceLocale);

  if (destinations.length === 0) {
    return NextResponse.json({ translations: {} });
  }

  const hasContent = Object.values(fields).some((value) =>
    Array.isArray(value)
      ? value.some((item) => item.trim().length > 0)
      : value.trim().length > 0,
  );

  if (!hasContent) {
    return NextResponse.json(
      { error: "Enter source text before translating." },
      { status: 400 },
    );
  }

  const localeSchema = buildLocaleObjectSchema(fields);
  const rootProperties: Record<string, Schema> = {};
  for (const locale of destinations) {
    rootProperties[locale] = localeSchema;
  }

  const targetGuide = destinations
    .map(
      (loc) =>
        `- "${loc}": ${localeMeta[loc].english} (${localeMeta[loc].native})`,
    )
    .join("\n");

  const prompt = [
    `Translate the portfolio content below from ${localeMeta[sourceLocale].english} (${sourceLocale}) into these target languages:`,
    targetGuide,
    context ? `Context: ${context}` : null,
    "",
    "Rules:",
    "- Keep technical names, frameworks, brands, and URLs untouched unless normally localized.",
    "- Match the concise, editorial, natural tone of a software engineer and product maker's portfolio.",
    "- Preserve the exact JSON structure, field names, and array lengths (e.g., paragraph arrays must have the same number of elements).",
    "- Return empty strings for any source field that is empty.",
    "",
    "Source JSON:",
    JSON.stringify(fields, null, 2),
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        systemInstruction:
          "You are a senior multilingual editorial translator for a software developer and digital maker's portfolio. Produce idiomatic, natural translations rather than literal machine phrasing.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: rootProperties,
          required: destinations,
        },
      },
    });

    const raw = (response.text ?? "{}").trim();
    const translations = JSON.parse(raw) as Partial<
      Record<Locale, Record<string, string | string[]>>
    >;

    return NextResponse.json({ translations });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Translation request failed.";
    console.error("[api/translate]", message);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
