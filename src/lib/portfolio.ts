/** Identity and destinations from the supplied Dragon Ball globe. */
export const portfolio = {
  name: "Aniruddha Gharat",
  subtitle: "Creative Developer · Earth Portfolio",
  accent: "#ee7623",
  ink: "#142b47",
  paper: "#fff4df",
  sheet: "CAPSULE CORP. / EXPLORER 01",
  coordinates: "7 SIGNALS · 1 WORLD",
  destinations: [
    { key: "home", label: "Home", building: "Kami’s Lookout" },
    { key: "about", label: "About", building: "Kame House" },
    { key: "projects", label: "Projects", building: "Capsule Corp" },
    { key: "experience", label: "Experience", building: "Red Ribbon Lab" },
    { key: "skills", label: "Skills", building: "Korin Tower" },
    { key: "journal", label: "Journal", building: "Mountain Village" },
    { key: "contact", label: "Contact", building: "World Tournament" },
  ],
} as const;
export type Destination = (typeof portfolio.destinations)[number]["key"];
