import { useState, type ChangeEvent } from 'react';
import {
  Upload,
  FileText,
  Sparkles,
  Check,
  X,
  ArrowRight,
  Mic,
} from 'lucide-react';
import { usePendulum } from '@/context/PendulumContext';
import { isResumeEmpty, parseUploadedResumeText, SAMPLE_EXISTING_RESUME } from '@/services/aiService';
import { useVoiceAssistant } from '@/hooks/useVoiceAssistant';

const QUICK_UPDATE_COMMANDS = [
  'Add Python and SQL to my skills.',
  'Add internship at Infosys for 2 months, built sales dashboards in Power BI.',
  'Add project Expense Tracker, a budgeting app built with React and Firebase.',
  'Make my professional summary stronger.',
];

export default function ResumeUpdater() {
  const {
    inputLanguage,
    resume,
    setResume,
    updateProposal,
    updateLoading,
    requestResumeUpdate,
    approveResumeUpdate,
    discardResumeUpdate,
  } = usePendulum();

  const [command, setCommand] = useState('');
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [pastedResume, setPastedResume] = useState('');
  const [showPasteBox, setShowPasteBox] = useState(false);

  const {
    status,
    errorMessage,
    isLanguageVoiceEnabled,
    startListening,
    stopListening,
    setText,
  } = useVoiceAssistant({
    inputLanguage,
    mode: 'career',
    initialText: command,
    onTranscriptChange: setCommand,
  });

  const isListening = status === 'listening';
  const isTranscribing = status === 'transcribing';

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadNotice(null);

    try {
      const raw = await file.text();
      const printableRatio =
        raw.replace(/[^\x20-\x7E\r\n]/g, '').length / Math.max(1, raw.length);

      if (file.name.toLowerCase().endsWith('.pdf') && printableRatio < 0.55) {
        setShowPasteBox(true);
        setUploadNotice(
          `Loaded "${file.name}". Browser-only mode cannot decode compressed PDF streams — paste your resume text below or load the sample resume to test voice updates.`
        );
        return;
      }

      const parsed = await parseUploadedResumeText(raw);
      setResume(parsed);
      setUploadNotice(
        `Imported "${file.name}" into your active resume (${parsed.skills.length} skills, ${parsed.experience.length} experience entry). Existing content is preserved.`
      );
    } catch {
      setUploadNotice('Could not read file text. Please paste your resume text below.');
      setShowPasteBox(true);
    }
  };

  const handleLoadSample = () => {
    setResume(SAMPLE_EXISTING_RESUME);
    setUploadNotice(
      'Loaded sample resume for Ananya Sharma. Try speaking or clicking an update command.'
    );
  };

  const handleParsePasted = async () => {
    if (!pastedResume.trim()) return;
    const parsed = await parseUploadedResumeText(pastedResume);
    setResume(parsed);
    setShowPasteBox(false);
    setUploadNotice('Parsed your pasted resume text into the active resume preview.');
  };

  return (
    <section id="resume-updater" className="section-pad relative bg-ink-50">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-ink-900 sm:text-5xl">
            Update your existing resume{' '}
            <span className="text-violet-600">without starting over.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-[65ch] text-base text-ink-600 text-pretty sm:text-lg">
            Upload your current resume, speak the updates you want, and review every single change
            side-by-side before approving it.
          </p>
        </div>

        <div className="mt-6 grid gap-6 [&>*]:min-w-0 lg:grid-cols-2">
          {/* Left: Upload & Speak Update Command */}
          <div className="card-base flex flex-col gap-5 p-6 sm:p-7">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-600">
                Step 1 · Existing resume source
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <label className="btn-ghost cursor-pointer !px-4 !py-2.5 !text-xs">
                  <Upload className="h-3.5 w-3.5 text-violet-600" />
                  Upload Resume (.txt / .md / .pdf)
                  <input
                    type="file"
                    accept=".txt,.md,.pdf"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => setShowPasteBox((v) => !v)}
                  className="btn-ghost !px-4 !py-2.5 !text-xs"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Paste Resume Text
                </button>

                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="text-xs font-semibold text-violet-700 hover:text-violet-800"
                >
                  Load sample resume
                </button>
              </div>

              {uploadNotice && (
                <p className="mt-3 rounded-xl bg-violet-50 px-3.5 py-2.5 text-xs font-medium text-violet-900">
                  {uploadNotice}
                </p>
              )}

              {showPasteBox && (
                <div className="mt-3 space-y-2">
                  <textarea
                    value={pastedResume}
                    onChange={(e) => setPastedResume(e.target.value)}
                    rows={4}
                    placeholder="Paste your existing resume text here…"
                    className="w-full rounded-2xl border border-ink-200 bg-white p-3 text-sm text-ink-900 outline-none focus:border-violet-500"
                  />
                  <button
                    type="button"
                    onClick={handleParsePasted}
                    className="btn-violet !px-4 !py-2 !text-xs"
                  >
                    Import Pasted Resume
                  </button>
                </div>
              )}

              <div className="mt-3 rounded-xl bg-ink-50 px-3.5 py-2.5 text-xs text-ink-700">
                <span className="font-semibold text-ink-900">Active resume:</span>{' '}
                {isResumeEmpty(resume) ? (
                  'none yet. Upload, paste, or load the sample resume, or build one above by speaking.'
                ) : (
                  <>
                    {resume.fullName || 'Unnamed'}
                    {resume.targetRole ? ` · ${resume.targetRole}` : ''} · {resume.skills.length} skills ·{' '}
                    {resume.experience.length} experience · {resume.projects.length} project(s)
                  </>
                )}
              </div>
            </div>

            <div className="border-t border-ink-100 pt-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-600">
                  Step 2 · Speak or type what to update
                </p>
                <button
                  type="button"
                  onClick={isListening ? stopListening : startListening}
                  disabled={!isLanguageVoiceEnabled || isTranscribing}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    isListening
                      ? 'bg-rose-600 text-white'
                      : 'bg-violet-50 text-violet-800 hover:bg-violet-100'
                  } disabled:opacity-50`}
                >
                  <Mic className="h-3.5 w-3.5" />
                  {isListening ? 'Stop Mic' : isTranscribing ? 'Transcribing…' : 'Speak Update'}
                </button>
              </div>

              {errorMessage && (
                <p className="mt-2 text-xs font-medium text-amber-800">{errorMessage}</p>
              )}

              <textarea
                value={command}
                onChange={(e) => {
                  setCommand(e.target.value);
                  setText(e.target.value);
                }}
                rows={3}
                placeholder='Say or type: "Add internship at TCS for 2 months, built a billing dashboard."'
                className="mt-3 w-full rounded-2xl border border-ink-200 bg-white p-3.5 text-sm text-ink-900 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
              />

              <div className="mt-3 flex flex-wrap gap-1.5">
                {QUICK_UPDATE_COMMANDS.map((cmd) => (
                  <button
                    key={cmd}
                    type="button"
                    onClick={() => {
                      setCommand(cmd);
                      setText(cmd);
                    }}
                    className={`chip cursor-pointer hover:border-violet-400 ${
                      command === cmd ? 'chip-active' : ''
                    }`}
                  >
                    {cmd}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={!command.trim() || updateLoading}
                onClick={() => requestResumeUpdate(command)}
                className="btn-violet mt-4 w-full disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                {updateLoading ? 'Preparing Change Preview…' : 'Preview Resume Update'}
              </button>
            </div>
          </div>

          {/* Right: Non-Destructive Diff Review Panel (flattened) */}
          <div className="card-base flex flex-col justify-between p-6 sm:p-7">
            <div>
              <div className="flex items-center justify-between border-b border-ink-100 pb-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-ink-900">
                    Step 3 · Review Proposed Changes
                  </h3>
                  <p className="mt-0.5 text-xs text-ink-600">
                    Existing information stays untouched until you approve.
                  </p>
                </div>
                <span className="chip">Safe Diff Preview</span>
              </div>

              {updateProposal ? (
                <div className="mt-4 space-y-4">
                  <div className="rounded-xl bg-violet-50 px-3.5 py-2.5 text-xs font-semibold text-violet-900">
                    {updateProposal.summaryOfChanges}
                  </div>

                  <div className="divide-y divide-ink-100">
                    {updateProposal.diffs.map((d, idx) => (
                      <div key={`${d.section}-${idx}`} className="py-3.5 first:pt-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wider text-ink-800">
                            {d.section}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                              d.action === 'added'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-violet-100 text-violet-800'
                            }`}
                          >
                            {d.action}
                          </span>
                        </div>

                        <div className="mt-2 space-y-1.5 text-xs">
                          <p className="rounded-xl bg-ink-50 px-3 py-2 text-ink-700">
                            <span className="font-semibold text-ink-600">Before: </span>
                            {d.before}
                          </p>
                          <p className="rounded-xl bg-emerald-50 px-3 py-2 text-emerald-950">
                            <span className="font-semibold text-emerald-800">After: </span>
                            {d.after}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mt-8 flex min-h-[240px] flex-col items-center justify-center p-6 text-center">
                  <ArrowRight className="h-7 w-7 text-ink-500" />
                  <p className="mt-3 max-w-xs text-sm font-medium text-ink-600 text-pretty">
                    Choose or speak an update command on the left to inspect exact changes before
                    applying&nbsp;them.
                  </p>
                </div>
              )}
            </div>

            {updateProposal && updateProposal.diffs.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-3 border-t border-ink-100 pt-4">
                <button
                  type="button"
                  onClick={approveResumeUpdate}
                  className="btn-violet flex-1"
                >
                  <Check className="h-4 w-4" />
                  Approve &amp; Apply Update
                </button>
                <button
                  type="button"
                  onClick={discardResumeUpdate}
                  className="btn-ghost"
                >
                  <X className="h-4 w-4" />
                  Discard
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
