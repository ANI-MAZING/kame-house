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
    { key: "home", label: "Home", building: "Kame House" },
    { key: "about", label: "About", building: "Goku’s Childhood Home" },
    { key: "projects", label: "Projects", building: "Capsule Corp" },
    { key: "experience", label: "Experience", building: "World Martial Arts Tournament" },
    { key: "skills", label: "Skills", building: "Dende’s Lookout" },
    { key: "journal", label: "Journal", building: "Hyperbolic Time Chamber" },
    { key: "contact", label: "Contact", building: "Capsule Corp Spaceship" },
  ],
} as const;
export type Destination = (typeof portfolio.destinations)[number]["key"];
