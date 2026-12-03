/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

interface NairaAmountProps {
  amount: number;
  prefix?: string;
  className?: string;
}

export function NairaAmount({ amount, prefix = '', className = '' }: NairaAmountProps) {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const formattedDigits = safe.toLocaleString('en-NG');

  return (
    <span className={`inline-flex items-baseline whitespace-nowrap tabular-nums ${className}`}>
      {prefix && <span>{prefix}</span>}
      <span className="font-sans font-bold text-[0.88em] leading-none mr-[0.06em] select-none">
        ₦
      </span>
      <span className="font-mono tabular-nums">{formattedDigits}</span>
    </span>
  );
}
