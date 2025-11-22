import { Router } from "express";
import { z } from "zod";

const geocoderQuerySchema = z.object({
  query: z.string().trim().min(3, "Arama ifadesi en az 3 karakter olmalıdır"),
  limit: z.coerce.number().int().min(1).max(10).default(5),
});

type GeocoderSuggestion = {
  id: string;
  label: string;
  province?: string;
  city?: string;
  neighborhood?: string;
  street?: string;
  postalCode?: string;
  latitude?: number;
  longitude?: number;
};

const GEO_BASE_URL = "https://geocoder.ca/";

async function fetchGeocoder(query: string, limit: number): Promise<GeocoderSuggestion[]> {
  const url = new URL(GEO_BASE_URL);
  url.searchParams.set("locate", query);
  url.searchParams.set("json", "1");
  url.searchParams.set("topmatches", String(limit));
  url.searchParams.set("showpostal", "1");

  const response = await fetch(url.toString(), {
    headers: {
      "User-Agent": "CanadaWork/1.0 (+https://canadawork.example)",
    },
  });

  if (!response.ok) {
    throw new Error(`Geocoder API ${response.status}`);
  }

  const payload = (await response.json()) as any;

  const normalize = (entry: any, index: number): GeocoderSuggestion | null => {
    const standard = entry?.standard ?? entry?.Standard ?? entry;
    if (!standard) return null;

    const streetNumber =
      standard.number ?? standard.stnumber ?? standard.housenumber ?? entry?.stnumber ?? entry?.number ?? "";
    const streetName = standard.street ?? standard.staddress ?? standard.route ?? "";
    const street = [streetNumber, streetName].filter(Boolean).join(" ").trim();

    const city = standard.city ?? standard.town ?? entry?.city ?? null;
    const province = standard.province ?? standard.prov ?? entry?.prov ?? null;
    const postal = standard.postalcode ?? entry?.postal ?? entry?.postalcode ?? null;
    const neighborhood = standard.area ?? standard.neighborhood ?? null;

    const labelParts = [street, city, province, postal].filter(Boolean);

    return {
      id: `${street || city || province || "suggestion"}-${index}`,
      label: labelParts.length ? labelParts.join(", ") : query,
      province: province ?? undefined,
      city: city ?? undefined,
      neighborhood: neighborhood ?? undefined,
      street: street || undefined,
      postalCode: postal ?? undefined,
      latitude: entry?.latt ? Number(entry.latt) : undefined,
      longitude: entry?.longt ? Number(entry.longt) : undefined,
    };
  };

  const suggestions: GeocoderSuggestion[] = [];

  if (Array.isArray(payload?.matches)) {
    payload.matches.forEach((match: any, index: number) => {
      const suggestion = normalize(match, index);
      if (suggestion) suggestions.push(suggestion);
    });
  } else if (payload?.standard) {
    const suggestion = normalize(payload, 0);
    if (suggestion) suggestions.push(suggestion);
  }

  return suggestions.slice(0, limit);
}

export const geocoderRouter = Router();

geocoderRouter.get("/search", async (req, res, next) => {
  try {
    const { query, limit } = geocoderQuerySchema.parse(req.query);
    const suggestions = await fetchGeocoder(query, limit);
    res.json({ suggestions });
  } catch (error) {
    next(error);
  }
});





