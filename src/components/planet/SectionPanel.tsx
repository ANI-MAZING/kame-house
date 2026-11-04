"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { portfolio, type Destination } from "@/lib/portfolio";
import { aboutDescription, awards, contact, education, experience, homeProfile, interests, journal, projects, sectionNotes, skillCategories, skills } from "@/lib/portfolio-content";
import DragonBall from "./DragonBall";
import FieldIcon from "./FieldIcon";
import ProfilePortrait from "./ProfilePortrait";

type Props = { section: Destination; onClose: () => void; onNavigate: (key: Destination) => void };

function Divider({ label }: { label: string }) {
  return <div className="field-divider"><span aria-hidden="true">✦</span><span>{label}</span><span aria-hidden="true">✦</span></div>;
}

export default function SectionPanel({ section, onClose, onNavigate }: Props) {
  const meta = sectionNotes[section];
  const index = portfolio.destinations.findIndex(item => item.key === section) + 1;
  const [category, setCategory] = useState("All");
  const [skillId, setSkillId] = useState<string>(skills[0].id);
  const abilityRef = useRef<HTMLDivElement>(null);
  const selectedSkill = skills.find(skill => skill.id === skillId) || skills[0];
  const visibleSkills = skills.filter(skill => category === "All" || skill.group === category);

  return <aside className={`section-panel section-${section} theme-${meta.theme}`} aria-labelledby="section-panel-title">
    <div className="field-paper" aria-hidden="true" />
    <div className="field-panel-top"><span>EXPLORER’S HANDBOOK</span><button onClick={onClose} className="field-close" aria-label="Close section details">×</button></div>
    <header className="field-heading">
      <span className="field-ball"><DragonBall stars={index} /></span>
      <div><span className="field-index">CHAPTER {String(index).padStart(2, "0")} / 07</span><h1 id="section-panel-title">{meta.title}</h1></div>
    </header>
    <p className="field-location">{meta.subtitle}</p>
    <div className="field-rule" aria-hidden="true"><span>✦</span></div>

    {section === "home" && <>
      <section className="home-profile" aria-label="Meet Aniruddha">
        <div className="home-profile-top">
          <ProfilePortrait />
          <div className="home-identity"><h2>{portfolio.name}</h2><span>{homeProfile.title}</span><div className="home-availability"><span className="home-open"><i aria-hidden="true" />Open to work</span><span className="home-work-type">{homeProfile.availability.join(" · ")}</span></div></div>
        </div>
        <ul className="home-summary">{homeProfile.summary.map(point => <li key={point}>{point}</li>)}<li>Creator of {homeProfile.featured.map((project, index) => <span key={project.name}>{index > 0 && (index === homeProfile.featured.length - 1 ? " and " : ", ")}{project.href ? <a href={project.href} target="_blank" rel="noopener noreferrer">{project.name}</a> : <strong>{project.name}</strong>}{project.milestone && ` (${project.milestone})`}</span>)}. {homeProfile.builderNote}</li></ul>
      </section>
      <Divider label="FROM THE WORKSHOP" />
      <button className="home-featured-project" onClick={() => onNavigate("projects")} aria-label="Explore Orange, my featured project"><div className="home-featured-cover"><Image src={projects[0].cover} alt="Orange’s radial file conversion wheel for Mac" fill sizes="480px" /></div><span><strong>Orange</strong><small>Native Mac app · 100+ users</small><FieldIcon name="arrow" /></span></button>
      <Divider label="YOUR NEXT QUEST" />
      <div className="quest-list">
        {([
          ["projects", "code", "Discover the work", "Projects from Capsule Corp"],
          ["skills", "spark", "Explore the toolkit", "Web, cloud & applied AI"],
          ["about", "leaf", "Meet the developer", "A little about me"],
          ["contact", "mail", "Start a conversation", "Something good starts here"],
        ] as const).map(([key, icon, title, subtitle]) => <button key={key} onClick={() => onNavigate(key)}><FieldIcon name={icon} /><span><strong>{title}</strong><small>{subtitle}</small></span><span className="quest-star" aria-hidden="true">✦</span></button>)}
      </div>
    </>}

    {section === "about" && <>
      <div className="portrait-placeholder" role="img" aria-label="Portrait placeholder; photo coming later"><span className="portrait-corner">PROFILE / 02</span><FieldIcon name="person" /><span>Portrait coming soon</span></div>
      <div className="profile-name"><h2>{portfolio.name}</h2><span>Full-stack web · Applied AI</span></div>
      <p className="about-description">{aboutDescription}</p>
      <div className="education-card"><div><strong>{education.degree}</strong><span>{education.dates}</span></div><span>{education.school}</span><small>{education.university} · {education.location}</small></div>
      <Divider label="CURRENT INTERESTS" />
      <div className="field-tags">{interests.map(interest => <span key={interest}>{interest}</span>)}</div>
      <div className="field-link-row"><button onClick={() => onNavigate("projects")}>Explore projects <FieldIcon name="arrow" /></button><button onClick={() => onNavigate("contact")}>Say hello <FieldIcon name="arrow" /></button></div>
    </>}

    {section === "projects" && <>
      <p>Native apps, full-stack products, experiments, and client work. Orange leads the collection, followed by eight projects from my portfolio.</p>
      <div className="project-list">{projects.map(project => <article className={`project-card project-${project.kind}`} key={project.id}>
        <div className="project-cover"><Image src={project.cover} alt={`${project.title} project preview`} fill sizes="480px" /></div>
        <div className="project-copy"><div className="project-context"><span>QUEST {project.id}</span><span>{[project.client, project.year, project.status].filter(Boolean).join(" · ")}</span></div><h2>{project.title}</h2><span className="project-subtitle">{project.subtitle}</span><p>{project.description}</p>{!!project.highlights.length && <ul className="field-highlights">{project.highlights.map(item => <li key={item}>{item}</li>)}</ul>}<div className="field-tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div><details className="project-story"><summary>Behind the build <span aria-hidden="true">+</span></summary><h3>The work</h3><p>{project.overview}</p><h3>The outcome</h3><p>{project.results}</p></details><a href={project.href} target="_blank" rel="noopener noreferrer">View project <span aria-hidden="true">↗</span></a></div>
      </article>)}</div>
    </>}

    {section === "skills" && <>
      <p>A developer’s toolkit, collected one build at a time. Select an ability to read its field notes.</p>
      <div className="skill-filters" role="group" aria-label="Filter skills">{skillCategories.map(group => <button key={group} aria-pressed={category === group} onClick={() => {
        setCategory(group);
        const first = skills.find(skill => group === "All" || skill.group === group);
        if (first) setSkillId(first.id);
      }}>{group}</button>)}</div>
      <div className="skill-grid">{visibleSkills.map(skill => <button key={skill.id} className={`skill-tile color-${skill.color}`} aria-pressed={skillId === skill.id} onClick={() => {
        setSkillId(skill.id);
        abilityRef.current?.scrollIntoView({ block: "nearest", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
      }}><span className="skill-square"><FieldIcon name={skill.mark} /></span><span>{skill.name}</span></button>)}</div>
      <div className="ability-detail" ref={abilityRef} aria-live="polite"><div className={`ability-icon color-${selectedSkill.color}`}><FieldIcon name={selectedSkill.mark} /></div><div><h2>{selectedSkill.name}</h2><p>{selectedSkill.description}</p><div className="field-tags skill-related">{selectedSkill.related.map(item => <span key={item}>{item}</span>)}</div></div><div className="ability-foot"><span>{selectedSkill.focus}</span><b>{selectedSkill.group}</b></div></div>
      <Divider label="ALWAYS LEARNING" /><p className="field-small">Good tools change. Curiosity, clear thinking, and care for the details travel well.</p>
    </>}

    {section === "experience" && <>
      <p>Frontend engineering, accessible interfaces, and helping others build with AI.</p>
      <ol className="experience-list">{experience.map(item => <li key={item.id}><span className="timeline-node">{item.id}</span><div><small>{item.dates}</small><h2>{item.role}</h2><span className="experience-company">{item.company}{item.location ? ` · ${item.location}` : ""}</span><p>{item.description}</p><ul className="field-highlights">{item.highlights.map(highlight => <li key={highlight}>{highlight}</li>)}</ul><div className="field-tags">{item.tags.map(tag => <span key={tag}>{tag}</span>)}</div></div></li>)}</ol>
    </>}

    {section === "experience" && <><Divider label="HACKATHONS & AWARDS" /><div className="awards-list">{awards.map(award => <article key={award.title}><span aria-hidden="true">✦</span><div><h2>{award.href ? <a href={award.href} target="_blank" rel="noopener noreferrer">{award.title} ↗</a> : award.title}</h2><p>{award.description}</p></div></article>)}</div></>}

    {section === "journal" && <>
      <p>Launches, hackathons, and the people I’ve learned with along the way.</p>
      <div className="journal-events">{journal.map(entry => <article className="journal-event" key={entry.id}><div className="journal-event-image"><Image src={entry.image} alt={entry.title} fill sizes="480px" /></div><div className="journal-event-copy"><span className="journal-event-category">{entry.category} · FIELD NOTE {entry.id}</span><h2>{entry.title}</h2><p>{entry.excerpt}</p><details className="project-story"><summary>Read the story <span aria-hidden="true">+</span></summary><p>{entry.body}</p></details>{entry.href && <a className="journal-event-link" href={entry.href} target="_blank" rel="noopener noreferrer">{entry.linkLabel} <span aria-hidden="true">↗</span></a>}</div></article>)}</div>
      <Divider label="FROM THE NOTEBOOK" /><div className="notebook-note"><FieldIcon name="book" /><p>Leave room for the unfinished ideas. Sometimes they become the interesting ones.</p></div>
    </>}

    {section === "contact" && <>
      <div className="contact-stamp" aria-hidden="true"><FieldIcon name="mail" /><span>TRANSMISSION / OPEN</span></div>
      <h2>Have an idea in mind?</h2><p>A project, a collaboration, or a good conversation—there’s always room for a new adventure.</p>
      <Divider label="OPEN A CHANNEL" />
      <a className="contact-email" href={`mailto:${contact.email}`}><FieldIcon name="mail" /><span><small>Email</small><strong>{contact.email}</strong></span><span aria-hidden="true">↗</span></a>
      <div className="contact-socials"><a href={contact.github} target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a><a href={contact.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">↗</span></a></div>
      <div className="postscript"><span aria-hidden="true">✦</span><p>Thanks for stopping by my little world.</p></div>
    </>}

    <div className="field-end"><span aria-hidden="true">✦</span><span>EARTH PORTFOLIO · FIELD NOTES</span><span aria-hidden="true">✦</span></div>
  </aside>;
}
