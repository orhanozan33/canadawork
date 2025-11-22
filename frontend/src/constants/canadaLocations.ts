export const CANADA_PROVINCES = [
  "Alberta",
  "British Columbia",
  "Manitoba",
  "New Brunswick",
  "Newfoundland and Labrador",
  "Nova Scotia",
  "Ontario",
  "Prince Edward Island",
  "Quebec",
  "Saskatchewan",
] as const;

export const CITIES_BY_PROVINCE: Record<string, string[]> = {
  Alberta: ["Calgary", "Edmonton", "Red Deer", "Lethbridge"],
  "British Columbia": ["Vancouver", "Victoria", "Surrey", "Kelowna"],
  Manitoba: ["Winnipeg", "Brandon", "Steinbach"],
  "New Brunswick": ["Moncton", "Fredericton", "Saint John"],
  "Newfoundland and Labrador": ["St. John's", "Mount Pearl", "Corner Brook"],
  "Nova Scotia": ["Halifax", "Sydney", "Dartmouth"],
  Ontario: ["Toronto", "Ottawa", "Mississauga", "Hamilton", "London"],
  "Prince Edward Island": ["Charlottetown", "Summerside"],
  Quebec: ["Montreal", "Quebec City", "Laval", "Gatineau"],
  Saskatchewan: ["Saskatoon", "Regina", "Prince Albert"],
};


