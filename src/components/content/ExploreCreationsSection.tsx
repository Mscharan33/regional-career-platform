import {
  Box,
  Globe,
  Presentation,
  Palette,
  Clapperboard,
  Lightbulb,
  BookOpen,
  ArrowRight,
} from 'lucide-react';
import { usePendulum } from '@/context/PendulumContext';

const CREATION_EXAMPLES = [
  {
    icon: Box,
    category: '3D & Animation',
    title: '3D Animated AI Explainer',
    idea: 'I want to create a 3D animated video explaining artificial intelligence, but I do not know how to create it.',
    outcome: 'Storyboard, beginner-friendly script, 3D scene prompt & tool matches.',
  },
  {
    icon: Globe,
    category: 'Web & Coding',
    title: 'College Project Website',
    idea: 'I want to build a website for my college project about smart campus waste tracking.',
    outcome: 'Page architecture, UI specification prompt & web builder matches.',
  },
  {
    icon: Presentation,
    category: 'Presentations',
    title: 'Climate Change Presentation',
    idea: 'I want to create a presentation about climate change and local solutions for college students.',
    outcome: 'Slide-by-slide outline, speaker notes prompt & presentation tools.',
  },
  {
    icon: Palette,
    category: 'Brand & Logo',
    title: 'Startup Logo Design',
    idea: 'I want to design a logo and brand look for my eco-friendly packaging startup.',
    outcome: 'Visual direction prompt, symbol concepts & design tool recommendations.',
  },
  {
    icon: Clapperboard,
    category: 'Marketing & Ads',
    title: 'Short Animated Ad',
    idea: 'I want to create a short animated advertisement for a homemade snacks business.',
    outcome: '30-second ad hook, visual scene prompt & voiceover tool guide.',
  },
  {
    icon: Lightbulb,
    category: 'Business Visualization',
    title: 'Visualize a Business Idea',
    idea: 'I want to visualize my business idea for a neighborhood solar battery sharing service.',
    outcome: 'Concept visual prompt, customer flow & pitch deck starting points.',
  },
  {
    icon: BookOpen,
    category: 'Social Education',
    title: 'Educational Instagram Page',
    idea: 'I have an idea for an educational Instagram page teaching personal finance in simple language.',
    outcome: 'Carousel series plan, bilingual caption prompt & design workflow.',
  },
];

export default function ExploreCreationsSection() {
  const { runContentAnalysis } = usePendulum();

  const handleTryIdea = async (idea: string) => {
    await runContentAnalysis(idea);
    document.getElementById('speak-idea')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="explore" className="section-pad relative bg-white">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-ink-900 sm:text-5xl">
            From college projects to{' '}
            <span className="text-tealbrand-600">3D explainers &amp; startups.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-[65ch] text-base text-ink-600 text-pretty sm:text-lg">
            Pendulum helps creators, students, and small business owners turn every kind of idea
            into action. Click any example below to test the full workflow.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CREATION_EXAMPLES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="card-base group flex flex-col justify-between p-6 hover:-translate-y-0.5 hover:border-tealbrand-300 hover:shadow-card-hover"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-tealbrand-50 text-tealbrand-700">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="chip">{item.category}</span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-ink-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm italic text-ink-600">&ldquo;{item.idea}&rdquo;</p>
                  <p className="mt-3 text-xs leading-relaxed text-ink-600">
                    <span className="font-semibold text-ink-800">Output:</span> {item.outcome}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleTryIdea(item.idea)}
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-tealbrand-700 transition group-hover:translate-x-0.5 hover:text-tealbrand-800"
                >
                  Try this idea in Voice Studio
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
