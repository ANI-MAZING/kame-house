/** Demo content from the supplied scene. Replace these values with your details. */
export const portfolio = {
  name: "Ren Okada",
  subtitle: "Architect · Lisbon",
  accent: "#17806D",
  ink: "#141619",
  paper: "#EEEBE4",
  sheet: "Sheet 01 — A tiny planet",
  coordinates: "38.7223° N   9.1393° W",
  destinations: [
    { key: "about", label: "Studio", building: "House" },
    { key: "work", label: "Projects", building: "Pavilion" },
    { key: "journal", label: "Journal", building: "Archive" },
    { key: "contact", label: "Contact", building: "Observatory" },
  ],
} as const;

export type Destination = (typeof portfolio.destinations)[number]["key"];
