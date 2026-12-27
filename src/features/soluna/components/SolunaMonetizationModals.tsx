import { useEffect } from "react";
import { X } from "lucide-react";
import {
  type MonetizationPricing,
  type MonetizationStatusPayload,
  type NormalizedQuotaExceededInfo,
  formatRupiah,
} from "../lib/monetizationBridge";

export type SolunaMonetizationModalMode = "none" | "quota" | "pro";

interface SolunaMonetizationModalsProps {
  mode: SolunaMonetizationModalMode;
  quotaInfo: NormalizedQuotaExceededInfo | null;
  status: MonetizationStatusPayload | null;
  onClose: () => void;
  onOpenPro: () => void;
}

const DEFAULT_PRICING: MonetizationPricing = {
  currency: "IDR",
  proPaywallEnabled: true,
  promoActive: true,
  promoFlag: true,
  promoLabel: "Promo Launch 6 Bulan (-30%)",
  promoDiscountPercent: 30,
  promoStartsAt: null,
  promoEndsAt: null,
  monthly: {
    normalIdr: 50000,
    promoIdr: 35000,
    activeIdr: 35000,
    discountPercent: 30,
  },
  annual: {
    normalIdr: 399000,
    promoIdr: 279000,
    activeIdr: 279000,
    discountPercent: 30,
  },
};

export default function SolunaMonetizationModals({
  mode,
  quotaInfo,
  status,
  onClose,
  onOpenPro,
}: SolunaMonetizationModalsProps) {
  useEffect(() => {
    if (mode === "none") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mode, onClose]);

  if (mode === "none") return null;

  const pricing = status?.pricing ?? DEFAULT_PRICING;
  const isProModal = mode === "pro";

  if (isProModal && pricing.proPaywallEnabled === false) {
    return null;
  }

  const isPartnerQuota = quotaInfo?.effectiveTier === "school_partner";
  const titleId = isProModal
    ? "soluna-pro-modal-title"
    : "soluna-quota-modal-title";

  return (
    <div
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/75 p-3 sm:items-center sm:p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-[90dvh] w-full max-w-[520px] flex-col overflow-y-auto rounded-2xl border border-slate-700 bg-[#0F172A] text-slate-100 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 px-5 pt-4 pb-3.5">
          <div className="min-w-0 flex-1">
            <h2
              id={titleId}
              className="text-base font-bold leading-snug text-slate-50"
            >
              {isProModal
                ? "EkoPuncak Pro"
                : quotaInfo?.title || "Kuota Harian Soluna 3D Habis"}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              {isProModal
                ? "Akses EkoTutor AI dan Soluna 3D tanpa batas harian di seluruh perangkat."
                : isPartnerQuota
                  ? "Pemakaian wajar harian (FUP) mitra sekolah."
                  : "Kuota harian terisi ulang otomatis pukul 00:00 WIB."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-200 transition hover:bg-slate-700 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 sm:h-9 sm:w-9"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {isProModal ? (
          <>
            <div className="flex flex-col gap-3.5 px-5 py-4 text-sm">
              {pricing.promoActive && (
                <div className="inline-flex self-start rounded-md border border-emerald-600 bg-[#064E3B] px-2.5 py-1 text-xs font-bold text-[#A7F3D0]">
                  {pricing.promoLabel}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1 rounded-xl border border-slate-700 bg-[#162032] p-3.5">
                  <span className="text-xs font-bold text-slate-200">
                    Paket Bulanan
                  </span>
                  {pricing.promoActive &&
                    pricing.monthly.normalIdr > pricing.monthly.activeIdr && (
                      <span className="text-xs text-slate-300 line-through tabular-nums">
                        {formatRupiah(pricing.monthly.normalIdr)}/bln
                      </span>
                    )}
                  <div className="text-lg font-extrabold text-slate-50 tabular-nums">
                    {formatRupiah(pricing.monthly.activeIdr)}
                    <span className="text-xs font-semibold text-slate-300">
                      /bln
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-1 rounded-xl border border-emerald-600 bg-[#0B2A24] p-3.5">
                  <span className="text-xs font-bold text-emerald-100">
                    Paket Tahunan
                  </span>
                  {pricing.promoActive &&
                    pricing.annual.normalIdr > pricing.annual.activeIdr && (
                      <span className="text-xs text-slate-300 line-through tabular-nums">
                        {formatRupiah(pricing.annual.normalIdr)}/thn
                      </span>
                    )}
                  <div className="text-lg font-extrabold text-slate-50 tabular-nums">
                    {formatRupiah(pricing.annual.activeIdr)}
                    <span className="text-xs font-semibold text-slate-300">
                      /thn
                    </span>
                  </div>
                </div>
              </div>

              <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-200">
                <li>EkoTutor AI teks dan suara tanpa batas harian.</li>
                <li>Soluna Tutor AI 3D tanpa batas sesi harian.</li>
                <li>Bebas iklan sepenuhnya saat belajar di aplikasi Android.</li>
                <li>
                  Status Pro sinkron otomatis di Web, Desktop, dan Android pada
                  akun yang sama.
                </li>
              </ul>

              <div className="rounded-xl border border-slate-700 bg-[#162032] px-3.5 py-2.5 text-xs leading-relaxed text-slate-300">
                EkoPuncak Pro tidak menambah EXP dan tidak melompati peringkat
                Liga. Progres belajarmu tetap ditentukan oleh latihanmu sendiri.
              </div>

              <div className="rounded-xl border border-slate-700 bg-[#162032] px-3.5 py-2.5 text-xs leading-relaxed text-slate-300">
                Aktivasi langganan dilakukan lewat aplikasi EkoPuncak Android
                (Google Play). Setelah aktif, status Pro otomatis berlaku di Web
                dan Desktop saat kamu login dengan akun yang sama.
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2.5 border-t border-slate-800 px-5 pt-3.5 pb-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] cursor-pointer rounded-xl bg-[#047857] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#065F46] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 sm:min-h-[40px]"
              >
                Tutup
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-col gap-3.5 px-5 py-4">
              <p className="text-sm leading-relaxed text-slate-200">
                {quotaInfo?.message ||
                  "Kuota harian Soluna 3D sudah tercapai. Kuota akan terisi ulang otomatis pukul 00:00 WIB."}
              </p>

              <div className="flex flex-col gap-2 rounded-xl border border-slate-700 bg-[#162032] p-3.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-300">Fitur</span>
                  <span className="font-bold text-slate-50">
                    {quotaInfo?.featureLabel || "Soluna 3D"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-300">
                    Pemakaian Hari Ini
                  </span>
                  <span className="font-bold text-slate-50 tabular-nums">
                    {quotaInfo
                      ? quotaInfo.bonus > 0
                        ? `${quotaInfo.used}/${quotaInfo.totalLimit} (bonus +${quotaInfo.bonus})`
                        : `${quotaInfo.used}/${quotaInfo.totalLimit}`
                      : "Tercapai"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-300">
                    Reset Otomatis
                  </span>
                  <span className="font-bold text-slate-50">00:00 WIB</span>
                </div>
              </div>

              {isPartnerQuota && (
                <div className="rounded-xl border border-emerald-600 bg-[#064E3B] px-3.5 py-2.5 text-xs leading-relaxed text-[#A7F3D0]">
                  <p className="font-bold">
                    {quotaInfo?.partnerSchoolName
                      ? `Kemitraan ${quotaInfo.partnerSchoolName}`
                      : "Kemitraan Sekolah Aktif"}
                  </p>
                  <p className="mt-1">
                    Akses fitur premium gratis tetap aktif untuk akunmu. Batas
                    harian (FUP) akan terisi ulang otomatis pukul 00:00 WIB.
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col-reverse gap-2.5 border-t border-slate-800 px-5 pt-3.5 pb-4 sm:flex-row sm:justify-end">
              {!isPartnerQuota && quotaInfo?.showProCta ? (
                <>
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[44px] cursor-pointer rounded-xl border border-slate-600 bg-slate-800 px-4 py-2 text-xs font-bold text-slate-100 transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 sm:min-h-[40px]"
                  >
                    Tutup
                  </button>
                  <button
                    type="button"
                    onClick={onOpenPro}
                    className="min-h-[44px] cursor-pointer rounded-xl bg-[#047857] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#065F46] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 sm:min-h-[40px]"
                  >
                    Lihat EkoPuncak Pro
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] cursor-pointer rounded-xl bg-[#047857] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#065F46] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 sm:min-h-[40px]"
                >
                  Mengerti
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
