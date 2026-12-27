const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
});

/**
 * Formats a numeric amount into Indian Rupees (INR) using the Indian numbering system.
 */
export function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) return inrFormatter.format(0);
  return inrFormatter.format(amount);
}

/**
 * Formats a min-max numeric range in Indian Rupees (INR).
 */
export function formatINRRange(min: number, max?: number, hasPlus: boolean = false): string {
  if (max === undefined) {
    return `${formatINR(min)}${hasPlus ? '+' : ''}`;
  }
  return `${formatINR(min)} - ${formatINR(max)}${hasPlus ? '+' : ''}`;
}

/**
 * Normalizes stored budget strings (including legacy USD strings) into INR display format.
 */
export function formatBudgetLabel(budget?: string): string {
  if (!budget) return '';
  if (budget.includes('₹')) return budget;
  if (!budget.includes('$')) return budget;

  return budget.replace(/\$\s*([\d,.]+)\s*([KMB])?/gi, (_match, rawNum: string, suffix?: string) => {
    const base = parseFloat(rawNum.replace(/,/g, ''));
    if (!Number.isFinite(base)) return _match;

    const unit = suffix?.toUpperCase();
    const multiplier = unit === 'K' ? 1_000 : unit === 'M' ? 1_000_000 : unit === 'B' ? 1_000_000_000 : 1;
    return formatINR(base * multiplier);
  });
}
