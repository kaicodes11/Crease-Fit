import { useEffect, useMemo, useState } from 'react';
import { ActiveView, Header } from './components/Header';
import { HeroLanding } from './components/HeroLanding';
import { BatSelectorQuiz } from './components/BatSelectorQuiz';
import { RecommendationResults } from './components/RecommendationResults';
import { SizeGuideModal } from './components/SizeGuideModal';
import { CartDrawer } from './components/CartDrawer';
import { DEMO_PROFILES } from './data/catalog';
import {
  BatSizeCode,
  CartItem,
  CricketBat,
  DemoProfile,
  KitAddon,
  QuizAnswers,
} from './types/creasefit';
import { computeRecommendations, mapHeightToBatSize } from './utils/fitEngine';

const CART_STORAGE_KEY = 'creasefit_gear_bag_v1';
const KNOCKING_IN_FEE = 600;

const DEFAULT_ANSWERS: QuizAnswers = {
  role: 'power_hitter',
  shotZone: 'front_foot',
  ageBracket: 'senior',
  heightCm: 178,
  ballType: 'leather',
  pitchBounce: 'low_slow',
  budgetInr: 18000,
  weightPreference: 'balanced',
};

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('landing');
  const [answers, setAnswers] = useState<QuizAnswers>(DEFAULT_ANSWERS);
  const [activeDemoId, setActiveDemoId] = useState<string>(DEMO_PROFILES[0].id);
  const [activeDemoName, setActiveDemoName] = useState<string | null>(null);
  const [bundleDiscountEnabled, setBundleDiscountEnabled] = useState<boolean>(true);
  const [cartItems, setCartItems] = useState<CartItem[]>(loadInitialCart);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota issues in restricted browsing environments
    }
  }, [cartItems]);

  const recommendations = useMemo(() => computeRecommendations(answers), [answers]);
  const mappedSize = useMemo(() => mapHeightToBatSize(answers.heightCm), [answers.heightCm]);
  const totalBagCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (view: ActiveView) => {
    setActiveView(view);
    scrollToTop();
  };

  const handleLoadDemoProfile = (profile: DemoProfile) => {
    setAnswers(profile.answers);
    setActiveDemoId(profile.id);
    setActiveDemoName(profile.athleteName);
    setActiveView('results');
    scrollToTop();
  };

  const handleAnswersChange = (next: QuizAnswers) => {
    setAnswers(next);
    setActiveDemoName(null);
  };

  const addItemToCart = (incoming: Omit<CartItem, 'quantity'>) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.cartKey === incoming.cartKey);
      if (existing) {
        return prev.map((item) =>
          item.cartKey === incoming.cartKey ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...incoming, quantity: 1 }];
    });
  };

  const handleAddBatToBag = (
    bat: CricketBat,
    size: BatSizeCode,
    knockingIn: boolean,
    openDrawer = true
  ) => {
    const unitPrice = bat.priceInr + (knockingIn ? KNOCKING_IN_FEE : 0);
    addItemToCart({
      cartKey: `${bat.id}__${size}__${knockingIn ? 'knocked' : 'raw'}`,
      productId: bat.id,
      name: bat.name,
      category: bat.willowType,
      size,
      priceInr: unitPrice,
      image: bat.image,
      isBat: true,
      knockingInAdded: knockingIn,
    });
    if (openDrawer) setIsBagOpen(true);
  };

  const handleAddSingleAddon = (addon: KitAddon, size: string) => {
    addItemToCart({
      cartKey: `${addon.id}__${size}`,
      productId: addon.id,
      name: addon.name,
      category: addon.category,
      size,
      priceInr: addon.priceInr,
      image: addon.image,
      imageFocusClass: addon.imageFocusClass,
      isBat: false,
    });
    setIsBagOpen(true);
  };

  const handleAddBundleToBag = (
    bat: CricketBat,
    batSize: BatSizeCode,
    addons: KitAddon[],
    includeBat: boolean
  ) => {
    if (includeBat) {
      handleAddBatToBag(bat, batSize, false, false);
    }
    addons.forEach((addon) => {
      const autoSize = addon.sizeFromProfile(mappedSize);
      addItemToCart({
        cartKey: `${addon.id}__${autoSize}`,
        productId: addon.id,
        name: addon.name,
        category: addon.category,
        size: autoSize,
        priceInr: addon.priceInr,
        image: addon.image,
        imageFocusClass: addon.imageFocusClass,
        isBat: false,
      });
    });
    setIsBagOpen(true);
  };

  const handleUpdateQuantity = (cartKey: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (cartKey: string) => {
    setCartItems((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <Header
        activeView={activeView}
        bagCount={totalBagCount}
        onNavigate={handleNavigate}
        onOpenSizeGuide={() => setIsSizeGuideOpen(true)}
        onOpenBag={() => setIsBagOpen(true)}
      />

      <main className="flex-1">
        {activeView === 'landing' && (
          <HeroLanding
            demoModeActive={Boolean(activeDemoName)}
            activeDemoId={activeDemoId}
            onStartQuiz={() => handleNavigate('quiz')}
            onToggleDemoProfile={handleLoadDemoProfile}
            onOpenSizeGuide={() => setIsSizeGuideOpen(true)}
            onQuickAddBat={(bat) => handleAddBatToBag(bat, 'Short Handle', false, true)}
          />
        )}

        {activeView === 'quiz' && (
          <BatSelectorQuiz
            answers={answers}
            onChangeAnswers={handleAnswersChange}
            onComplete={() => handleNavigate('results')}
            onLoadDemoProfile={handleLoadDemoProfile}
            onOpenSizeGuide={() => setIsSizeGuideOpen(true)}
          />
        )}

        {activeView === 'results' && (
          <RecommendationResults
            answers={answers}
            recommendations={recommendations}
            activeDemoName={activeDemoName}
            bundleDiscountEnabled={bundleDiscountEnabled}
            onToggleBundleDiscount={setBundleDiscountEnabled}
            onEditQuiz={() => handleNavigate('quiz')}
            onSelectDemoProfile={handleLoadDemoProfile}
            onOpenSizeGuide={() => setIsSizeGuideOpen(true)}
            onAddBatToBag={(bat, size, knocking) => handleAddBatToBag(bat, size, knocking, true)}
            onAddBundleToBag={handleAddBundleToBag}
            onAddSingleAddon={handleAddSingleAddon}
          />
        )}
      </main>

      {/* Clean Minimal D2C Footer */}
      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            <span className="font-display font-bold text-slate-900 text-sm">CreaseFit</span>
            <span className="mx-2 text-slate-300">·</span>
            <span>Hand-Selected English &amp; Kashmir Willow Fitting Studio</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('quiz')}
              className="hover:text-slate-900 cursor-pointer"
            >
              4-Step Bat Selector
            </button>
            <button
              type="button"
              onClick={() => setIsSizeGuideOpen(true)}
              className="hover:text-slate-900 cursor-pointer"
            >
              Height Size Chart
            </button>
            <button
              type="button"
              onClick={() => setIsBagOpen(true)}
              className="hover:text-slate-900 cursor-pointer"
            >
              Saved Gear Bag ({totalBagCount})
            </button>
            <span>© {new Date().getFullYear()} CreaseFit</span>
          </div>
        </div>
      </footer>

      <SizeGuideModal
        isOpen={isSizeGuideOpen}
        highlightedSize={mappedSize.code}
        onClose={() => setIsSizeGuideOpen(false)}
      />

      <CartDrawer
        isOpen={isBagOpen}
        items={cartItems}
        bundleDiscountEnabled={bundleDiscountEnabled}
        onToggleBundleDiscount={setBundleDiscountEnabled}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearBag={() => setCartItems([])}
        onClose={() => setIsBagOpen(false)}
        onStartQuiz={() => handleNavigate('quiz')}
      />
    </div>
  );
}
