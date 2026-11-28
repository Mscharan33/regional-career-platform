import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import VoiceResume from '@/components/VoiceResume';
import Jobs from '@/components/Jobs';
import Freelancers from '@/components/Freelancers';
import HowItWorks from '@/components/HowItWorks';
import FinalCTA from '@/components/FinalCTA';
import Footer from '@/components/Footer';

function App() {
  return (
    <div className="min-h-screen bg-[#fafaf9] text-ink-950">
      <Navbar />
      <main>
        <Hero />
        <VoiceResume />
        <Jobs />
        <Freelancers />
        <HowItWorks />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}

export default App;
