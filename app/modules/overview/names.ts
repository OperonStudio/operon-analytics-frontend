import type { NameCount } from "#/common/api/types";

const KNOWN: Record<string, string> = {
  "(direct)": "Direct or unknown",
  "(other)": "All others",
  desktop: "Computer",
  mobile: "Phone",
  tablet: "Tablet",
};

export const nameOf = (name: string) => KNOWN[name] ?? name;

/** "ES" as "Spain", or the code itself where the browser has no name for it. */
export function countryOf(code: string) {
  try {
    const names = new Intl.DisplayNames(undefined, { type: "region" });
    return names.of(code) ?? code;
  } catch {
    return nameOf(code);
  }
}

/** "4%". What is there is never 0%, and what is not all there never 100%. */
export function share(count: number, total: number) {
  if (total <= 0) return "";
  const percent = Math.round((count / total) * 100);
  if (percent === 0) return "<1%";
  return percent === 100 && count < total ? ">99%" : `${percent}%`;
}

export const totalOf = (rows: NameCount[]) =>
  rows.reduce((sum, row) => sum + row.count, 0);
