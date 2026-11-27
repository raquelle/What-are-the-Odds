const formatter = new Intl.NumberFormat('en-US');

/** 1000000 -> "1,000,000" */
export function formatNumber(n: number): string {
  return formatter.format(n);
}
