import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Circle, ArrowRight } from 'lucide-react';
import { usePendulum } from '@/context/PendulumContext';

export default function LoginModal() {
  const { isLoginOpen, setIsLoginOpen, signInDemo, mode } = usePendulum();
  const [email, setEmail] = useState('');
  const isCareer = mode === 'career';

  return (
    <AnimatePresence>
      {isLoginOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-ink-950/40 px-4 backdrop-blur-sm"
          onClick={() => setIsLoginOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-ink-100 bg-white p-6 shadow-card-hover sm:p-8"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="relative flex h-6 w-6 items-center justify-center">
                  <Circle
                    className={`h-6 w-6 ${isCareer ? 'text-violet-600' : 'text-tealbrand-500'}`}
                    strokeWidth={1.6}
                  />
                  <span
                    className={`absolute h-1.5 w-1.5 rounded-full ${
                      isCareer ? 'bg-violet-600' : 'bg-tealbrand-500'
                    }`}
                  />
                </span>
                <span className="font-display text-lg font-extrabold text-ink-900">Pendulum</span>
              </div>
              <button
                type="button"
                onClick={() => setIsLoginOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-ink-400 hover:bg-ink-50 hover:text-ink-900"
                aria-label="Close login modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h3 className="mt-5 font-display text-2xl font-bold text-ink-900">
              Sign in to Pendulum
            </h3>
            <p className="mt-1.5 text-sm text-ink-500">
              Demo workspace session — save your resumes and prompts locally while exploring.
            </p>

            <form
              className="mt-5 space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                signInDemo(email);
              }}
            >
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-500">
                  Email address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-2xl border border-ink-100 bg-ink-50 px-4 py-3 text-sm text-ink-900 outline-none transition focus:border-violet-400 focus:bg-white"
                />
              </div>

              <button
                type="submit"
                className={`w-full ${isCareer ? 'btn-violet' : 'btn-teal'}`}
              >
                Continue to Workspace
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
