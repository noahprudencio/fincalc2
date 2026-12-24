import type { Metadata } from "next";

import { CompoundInterestCalculator } from "./_components/compound-interest-calculator";

export const metadata: Metadata = {
  title: "Compound Interest Calculator | FinCalc",
  description:
    "Project how your savings and contributions grow with compound interest over time, with a year-by-year growth schedule.",
};

export default function CompoundInterestCalculatorPage() {
  return (
    <main className="flex flex-1 flex-col bg-background">
      <CompoundInterestCalculator />
    </main>
  );
}
