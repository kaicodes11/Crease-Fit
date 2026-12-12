import { BAT_SIZE_CHART, CRICKET_BATS } from '../data/catalog';
import {
  BatSizeSpec,
  CricketBat,
  PitchBounce,
  PlayerRole,
  QuizAnswers,
  RecommendationSet,
  ScoredBat,
  ShotZone,
  WeightPreference,
} from '../types/creasefit';

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function cmToFeetInches(cm: number): { feet: number; inches: number; formatted: string } {
  const totalInches = Math.round(cm / 2.54);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return { feet, inches, formatted: `${feet}'${inches}"` };
}

export function mapHeightToBatSize(heightCm: number): BatSizeSpec {
  if (heightCm <= 155) return BAT_SIZE_CHART[0]; // Size 5
  if (heightCm <= 163) return BAT_SIZE_CHART[1]; // Size 6
  if (heightCm <= 168) return BAT_SIZE_CHART[2]; // Harrow
  if (heightCm <= 186) return BAT_SIZE_CHART[3]; // Short Handle
  return BAT_SIZE_CHART[4]; // Long Handle
}

export const ROLE_LABELS: Record<PlayerRole, string> = {
  anchor: 'Anchor Batter',
  power_hitter: 'Power Hitter',
  all_rounder: 'All-Rounder',
  wicketkeeper: 'Wicketkeeper',
};

export const SHOT_LABELS: Record<ShotZone, string> = {
  front_foot: 'Front-Foot Drive',
  back_foot: 'Back-Foot Pull & Cut',
  all_round: '360° All-Round',
};

export const PITCH_LABELS: Record<PitchBounce, string> = {
  low_slow: 'Low & Slow Turf',
  medium_true: 'Medium & True',
  hard_bouncy: 'Hard & Bouncy',
};

export const WEIGHT_LABELS: Record<WeightPreference, string> = {
  featherlight: 'Featherlight (<1140g)',
  balanced: 'Balanced (1150–1180g)',
  heavy: 'Heavy (1190g+)',
};

function scoreBatForUser(bat: CricketBat, answers: QuizAnswers, mappedSize: BatSizeSpec): ScoredBat {
  let score = 50;

  // 1. Ball compatibility (critical)
  if (bat.ballCompatibility.includes(answers.ballType)) {
    score += 18;
    // Extra bonus for specialist tennis bats when tennis is picked
    if (answers.ballType === 'tennis' && bat.ballCompatibility.length === 1) {
      score += 4;
    }
  } else {
    score -= 32;
  }

  // 2. Pitch bounce & sweet-spot synergy
  if (bat.idealPitches.includes(answers.pitchBounce)) {
    score += 10;
  } else {
    score += 2;
  }

  // 3. Shot zone alignment
  if (bat.idealShots.includes(answers.shotZone)) {
    score += 8;
  } else {
    score += 2;
  }

  // 4. Role match
  if (bat.idealRoles.includes(answers.role)) {
    score += 6;
  }

  // 5. Pickup weight preference
  if (bat.weightCategory === answers.weightPreference) {
    score += 8;
  } else if (
    (bat.weightCategory === 'balanced' && answers.weightPreference !== 'balanced') ||
    (answers.weightPreference === 'balanced' && bat.weightCategory !== 'balanced')
  ) {
    score += 3;
  } else {
    score -= 4;
  }

  // 6. Budget fit (sweet spot around user's budget without overshooting excessively)
  const ratio = bat.priceInr / Math.max(answers.budgetInr, 2500);
  if (ratio <= 1.05 && ratio >= 0.72) {
    score += 8;
  } else if (ratio < 0.72 && ratio >= 0.45) {
    score += 4;
  } else if (ratio <= 1.2) {
    score += 2;
  } else if (ratio > 1.35) {
    score -= 14;
  } else if (ratio > 1.2) {
    score -= 7;
  }

  const clampedScore = Math.max(68, Math.min(98, Math.round(score)));
  const reasons = buildDynamicReasons(bat, answers, mappedSize);

  return { bat, matchScore: clampedScore, reasons };
}

function buildDynamicReasons(
  bat: CricketBat,
  answers: QuizAnswers,
  mappedSize: BatSizeSpec
): string[] {
  const heightDisplay = `${cmToFeetInches(answers.heightCm).formatted} (${answers.heightCm} cm)`;
  const reasons: string[] = [];

  // Size mapping reason
  reasons.push(
    `Auto-sized to ${mappedSize.code} (${mappedSize.totalLengthCm} cm total length) for your ${heightDisplay} frame so your bottom hand stays aligned through the shot.`
  );

  // Sweet spot & pitch/shot zone reason
  const pitchText = PITCH_LABELS[answers.pitchBounce];
  const shotText = SHOT_LABELS[answers.shotZone];
  reasons.push(
    `${bat.sweetSpot} sweet spot (${bat.sweetSpotRangeMm}) matches ${pitchText.toLowerCase()} bounce and generates crisp rebound for ${shotText.toLowerCase()} play.`
  );

  // Weight & edge reason
  const roleText = ROLE_LABELS[answers.role];
  reasons.push(
    `${bat.pickupWeightG}g pickup with ${bat.edgeThicknessMm}mm edges aligns with your ${WEIGHT_LABELS[answers.weightPreference].split(' ')[0].toLowerCase()} preference and ${roleText.toLowerCase()} demands.`
  );

  // Ball & willow grade reason
  if (answers.ballType === 'tennis') {
    reasons.push(
      `${bat.willowGrade} blade resists hard-tennis compression while maximizing bat speed and boundary carry.`
    );
  } else {
    reasons.push(
      `${bat.willowGrade} (${bat.grains}) provides tournament-grade leather-ball rebound within your ${formatInr(answers.budgetInr)} target range.`
    );
  }

  return reasons;
}

export function computeRecommendations(answers: QuizAnswers): RecommendationSet {
  const mappedSize = mapHeightToBatSize(answers.heightCm);

  // Filter compatible pool first
  const compatible = CRICKET_BATS.filter((b) => b.ballCompatibility.includes(answers.ballType));
  const pool = compatible.length >= 3 ? compatible : CRICKET_BATS;

  const scoredAll = pool
    .map((bat) => scoreBatForUser(bat, answers, mappedSize))
    .sort((a, b) => {
      if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
      // Tie-breaker: closer to budget
      const diffA = Math.abs(a.bat.priceInr - answers.budgetInr);
      const diffB = Math.abs(b.bat.priceInr - answers.budgetInr);
      return diffA - diffB;
    });

  const bestMatch = scoredAll[0];
  const remaining = scoredAll.slice(1);

  // Best Value Alternative: cheaper than bestMatch (or cheapest high-scoring alternative)
  const cheaperCandidates = remaining
    .filter((item) => item.bat.priceInr < bestMatch.bat.priceInr)
    .sort((a, b) => b.matchScore - a.matchScore);

  const valueAlternative =
    cheaperCandidates[0] ??
    [...remaining].sort((a, b) => a.bat.priceInr - b.bat.priceInr)[0];

  // Pro Grade Upgrade: higher grade or higher price than bestMatch (excluding valueAlternative)
  const upgradePool = remaining.filter((item) => item.bat.id !== valueAlternative.bat.id);
  const higherGradeCandidates = upgradePool
    .filter(
      (item) =>
        item.bat.priceInr > bestMatch.bat.priceInr ||
        item.bat.gradeRank > bestMatch.bat.gradeRank
    )
    .sort((a, b) => {
      // Prefer closest step up in price with highest match score
      const scoreDiff = b.matchScore - a.matchScore;
      if (Math.abs(scoreDiff) > 4) return scoreDiff;
      return a.bat.priceInr - b.bat.priceInr;
    });

  // If tennis user already got top tennis bat, offer Valley Pro KW or Monarch G4 as upgrade
  let proUpgrade = higherGradeCandidates[0];
  if (!proUpgrade) {
    const fallbackUpgrade = CRICKET_BATS.filter(
      (b) => b.id !== bestMatch.bat.id && b.id !== valueAlternative.bat.id && b.priceInr > bestMatch.bat.priceInr
    )
      .sort((a, b) => a.priceInr - b.priceInr)[0];

    if (fallbackUpgrade) {
      proUpgrade = scoreBatForUser(fallbackUpgrade, answers, mappedSize);
    } else {
      proUpgrade = upgradePool[0] ?? remaining[0];
    }
  }

  return {
    bestMatch,
    valueAlternative,
    proUpgrade,
    mappedSize,
  };
}
