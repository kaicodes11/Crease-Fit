import { useState } from 'react';
import { Check, Package, ShoppingBag } from 'lucide-react';
import { KIT_ADDONS } from '../data/catalog';
import { BatSizeSpec, CricketBat, KitAddon } from '../types/creasefit';
import { formatInr } from '../utils/fitEngine';
import { ProductImage } from './ProductImage';

interface CompleteKitBundleProps {
  primaryBat: CricketBat;
  mappedSize: BatSizeSpec;
  bundleDiscountEnabled: boolean;
  onToggleBundleDiscount: (enabled: boolean) => void;
  onAddBundleToBag: (addons: KitAddon[], includeBat: boolean) => void;
  onAddSingleAddon: (addon: KitAddon, size: string) => void;
}

export function CompleteKitBundle({
  primaryBat,
  mappedSize,
  bundleDiscountEnabled,
  onToggleBundleDiscount,
  onAddBundleToBag,
  onAddSingleAddon,
}: CompleteKitBundleProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>(KIT_ADDONS.map((a) => a.id));
  const [includeBatInBundle, setIncludeBatInBundle] = useState(true);
  const [justAddedBundle, setJustAddedBundle] = useState(false);

  const toggleAddon = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectedAddons = KIT_ADDONS.filter((addon) => selectedIds.includes(addon.id));
  const addonsTotal = selectedAddons.reduce((sum, item) => sum + item.priceInr, 0);
  const baseTotal = addonsTotal + (includeBatInBundle ? primaryBat.priceInr : 0);
  const qualifiesForDiscount = bundleDiscountEnabled && selectedAddons.length >= 2;
  const discountAmount = qualifiesForDiscount ? Math.round(baseTotal * 0.1) : 0;
  const finalBundleTotal = baseTotal - discountAmount;

  const handleAddBundle = () => {
    if (selectedAddons.length === 0 && !includeBatInBundle) return;
    onAddBundleToBag(selectedAddons, includeBatInBundle);
    setJustAddedBundle(true);
    window.setTimeout(() => setJustAddedBundle(false), 2000);
  };

  return (
    <section className="mt-16 pt-14 border-t border-slate-200">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <p className="text-sm font-medium text-[#15803D] mb-1">
            Complete-the-Kit · Auto-Sized for {mappedSize.heightRangeFt}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Protective gear pre-matched to your height
          </h2>
          <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
            Every pad, glove, helmet, and kitbag below is automatically set to{' '}
            <span className="font-semibold text-slate-900">{mappedSize.protectiveSize}</span> /{' '}
            <span className="font-semibold text-slate-900">{mappedSize.helmetSize}</span> so you
            never face mismatched sizing returns.
          </p>
        </div>

        {/* 10% Complete Kit Bundle Discount Toggle */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-4 shrink-0">
          <div>
            <p className="text-sm font-semibold text-slate-900">10% Complete Kit Bundle</p>
            <p className="text-xs text-slate-500">
              Applies automatically with 2+ kit items
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={bundleDiscountEnabled}
            onClick={() => onToggleBundleDiscount(!bundleDiscountEnabled)}
            className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2 ${
              bundleDiscountEnabled ? 'bg-[#15803D]' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                bundleDiscountEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* 4-Column Auto-Sized Kit Add-On Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {KIT_ADDONS.map((addon) => {
          const isSelected = selectedIds.includes(addon.id);
          const autoSize = addon.sizeFromProfile(mappedSize);

          return (
            <div
              key={addon.id}
              className={`bg-white border rounded-xl overflow-hidden flex flex-col transition-colors ${
                isSelected ? 'border-[#15803D]' : 'border-slate-200'
              }`}
            >
              <div className="aspect-[4/3] bg-slate-100 overflow-hidden relative">
                <ProductImage
                  src={addon.image}
                  alt={addon.name}
                  className={`w-full h-full ${addon.imageFocusClass}`}
                />
                <button
                  type="button"
                  onClick={() => toggleAddon(addon.id)}
                  aria-label={`${isSelected ? 'Remove' : 'Include'} ${addon.name} in kit bundle`}
                  className={`absolute top-3 right-3 w-7 h-7 rounded-md flex items-center justify-center border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#15803D] border-[#15803D] text-white'
                      : 'bg-white/95 border-slate-300 text-transparent hover:border-slate-500'
                  }`}
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="p-4 flex flex-col flex-1 justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {addon.category} · <span className="text-[#15803D] font-semibold">{autoSize}</span>
                  </p>
                  <h3 className="font-display text-base font-semibold text-slate-900 mt-1 leading-snug">
                    {addon.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{addon.specLine}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                      {formatInr(addon.priceInr)}
                    </p>
                    <p className="font-mono text-xs text-slate-400 line-through tabular-nums">
                      {formatInr(addon.mrpInr)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onAddSingleAddon(addon, autoSize)}
                    className="px-3 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Add Solo
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bundle Summary Action Bar */}
      <div className="mt-6 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-[#F0FDF4] text-[#15803D] flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <p className="font-display text-base font-semibold text-slate-900">
                Bundle Summary ({selectedAddons.length} gear items
                {includeBatInBundle ? ` + ${primaryBat.name}` : ''})
              </p>
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeBatInBundle}
                  onChange={(e) => setIncludeBatInBundle(e.target.checked)}
                  className="accent-[#15803D] w-3.5 h-3.5 cursor-pointer"
                />
                <span>Include Best Match bat ({mappedSize.shortLabel})</span>
              </label>
            </div>

            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {qualifiesForDiscount ? (
                <>
                  10% Complete Kit Bundle active — you save{' '}
                  <span className="font-mono font-semibold text-[#15803D] tabular-nums">
                    {formatInr(discountAmount)}
                  </span>{' '}
                  on this kit.
                </>
              ) : (
                'Select at least 2 gear add-ons with the bundle toggle enabled to unlock 10% off.'
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-5">
          <div className="text-left lg:text-right">
            {discountAmount > 0 && (
              <p className="font-mono text-xs text-slate-400 line-through tabular-nums">
                {formatInr(baseTotal)}
              </p>
            )}
            <p className="font-mono text-xl font-bold text-slate-900 tabular-nums">
              {formatInr(finalBundleTotal)}
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddBundle}
            disabled={selectedAddons.length === 0 && !includeBatInBundle}
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] disabled:bg-slate-300 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>{justAddedBundle ? 'Added Kit to Gear Bag' : 'Add Complete Kit to Bag'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
