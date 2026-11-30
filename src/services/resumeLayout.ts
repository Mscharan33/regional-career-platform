import type { ResumeData } from '@/types/pendulum';

/**
 * One ATS-friendly layout model shared by the on-screen resume and the PDF export,
 * so both always show exactly the same content in the same order.
 *
 * Layout adapted from the "ATS Classic" template of ResumeAI
 * (https://github.com/AsthaChandel123/react-fullstack-resume-builder-capstone),
 * MIT License, Copyright (c) 2025 AsthaChandel123. See THIRD_PARTY_NOTICES.md.
 */

export interface LayoutEntry {
  primary: string; // bold left (role / project / degree)
  right: string; // right-aligned (dates / duration)
  secondary: string; // italic second line (company / institution / tech)
  bullets: string[];
}

export interface LayoutSection {
  heading: string;
  /** Plain text paragraph (summary, skills line). */
  text?: string;
  entries?: LayoutEntry[];
}

export interface ResumeLayout {
  name: string;
  headline: string;
  contact: string[];
  sections: LayoutSection[];
}

const clean = (s: string | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();

/** User's Yes/No choice wins; otherwise "yes" when any experience entry exists. */
export function hasWorkExperience(resume: ResumeData): boolean {
  return resume.hasWorkExperience ?? resume.experience.length > 0;
}

/** Split a paragraph into resume bullets (one sentence each). */
function toBullets(text: string): string[] {
  return clean(text)
    .split(/(?<=[.!?])\s+(?=[A-Z])/)
    .map((s) => s.replace(/^[-•*]\s*/, '').trim())
    .filter((s) => s.length > 2);
}

export function buildResumeLayout(resume: ResumeData): ResumeLayout {
  const sections: LayoutSection[] = [];

  if (clean(resume.summary)) {
    sections.push({ heading: 'Professional Summary', text: clean(resume.summary) });
  }

  if (resume.skills.length > 0) {
    sections.push({ heading: 'Skills', text: resume.skills.map(clean).filter(Boolean).join(', ') });
  }

  const experience: LayoutSection = {
    heading: 'Experience',
    entries: resume.experience
      .map((e) => ({
        primary: clean(e.role) || 'Intern',
        right: clean(e.duration),
        secondary: clean(e.organization),
        bullets: e.highlights.map(clean).filter(Boolean),
      }))
      .filter((e) => e.secondary || e.bullets.length > 0),
  };

  const projects: LayoutSection = {
    heading: 'Projects',
    entries: resume.projects
      .map((p) => ({
        primary: clean(p.name),
        right: '',
        secondary: clean(p.techStack) ? `Tech: ${clean(p.techStack)}` : '',
        bullets: toBullets(p.description),
      }))
      .filter((p) => p.primary || p.bullets.length > 0),
  };

  // One bulleted list (not one block per certificate) keeps the section compact.
  const certList = resume.certifications.map(clean).filter(Boolean);
  const certifications: LayoutSection = {
    heading: 'Certifications',
    entries: certList.length ? [{ primary: '', right: '', secondary: '', bullets: certList }] : [],
  };

  if (hasWorkExperience(resume)) {
    // Projects come first when the experience entries are still thin (no company or bullets).
    const hasRealExperience = experience.entries!.some((e) => e.secondary && e.bullets.length > 0);
    for (const section of hasRealExperience ? [experience, projects] : [projects, experience]) {
      if (section.entries!.length > 0) sections.push(section);
    }
  } else {
    // Fresher resume: no Experience section — Certifications take its place.
    for (const section of [projects, certifications]) {
      if (section.entries!.length > 0) sections.push(section);
    }
  }

  const education = resume.education
    .map((e) => ({
      primary: clean(e.degree),
      right: clean(e.year),
      secondary: clean(e.institution),
      bullets: [],
    }))
    .filter((e) => e.primary || e.secondary);
  if (education.length > 0) sections.push({ heading: 'Education', entries: education });

  // With work experience, certifications (if any) follow education.
  if (hasWorkExperience(resume) && certifications.entries!.length > 0) sections.push(certifications);

  if (resume.languages.length > 0) {
    sections.push({ heading: 'Languages', text: resume.languages.map(clean).filter(Boolean).join(', ') });
  }

  return {
    name: clean(resume.fullName),
    headline: clean(resume.targetRole),
    contact: [resume.phone, resume.email, resume.location].map(clean).filter(Boolean),
    sections,
  };
}

/** "Lakshmi Prasanna" → "Lakshmi-Prasanna-Resume.pdf" */
export function resumeFileName(resume: ResumeData, ext: 'pdf' | 'txt'): string {
  const base = clean(resume.fullName).replace(/[^A-Za-z0-9 ]/g, '').trim().replace(/\s+/g, '-');
  return `${base || 'My'}-Resume.${ext}`;
}
