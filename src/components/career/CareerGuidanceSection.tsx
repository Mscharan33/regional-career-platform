import { Target, MessageSquareQuote, ArrowUpRight } from 'lucide-react';
import { usePendulum } from '@/context/PendulumContext';
import { jobs } from '@/data/jobs';
import { isResumeEmpty } from '@/services/aiService';

export default function CareerGuidanceSection() {
  const { resume } = usePendulum();

  const lowerSkills = resume.skills.map((s) => s.toLowerCase());
  const matchedRoles = jobs
    .map((job) => {
      const overlap = job.tags.filter((t) =>
        lowerSkills.some((s) => s.includes(t.toLowerCase()) || t.toLowerCase().includes(s))
      ).length;
      return { job, overlap };
    })
    .sort((a, b) => b.overlap - a.overlap)
    .slice(0, 3);

  const recommendedNextSkills = ['Git & GitHub', 'REST APIs', 'Unit Testing', 'System Clarity'].filter(
    (item) => !lowerSkills.some((s) => item.toLowerCase().includes(s))
  );

  // Intro pitch from real resume facts only (no invented experience).
  const edu = resume.education[0];
  const exp = resume.experience[0];
  const project = resume.projects[0];
  const introPitch = [
    resume.fullName ? `I'm ${resume.fullName}` : "Hi, I'm a recent graduate",
    edu?.degree ? `, a ${edu.degree} graduate${edu.institution ? ` from ${edu.institution}` : ''}` : '',
    resume.targetRole ? `, looking for ${resume.targetRole} roles.` : '.',
    resume.skills.length ? ` I work with ${resume.skills.slice(0, 3).join(', ')}.` : '',
    exp ? ` I completed ${exp.role ? `a ${exp.role} role` : 'an internship'}${exp.organization ? ` at ${exp.organization}` : ''}.` : '',
    project?.name ? ` I built ${project.name}.` : '',
  ].join('');

  return (
    <section id="explore" className="section-pad relative bg-white">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-ink-900 sm:text-5xl">
            Turn your resume into{' '}
            <span className="text-violet-600">confident next steps.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-[65ch] text-base text-ink-600 text-pretty sm:text-lg">
            {isResumeEmpty(resume)
              ? 'Build your resume first. Guidance, an intro pitch and matching roles appear here based on your real details.'
              : `Based on your current resume${resume.targetRole ? ` (${resume.targetRole})` : ''}, here is practical guidance on presenting your strengths and where your skills fit best.`}
          </p>
        </div>

        {!isResumeEmpty(resume) && (
        <>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="card-base p-6 sm:p-7">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-violet-600" />
              <h3 className="font-display text-lg font-bold text-ink-900">
                Skills Presentation Focus
              </h3>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-600">
              {resume.skills.length > 0
                ? `Lead with your strongest practical skills (${resume.skills.slice(0, 4).join(', ')}) and pair each internship or project bullet with what you built and why it mattered.`
                : 'Add the tools and technologies you actually use. Recruiters scan the skills section first.'}
            </p>
            <div className="mt-4 border-t border-ink-100 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-600">
                High-impact skills to highlight next
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {recommendedNextSkills.slice(0, 4).map((s) => (
                  <span key={s} className="chip border-violet-200 bg-violet-50 text-violet-800">
                    + {s}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="card-base p-6 sm:p-7">
            <div className="flex items-center gap-2">
              <MessageSquareQuote className="h-5 w-5 text-violet-600" />
              <h3 className="font-display text-lg font-bold text-ink-900">
                30-Second Intro Pitch
              </h3>
            </div>
            <p className="mt-3 rounded-2xl bg-ink-50 p-4 text-sm leading-relaxed text-ink-800">
              &ldquo;{introPitch}&rdquo;
            </p>
          </div>
        </div>

        {/* Sample aligned roles preview */}
        <div className="mt-10">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-600">
              Roles aligned with your current resume skills
            </p>
            <a
              href="#voice-resume"
              className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 hover:text-violet-800"
            >
              Tailor resume for these roles <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {matchedRoles.map(({ job }) => (
              <div key={job.id} className="card-base p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-violet-700">{job.category}</span>
                  <span className="chip">{job.workMode}</span>
                </div>
                <h4 className="mt-2 font-display text-base font-bold text-ink-900">{job.title}</h4>
                <p className="text-xs text-ink-600">
                  {job.company} · {job.location}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {job.tags.slice(0, 3).map((t) => (
                    <span key={t} className="chip">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        </>
        )}
      </div>
    </section>
  );
}
