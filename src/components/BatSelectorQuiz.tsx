import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Ruler, UserCheck } from 'lucide-react';
import { DEMO_PROFILES } from '../data/catalog';
import {
  AgeBracket,
  BallType,
  DemoProfile,
  PitchBounce,
  PlayerRole,
  QuizAnswers,
  ShotZone,
  WeightPreference,
} from '../types/creasefit';
import { cmToFeetInches, formatInr, mapHeightToBatSize } from '../utils/fitEngine';

interface BatSelectorQuizProps {
  answers: QuizAnswers;
  onChangeAnswers: (next: QuizAnswers) => void;
  onComplete: () => void;
  onLoadDemoProfile: (profile: DemoProfile) => void;
  onOpenSizeGuide: () => void;
}

const STEPS = [
  { id: 1, title: 'Role & Style', short: 'Role & Shots' },
  { id: 2, title: 'Height & Age', short: 'Height & Size' },
  { id: 3, title: 'Pitch & Ball', short: 'Pitch & Ball' },
  { id: 4, title: 'Budget & Weight', short: 'Budget & Weight' },
];

const ROLE_OPTIONS: { value: PlayerRole; title: string; subtitle: string }[] = [
  {
    value: 'anchor',
    title: 'Anchor Batter',
    subtitle: 'Classic timing, gap placement, and long innings endurance.',
  },
  {
    value: 'power_hitter',
    title: 'Power Hitter',
    subtitle: 'Thick edges, boundary clearing, and explosive bat swing.',
  },
  {
    value: 'all_rounder',
    title: 'All-Rounder',
    subtitle: 'Adaptable blade profile for middle-order rebuilds and finishes.',
  },
  {
    value: 'wicketkeeper',
    title: 'Wicketkeeper',
    subtitle: 'Nimble wrists, quick pickup, and late deflections after keeping.',
  },
];

const SHOT_OPTIONS: { value: ShotZone; title: string; detail: string }[] = [
  {
    value: 'front_foot',
    title: 'Front-Foot Drive',
    detail: 'Cover drives, straight loft, sweeping full deliveries (Mid-Low swell)',
  },
  {
    value: 'back_foot',
    title: 'Back-Foot Pull & Cut',
    detail: 'Pulls, square cuts, rising deliveries off the hip (Mid-High swell)',
  },
  {
    value: 'all_round',
    title: '360° All-Round',
    detail: 'Balanced scoring across both front and back foot (Classic Mid swell)',
  },
];

const AGE_OPTIONS: { value: AgeBracket; label: string; defaultCm: number }[] = [
  { value: 'junior', label: 'Junior (9–12 yrs)', defaultCm: 152 },
  { value: 'youth', label: 'Youth (13–15 yrs)', defaultCm: 165 },
  { value: 'senior', label: 'Senior (16+ yrs)', defaultCm: 178 },
];

const BUDGET_PRESETS = [4500, 10000, 18000, 28000, 35000];

export function BatSelectorQuiz({
  answers,
  onChangeAnswers,
  onComplete,
  onLoadDemoProfile,
  onOpenSizeGuide,
}: BatSelectorQuizProps) {
  const [step, setStep] = useState(1);
  const [unit, setUnit] = useState<'ft' | 'cm'>('ft');

  const mappedSize = mapHeightToBatSize(answers.heightCm);
  const heightImperial = cmToFeetInches(answers.heightCm);
  const progressPercent = (step / STEPS.length) * 100;

  const update = <K extends keyof QuizAnswers>(key: K, value: QuizAnswers[K]) => {
    onChangeAnswers({ ...answers, [key]: value });
  };

  const handleAgeSelect = (bracket: AgeBracket, defaultCm: number) => {
    onChangeAnswers({
      ...answers,
      ageBracket: bracket,
      heightCm: defaultCm,
    });
  };

  const handleNext = () => {
    if (step < 4) {
      setStep((s) => s + 1);
    } else {
      onComplete();
    }
  };

  const handleBack = () => {
    if (step > 1) setStep((s) => s - 1);
  };

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Top Quiz Header + Quick Demo Profile Shortcut */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-sm font-medium text-[#15803D] mb-1">
            Step {step} of {STEPS.length} · Interactive Bat Selector
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {STEPS[step - 1].title}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => onLoadDemoProfile(DEMO_PROFILES[0])}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <UserCheck className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
          <span className="underline underline-offset-4">Load Demo Athlete &amp; Skip to Results</span>
        </button>
      </div>

      {/* Smooth Step Progress Bar */}
      <div className="mb-8">
        <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-[#15803D] rounded-full"
            initial={false}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>

        <div className="grid grid-cols-4 gap-2 mt-3">
          {STEPS.map((s) => {
            const isCompleted = s.id < step;
            const isCurrent = s.id === step;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                className={`text-left text-xs transition-colors cursor-pointer py-1 ${
                  isCurrent
                    ? 'font-semibold text-slate-900'
                    : isCompleted
                      ? 'font-medium text-[#15803D]'
                      : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <span className="font-mono mr-1.5">0{s.id}.</span>
                <span className="hidden sm:inline">{s.short}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Quiz Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 lg:p-10">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="space-y-8"
            >
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900 mb-1">
                  What is your primary role at the crease?
                </h2>
                <p className="text-sm text-slate-500 mb-4">
                  This calibrates edge thickness, spine profile, and pickup balance.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {ROLE_OPTIONS.map((option) => {
                    const selected = answers.role === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => update('role', option.value)}
                        className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                          selected
                            ? 'border-[#15803D] bg-[#F0FDF4]'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900 text-sm sm:text-base">
                            {option.title}
                          </span>
                          {selected && (
                            <Check className="w-4 h-4 text-[#15803D] shrink-0" aria-hidden="true" />
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                          {option.subtitle}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100">
                <h2 className="font-display text-lg font-semibold text-slate-900 mb-1">
                  Where do you score most of your runs?
                </h2>
                <p className="text-sm text-slate-500 mb-4">
                  Determines whether your sweet spot should sit low, mid, or mid-high.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {SHOT_OPTIONS.map((option) => {
                    const selected = answers.shotZone === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => update('shotZone', option.value)}
                        className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                          selected
                            ? 'border-[#15803D] bg-[#F0FDF4]'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900 text-sm">
                            {option.title}
                          </span>
                          {selected && (
                            <Check className="w-4 h-4 text-[#15803D] shrink-0" aria-hidden="true" />
                          )}
                        </div>
                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                          {option.detail}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="space-y-8"
            >
              {/* Age Bracket */}
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900 mb-1">
                  Select age bracket
                </h2>
                <p className="text-sm text-slate-500 mb-4">
                  Helps fine-tune junior/youth handle circumference and kit protection sizes.
                </p>
                <div className="inline-flex flex-wrap gap-2 p-1 bg-slate-100 rounded-lg">
                  {AGE_OPTIONS.map((opt) => {
                    const active = answers.ageBracket === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => handleAgeSelect(opt.value, opt.defaultCm)}
                        className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interactive Height Selector */}
              <div className="pt-6 border-t border-slate-100 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-7">
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <div>
                      <h2 className="font-display text-lg font-semibold text-slate-900">
                        Player Height
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500">
                        Drag slider to map exact bat size automatically
                      </p>
                    </div>

                    <div className="inline-flex p-1 bg-slate-100 rounded-lg shrink-0">
                      <button
                        type="button"
                        onClick={() => setUnit('ft')}
                        className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                          unit === 'ft' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
                        }`}
                      >
                        ft / in
                      </button>
                      <button
                        type="button"
                        onClick={() => setUnit('cm')}
                        className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                          unit === 'cm' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
                        }`}
                      >
                        cm
                      </button>
                    </div>
                  </div>

                  <div className="my-6">
                    <div className="flex items-baseline gap-3 mb-4">
                      <span className="font-mono text-4xl font-semibold text-slate-900 tabular-nums">
                        {unit === 'ft' ? heightImperial.formatted : `${answers.heightCm} cm`}
                      </span>
                      <span className="font-mono text-sm text-slate-500 tabular-nums">
                        ({unit === 'ft' ? `${answers.heightCm} cm` : heightImperial.formatted})
                      </span>
                    </div>

                    <input
                      type="range"
                      min={145}
                      max={200}
                      step={1}
                      value={answers.heightCm}
                      onChange={(e) => update('heightCm', Number(e.target.value))}
                      aria-label="Player height in centimeters"
                      className="w-full crease-slider"
                    />

                    <div className="flex justify-between text-xs font-mono text-slate-400 mt-2 tabular-nums">
                      <span>4&apos;9&quot; (145cm)</span>
                      <span>5&apos;6&quot; (168cm)</span>
                      <span>6&apos;1&quot; (186cm)</span>
                      <span>6&apos;7&quot; (200cm)</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onOpenSizeGuide}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:underline underline-offset-4 cursor-pointer"
                  >
                    <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>View full bat &amp; protection sizing table</span>
                  </button>
                </div>

                {/* Live Automatic Size Mapping Card */}
                <div className="lg:col-span-5 bg-[#F8FAFC] border border-slate-200 rounded-xl p-5">
                  <p className="text-xs font-medium text-[#15803D]">Auto-Mapped Ideal Bat Size</p>
                  <p className="font-display text-2xl font-bold text-slate-900 mt-1">
                    {mappedSize.code}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Recommended for {mappedSize.heightRangeFt} ({mappedSize.heightRangeCm})
                  </p>

                  <dl className="mt-4 pt-4 border-t border-slate-200 space-y-2.5 text-xs">
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Total Bat Length</dt>
                      <dd className="font-mono font-medium text-slate-900 tabular-nums">
                        {mappedSize.totalLengthCm} cm
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Blade Width</dt>
                      <dd className="font-mono font-medium text-slate-900 tabular-nums">
                        {mappedSize.bladeWidthCm} cm
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Auto Pad Size</dt>
                      <dd className="font-medium text-slate-900">{mappedSize.protectiveSize}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Auto Helmet Size</dt>
                      <dd className="font-medium text-slate-900">{mappedSize.helmetSize}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="space-y-8"
            >
              {/* Ball Type */}
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900 mb-1">
                  Which ball do you primarily play with?
                </h2>
                <p className="text-sm text-slate-500 mb-4">
                  Never use soft English willow on heavy tennis balls—or thin scooped blades on hard
                  season leather.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(
                    [
                      {
                        value: 'leather' as BallType,
                        title: 'Leather Ball (Turf / Matting)',
                        desc: 'Standard 156g season ball. Recommends English Willow (Grade 1–4) or hard-pressed Grade A+ Kashmir.',
                        meta: 'Club · Academy · Weekend Turf',
                      },
                      {
                        value: 'tennis' as BallType,
                        title: 'Tennis / Heavy Tennis Ball',
                        desc: 'Vicky, Nivia, or Guru hard tennis balls. Recommends scooped Kashmir willow for rapid bat whip.',
                        meta: 'Box Cricket · Night Tournaments',
                      },
                    ] as const
                  ).map((item) => {
                    const selected = answers.ballType === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => update('ballType', item.value)}
                        className={`text-left p-5 rounded-xl border transition-all cursor-pointer ${
                          selected
                            ? 'border-[#15803D] bg-[#F0FDF4]'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900 text-base">
                            {item.title}
                          </span>
                          {selected && (
                            <Check className="w-4 h-4 text-[#15803D] shrink-0" aria-hidden="true" />
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                          {item.desc}
                        </p>
                        <p className="text-xs font-medium text-slate-400 mt-3">{item.meta}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Pitch Bounce */}
              <div className="pt-6 border-t border-slate-100">
                <h2 className="font-display text-lg font-semibold text-slate-900 mb-1">
                  What is the typical pitch bounce at your ground?
                </h2>
                <p className="text-sm text-slate-500 mb-4">
                  Pitch bounce directly dictates where the ball meets the face of the bat.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {(
                    [
                      {
                        value: 'low_slow' as PitchBounce,
                        title: 'Low & Slow',
                        detail: 'Subcontinent turf, dry wickets, or worn coir matting. Favors Low / Mid-Low swell.',
                      },
                      {
                        value: 'medium_true' as PitchBounce,
                        title: 'Medium & True',
                        detail: 'Consistent knee-to-waist bounce across club turf and astro strips. Favors Mid swell.',
                      },
                      {
                        value: 'hard_bouncy' as PitchBounce,
                        title: 'Hard & Bouncy',
                        detail: 'Red-soil pace tracks, concrete, or bouncy astro-turf. Favors Mid-High swell.',
                      },
                    ] as const
                  ).map((item) => {
                    const selected = answers.pitchBounce === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => update('pitchBounce', item.value)}
                        className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                          selected
                            ? 'border-[#15803D] bg-[#F0FDF4]'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900 text-sm">{item.title}</span>
                          {selected && (
                            <Check className="w-4 h-4 text-[#15803D] shrink-0" aria-hidden="true" />
                          )}
                        </div>
                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                          {item.detail}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="space-y-8"
            >
              {/* Budget Slider */}
              <div>
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-3">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-slate-900">
                      Target Bat Budget (INR)
                    </h2>
                    <p className="text-sm text-slate-500">
                      We will surface the highest-grade willow within range, plus a value option and
                      pro upgrade.
                    </p>
                  </div>
                  <span className="font-mono text-3xl font-semibold text-[#15803D] tabular-nums">
                    {formatInr(answers.budgetInr)}
                  </span>
                </div>

                <div className="mt-6 mb-4">
                  <input
                    type="range"
                    min={2500}
                    max={35000}
                    step={500}
                    value={answers.budgetInr}
                    onChange={(e) => update('budgetInr', Number(e.target.value))}
                    aria-label="Target budget in Indian Rupees"
                    className="w-full crease-slider"
                  />
                  <div className="flex justify-between text-xs font-mono text-slate-400 mt-2 tabular-nums">
                    <span>₹2,500</span>
                    <span>₹10,000</span>
                    <span>₹20,000</span>
                    <span>₹35,000</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 mt-4">
                  <span className="text-xs text-slate-500 mr-1">Quick jump:</span>
                  {BUDGET_PRESETS.map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => update('budgetInr', val)}
                      className={`px-3 py-1.5 text-xs font-mono font-medium rounded-md border transition-colors cursor-pointer tabular-nums ${
                        answers.budgetInr === val
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      {formatInr(val)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Weight Preference */}
              <div className="pt-6 border-t border-slate-100">
                <h2 className="font-display text-lg font-semibold text-slate-900 mb-1">
                  Pickup Weight Preference
                </h2>
                <p className="text-sm text-slate-500 mb-4">
                  Balanced pickup matters more than dead scale weight—choose how you like the bat to
                  feel through the swing.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {(
                    [
                      {
                        value: 'featherlight' as WeightPreference,
                        title: 'Featherlight',
                        spec: '< 1140g',
                        detail: 'Maximum bat speed for cuts, late dabs, and long batting spells.',
                      },
                      {
                        value: 'balanced' as WeightPreference,
                        title: 'Balanced',
                        spec: '1150 – 1180g',
                        detail: 'The club gold standard—effortless pickup with crisp boundary punch.',
                      },
                      {
                        value: 'heavy' as WeightPreference,
                        title: 'Heavy',
                        spec: '1190g+',
                        detail: 'Dense lower-blade mass for power hitters who clear ropes on mishits.',
                      },
                    ] as const
                  ).map((item) => {
                    const selected = answers.weightPreference === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => update('weightPreference', item.value)}
                        className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                          selected
                            ? 'border-[#15803D] bg-[#F0FDF4]'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900 text-sm">{item.title}</span>
                          {selected && (
                            <Check className="w-4 h-4 text-[#15803D] shrink-0" aria-hidden="true" />
                          )}
                        </div>
                        <p className="font-mono text-xs font-medium text-[#D97706] mt-0.5 tabular-nums">
                          {item.spec}
                        </p>
                        <p className="text-xs text-slate-600 mt-2 leading-relaxed">{item.detail}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Quiz Navigation Footer */}
        <div className="mt-10 pt-6 border-t border-slate-200 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleBack}
            disabled={step === 1}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap ${
              step === 1
                ? 'border-slate-200 text-slate-300 cursor-not-allowed'
                : 'border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer'
            }`}
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2"
          >
            <span>{step === 4 ? 'Show My Bat Match' : 'Continue'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
