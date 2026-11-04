"use client";

import { useState } from "react";
import Image from "next/image";

export default function ProfilePortrait() {
  const [flipped, setFlipped] = useState(false);
  return <div className={`home-photo${flipped ? " is-flipped" : ""}`}>
    <div className="portrait-turn">
      <div className="portrait-face portrait-front" aria-hidden={flipped}>
        <Image src="/images/goku-profile-front.png" alt="Playful illustration of Kid Goku in his orange gi" fill sizes="200px" loading="eager" className="portrait-goku" />
      </div>
      <div className="portrait-face portrait-back" aria-hidden={!flipped}>
        <Image src="/images/aniruddha-home.jpeg" alt="Aniruddha in a red jersey in the mountains" fill sizes="480px" loading="eager" className="home-photo-image" />
      </div>
    </div>
    <button type="button" className="portrait-flip" aria-label="Flip portrait" aria-pressed={flipped} title={flipped ? "Show Goku" : "Show Aniruddha’s photo"} onClick={() => setFlipped(current => !current)}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19.5 8A8 8 0 0 0 5 6L3 9m0-5v5h5M4.5 16A8 8 0 0 0 19 18l2-3m0 5v-5h-5" /></svg>
    </button>
  </div>;
}
