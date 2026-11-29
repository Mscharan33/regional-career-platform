import { useState } from 'react';
import {
  Printer,
  Download,
  Plus,
  X,
  Lightbulb,
  Wand2,
  CheckCircle2,
} from 'lucide-react';
import { usePendulum } from '@/context/PendulumContext';

export default function ResumePreviewSection() {
  const { resume, setResume, careerSuggestions, regenerateSummary } = usePendulum();
  const [newSkill, setNewSkill] = useState('');
  const [summaryTone, setSummaryTone] = useState<'impact' | 'fresher' | 'concise'>('impact');

  const updateField = <K extends keyof typeof resume>(key: K, val: (typeof resume)[K]) => {
    setResume({ ...resume, [key]: val });
  };

  const addSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (!resume.skills.includes(trimmed)) {
      updateField('skills', [...resume.skills, trimmed]);
    }
    setNewSkill('');
  };

  const removeSkill = (skill: string) => {
    updateField(
      'skills',
      resume.skills.filter((s) => s !== skill)
    );
  };

  const handleToneChange = async (tone: 'impact' | 'fresher' | 'concise') => {
    setSummaryTone(tone);
    await regenerateSummary(tone);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleDownloadTxt = () => {
    const lines = [
      resume.fullName,
      resume.targetRole,
      `${resume.email} | ${resume.phone} | ${resume.location}`,
      '',
      'PROFESSIONAL SUMMARY',
      resume.summary,
      '',
      'TECHNICAL SKILLS',
      resume.skills.join(', '),
      '',
      'EDUCATION',
      ...resume.education.map((e) => `${e.degree} — ${e.institution} (${e.year})`),
      '',
      'EXPERIENCE',
      ...resume.experience.flatMap((exp) => [
        `${exp.role} | ${exp.organization} (${exp.duration})`,
        ...exp.highlights.map((h) => `  • ${h}`),
      ]),
      '',
      'PROJECTS',
      ...resume.projects.map((p) => `${p.name} [${p.techStack}] — ${p.description}`),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${resume.fullName.toLowerCase().replace(/\s+/g, '-') || 'pendulum'}-resume.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="resume-preview" className="section-pad relative bg-ink-50">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
              Review, edit &amp; download your resume
            </h2>
            <p className="mt-2 max-w-[65ch] text-sm text-ink-600 text-pretty sm:text-base">
              Click any field inside the resume sheet to edit directly, tune your summary tone, or
              export to PDF.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button type="button" onClick={handlePrintPdf} className="btn-violet !px-5 !py-2.5">
              <Printer className="h-4 w-4" />
              Save / Print PDF
            </button>
            <button type="button" onClick={handleDownloadTxt} className="btn-ghost !px-5 !py-2.5">
              <Download className="h-4 w-4" />
              Download .TXT
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
          {/* Editable Resume Sheet (flattened internal sections using clean dividers) */}
          <div
            id="printable-resume-sheet"
            className="card-base border-ink-100 bg-white p-6 sm:p-10"
          >
            {/* Header */}
            <div className="border-b border-ink-100 pb-5">
              <input
                type="text"
                aria-label="Full Name"
                value={resume.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                className="w-full rounded px-1 -mx-1 font-display text-2xl font-extrabold text-ink-900 outline-none focus:bg-violet-50/40"
              />
              <input
                type="text"
                aria-label="Target Role"
                value={resume.targetRole}
                onChange={(e) => updateField('targetRole', e.target.value)}
                className="mt-1 w-full rounded px-1 -mx-1 text-sm font-semibold text-violet-700 outline-none focus:bg-violet-50/40"
              />
              <div className="mt-3 grid gap-2 text-xs text-ink-700 sm:grid-cols-3">
                <input
                  type="text"
                  aria-label="Email"
                  value={resume.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  className="rounded border border-transparent bg-ink-50 px-2.5 py-1.5 outline-none focus:border-violet-400 focus:bg-white"
                />
                <input
                  type="text"
                  aria-label="Phone"
                  value={resume.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  className="rounded border border-transparent bg-ink-50 px-2.5 py-1.5 outline-none focus:border-violet-400 focus:bg-white"
                />
                <input
                  type="text"
                  aria-label="Location"
                  value={resume.location}
                  onChange={(e) => updateField('location', e.target.value)}
                  className="rounded border border-transparent bg-ink-50 px-2.5 py-1.5 outline-none focus:border-violet-400 focus:bg-white"
                />
              </div>
            </div>

            {/* Summary */}
            <div className="mt-5">
              <p className="text-xs font-bold uppercase tracking-wider text-ink-600">
                Professional Summary
              </p>
              <textarea
                aria-label="Professional Summary"
                value={resume.summary}
                onChange={(e) => updateField('summary', e.target.value)}
                rows={3}
                className="mt-2 w-full resize-none rounded-xl border border-transparent bg-ink-50/70 p-3 text-sm leading-relaxed text-ink-800 outline-none focus:border-violet-400 focus:bg-white"
              />
            </div>

            {/* Skills */}
            <div className="mt-5 border-t border-ink-100 pt-5">
              <p className="text-xs font-bold uppercase tracking-wider text-ink-600">
                Technical Skills
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {resume.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-medium text-violet-900"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      className="text-violet-600 hover:text-violet-900 print:hidden"
                      aria-label={`Remove ${skill}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="mt-3 flex gap-2 print:hidden">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSkill();
                    }
                  }}
                  placeholder="Add a skill (e.g., Docker)…"
                  className="rounded-xl border border-ink-200 bg-white px-3 py-1.5 text-xs text-ink-900 outline-none focus:border-violet-500"
                />
                <button
                  type="button"
                  onClick={addSkill}
                  className="inline-flex items-center gap-1 rounded-xl bg-ink-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-600"
                >
                  <Plus className="h-3 w-3" /> Add
                </button>
              </div>
            </div>

            {/* Experience */}
            <div className="mt-6 border-t border-ink-100 pt-5">
              <p className="text-xs font-bold uppercase tracking-wider text-ink-600">Experience</p>
              {resume.experience.length > 0 ? (
                <div className="mt-2.5 divide-y divide-ink-100">
                  {resume.experience.map((exp, idx) => (
                    <div key={exp.id} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <input
                          type="text"
                          value={exp.role}
                          onChange={(e) => {
                            const next = [...resume.experience];
                            next[idx] = { ...exp, role: e.target.value };
                            updateField('experience', next);
                          }}
                          className="rounded px-1 -mx-1 text-sm font-semibold text-ink-900 outline-none focus:bg-violet-50/40"
                        />
                        <span className="text-xs font-medium text-ink-600">
                          {exp.organization} · {exp.duration}
                        </span>
                      </div>
                      <ul className="mt-2 space-y-1">
                        {exp.highlights.map((h, hIdx) => (
                          <li
                            key={hIdx}
                            className="flex items-start gap-2 text-sm leading-relaxed text-ink-700"
                          >
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-600" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-ink-600">
                  No experience entries yet. Use the Voice Builder or Updater above to add
                  internships.
                </p>
              )}
            </div>

            {/* Projects */}
            <div className="mt-6 border-t border-ink-100 pt-5">
              <p className="text-xs font-bold uppercase tracking-wider text-ink-600">Projects</p>
              {resume.projects.length > 0 ? (
                <div className="mt-2.5 divide-y divide-ink-100">
                  {resume.projects.map((proj) => (
                    <div key={proj.id} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-ink-900">{proj.name}</p>
                        <span className="text-xs font-medium text-violet-700">
                          {proj.techStack}
                        </span>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-ink-600">
                        {proj.description}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-ink-600">
                  No projects added yet. Answer the project follow-up or use Resume Updater to add
                  one.
                </p>
              )}
            </div>

            {/* Education */}
            <div className="mt-6 border-t border-ink-100 pt-5">
              <p className="text-xs font-bold uppercase tracking-wider text-ink-600">Education</p>
              <div className="mt-2.5 divide-y divide-ink-100">
                {resume.education.map((edu, idx) => (
                  <div
                    key={edu.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0 text-sm"
                  >
                    <div>
                      <input
                        type="text"
                        value={edu.degree}
                        onChange={(e) => {
                          const next = [...resume.education];
                          next[idx] = { ...edu, degree: e.target.value };
                          updateField('education', next);
                        }}
                        className="rounded px-1 -mx-1 font-semibold text-ink-900 outline-none focus:bg-violet-50/40"
                      />
                      <p className="text-xs text-ink-600">{edu.institution}</p>
                    </div>
                    <span className="chip">{edu.year}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sidebar: Summary Generator & Improvement Suggestions */}
          <div className="flex flex-col gap-6">
            <div className="card-base p-6">
              <div className="flex items-center gap-2">
                <Wand2 className="h-4 w-4 text-violet-600" />
                <h3 className="font-display text-base font-bold text-ink-900">
                  Summary Generator
                </h3>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-600">
                Refresh your professional summary based on your current skills and experience.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {(
                  [
                    { id: 'impact', label: 'Impact-Focused' },
                    { id: 'fresher', label: 'Student / Fresher' },
                    { id: 'concise', label: 'Crisp & Short' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleToneChange(t.id)}
                    className={`chip cursor-pointer ${summaryTone === t.id ? 'chip-active' : ''}`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="card-base p-6">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-amber-600" />
                <h3 className="font-display text-base font-bold text-ink-900">
                  Resume Improvement Tips
                </h3>
              </div>

              {careerSuggestions.length > 0 ? (
                <ul className="mt-4 divide-y divide-ink-100">
                  {careerSuggestions.map((s) => (
                    <li key={s.id} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-ink-900">{s.title}</p>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                            s.priority === 'high'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-violet-100 text-violet-800'
                          }`}
                        >
                          {s.priority}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-ink-600 text-pretty">{s.detail}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="mt-4 flex items-center gap-2 rounded-2xl bg-emerald-50 p-3.5 text-sm font-medium text-emerald-900">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                  Your resume covers all key ATS sections cleanly.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
