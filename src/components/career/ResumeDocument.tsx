import type { ResumeData } from '@/types/pendulum';
import { buildResumeLayout } from '@/services/resumeLayout';

/**
 * Clean, single-column, ATS-friendly resume (what recruiters and the PDF see).
 * Layout adapted from ResumeAI's "ATS Classic" template (MIT). See THIRD_PARTY_NOTICES.md.
 */
export default function ResumeDocument({ resume }: { resume: ResumeData }) {
  const layout = buildResumeLayout(resume);

  return (
    <article
      id="ats-resume-document"
      className="mx-auto w-full max-w-[210mm] bg-white px-6 py-6 text-[#111] sm:px-10 sm:py-8 [&>section:last-of-type]:mb-0"
      style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
    >
      <header className="mb-4 text-center">
        <h1 className="text-[22px] font-bold uppercase tracking-wide">
          {layout.name || 'Your Name'}
        </h1>
        {layout.headline && <p className="mt-0.5 text-[13px] text-[#333]">{layout.headline}</p>}
        {layout.contact.length > 0 && (
          <p className="mt-1 text-[12px] text-[#444]">{layout.contact.join('  |  ')}</p>
        )}
      </header>

      {layout.sections.map((section) => (
        <section key={section.heading} className="mb-4 break-inside-avoid">
          <h2 className="mb-1.5 border-b border-[#888] pb-0.5 text-[13px] font-bold uppercase tracking-wider">
            {section.heading}
          </h2>

          {section.text && <p className="text-[12.5px] leading-relaxed text-[#222]">{section.text}</p>}

          {section.entries?.map((entry, i) => (
            <div key={`${entry.primary}-${i}`} className="mb-2 break-inside-avoid">
              {(entry.primary || entry.right) && (
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-[13px] font-bold">{entry.primary}</h3>
                  {entry.right && <span className="shrink-0 text-[12px] text-[#444]">{entry.right}</span>}
                </div>
              )}
              {entry.secondary && <p className="text-[12.5px] italic text-[#333]">{entry.secondary}</p>}
              {entry.bullets.length > 0 && (
                <ul className="mt-0.5 list-disc pl-5">
                  {entry.bullets.map((b, j) => (
                    <li key={j} className="text-[12.5px] leading-relaxed text-[#222]">
                      {b}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>
      ))}

      {layout.sections.length === 0 && (
        <p className="py-10 text-center text-[13px] text-[#666]">
          Your resume will appear here after you speak about yourself in the builder above.
        </p>
      )}
    </article>
  );
}
