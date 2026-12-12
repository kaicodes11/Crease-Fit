import { FormEvent, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { CartItem } from '../types/creasefit';
import { formatInr } from '../utils/fitEngine';
import { ProductImage } from './ProductImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  bundleDiscountEnabled: boolean;
  onToggleBundleDiscount: (enabled: boolean) => void;
  onUpdateQuantity: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onClearBag: () => void;
  onClose: () => void;
  onStartQuiz: () => void;
}

type DrawerStep = 'bag' | 'checkout' | 'confirmed';

export function CartDrawer({
  isOpen,
  items,
  bundleDiscountEnabled,
  onToggleBundleDiscount,
  onUpdateQuantity,
  onRemoveItem,
  onClearBag,
  onClose,
  onStartQuiz,
}: CartDrawerProps) {
  const [drawerStep, setDrawerStep] = useState<DrawerStep>('bag');
  const [customerName, setCustomerName] = useState('Rohan Deshmukh');
  const [phone, setPhone] = useState('9820411890');
  const [address, setAddress] = useState('42 Baner Road, Near Balewadi Stadium');
  const [pincode, setPincode] = useState('411045');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'cod'>('upi');
  const [formError, setFormError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderId: string;
    total: number;
    itemCount: number;
    payment: 'upi' | 'cod';
    name: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  // Reset back to bag view if drawer closes after confirmation
  useEffect(() => {
    if (!isOpen && drawerStep === 'confirmed') {
      setDrawerStep('bag');
    }
  }, [isOpen, drawerStep]);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.priceInr * item.quantity, 0);

  // Eligible for 10% Complete Kit Bundle discount if 2+ non-bat kit items (or 3+ total gear items)
  const kitAddonCount = items
    .filter((i) => !i.isBat)
    .reduce((sum, i) => sum + i.quantity, 0);
  const eligibleForBundle = kitAddonCount >= 2;
  const bundleDiscount =
    bundleDiscountEnabled && eligibleForBundle ? Math.round(subtotal * 0.1) : 0;

  const afterDiscount = subtotal - bundleDiscount;
  const freeShippingThreshold = 4999;
  const shippingFee = afterDiscount === 0 || afterDiscount >= freeShippingThreshold ? 0 : 250;
  const finalTotal = afterDiscount + shippingFee;

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (customerName.trim().length < 2) {
      setFormError('Please enter the recipient full name.');
      return;
    }
    if (!/^\d{10}$/.test(phone.replace(/\s+/g, ''))) {
      setFormError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (address.trim().length < 8) {
      setFormError('Please enter a complete delivery street address.');
      return;
    }
    if (!/^\d{6}$/.test(pincode.trim())) {
      setFormError('Please enter a valid 6-digit pincode.');
      return;
    }

    setFormError('');
    const orderNumber = `CF-${Math.floor(1000 + Math.random() * 9000)}`;
    setConfirmedOrder({
      orderId: orderNumber,
      total: finalTotal,
      itemCount: totalItems,
      payment: paymentMethod,
      name: customerName.trim(),
    });
    onClearBag();
    setDrawerStep('confirmed');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Saved Gear Bag Drawer"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs"
          />

          {/* Slide-Over Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md bg-white h-full flex flex-col border-l border-slate-200 shadow-2xl"
          >
            {/* Drawer Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                {drawerStep === 'checkout' && (
                  <button
                    type="button"
                    onClick={() => setDrawerStep('bag')}
                    aria-label="Back to gear bag"
                    className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {drawerStep === 'bag' && `Saved Gear Bag (${totalItems})`}
                  {drawerStep === 'checkout' && 'Checkout Preview'}
                  {drawerStep === 'confirmed' && 'Order Confirmed'}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Gear Bag"
                className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* STEP 1: BAG ITEMS */}
            {drawerStep === 'bag' && (
              <>
                <div className="flex-1 overflow-y-auto p-6">
                  {items.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-12">
                      <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mb-4">
                        <ShoppingBag className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <p className="font-display text-lg font-semibold text-slate-900">
                        Your gear bag is empty
                      </p>
                      <p className="text-sm text-slate-500 mt-1.5 max-w-xs">
                        Run the 4-step bat selector to find your height-mapped willow and auto-sized
                        kit.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onStartQuiz();
                        }}
                        className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors cursor-pointer"
                      >
                        Start Bat Selector
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Free Delivery Progress */}
                      <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-center gap-2.5 text-xs text-slate-700">
                        <Truck className="w-4 h-4 text-[#15803D] shrink-0" aria-hidden="true" />
                        {afterDiscount >= freeShippingThreshold ? (
                          <span>
                            Unlocked <span className="font-semibold text-[#15803D]">Free Insured Express Delivery</span> across India.
                          </span>
                        ) : (
                          <span>
                            Add{' '}
                            <span className="font-mono font-semibold text-slate-900 tabular-nums">
                              {formatInr(freeShippingThreshold - afterDiscount)}
                            </span>{' '}
                            more for free express shipping.
                          </span>
                        )}
                      </div>

                      {/* Itemized List */}
                      <ul className="divide-y divide-slate-100">
                        {items.map((item) => (
                          <li key={item.cartKey} className="py-4 flex gap-3.5">
                            <div className="w-20 h-20 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden shrink-0">
                              <ProductImage
                                src={item.image}
                                alt={item.name}
                                className={`w-full h-full ${item.imageFocusClass || 'object-cover'}`}
                              />
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="text-xs text-slate-500 truncate">
                                    {item.category} · {item.size}
                                  </p>
                                  <p className="font-semibold text-sm text-slate-900 leading-snug mt-0.5">
                                    {item.name}
                                  </p>
                                  {item.knockingInAdded && (
                                    <p className="text-[11px] font-medium text-[#15803D] mt-0.5">
                                      Includes Pro Knocking-In (+₹600)
                                    </p>
                                  )}
                                </div>

                                <button
                                  type="button"
                                  onClick={() => onRemoveItem(item.cartKey)}
                                  aria-label={`Remove ${item.name}`}
                                  className="p-1 text-slate-400 hover:text-red-600 transition-colors cursor-pointer shrink-0"
                                >
                                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                                </button>
                              </div>

                              <div className="mt-3 flex items-center justify-between gap-2">
                                <div className="inline-flex items-center border border-slate-200 rounded-lg">
                                  <button
                                    type="button"
                                    onClick={() => onUpdateQuantity(item.cartKey, -1)}
                                    aria-label={`Decrease quantity of ${item.name}`}
                                    className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                                  >
                                    <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                                  </button>
                                  <span className="w-8 text-center font-mono text-xs font-semibold text-slate-900 tabular-nums">
                                    {item.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => onUpdateQuantity(item.cartKey, 1)}
                                    aria-label={`Increase quantity of ${item.name}`}
                                    className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                                  >
                                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                                  </button>
                                </div>

                                <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                                  {formatInr(item.priceInr * item.quantity)}
                                </p>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>

                      {/* Bundle Discount Toggle Inside Bag */}
                      {eligibleForBundle && (
                        <div className="p-3.5 rounded-xl bg-[#F0FDF4] border border-[#15803D]/25 flex items-center justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold text-[#15803D]">
                              10% Complete Kit Bundle Discount
                            </p>
                            <p className="text-[11px] text-slate-600 mt-0.5">
                              {bundleDiscountEnabled
                                ? `Saving ${formatInr(bundleDiscount)} on this order`
                                : 'Toggle on to apply 10% kit savings'}
                            </p>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={bundleDiscountEnabled}
                            onClick={() => onToggleBundleDiscount(!bundleDiscountEnabled)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                              bundleDiscountEnabled ? 'bg-[#15803D]' : 'bg-slate-300'
                            }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                bundleDiscountEnabled ? 'translate-x-6' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Bag Footer Summary */}
                {items.length > 0 && (
                  <div className="p-6 border-t border-slate-200 bg-[#F8FAFC] space-y-3">
                    <div className="space-y-1.5 text-sm">
                      <div className="flex justify-between text-slate-600">
                        <span>Subtotal</span>
                        <span className="font-mono tabular-nums">{formatInr(subtotal)}</span>
                      </div>

                      {bundleDiscount > 0 && (
                        <div className="flex justify-between text-[#15803D] font-medium">
                          <span>Complete Kit Bundle (10%)</span>
                          <span className="font-mono tabular-nums">
                            −{formatInr(bundleDiscount)}
                          </span>
                        </div>
                      )}

                      <div className="flex justify-between text-slate-600">
                        <span>Insured Delivery</span>
                        <span className="font-mono tabular-nums">
                          {shippingFee === 0 ? 'Free' : formatInr(shippingFee)}
                        </span>
                      </div>

                      <div className="pt-2.5 border-t border-slate-200 flex justify-between text-base font-bold text-slate-900">
                        <span>Total (INR)</span>
                        <span className="font-mono tabular-nums">{formatInr(finalTotal)}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setDrawerStep('checkout')}
                      className="w-full py-3.5 px-5 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors cursor-pointer"
                    >
                      Proceed to Checkout Preview
                    </button>
                  </div>
                )}
              </>
            )}

            {/* STEP 2: SIMULATED CHECKOUT PREVIEW */}
            {drawerStep === 'checkout' && (
              <form
                onSubmit={handleCheckoutSubmit}
                className="flex-1 flex flex-col overflow-y-auto"
              >
                <div className="p-6 space-y-5 flex-1">
                  <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-center justify-between text-sm">
                    <span className="text-slate-600">
                      Order Summary ({totalItems} {totalItems === 1 ? 'item' : 'items'})
                    </span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      {formatInr(finalTotal)}
                    </span>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700"
                    >
                      {formError}
                    </div>
                  )}

                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="checkout-name"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Player / Recipient Full Name
                      </label>
                      <input
                        id="checkout-name"
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D] focus:border-[#15803D]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-phone"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Mobile Number (India +91)
                      </label>
                      <input
                        id="checkout-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D] focus:border-[#15803D]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-address"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Delivery Address
                      </label>
                      <textarea
                        id="checkout-address"
                        rows={2}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D] focus:border-[#15803D]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-pincode"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Pincode
                      </label>
                      <input
                        id="checkout-pincode"
                        type="text"
                        maxLength={6}
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D] focus:border-[#15803D]"
                      />
                    </div>

                    <div>
                      <span className="block text-xs font-semibold text-slate-700 mb-2">
                        Payment Preference
                      </span>
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('upi')}
                          className={`p-3 text-left rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                            paymentMethod === 'upi'
                              ? 'border-[#15803D] bg-[#F0FDF4] text-[#15803D]'
                              : 'border-slate-200 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          UPI / Cards
                          <span className="block font-normal text-[11px] text-slate-500 mt-0.5">
                            Instant dispatch
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('cod')}
                          className={`p-3 text-left rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                            paymentMethod === 'cod'
                              ? 'border-[#15803D] bg-[#F0FDF4] text-[#15803D]'
                              : 'border-slate-200 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          Cash on Delivery
                          <span className="block font-normal text-[11px] text-slate-500 mt-0.5">
                            Pay at doorstep
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 border-t border-slate-200 bg-[#F8FAFC] space-y-3">
                  <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0" aria-hidden="true" />
                    <span>
                      Simulated D2C checkout preview — no real payment is charged.
                    </span>
                  </p>
                  <button
                    type="submit"
                    className="w-full py-3.5 px-5 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors cursor-pointer"
                  >
                    Place Demo Order · {formatInr(finalTotal)}
                  </button>
                </div>
              </form>
            )}

            {/* STEP 3: ORDER CONFIRMED RECEIPT */}
            {drawerStep === 'confirmed' && confirmedOrder && (
              <div className="flex-1 p-6 flex flex-col justify-between">
                <div className="py-8 text-center">
                  <div className="w-14 h-14 rounded-full bg-[#F0FDF4] text-[#15803D] flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
                  </div>
                  <p className="font-mono text-xs font-semibold text-[#15803D]">
                    Order #{confirmedOrder.orderId} Confirmed
                  </p>
                  <h3 className="font-display text-2xl font-bold text-slate-900 mt-1">
                    Preparing Your Fitted Willow
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    Thank you, {confirmedOrder.name}. Our master bat makers are grain-verifying and
                    weighing your order prior to dispatch.
                  </p>

                  <dl className="mt-6 p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 text-left text-xs space-y-2.5">
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Order Reference</dt>
                      <dd className="font-mono font-semibold text-slate-900">
                        #{confirmedOrder.orderId}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Items Packed</dt>
                      <dd className="font-mono font-medium text-slate-900 tabular-nums">
                        {confirmedOrder.itemCount}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Payment Mode</dt>
                      <dd className="font-medium text-slate-900">
                        {confirmedOrder.payment === 'upi' ? 'UPI / Card (Paid)' : 'Cash on Delivery'}
                      </dd>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-slate-200">
                      <dt className="font-semibold text-slate-900">Total Amount</dt>
                      <dd className="font-mono font-bold text-[#15803D] tabular-nums">
                        {formatInr(confirmedOrder.total)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setDrawerStep('bag');
                    onClose();
                  }}
                  className="w-full py-3.5 px-5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                >
                  Continue Exploring CreaseFit
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
