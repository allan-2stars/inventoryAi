'use client';

import Link from 'next/link';

export default function CheckoutCancelPage() {
  return (
    <div className="min-h-screen bg-bg-base flex items-center justify-center">
      <div className="text-center max-w-sm mx-auto px-4">
        <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-warning/20 flex items-center justify-center">
          <svg className="w-8 h-8 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-text-primary mb-2">Payment Canceled</h1>
        <p className="text-text-secondary text-sm mb-8">
          Your payment was not processed. You can try again or continue shopping.
        </p>
        <div className="flex gap-3 justify-center">
          <Link
            href="/checkout"
            className="px-6 py-2.5 text-sm font-medium bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors"
          >
            Try Again
          </Link>
          <Link
            href="/"
            className="px-6 py-2.5 text-sm font-medium bg-surface text-text-primary border border-border-default rounded-lg hover:bg-bg-subtle transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
