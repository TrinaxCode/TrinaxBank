import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LocaleProvider } from "@/components/ui/LanguageSwitcher";
import type { AccountForUi } from "@/types/ui";
import type { AccountStatementData } from "@/lib/services/statements";
import { StatementsClient } from "./StatementsClient";

const account: AccountForUi = {
  id: "acc-1",
  userId: "user-1",
  type: "checking",
  number: "TB-1001",
  nickname: "Everyday",
  balance: 250,
  creditLimit: null,
  interestRate: null,
  dueDate: null,
  lastInterestAt: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-06-01T00:00:00.000Z",
};

const statement: AccountStatementData = {
  statementId: "STMT-1001",
  generatedAt: new Date("2026-06-30T12:00:00.000Z"),
  account: {
    id: account.id,
    number: account.number,
    nickname: account.nickname,
    type: account.type,
    currency: "USD",
  },
  user: {
    name: "Demo User",
    accountNumber: "CUS-1",
    email: "demo@banking.app",
  },
  period: {
    year: 2026,
    month: 6,
    startDate: new Date("2026-06-01T00:00:00.000Z"),
    endDate: new Date("2026-06-30T23:59:59.000Z"),
    label: "June 2026",
  },
  summary: {
    openingBalance: 200,
    openingBalanceCents: 20000,
    totalDeposits: 80,
    totalDepositsCents: 8000,
    totalWithdrawals: 30,
    totalWithdrawalsCents: 3000,
    totalFees: 0,
    totalFeesCents: 0,
    totalInterest: 0,
    totalInterestCents: 0,
    netChange: 50,
    netChangeCents: 5000,
    closingBalance: 250,
    closingBalanceCents: 25000,
  },
  transactions: [
    {
      id: "tx-payroll",
      date: new Date("2026-06-15T10:00:00.000Z"),
      description: "Payroll deposit",
      category: "income",
      reference: "PAY-15",
      type: "deposit",
      isCredit: true,
      amount: 80,
      amountCents: 8000,
      balanceAfter: 280,
      balanceAfterCents: 28000,
      notes: null,
    },
  ],
};

describe("statement print", () => {
  it("prints only the statement, not the dashboard shell", async () => {
    const user = userEvent.setup();
    const print = vi.spyOn(window, "print").mockImplementation(() => {});

    render(
      <LocaleProvider initialLocale="en">
        <aside>Búsqueda rápida Salir</aside>
        <StatementsClient accounts={[account]} initialStatement={statement} />
      </LocaleProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Print / Save PDF" }));

    const host = document.getElementById("print-statement-host");
    expect(print).toHaveBeenCalledOnce();
    expect(document.body.classList.contains("printing-statement")).toBe(true);
    expect(host?.textContent).toContain("Payroll deposit");
    expect(host?.textContent).toContain("TB-1001");
    expect(host?.textContent).toContain("June 2026");
    expect(host?.textContent).not.toContain("Búsqueda rápida");
    expect(host?.textContent).not.toContain("Salir");
    expect(host?.textContent).not.toContain("Print / Save PDF");
    expect(host?.querySelector(".print-statement")).not.toBeNull();

    window.dispatchEvent(new Event("afterprint"));

    expect(document.getElementById("print-statement-host")).toBeNull();
    expect(document.body.classList.contains("printing-statement")).toBe(false);
    print.mockRestore();
  });
});
