import type { ResumeData } from '@/types/pendulum';

/**
 * Merges a newly parsed resume (from more speech) into the resume the student already built.
 * Guarantees: nothing already on the resume is lost, and details the student confirmed or
 * typed in follow-ups ("locked" topics) are never overwritten by a new parse.
 */

export type LockedTopic = 'name' | 'phone' | 'email' | 'location' | 'college' | 'score' | 'year';

const SCALAR_TOPIC: Partial<Record<keyof ResumeData, LockedTopic>> = {
  fullName: 'name',
  phone: 'phone',
  email: 'email',
  location: 'location',
};

const key = (...parts: string[]) => parts.map((p) => p.trim().toLowerCase()).join('|');

/** Union two lists by a key; `preferFirst` decides which version wins when both have an item. */
function unionBy<T>(first: T[], second: T[], getKey: (t: T) => string): T[] {
  const out = new Map<string, T>();
  for (const item of first) out.set(getKey(item), item);
  for (const item of second) if (!out.has(getKey(item))) out.set(getKey(item), item);
  return Array.from(out.values());
}

function unionStrings(a: string[], b: string[]): string[] {
  return unionBy(a, b, (s) => s.trim().toLowerCase()).filter((s) => s.trim());
}

/**
 * @param prev      resume currently on screen (already reviewed)
 * @param next      resume parsed from the new transcript
 * @param locked    topics the student confirmed/answered — their current values always win
 * @param preferNew true for the AI parser (it was told to merge carefully, so its filled values
 *                  win for unlocked fields); false for the offline parser (only fills gaps)
 */
export function mergeResumes(
  prev: ResumeData,
  next: ResumeData,
  locked: Set<LockedTopic>,
  preferNew: boolean
): ResumeData {
  const pickScalar = (field: keyof ResumeData): string => {
    const oldVal = String(prev[field] ?? '').trim();
    const newVal = String(next[field] ?? '').trim();
    const topic = SCALAR_TOPIC[field];
    if (oldVal && topic && locked.has(topic)) return oldVal;
    if (!newVal) return oldVal;
    if (!oldVal) return newVal;
    return preferNew ? newVal : oldVal;
  };

  const educationLocked = locked.has('college') || locked.has('score') || locked.has('year');
  const eduKey = (e: ResumeData['education'][number]) => key(e.institution || e.degree);
  const degreeRoot = (d: string) => d.toLowerCase().replace(/[^a-z]/g, '').slice(0, 5);
  /** Drops incoming entries that are an incomplete repeat ("B.Tech", no college) of a known degree. */
  const withoutPartialRepeats = (
    incoming: ResumeData['education'],
    known: ResumeData['education']
  ) =>
    incoming.filter(
      (e) =>
        e.institution.trim() ||
        !known.some((k) => k.institution.trim() && degreeRoot(k.degree) === degreeRoot(e.degree))
    );

  /**
   * Drops a company-less entry ("Web Development Intern", no company) once the same role is
   * known with its company: answering "which company?" must update the entry, not add a second.
   */
  const roleKey = (r: string) => r.toLowerCase().replace(/[^a-z]/g, '');
  const withoutPartialJobs = (list: ResumeData['experience']) =>
    list.filter((e) => {
      if (e.organization.trim()) return true;
      const r = roleKey(e.role);
      return !list.some((o) => {
        if (o === e || !o.organization.trim()) return false;
        const other = roleKey(o.role);
        return !r || other === r || other.includes(r) || r.includes(other);
      });
    });

  return {
    fullName: pickScalar('fullName'),
    targetRole: pickScalar('targetRole'),
    email: pickScalar('email'),
    phone: pickScalar('phone'),
    location: pickScalar('location'),
    summary: pickScalar('summary'),
    // Lists: keep everything; the chosen side's version wins for matching items.
    skills: preferNew ? unionStrings(next.skills, prev.skills) : unionStrings(prev.skills, next.skills),
    education:
      preferNew && !educationLocked
        ? unionBy(withoutPartialRepeats(next.education, prev.education), prev.education, eduKey)
        : unionBy(prev.education, withoutPartialRepeats(next.education, prev.education), eduKey),
    experience: withoutPartialJobs(
      preferNew
        ? unionBy(next.experience, prev.experience, (e) => key(e.organization, e.role))
        : unionBy(prev.experience, next.experience, (e) => key(e.organization, e.role))
    ),
    projects: preferNew
      ? unionBy(next.projects, prev.projects, (p) => key(p.name))
      : unionBy(prev.projects, next.projects, (p) => key(p.name)),
    certifications: unionStrings(prev.certifications, next.certifications),
    languages: unionStrings(prev.languages, next.languages),
    hasWorkExperience: prev.hasWorkExperience ?? next.hasWorkExperience,
  };
}
