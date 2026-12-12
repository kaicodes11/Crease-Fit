import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import { BAT_SIZE_CHART, DEMO_PROFILES } from '../data/catalog';
import {
  BatSizeCode,
  CricketBat,
  DemoProfile,
  KitAddon,
  QuizAnswers,
  RecommendationSet,
} from '../types/creasefit';
import {
  cmToFeetInches,
  formatInr,
  PITCH_LABELS,
  ROLE_LABELS,
  SHOT_LABELS,
  WEIGHT_LABELS,
} from '../utils/fitEngine';
import { CompleteKitBundle } from './CompleteKitBundle';
import { ProductImage } from './ProductImage';
import { SweetSpotDiagram } from './SweetSpotDiagram';

interface RecommendationResultsProps {
  answers: QuizAnswers;
  recommendations: RecommendationSet;
  activeDemoName: string | null;
  bundleDiscountEnabled: boolean;
  onToggleBundleDiscount: (enabled: boolean) => void;
  onEditQuiz: () => void;
  onSelectDemoProfile: (profile: DemoProfile) => void;
  onOpenSizeGuide: () => void;
  onAddBatToBag: (bat: CricketBat, size: BatSizeCode, knockingIn: boolean) => void;
  onAddBundleToBag: (
    bat: CricketBat,
    size: BatSizeCode,
    addons: KitAddon[],
    includeBat: boolean
  ) => void;
  onAddSingleAddon: (addon: KitAddon, size: string) => void;
}

const KNOCKING_IN_PRICE = 600;

export function RecommendationResults({
  answers,
  recommendations,
  activeDemoName,
  bundleDiscountEnabled,
  onToggleBundleDiscount,
  onEditQuiz,
  onSelectDemoProfile,
  onOpenSizeGuide,
  onAddBatToBag,
  onAddBundleToBag,
  onAddSingleAddon,
}: RecommendationResultsProps) {
  const { bestMatch, valueAlternative, proUpgrade, mappedSize } = recommendations;
  const [selectedSize, setSelectedSize] = useState<BatSizeCode>(mappedSize.code);
  const [includeKnockingIn, setIncludeKnockingIn] = useState(true);
  const [addedBatId, setAddedBatId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedSize(mappedSize.code);
  }, [mappedSize.code]);

  const effectiveSize = selectedSize;

  const heightImperial = cmToFeetInches(answers.heightCm);
  const heroTotalPrice = bestMatch.bat.priceInr + (includeKnockingIn ? KNOCKING_IN_PRICE : 0);

  const handleAddBat = (bat: CricketBat, withKnocking: boolean) => {
    onAddBatToBag(bat, effectiveSize, withKnocking);
    setAddedBatId(bat.id);
    window.setTimeout(() => setAddedBatId(null), 1800);
  };

  const comparisonList = [
    { label: 'Best Match', item: bestMatch, highlight: true },
    { label: 'Best Value Alternative', item: valueAlternative, highlight: false },
    { label: 'Pro Grade Upgrade', item: proUpgrade, highlight: false },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 pb-20">
      {/* Top Player Profile Context Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500">
            <span className="text-[#15803D] font-semibold">
              {activeDemoName ? `Demo Profile: ${activeDemoName}` : 'Your Fitted Profile'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{ROLE_LABELS[answers.role]}</span>
            <span aria-hidden="true">·</span>
            <span>{SHOT_LABELS[answers.shotZone]}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-slate-700">
              {heightImperial.formatted} ({answers.heightCm} cm) → {mappedSize.code}
            </span>
            <span aria-hidden="true">·</span>
            <span>{answers.ballType === 'leather' ? 'Leather Ball' : 'Tennis / Heavy Tennis'}</span>
            <span aria-hidden="true">·</span>
            <span>{PITCH_LABELS[answers.pitchBounce]}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-slate-700">{formatInr(answers.budgetInr)}</span>
          </div>

          {/* Quick Demo Switcher */}
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
            <span className="text-slate-400">Switch athlete preset:</span>
            {DEMO_PROFILES.map((profile) => (
              <button
                key={profile.id}
                type="button"
                onClick={() => {
                  onSelectDemoProfile(profile);
                  setSelectedSize(
                    profile.answers.heightCm <= 155
                      ? 'Size 5'
                      : profile.answers.heightCm <= 163
                        ? 'Size 6'
                        : profile.answers.heightCm <= 168
                          ? 'Harrow'
                          : profile.answers.heightCm <= 186
                            ? 'Short Handle'
                            : 'Long Handle'
                  );
                }}
                className={`cursor-pointer hover:text-[#15803D] hover:underline underline-offset-4 transition-colors ${
                  activeDemoName === profile.athleteName
                    ? 'font-semibold text-[#15803D]'
                    : 'font-medium text-slate-600'
                }`}
              >
                {profile.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onEditQuiz}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap self-start lg:self-auto shrink-0"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Edit Quiz Answers</span>
        </button>
      </div>

      {/* HERO BEST MATCH CARD */}
      <section aria-labelledby="best-match-heading" className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Column: High-Trust Studio Photo + Sweet-Spot Profile Diagram */}
          <div className="lg:col-span-6 p-6 sm:p-8 bg-slate-50/60 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-3">
                <span>
                  {bestMatch.bat.series} · {bestMatch.bat.willowType}
                </span>
                <span className="font-mono text-[#15803D] font-semibold">
                  {bestMatch.bat.inStock ? 'In Stock · Hand-Selected' : 'Made to Order'}
                </span>
              </div>

              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-white border border-slate-200">
                <ProductImage
                  src={bestMatch.bat.image}
                  alt={bestMatch.bat.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <SweetSpotDiagram bat={bestMatch.bat} />
          </div>

          {/* Right Column: Contiguous Purchase & Fit Breakdown Module */}
          <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
            <div>
              {/* Match Score Row (Clean unboxed editorial display) */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
                <div>
                  <p className="text-xs font-semibold text-[#15803D]">
                    Best Match for Your Crease Profile
                  </p>
                  <h1
                    id="best-match-heading"
                    className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1"
                  >
                    {bestMatch.bat.name}
                  </h1>
                  <p className="text-sm text-slate-500 mt-1">
                    {bestMatch.bat.willowGrade} · {bestMatch.bat.grains} ·{' '}
                    {bestMatch.bat.pickupWeightG}g Pickup
                  </p>
                </div>

                <div className="text-left sm:text-right shrink-0">
                  <p className="font-mono text-3xl font-bold text-[#15803D] tabular-nums">
                    {bestMatch.matchScore}%
                  </p>
                  <p className="text-xs font-medium text-slate-500">Match Score</p>
                </div>
              </div>

              {/* Match Progress Bar */}
              <div className="mt-4 mb-6">
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#15803D] rounded-full"
                    style={{ width: `${bestMatch.matchScore}%` }}
                  />
                </div>
              </div>

              {/* Dynamic "Why This Fits You" Explanations */}
              <div className="mb-6">
                <h2 className="text-sm font-semibold text-slate-900 mb-3">Why This Fits You</h2>
                <ul className="space-y-2.5">
                  {bestMatch.reasons.map((reason, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <Check
                        className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span className="leading-relaxed">{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Auto-Mapped Size Selector */}
              <div className="pt-5 border-t border-slate-100 mb-6">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-semibold text-slate-900">
                    Selected Bat Size{' '}
                    <span className="text-[#15803D] font-medium">
                      (Recommended: {mappedSize.code})
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={onOpenSizeGuide}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-[#15803D] cursor-pointer"
                  >
                    <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Size Guide</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {BAT_SIZE_CHART.map((spec) => {
                    const active = effectiveSize === spec.code;
                    const isRecommended = mappedSize.code === spec.code;
                    return (
                      <button
                        key={spec.code}
                        type="button"
                        onClick={() => setSelectedSize(spec.code)}
                        className={`px-2.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900'
                            : isRecommended
                              ? 'bg-[#F0FDF4] text-[#15803D] border-[#15803D]'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        {spec.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Knocking-In Add-On */}
              {answers.ballType === 'leather' && (
                <label className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 cursor-pointer mb-6">
                  <div className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={includeKnockingIn}
                      onChange={(e) => setIncludeKnockingIn(e.target.checked)}
                      className="accent-[#15803D] mt-0.5 w-4 h-4 cursor-pointer"
                    />
                    <div>
                      <p className="text-xs sm:text-sm font-semibold text-slate-900">
                        Add Pro Machine + Hand Knocking-In &amp; Extratec
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        6,000 mallet strikes + oiled face &amp; toe guard — ships match-ready.
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-semibold text-slate-800 shrink-0 tabular-nums">
                    +{formatInr(KNOCKING_IN_PRICE)}
                  </span>
                </label>
              )}
            </div>

            {/* Pricing & Primary Add CTA */}
            <div className="pt-5 border-t border-slate-200">
              <div className="flex flex-wrap items-baseline justify-between gap-3 mb-4">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                    {formatInr(
                      answers.ballType === 'leather' ? heroTotalPrice : bestMatch.bat.priceInr
                    )}
                  </span>
                  <span className="font-mono text-sm text-slate-400 line-through tabular-nums">
                    {formatInr(bestMatch.bat.mrpInr)}
                  </span>
                </div>
                <p className="text-xs font-medium text-[#15803D] inline-flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Free 14-day size exchange · Authentic willow guarantee</span>
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  handleAddBat(
                    bestMatch.bat,
                    answers.ballType === 'leather' && includeKnockingIn
                  )
                }
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm sm:text-base font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span>
                  {addedBatId === bestMatch.bat.id
                    ? 'Added to Saved Gear Bag'
                    : `Add ${bestMatch.bat.name} (${effectiveSize}) to Bag`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* VERIFIED REVIEWS FOR THIS BEST MATCH BAT */}
      {bestMatch.bat.reviews.length > 0 && (
        <section className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
          {bestMatch.bat.reviews.map((rev) => (
            <blockquote
              key={rev.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                  <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#D97706]">
                    <Star className="w-3.5 h-3.5 fill-[#D97706]" aria-hidden="true" />
                    {rev.rating.toFixed(1)}
                  </span>
                  <span>
                    Verified {rev.verifiedSize} · {rev.date}
                  </span>
                </div>
                <p className="font-semibold text-slate-900 text-sm mb-1">{rev.headline}</p>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>
              <footer className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500">
                <span className="font-semibold text-slate-800">{rev.author}</span> · {rev.clubRole},{' '}
                {rev.city}
              </footer>
            </blockquote>
          ))}
        </section>
      )}

      {/* RUNNER-UP & UPGRADE COMPARISON CARDS */}
      <section className="mt-14">
        <div className="mb-6">
          <p className="text-sm font-medium text-[#D97706] mb-1">Compare Alternatives</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Best Value Alternative &amp; Pro Grade Upgrade
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            {
              kicker: 'Best Value Alternative',
              kickerColor: 'text-[#15803D]',
              scored: valueAlternative,
              pitchNote: 'High playability below your target budget.',
            },
            {
              kicker: 'Pro Grade Upgrade',
              kickerColor: 'text-[#D97706]',
              scored: proUpgrade,
              pitchNote: 'Higher grain density and tour-level edge rebound.',
            },
          ].map(({ kicker, kickerColor, scored, pitchNote }) => (
            <article
              key={scored.bat.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col sm:flex-row"
            >
              <div className="sm:w-48 lg:w-56 shrink-0 bg-slate-100 aspect-[4/3] sm:aspect-auto">
                <ProductImage
                  src={scored.bat.image}
                  alt={scored.bat.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className={`font-semibold ${kickerColor}`}>{kicker}</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {scored.matchScore}% Match
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 mt-1">
                    {scored.bat.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {scored.bat.willowGrade} · {scored.bat.grains}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 mt-2.5 leading-relaxed">
                    {pitchNote} {scored.bat.tagline}
                  </p>

                  <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="text-slate-400 block">Edges</span>
                      <span className="font-mono font-medium text-slate-900 tabular-nums">
                        {scored.bat.edgeThicknessMm} mm
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Pickup</span>
                      <span className="font-mono font-medium text-slate-900 tabular-nums">
                        {scored.bat.pickupWeightG} g
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Sweet Spot</span>
                      <span className="font-medium text-slate-900">{scored.bat.sweetSpot}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                      {formatInr(scored.bat.priceInr)}
                    </p>
                    <p className="font-mono text-xs text-slate-400 line-through tabular-nums">
                      {formatInr(scored.bat.mrpInr)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddBat(scored.bat, false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-[#15803D] hover:text-white rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {addedBatId === scored.bat.id
                      ? 'Added to Bag'
                      : `Add (${mappedSize.shortLabel})`}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* SIDE-BY-SIDE SPEC COMPARISON TABLE */}
      <section className="mt-12">
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Side-by-Side Specification Comparison
            </h3>
            <p className="text-xs text-slate-500">
              Weight Preference: {WEIGHT_LABELS[answers.weightPreference]} · Size: {effectiveSize}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8FAFC] text-xs text-slate-500">
                  <th className="py-3.5 px-6 font-medium w-44">Specification</th>
                  {comparisonList.map((col) => (
                    <th key={col.label} className="py-3.5 px-5 font-semibold text-slate-900">
                      <span
                        className={`block text-[11px] font-medium mb-0.5 ${
                          col.highlight ? 'text-[#15803D]' : 'text-slate-500'
                        }`}
                      >
                        {col.label}
                      </span>
                      <span className="font-display text-sm">{col.item.bat.name}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                <tr>
                  <td className="py-3 px-6 text-slate-500 font-medium">Match Score</td>
                  {comparisonList.map((col) => (
                    <td
                      key={col.label}
                      className={`py-3 px-5 font-mono font-semibold tabular-nums ${
                        col.highlight ? 'text-[#15803D]' : 'text-slate-800'
                      }`}
                    >
                      {col.item.matchScore}%
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-6 text-slate-500 font-medium">Willow Grade</td>
                  {comparisonList.map((col) => (
                    <td key={col.label} className="py-3 px-5 text-slate-800">
                      {col.item.bat.willowGrade}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-6 text-slate-500 font-medium">Grains</td>
                  {comparisonList.map((col) => (
                    <td key={col.label} className="py-3 px-5 font-mono text-slate-800 tabular-nums">
                      {col.item.bat.grains}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-6 text-slate-500 font-medium">Edge Thickness</td>
                  {comparisonList.map((col) => (
                    <td key={col.label} className="py-3 px-5 font-mono text-slate-800 tabular-nums">
                      {col.item.bat.edgeThicknessMm} mm
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-6 text-slate-500 font-medium">Pickup Weight</td>
                  {comparisonList.map((col) => (
                    <td key={col.label} className="py-3 px-5 font-mono text-slate-800 tabular-nums">
                      {col.item.bat.pickupWeightG} g
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-6 text-slate-500 font-medium">Sweet Spot</td>
                  {comparisonList.map((col) => (
                    <td key={col.label} className="py-3 px-5 text-slate-800">
                      {col.item.bat.sweetSpot}{' '}
                      <span className="text-xs text-slate-500 font-mono">
                        ({col.item.bat.sweetSpotRangeMm.split(' ')[0]}mm+)
                      </span>
                    </td>
                  ))}
                </tr>
                <tr className="bg-[#F8FAFC]/60">
                  <td className="py-3.5 px-6 text-slate-900 font-semibold">Price (INR)</td>
                  {comparisonList.map((col) => (
                    <td
                      key={col.label}
                      className="py-3.5 px-5 font-mono font-bold text-slate-900 tabular-nums"
                    >
                      {formatInr(col.item.bat.priceInr)}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* COMPLETE-THE-KIT BUNDLE */}
      <CompleteKitBundle
        primaryBat={bestMatch.bat}
        mappedSize={mappedSize}
        bundleDiscountEnabled={bundleDiscountEnabled}
        onToggleBundleDiscount={onToggleBundleDiscount}
        onAddBundleToBag={(addons, includeBat) =>
          onAddBundleToBag(bestMatch.bat, effectiveSize, addons, includeBat)
        }
        onAddSingleAddon={onAddSingleAddon}
      />

      {/* Footer Back Action */}
      <div className="mt-14 pt-8 border-t border-slate-200 flex items-center justify-between">
        <button
          type="button"
          onClick={onEditQuiz}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-[#15803D] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Refine answers in 4-Step Quiz</span>
        </button>
        <p className="text-xs text-slate-500">
          All weights verified prior to dispatch from our Meerut &amp; Bengaluru workshops.
        </p>
      </div>
    </div>
  );
}
