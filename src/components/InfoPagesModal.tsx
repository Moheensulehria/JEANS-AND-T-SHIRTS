import { useState } from 'react';
import { X } from 'lucide-react';
import type { StoreSettings } from '../types.ts';

export type InfoModalType = 'faq' | 'contact' | 'shipping' | 'returns' | 'privacy' | 'terms' | null;

interface InfoPagesModalProps {
  activePage: InfoModalType;
  settings: StoreSettings;
  onClose: () => void;
}

export function InfoPagesModal({ activePage, settings, onClose }: InfoPagesModalProps) {
  const [contactSent, setContactSent] = useState(false);

  if (!activePage) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#F9F8F6] text-[#18181B] w-full max-w-2xl rounded-xl border border-[#E5E2DC] shadow-2xl max-h-[88vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-[#E5E2DC]">
          <h2 className="text-base font-semibold capitalize">
            {activePage === 'faq' && 'Frequently Asked Questions'}
            {activePage === 'contact' && 'Contact FBM Denim Atelier'}
            {activePage === 'shipping' && 'Shipping & Dispatch Policy'}
            {activePage === 'returns' && 'Returns & Exchange Policy'}
            {activePage === 'privacy' && 'Privacy Policy'}
            {activePage === 'terms' && 'Terms & Conditions'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#52525B] hover:bg-[#EFECE6]"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-sm leading-relaxed text-[#3F3F46]">
          {activePage === 'faq' && (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-[#18181B]">How does raw selvedge denim sizing fit?</h3>
                <p className="mt-1">Our Slim Straight and Straight Fit jeans are true to waist size and relax approximately 0.5 inches across the waistband after 5–7 wears. Check the Size Guide inside any product page for exact inch and centimeter measurements.</p>
              </div>
              <div>
                <h3 className="font-semibold text-[#18181B]">Do you deliver across Pakistan with Cash on Delivery?</h3>
                <p className="mt-1">Yes. COD is available nationwide alongside Bank Transfer, JazzCash, Easypaisa, and Card payments. Orders over {`PKR ${settings.free_shipping_threshold_pkr.toLocaleString()}`} qualify for complimentary courier delivery.</p>
              </div>
              <div>
                <h3 className="font-semibold text-[#18181B]">How do I exchange a size?</h3>
                <p className="mt-1">Open Track Order from the navigation bar, look up your order number, and submit a Return or Size Exchange request within 14 days of delivery.</p>
              </div>
              <div>
                <h3 className="font-semibold text-[#18181B]">How should I wash 14oz denim and 280gsm tees?</h3>
                <p className="mt-1">Wash inside-out in cold water without bleach and line dry in shade to preserve deep indigo dye and combed cotton structure.</p>
              </div>
            </div>
          )}

          {activePage === 'contact' && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-white border border-[#E5E2DC] text-xs space-y-1">
                <div><span className="font-semibold text-[#18181B]">Email:</span> {settings.support_email}</div>
                <div><span className="font-semibold text-[#18181B]">Phone / WhatsApp:</span> {settings.whatsapp_number}</div>
                <div><span className="font-semibold text-[#18181B]">Atelier Hours:</span> Monday – Saturday, 10:00 AM – 7:00 PM PKT</div>
              </div>
              {contactSent ? (
                <div className="p-4 rounded-lg bg-[#EFECE6] text-[#14233C] text-xs font-medium">
                  Message received. Our customer care team will reply to your email or phone shortly.
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setContactSent(true);
                  }}
                  className="space-y-3"
                >
                  <input required placeholder="Your Name" className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4CFC5] bg-white" />
                  <input required type="email" placeholder="Email Address" className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4CFC5] bg-white" />
                  <textarea required rows={3} placeholder="How can our atelier assist you?" className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4CFC5] bg-white" />
                  <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#14233C] text-white text-xs font-medium">
                    Send Message
                  </button>
                </form>
              )}
            </div>
          )}

          {activePage === 'shipping' && <p>{settings.shipping_policy}</p>}
          {activePage === 'returns' && <p>{settings.return_policy}</p>}
          {activePage === 'privacy' && <p>{settings.privacy_policy}</p>}
          {activePage === 'terms' && (
            <p>
              All prices are listed in Pakistani Rupees (PKR). Placing an order reserves stock against our live warehouse inventory. FBM Denim Atelier reserves the right to verify manual bank/wallet payment references prior to courier dispatch.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
