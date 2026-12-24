"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { formatCurrency } from "@/lib/mortgage";
import {
  calculateCompoundInterest,
  validateCompoundInterestInputs,
  type CompoundingFrequency,
  type CompoundInterestInputs,
} from "@/lib/compound-interest";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const compactCurrencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 0,
});

const chartConfig = {
  cumulativeContributions: {
    label: "Contributions",
    color: "var(--chart-1)",
  },
  cumulativeInterest: {
    label: "Interest earned",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

const defaultValues: {
  initialAmount: string;
  monthlyContribution: string;
  annualInterestRate: string;
  compoundingFrequency: CompoundingFrequency;
  termYears: string;
} = {
  initialAmount: "10000",
  monthlyContribution: "250",
  annualInterestRate: "7",
  compoundingFrequency: "monthly",
  termYears: "20",
};

export function CompoundInterestCalculator() {
  const [initialAmount, setInitialAmount] = useState(
    defaultValues.initialAmount,
  );
  const [monthlyContribution, setMonthlyContribution] = useState(
    defaultValues.monthlyContribution,
  );
  const [annualInterestRate, setAnnualInterestRate] = useState(
    defaultValues.annualInterestRate,
  );
  const [compoundingFrequency, setCompoundingFrequency] =
    useState<CompoundingFrequency>(defaultValues.compoundingFrequency);
  const [termYears, setTermYears] = useState(defaultValues.termYears);

  const inputs = useMemo<CompoundInterestInputs>(
    () => ({
      initialAmount: Number(initialAmount),
      monthlyContribution: Number(monthlyContribution),
      annualInterestRate: Number(annualInterestRate),
      compoundingFrequency,
      termYears: Number(termYears),
    }),
    [
      annualInterestRate,
      compoundingFrequency,
      initialAmount,
      monthlyContribution,
      termYears,
    ],
  );

  const errors = useMemo(
    () => validateCompoundInterestInputs(inputs),
    [inputs],
  );
  const result = useMemo(
    () =>
      Object.keys(errors).length === 0
        ? calculateCompoundInterest(inputs)
        : null,
    [errors, inputs],
  );

  const summaryItems = result
    ? [
        {
          label: "Final balance",
          description: "Value at the end of the term",
          value: result.finalBalance,
          badge: `After ${inputs.termYears} years`,
        },
        {
          label: "Total contributions",
          description: "Starting amount plus monthly deposits",
          value: result.totalContributions,
          badge: "Amount invested",
        },
        {
          label: "Total interest earned",
          description: "Growth from compound interest",
          value: result.totalInterest,
          badge: "Compound growth",
        },
      ]
    : [];

  function resetCalculator() {
    setInitialAmount(defaultValues.initialAmount);
    setMonthlyContribution(defaultValues.monthlyContribution);
    setAnnualInterestRate(defaultValues.annualInterestRate);
    setCompoundingFrequency(defaultValues.compoundingFrequency);
    setTermYears(defaultValues.termYears);
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-12 lg:px-8">
      <div className="flex flex-col gap-4">
        <Button asChild variant="ghost" size="sm" className="w-fit">
          <Link href="/">
            <ArrowLeft data-icon="inline-start" />
            Back to FinCalc
          </Link>
        </Button>
        <div className="flex max-w-3xl flex-col gap-3">
          <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Compound interest calculator
          </h1>
          <p className="text-lg leading-8 text-muted-foreground">
            See how regular contributions and compounding returns can grow your
            savings over time, year by year.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Investment details</CardTitle>
            <CardDescription>
              Adjust the figures to update your results instantly.
            </CardDescription>
          </CardHeader>
          <form
            onSubmit={(event) => {
              event.preventDefault();
            }}
          >
            <CardContent>
              <FieldGroup>
                <Field data-invalid={Boolean(errors.initialAmount)}>
                  <FieldLabel htmlFor="initial-amount">
                    Initial amount
                  </FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      id="initial-amount"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="1000"
                      value={initialAmount}
                      onChange={(event) => setInitialAmount(event.target.value)}
                      aria-invalid={Boolean(errors.initialAmount)}
                    />
                    <InputGroupAddon align="inline-start">
                      <InputGroupText>$</InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>
                  {errors.initialAmount ? (
                    <FieldError>{errors.initialAmount}</FieldError>
                  ) : (
                    <FieldDescription>
                      Your starting balance or principal.
                    </FieldDescription>
                  )}
                </Field>

                <Field data-invalid={Boolean(errors.monthlyContribution)}>
                  <FieldLabel htmlFor="monthly-contribution">
                    Monthly contribution
                  </FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      id="monthly-contribution"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="50"
                      value={monthlyContribution}
                      onChange={(event) =>
                        setMonthlyContribution(event.target.value)
                      }
                      aria-invalid={Boolean(errors.monthlyContribution)}
                    />
                    <InputGroupAddon align="inline-start">
                      <InputGroupText>$</InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>
                  {errors.monthlyContribution ? (
                    <FieldError>{errors.monthlyContribution}</FieldError>
                  ) : (
                    <FieldDescription>
                      Amount added at the end of each month.
                    </FieldDescription>
                  )}
                </Field>

                <Field data-invalid={Boolean(errors.annualInterestRate)}>
                  <FieldLabel htmlFor="interest-rate">
                    Annual interest rate
                  </FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      id="interest-rate"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      max="100"
                      step="0.01"
                      value={annualInterestRate}
                      onChange={(event) =>
                        setAnnualInterestRate(event.target.value)
                      }
                      aria-invalid={Boolean(errors.annualInterestRate)}
                    />
                    <InputGroupAddon align="inline-end">
                      <InputGroupText>%</InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>
                  {errors.annualInterestRate ? (
                    <FieldError>{errors.annualInterestRate}</FieldError>
                  ) : (
                    <FieldDescription>
                      The fixed yearly rate before compounding.
                    </FieldDescription>
                  )}
                </Field>

                <Field data-invalid={Boolean(errors.compoundingFrequency)}>
                  <FieldTitle id="compounding-frequency-label">
                    Compounding frequency
                  </FieldTitle>
                  <ToggleGroup
                    type="single"
                    variant="outline"
                    value={compoundingFrequency}
                    onValueChange={(value) => {
                      if (
                        value === "monthly" ||
                        value === "quarterly" ||
                        value === "annually"
                      ) {
                        setCompoundingFrequency(value);
                      }
                    }}
                    aria-labelledby="compounding-frequency-label"
                    aria-invalid={Boolean(errors.compoundingFrequency)}
                  >
                    <ToggleGroupItem value="monthly">Monthly</ToggleGroupItem>
                    <ToggleGroupItem value="quarterly">
                      Quarterly
                    </ToggleGroupItem>
                    <ToggleGroupItem value="annually">Annually</ToggleGroupItem>
                  </ToggleGroup>
                  {errors.compoundingFrequency ? (
                    <FieldError>{errors.compoundingFrequency}</FieldError>
                  ) : (
                    <FieldDescription>
                      How often interest is added to your balance.
                    </FieldDescription>
                  )}
                </Field>

                <Field data-invalid={Boolean(errors.termYears)}>
                  <FieldLabel htmlFor="term-years">Term</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      id="term-years"
                      type="number"
                      inputMode="numeric"
                      min="1"
                      max="50"
                      step="1"
                      value={termYears}
                      onChange={(event) => setTermYears(event.target.value)}
                      aria-invalid={Boolean(errors.termYears)}
                    />
                    <InputGroupAddon align="inline-end">
                      <InputGroupText>years</InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>
                  {errors.termYears ? (
                    <FieldError>{errors.termYears}</FieldError>
                  ) : (
                    <FieldDescription>
                      The length of time you plan to keep investing.
                    </FieldDescription>
                  )}
                </Field>
              </FieldGroup>
            </CardContent>
            <CardFooter>
              <Button type="button" variant="outline" onClick={resetCalculator}>
                Reset to example
              </Button>
            </CardFooter>
          </form>
        </Card>

        {result ? (
          <div className="flex flex-col gap-6 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Growth summary</CardTitle>
                <CardDescription>
                  Based on {formatCurrency(inputs.initialAmount)} to start,{" "}
                  {formatCurrency(inputs.monthlyContribution)} per month at{" "}
                  {inputs.annualInterestRate}%, compounded{" "}
                  {inputs.compoundingFrequency}.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  {summaryItems.map((item) => (
                    <Card key={item.label}>
                      <CardHeader>
                        <CardTitle>{item.label}</CardTitle>
                        <CardDescription>{item.description}</CardDescription>
                      </CardHeader>
                      <CardContent>{formatCurrency(item.value)}</CardContent>
                      <CardFooter>
                        <Badge variant="secondary">{item.badge}</Badge>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              </CardContent>
              <CardFooter>
                <Badge variant="outline">Updates as you type</Badge>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Growth chart</CardTitle>
                <CardDescription>
                  Cumulative contributions and interest earned over the term.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={chartConfig}
                  className="h-[280px] w-full"
                >
                  <AreaChart accessibilityLayer data={result.schedule}>
                    <CartesianGrid vertical={false} />
                    <XAxis
                      dataKey="year"
                      tickLine={false}
                      tickMargin={10}
                      axisLine={false}
                      tickFormatter={(value: number) => `Yr ${value}`}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      width={64}
                      tickFormatter={(value: number) =>
                        compactCurrencyFormatter.format(value)
                      }
                    />
                    <ChartTooltip
                      content={
                        <ChartTooltipContent
                          labelFormatter={(value) => `Year ${value}`}
                          formatter={(value, name) => (
                            <div className="flex w-full items-center justify-between gap-4">
                              <div className="flex items-center gap-1.5">
                                <div
                                  className="size-2.5 shrink-0 rounded-[2px]"
                                  style={{
                                    backgroundColor: `var(--color-${String(name)})`,
                                  }}
                                />
                                <span className="text-muted-foreground">
                                  {chartConfig[
                                    String(name) as keyof typeof chartConfig
                                  ]?.label ?? name}
                                </span>
                              </div>
                              <span className="font-mono font-medium text-foreground tabular-nums">
                                {typeof value === "number"
                                  ? formatCurrency(value)
                                  : String(value)}
                              </span>
                            </div>
                          )}
                        />
                      }
                    />
                    <ChartLegend content={<ChartLegendContent />} />
                    <Area
                      dataKey="cumulativeContributions"
                      type="monotone"
                      stackId="growth"
                      stroke="var(--color-cumulativeContributions)"
                      fill="var(--color-cumulativeContributions)"
                      fillOpacity={0.85}
                    />
                    <Area
                      dataKey="cumulativeInterest"
                      type="monotone"
                      stackId="growth"
                      stroke="var(--color-cumulativeInterest)"
                      fill="var(--color-cumulativeInterest)"
                      fillOpacity={0.85}
                    />
                  </AreaChart>
                </ChartContainer>
              </CardContent>
              <CardFooter>
                <Badge variant="secondary">
                  Stacked to your ending balance
                </Badge>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Growth schedule</CardTitle>
                <CardDescription>
                  How your balance, contributions, and interest build up each
                  year.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableCaption>
                    Every year from the first to the end of the term.
                  </TableCaption>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Year</TableHead>
                      <TableHead className="text-right">
                        Starting balance
                      </TableHead>
                      <TableHead className="text-right">
                        Contributions
                      </TableHead>
                      <TableHead className="text-right">
                        Interest earned
                      </TableHead>
                      <TableHead className="text-right">
                        Ending balance
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {result.schedule.map((row) => (
                      <TableRow key={row.year}>
                        <TableCell className="font-medium">
                          {row.year}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(row.startingBalance)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(row.contributions)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(row.interest)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(row.endingBalance)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                  <TableFooter>
                    <TableRow>
                      <TableCell>Total</TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(inputs.initialAmount)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(
                          result.totalContributions - inputs.initialAmount,
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(result.totalInterest)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(result.finalBalance)}
                      </TableCell>
                    </TableRow>
                  </TableFooter>
                </Table>
              </CardContent>
              <CardFooter>
                <Badge variant="secondary">
                  {result.schedule.length} annual rows
                </Badge>
              </CardFooter>
            </Card>
          </div>
        ) : (
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Results unavailable</CardTitle>
              <CardDescription>
                Enter valid investment details to see your growth summary and
                schedule.
              </CardDescription>
            </CardHeader>
          </Card>
        )}
      </div>
    </div>
  );
}
