export type PlayerRole = 'anchor' | 'power_hitter' | 'all_rounder' | 'wicketkeeper';

export type ShotZone = 'front_foot' | 'back_foot' | 'all_round';

export type AgeBracket = 'junior' | 'youth' | 'senior';

export type BallType = 'leather' | 'tennis';

export type PitchBounce = 'low_slow' | 'medium_true' | 'hard_bouncy';

export type WeightPreference = 'featherlight' | 'balanced' | 'heavy';

export type BatSizeCode = 'Size 5' | 'Size 6' | 'Harrow' | 'Short Handle' | 'Long Handle';

export type SweetSpotProfile = 'Low' | 'Mid-Low' | 'Mid' | 'Mid-High';

export interface QuizAnswers {
  role: PlayerRole;
  shotZone: ShotZone;
  ageBracket: AgeBracket;
  heightCm: number;
  ballType: BallType;
  pitchBounce: PitchBounce;
  budgetInr: number;
  weightPreference: WeightPreference;
}

export interface BatSizeSpec {
  code: BatSizeCode;
  shortLabel: string;
  heightRangeCm: string;
  heightRangeFt: string;
  totalLengthCm: number;
  bladeWidthCm: number;
  ageGuide: string;
  protectiveSize: string;
  helmetSize: string;
  glovesSize: string;
}

export interface ProductReview {
  id: string;
  author: string;
  clubRole: string;
  city: string;
  rating: number;
  verifiedSize: BatSizeCode;
  headline: string;
  comment: string;
  date: string;
}

export interface CricketBat {
  id: string;
  name: string;
  series: string;
  willowType: 'English Willow' | 'Kashmir Willow';
  willowGrade: string;
  gradeRank: number; // 1 (entry) to 6 (reserve)
  grains: string;
  edgeThicknessMm: number;
  spineHeightMm: number;
  pickupWeightG: number;
  weightCategory: WeightPreference;
  sweetSpot: SweetSpotProfile;
  sweetSpotRangeMm: string;
  sweetSpotCenterPct: number; // 0 = toe, 100 = shoulder
  bowCurve: 'Subtle' | 'Pronounced' | 'Full Sweeping';
  ballCompatibility: BallType[];
  idealRoles: PlayerRole[];
  idealPitches: PitchBounce[];
  idealShots: ShotZone[];
  priceInr: number;
  mrpInr: number;
  image: string;
  tagline: string;
  craftNote: string;
  inStock: boolean;
  reviews: ProductReview[];
}

export interface KitAddon {
  id: string;
  category: 'Batting Pads' | 'Batting Gloves' | 'Helmet' | 'Kitbag';
  name: string;
  specLine: string;
  description: string;
  priceInr: number;
  mrpInr: number;
  image: string;
  imageFocusClass: string;
  sizeFromProfile: (spec: BatSizeSpec) => string;
}

export interface ScoredBat {
  bat: CricketBat;
  matchScore: number;
  reasons: string[];
}

export interface RecommendationSet {
  bestMatch: ScoredBat;
  valueAlternative: ScoredBat;
  proUpgrade: ScoredBat;
  mappedSize: BatSizeSpec;
}

export interface CartItem {
  cartKey: string;
  productId: string;
  name: string;
  category: string;
  size: string;
  priceInr: number;
  quantity: number;
  image: string;
  imageFocusClass?: string;
  isBat?: boolean;
  knockingInAdded?: boolean;
}

export interface DemoProfile {
  id: string;
  label: string;
  athleteName: string;
  summary: string;
  answers: QuizAnswers;
}
