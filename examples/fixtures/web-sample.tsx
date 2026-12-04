import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { XMarkIcon } from '@heroicons/react/24/outline';

/**
 * Sample Web Checkout Modal fixture containing deliberate WCAG, Screen Reader,
 * UX Heuristics, and Consistency issues (alongside a few good practices)
 * for verifying audit-scan.mjs.
 */
export function CheckoutModal({ onClose }: { onClose: () => void }) {
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = () => {
    setErrorMessage('เกิดข้อผิดพลาด');
  };

  return (
    <div className="modal-overlay fixed inset-0 z-[9999]">
      <div className="bg-[#ffffff] p-[17px] rounded-[9px]" style={{ color: '#333333' }}>
        <header>
          <h1>ชำระเงิน</h1>
          {/* Heading level skip h1 -> h3 */}
          <h3>รายละเอียดคำสั่งซื้อ</h3>
        </header>

        {/* P0: Clickable div without role/keyboard */}
        <div onClick={onClose} className="cursor-pointer">
          ปิด
        </div>

        {/* P0: Icon-only button with no aria-label and unhidden SVG */}
        <button className="w-4 h-4 outline-none">
          <svg viewBox="0 0 24 24">
            <path d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* P0: aria-hidden="true" on a focusable button */}
        <button aria-hidden="true" onClick={handleSubmit}>
          ยืนยัน
        </button>

        {/* P0: Image missing alt */}
        <img src="/product-thumb.png" />

        {/* P1: Placeholder-only input with no id or aria-label */}
        <input type="email" placeholder="กรอกอีเมลของคุณ" tabIndex={2} />

        {/* Good example: explicit label + htmlFor */}
        <label htmlFor="coupon-code">รหัสส่วนลด</label>
        <input id="coupon-code" type="text" />

        {/* P1: Error message rendered visually without role="alert" / aria-live */}
        {errorMessage && <p className="text-[#dc2626]">{errorMessage}</p>}

        <button type="button" aria-label="ลบสินค้าออกจากตะกร้า">
          <Trash2 aria-hidden="true" />
        </button>
        <XMarkIcon className="w-4 h-4" />
      </div>
    </div>
  );
}
