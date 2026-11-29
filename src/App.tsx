import { AnimatePresence, motion } from 'framer-motion';
import { PendulumProvider, usePendulum } from '@/context/PendulumContext';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import VoiceResumeBuilder from '@/components/career/VoiceResumeBuilder';
import ResumeUpdater from '@/components/career/ResumeUpdater';
import HowCareerWorks from '@/components/career/HowCareerWorks';
import ResumePreviewSection from '@/components/career/ResumePreviewSection';
import CareerGuidanceSection from '@/components/career/CareerGuidanceSection';
import SpeakIdeaSection from '@/components/content/SpeakIdeaSection';
import IdeaUnderstandingSection from '@/components/content/IdeaUnderstandingSection';
import PromptGeneratorSection from '@/components/content/PromptGeneratorSection';
import AIToolsSection from '@/components/content/AIToolsSection';
import ExploreCreationsSection from '@/components/content/ExploreCreationsSection';
import IndianLanguageSection from '@/components/IndianLanguageSection';
import Footer from '@/components/Footer';
import LoginModal from '@/components/LoginModal';

function PendulumShell() {
  const { mode } = usePendulum();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#20243A]">
      <Navbar />
      <main>
        {/* Preserved 3D Hero Section */}
        <Hero />

        {/* Dynamic Mode-Specific Homepage Sections */}
        <AnimatePresence mode="wait">
          {mode === 'career' ? (
            <motion.div
              key="career-mode"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <VoiceResumeBuilder />
              <ResumeUpdater />
              <HowCareerWorks />
              <ResumePreviewSection />
              <CareerGuidanceSection />
            </motion.div>
          ) : (
            <motion.div
              key="content-mode"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <SpeakIdeaSection />
              <IdeaUnderstandingSection />
              <PromptGeneratorSection />
              <AIToolsSection />
              <ExploreCreationsSection />
            </motion.div>
          )}
        </AnimatePresence>

        <IndianLanguageSection />
      </main>
      <Footer />
      <LoginModal />
    </div>
  );
}

function App() {
  return (
    <PendulumProvider>
      <PendulumShell />
    </PendulumProvider>
  );
}

export default App;
