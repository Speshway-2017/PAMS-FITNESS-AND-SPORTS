import React, { useEffect } from "react";
import "./ThermalReceiptPrinter.css";
import { useLandingPageCMS } from "@/context/LandingPageCMSContext";
import {
  Printer,
  Download,
  X,
  CreditCard,
  CheckCircle2,
  ShieldCheck,
  Building2,
  Calendar,
  User,
  Phone,
  Mail,
  Receipt,
} from "lucide-react";

export default function ThermalReceiptPrinter({
  orderDetails,
  data,
  onClose = () => {},
  onViewOrders,
}) {
  const { cmsData } = useLandingPageCMS();
  const baseOrder =
    data ||
    orderDetails?.orderDetails ||
    orderDetails?.rawOrder ||
    orderDetails ||
    {};

  const isMembership = Boolean(
    baseOrder?.category?.toLowerCase()?.includes("member") ||
      baseOrder?.category?.toLowerCase()?.includes("pass") ||
      baseOrder?.plan ||
      baseOrder?.planDetails ||
      baseOrder?.title?.toLowerCase()?.includes("pass") ||
      baseOrder?.title?.toLowerCase()?.includes("membership"),
  );

  const rawAmountNum =
    typeof baseOrder?.amount === "number"
      ? baseOrder.amount
      : typeof baseOrder?.total === "number"
        ? baseOrder.total
        : parseFloat(
            String(
              baseOrder?.amount ||
                baseOrder?.total ||
                baseOrder?.paid ||
                baseOrder?.rawAmount ||
                "0",
            ).replace(/[^\d.]/g, ""),
          ) || 0;

  const discount =
    typeof baseOrder?.discount === "number"
      ? baseOrder.discount
      : parseFloat(String(baseOrder?.discount || "0").replace(/[^\d.]/g, "")) ||
        0;

  const subtotal = baseOrder?.subtotal
    ? typeof baseOrder.subtotal === "number"
      ? baseOrder.subtotal
      : parseFloat(String(baseOrder.subtotal).replace(/[^\d.]/g, "")) ||
        rawAmountNum
    : rawAmountNum + discount;

  const totalAmount =
    rawAmountNum > 0 ? rawAmountNum : Math.max(0, subtotal - discount);

  const orderId =
    baseOrder?.invoiceId ||
    baseOrder?.invoiceNumber ||
    baseOrder?.orderId ||
    baseOrder?.id ||
    `INV-${Date.now().toString().slice(-6)}`;

  const orderDate =
    baseOrder?.date ||
    (baseOrder?.createdAt
      ? new Date(baseOrder.createdAt).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : new Date().toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }));

  const orderTime =
    baseOrder?.time ||
    (baseOrder?.createdAt
      ? new Date(baseOrder.createdAt).toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        })
      : new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        }));

  const customerName =
    baseOrder?.customerName ||
    baseOrder?.athlete ||
    baseOrder?.customer ||
    baseOrder?.name ||
    baseOrder?.fullName ||
    "Athlete Member";

  const customerPhone = baseOrder?.customerPhone || baseOrder?.phone || "";
  const customerEmail = baseOrder?.customerEmail || baseOrder?.email || "";

  const paymentMethod =
    baseOrder?.paymentMethod ||
    baseOrder?.paymentMode ||
    baseOrder?.method ||
    baseOrder?.paymentStatus ||
    "Paid (Online)";

  const items =
    Array.isArray(baseOrder?.items) && baseOrder.items.length > 0
      ? baseOrder.items
      : [
          {
            name:
              baseOrder?.title ||
              baseOrder?.program ||
              baseOrder?.plan ||
              (isMembership
                ? "Annual All-Access Biometric Arena Membership"
                : "Nutritional Supplement & Training Gear"),
            quantity: baseOrder?.quantity || 1,
            price: totalAmount,
          },
        ];

  const brandName =
    !cmsData?.brand?.name || cmsData.brand.name.toUpperCase().includes("TITAN")
      ? "PAMS FITNESS & SPORTS"
      : cmsData.brand.name;

  const brandAddress =
    cmsData?.brand?.address ||
    "Plot No. 42, Arena Boulevard, Sports Complex, Hyderabad";
  const brandPhone = cmsData?.brand?.phone || "+91 98765 43210";
  const brandEmail = cmsData?.brand?.email || "billing@pamsfitness.com";
  const gstNumber = "36AAPCP1234F1Z5";

  // Escape key listener to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="receipt-modal-backdrop fixed inset-0 z-[150] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="receipt-modal-container max-w-lg w-full bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden font-['Outfit',sans-serif] text-slate-900 my-auto animate-fadeIn relative">
        {/* Top Action Bar (hidden in print) */}
        <div className="no-print bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#FF3278]/20 text-[#FF3278] flex items-center justify-center font-bold">
              <Receipt size={18} />
            </div>
            <div>
              <h3 className="font-extrabold text-sm tracking-tight text-white">
                Payment Receipt
              </h3>
              <p className="text-[11px] text-slate-400">Official Tax Invoice</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
              title="Print Receipt"
            >
              <Printer size={14} />
              <span className="hidden sm:inline">Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-all cursor-pointer"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* The Printable Clean Receipt Body */}
        <div className="receipt-printable-area p-6 sm:p-8 bg-white space-y-6">
          {/* Header Brand Section */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-xl tracking-tight text-slate-900">
                  {brandName}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
                {brandAddress}
              </p>
              <div className="text-[11px] text-slate-500 mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
                <span>Phone: {brandPhone}</span>
                <span>•</span>
                <span>GSTIN: <strong className="font-mono text-slate-700">{gstNumber}</strong></span>
              </div>
            </div>

            <div className="sm:text-right shrink-0">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold mb-2">
                <CheckCircle2 size={13} className="text-emerald-600" />
                <span>PAID & VERIFIED</span>
              </div>
              <div className="text-xs text-slate-500 font-medium">Receipt Ref</div>
              <div className="text-sm font-mono font-bold text-slate-900">
                {orderId}
              </div>
            </div>
          </div>

          {/* Receipt Info Meta Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs">
            <div>
              <span className="text-[11px] font-semibold text-slate-500 block">
                Billed To
              </span>
              <span className="font-bold text-slate-900 block truncate mt-0.5">
                {customerName}
              </span>
              {customerPhone && (
                <span className="text-[10px] font-mono text-slate-500 block">
                  {customerPhone}
                </span>
              )}
            </div>

            <div>
              <span className="text-[11px] font-semibold text-slate-500 block">
                Date & Time
              </span>
              <span className="font-bold text-slate-900 block mt-0.5">
                {orderDate}
              </span>
              <span className="text-[10px] text-slate-500 block">
                {orderTime}
              </span>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <span className="text-[11px] font-semibold text-slate-500 block">
                Payment Mode
              </span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <CreditCard size={13} className="text-slate-600 shrink-0" />
                <span className="font-bold text-slate-900 truncate">
                  {paymentMethod}
                </span>
              </div>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="space-y-3">
            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-100/80 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                    <th className="text-left py-2.5 px-4">Item Description</th>
                    <th className="text-center py-2.5 px-2">Qty</th>
                    <th className="text-right py-2.5 px-4">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item, idx) => {
                    const itemQty = item.quantity || 1;
                    const itemPrice =
                      typeof item.price === "number"
                        ? item.price
                        : parseFloat(
                            String(item.price || totalAmount).replace(
                              /[^\d.]/g,
                              "",
                            ),
                          ) || totalAmount;

                    return (
                      <tr key={idx} className="hover:bg-slate-50/50">
                        <td className="py-3 px-4 font-semibold text-slate-900">
                          <div>{item.name}</div>
                          {isMembership && idx === 0 && (
                            <span className="text-[10px] font-normal text-slate-500">
                              Includes 24/7 Smart Biometric Turnstile RFID Gate Access
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-2 text-center text-slate-600 font-mono">
                          {itemQty}
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-slate-900 font-mono">
                          ₹{Number(itemPrice * itemQty).toLocaleString("en-IN")}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Calculations Breakdown */}
            <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono">
                  ₹{Number(subtotal).toLocaleString("en-IN")}
                </span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Discount / Promo</span>
                  <span className="font-mono">
                    -₹{Number(discount).toLocaleString("en-IN")}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-slate-500 text-[11px]">
                <span>GST (18% Applicable Included)</span>
                <span className="font-mono">
                  ₹{Math.round(totalAmount * 0.18).toLocaleString("en-IN")}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline">
                <span className="font-extrabold text-sm text-slate-900 uppercase tracking-tight">
                  Total Paid
                </span>
                <span className="font-black text-lg text-[#FF3278] font-mono">
                  ₹{Number(totalAmount).toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </div>

          {/* Clean Modern Barcode / Security Stamp */}
          <div className="pt-2 flex flex-col items-center justify-center text-center space-y-2 border-t border-slate-200/80">
            {/* Minimalist Barcode Lines */}
            <div className="flex items-center gap-[2px] h-8 py-1">
              {[4,2,3,1,4,2,1,3,2,4,1,2,3,4,1,3,2,1,4,3,2,1,4,2,3,1,2,4,1,3,2].map((w, i) => (
                <div
                  key={i}
                  className="bg-slate-800 h-full rounded-xs"
                  style={{ width: `${w * 1.4}px` }}
                />
              ))}
            </div>
            <div className="text-[10px] font-mono tracking-widest text-slate-500 font-bold uppercase">
              {orderId} • TURNSTILE PASS VERIFIED
            </div>
            <p className="text-[10px] text-slate-400 max-w-sm">
              Computer-generated tax receipt. Valid for gate turnstile entry and arena locker verification.
            </p>
          </div>
        </div>

        {/* Footer Buttons (hidden in print) */}
        <div className="no-print p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-2 transition-all shadow-xs cursor-pointer"
          >
            <Printer size={14} />
            <span>Print Receipt</span>
          </button>
        </div>
      </div>
    </div>
  );
}
