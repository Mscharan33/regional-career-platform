import type { ResumeData } from '@/types/pendulum';
import { buildResumeLayout, resumeFileName } from '@/services/resumeLayout';

/**
 * ATS-friendly PDF export: draws the resume directly with jsPDF, so the PDF has a real
 * text layer (selectable, searchable, parseable by ATS). No screenshots / images.
 *
 * Adapted from ResumeAI's `exportEditablePdf.ts`
 * (https://github.com/AsthaChandel123/react-fullstack-resume-builder-capstone),
 * MIT License, Copyright (c) 2025 AsthaChandel123. See THIRD_PARTY_NOTICES.md.
 * Change: the invisible AcroForm field overlay is omitted, because duplicated field text
 * can make some ATS parsers read content twice.
 */

/** Standard PDF fonts are Latin-1: normalise smart punctuation and drop unsupported characters. */
export function asciiSafe(text: string): string {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/[\u00A0\u2009\u202F]/g, ' ')
    .replace(/\u20B9/g, 'Rs.')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '');
}

export async function downloadResumePdf(resume: ResumeData): Promise<void> {
  const doc = await buildResumePdf(resume);
  doc.save(resumeFileName(resume, 'pdf'));
}

/** Builds the PDF document (no download) — used by the button and by tests. */
export async function buildResumePdf(resume: ResumeData) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  const layout = buildResumeLayout(resume);

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const text = (
    value: string,
    opts: { size?: number; style?: 'normal' | 'bold' | 'italic'; color?: number; indent?: number } = {}
  ) => {
    const size = opts.size ?? 10;
    const indent = opts.indent ?? 0;
    doc.setFont('times', opts.style ?? 'normal');
    doc.setFontSize(size);
    doc.setTextColor(opts.color ?? 35);
    const lines = doc.splitTextToSize(asciiSafe(value), contentWidth - indent) as string[];
    const lineHeight = size * 0.42 + 1.2;
    for (const line of lines) {
      ensureSpace(lineHeight);
      doc.text(line, margin + indent, y);
      y += lineHeight;
    }
  };

  // ---------- Header ----------
  doc.setFont('times', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(17);
  doc.text(asciiSafe((layout.name || 'Your Name').toUpperCase()), pageWidth / 2, y + 4, { align: 'center' });
  y += 10;
  if (layout.headline) {
    doc.setFont('times', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(50);
    doc.text(asciiSafe(layout.headline), pageWidth / 2, y, { align: 'center' });
    y += 5;
  }
  if (layout.contact.length) {
    doc.setFont('times', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(60);
    doc.text(asciiSafe(layout.contact.join('  |  ')), pageWidth / 2, y, { align: 'center' });
    y += 5;
  }
  y += 3;

  // ---------- Sections ----------
  for (const section of layout.sections) {
    ensureSpace(14);
    doc.setFont('times', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(17);
    doc.text(section.heading.toUpperCase(), margin, y);
    y += 1.8;
    doc.setDrawColor(130);
    doc.setLineWidth(0.3);
    doc.line(margin, y, pageWidth - margin, y);
    y += 5;

    if (section.text) {
      text(section.text, { size: 10.5 });
      y += 2;
    }

    for (const entry of section.entries ?? []) {
      ensureSpace(12);
      if (entry.primary || entry.right) {
        doc.setFont('times', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(17);
        doc.text(asciiSafe(entry.primary), margin, y);
        if (entry.right) {
          doc.setFont('times', 'normal');
          doc.setFontSize(10);
          doc.setTextColor(60);
          doc.text(asciiSafe(entry.right), pageWidth - margin, y, { align: 'right' });
        }
        y += 4.8;
      }
      if (entry.secondary) text(entry.secondary, { size: 10.5, style: 'italic', color: 50 });
      for (const bullet of entry.bullets) {
        const startY = y;
        text(bullet, { size: 10.5, indent: 4 });
        doc.setFont('times', 'normal');
        doc.setFontSize(10.5);
        doc.text('-', margin + 1, startY);
      }
      y += 2;
    }
    y += 1.5;
  }

  doc.setProperties({
    title: `${layout.name || 'Resume'}${layout.headline ? ` - ${layout.headline}` : ''}`,
    subject: 'Resume',
    creator: 'VoiceResume',
  });
  return doc;
}
