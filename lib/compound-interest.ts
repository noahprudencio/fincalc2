export type CompoundingFrequency = "monthly" | "quarterly" | "annually";

export type CompoundInterestInputs = {
  initialAmount: number;
  monthlyContribution: number;
  annualInterestRate: number;
  compoundingFrequency: CompoundingFrequency;
  termYears: number;
};

export type CompoundYear = {
  year: number;
  startingBalance: number;
  contributions: number;
  interest: number;
  endingBalance: number;
  cumulativeContributions: number;
  cumulativeInterest: number;
};

export type CompoundInterestResult = {
  finalBalance: number;
  totalContributions: number;
  totalInterest: number;
  schedule: CompoundYear[];
};

export type CompoundInterestFieldErrors = Partial<
  Record<keyof CompoundInterestInputs, string>
>;

const periodsPerYearByFrequency: Record<CompoundingFrequency, number> = {
  monthly: 12,
  quarterly: 4,
  annually: 1,
};

export function validateCompoundInterestInputs(
  inputs: CompoundInterestInputs,
): CompoundInterestFieldErrors {
  const errors: CompoundInterestFieldErrors = {};

  if (!Number.isFinite(inputs.initialAmount) || inputs.initialAmount < 0) {
    errors.initialAmount = "Enter an initial amount of $0 or more.";
  }

  if (
    !Number.isFinite(inputs.monthlyContribution) ||
    inputs.monthlyContribution < 0
  ) {
    errors.monthlyContribution = "Enter a monthly contribution of $0 or more.";
  }

  if (
    !errors.initialAmount &&
    !errors.monthlyContribution &&
    inputs.initialAmount === 0 &&
    inputs.monthlyContribution === 0
  ) {
    errors.monthlyContribution =
      "Enter an initial amount or a monthly contribution greater than $0.";
  }

  if (
    !Number.isFinite(inputs.annualInterestRate) ||
    inputs.annualInterestRate < 0 ||
    inputs.annualInterestRate > 100
  ) {
    errors.annualInterestRate = "Enter an interest rate between 0% and 100%.";
  }

  if (!Object.hasOwn(periodsPerYearByFrequency, inputs.compoundingFrequency)) {
    errors.compoundingFrequency = "Choose a compounding frequency.";
  }

  if (
    !Number.isInteger(inputs.termYears) ||
    inputs.termYears < 1 ||
    inputs.termYears > 50
  ) {
    errors.termYears = "Enter a whole number of years between 1 and 50.";
  }

  return errors;
}

export function calculateCompoundInterest(
  inputs: CompoundInterestInputs,
): CompoundInterestResult {
  const periodsPerYear = periodsPerYearByFrequency[inputs.compoundingFrequency];
  const periodicRate = inputs.annualInterestRate / 100 / periodsPerYear;
  const contributionPerPeriod =
    (inputs.monthlyContribution * 12) / periodsPerYear;

  let balance = inputs.initialAmount;
  let totalContributions = inputs.initialAmount;
  let totalInterest = 0;
  const schedule: CompoundYear[] = [];

  for (let year = 1; year <= inputs.termYears; year += 1) {
    const startingBalance = balance;
    let yearlyContributions = 0;
    let yearlyInterest = 0;

    for (let period = 0; period < periodsPerYear; period += 1) {
      const interest = balance * periodicRate;
      balance += interest + contributionPerPeriod;
      yearlyInterest += interest;
      yearlyContributions += contributionPerPeriod;
    }

    totalContributions += yearlyContributions;
    totalInterest += yearlyInterest;

    schedule.push({
      year,
      startingBalance,
      contributions: yearlyContributions,
      interest: yearlyInterest,
      endingBalance: balance,
      cumulativeContributions: totalContributions,
      cumulativeInterest: totalInterest,
    });
  }

  return {
    finalBalance: balance,
    totalContributions,
    totalInterest,
    schedule,
  };
}
