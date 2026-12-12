import { ArrowRight, Check, Ruler, Star, UserCheck } from 'lucide-react';
import { ASSETS, CRICKET_BATS, DEMO_PROFILES, FEATURED_REVIEWS } from '../data/catalog';
import { CricketBat, DemoProfile } from '../types/creasefit';
import { formatInr } from '../utils/fitEngine';
import { ProductImage } from './ProductImage';

interface HeroLandingProps {
  demoModeActive: boolean;
  activeDemoId: string;
  onStartQuiz: () => void;
  onToggleDemoProfile: (profile: DemoProfile) => void;
  onOpenSizeGuide: () => void;
  onQuickAddBat: (bat: CricketBat) => void;
}

const FEATURED_BAT_IDS = ['cf-sovereign-g1', 'cf-apex-g2', 'cf-striker-ht'];

export function HeroLanding({
  demoModeActive,
  activeDemoId,
  onStartQuiz,
  onToggleDemoProfile,
  onOpenSizeGuide,
  onQuickAddBat,
}: HeroLandingProps) {
  const featuredBats = FEATURED_BAT_IDS.map((id) =>
    CRICKET_BATS.find((bat) => bat.id === id)
  ).filter((bat): bat is CricketBat => Boolean(bat));

  const primaryDemo = DEMO_PROFILES.find((p) => p.id === activeDemoId) || DEMO_PROFILES[0];

  return (
    <div className="pb-20">
      {/* Section 1: Athletic D2C Storefront Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 lg:pt-14 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Hero Copy & Quick Launch */}
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-4">
                Precision Cricket Fitting · English &amp; Kashmir Willow
              </p>

              <h1
                className="font-display font-bold text-slate-900 tracking-tight leading-[1.08] mb-5"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.5rem)',
                  textWrap: 'balance',
                }}
              >
                Find the blade balanced for your stance and pitch.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
                Stop guessing willow grades, sweet spots, and handle lengths online. Answer four
                quick playing questions to get an exact size-mapped bat match and auto-fitted kit.
              </p>

              {/* Primary CTA + Secondary Size Guide */}
              <div className="flex flex-wrap items-center gap-4 mb-10">
                <button
                  type="button"
                  onClick={onStartQuiz}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm sm:text-base font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2"
                >
                  <span>Start 4-Step Bat Finder</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onOpenSizeGuide}
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Ruler className="w-4 h-4 text-slate-500" aria-hidden="true" />
                  <span>Height Size Chart</span>
                </button>
              </div>
            </div>

            {/* Demo Athlete Profile Quick-Launch Bar */}
            <div className="border border-slate-200 bg-white rounded-xl p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <UserCheck className="w-4 h-4 text-[#D97706] shrink-0" aria-hidden="true" />
                    <span>Demo Athlete Profile</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">
                    {primaryDemo.athleteName} · {primaryDemo.summary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleDemoProfile(primaryDemo)}
                  aria-pressed={demoModeActive}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 bg-slate-900 text-white border-slate-900 hover:bg-slate-800"
                >
                  <span>Jump to Completed Fit</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
                <span>Quick-load preset:</span>
                {DEMO_PROFILES.map((profile) => (
                  <button
                    key={profile.id}
                    type="button"
                    onClick={() => onToggleDemoProfile(profile)}
                    className={`cursor-pointer transition-colors hover:text-[#15803D] hover:underline underline-offset-4 whitespace-nowrap ${
                      profile.id === activeDemoId && demoModeActive
                        ? 'font-semibold text-[#15803D]'
                        : 'text-slate-700 font-medium'
                    }`}
                  >
                    {profile.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Hero Photography */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[340px] sm:min-h-[420px] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
              <ProductImage
                src={ASSETS.heroWillow}
                alt="Handcrafted Grade 1 English willow cricket bat beside a stitched crimson leather ball"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent p-6 sm:p-8 text-white">
                <p className="text-xs font-medium text-slate-200 mb-1">
                  Hand-selected clefts · Grade 1 to Kashmir Scoop
                </p>
                <p className="font-display text-lg sm:text-xl font-semibold tracking-tight">
                  Every bat weighed, grain-inspected, and height-matched before dispatch.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Proof Strip */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-6 border-t border-b border-slate-200 py-6">
          <div>
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">5 Sizes</p>
            <p className="text-sm text-slate-600 mt-0.5">Size 5 to Long Handle auto-mapped</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold text-[#15803D] tabular-nums">-68%</p>
            <p className="text-sm text-slate-600 mt-0.5">Sizing &amp; weight returns across D2C orders</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              1055g–1215g
            </p>
            <p className="text-sm text-slate-600 mt-0.5">Verified dead weight &amp; pickup balance</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold text-[#D97706] tabular-nums">10% Off</p>
            <p className="text-sm text-slate-600 mt-0.5">Complete Kit Bundle with auto-sized gear</p>
          </div>
        </div>
      </section>

      {/* Section 2: Featured Willow Collection */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-sm font-medium text-[#15803D] mb-1">Willow Collection</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Benchmarked across turf, matting, and heavy tennis
            </h2>
          </div>
          <button
            type="button"
            onClick={onStartQuiz}
            className="text-sm font-semibold text-slate-900 hover:text-[#15803D] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            <span>Match a bat to my profile</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {featuredBats.map((bat) => (
            <article
              key={bat.id}
              className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                <ProductImage
                  src={bat.image}
                  alt={bat.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>

              <div className="p-6 flex flex-col flex-1 justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {bat.willowGrade} · {bat.sweetSpot} Sweet Spot
                  </p>
                  <h3 className="font-display text-lg font-semibold text-slate-900 mt-1.5">
                    {bat.name}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{bat.tagline}</p>

                  <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="text-slate-400 block">Edges</span>
                      <span className="font-mono font-medium text-slate-800 tabular-nums">
                        {bat.edgeThicknessMm} mm
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Pickup</span>
                      <span className="font-mono font-medium text-slate-800 tabular-nums">
                        {bat.pickupWeightG} g
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Grains</span>
                      <span className="font-mono font-medium text-slate-800 tabular-nums">
                        {bat.grains.split(' ')[0]}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                      {formatInr(bat.priceInr)}
                    </p>
                    <p className="font-mono text-xs text-slate-400 line-through tabular-nums">
                      {formatInr(bat.mrpInr)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onQuickAddBat(bat)}
                    className="px-4 py-2 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-[#15803D] hover:text-white rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Quick Add (SH)
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Section 3: Verified Cricketer Proof */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="border-t border-slate-200 pt-12">
          <div className="mb-8">
            <p className="text-sm font-medium text-[#D97706] mb-1">Verified Fitting Outcomes</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Trusted by club openers, finishers, and academy coaches
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEATURED_REVIEWS.map((review) => (
              <blockquote
                key={review.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
                    <span className="inline-flex items-center gap-1 font-mono font-medium text-[#D97706]">
                      <Star className="w-3.5 h-3.5 fill-[#D97706]" aria-hidden="true" />
                      {review.rating.toFixed(1)}
                    </span>
                    <span>
                      {review.verifiedSize} · {review.date}
                    </span>
                  </div>
                  <p className="font-semibold text-slate-900 text-base mb-2">{review.headline}</p>
                  <p className="text-sm text-slate-600 leading-relaxed">"{review.comment}"</p>
                </div>

                <footer className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-slate-900">{review.author}</p>
                    <p className="text-slate-500">
                      {review.clubRole} · {review.city}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[#15803D] font-medium shrink-0">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    Verified
                  </span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
