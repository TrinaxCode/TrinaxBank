import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { LocaleProvider } from "@/components/ui/LanguageSwitcher";
import type { AccountForUi, TransactionForUi } from "@/types/ui";
import { AccountDetailClient } from "./AccountDetailClient";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
}));
vi.mock("@/lib/actions", () => ({ updateAccountNickname: vi.fn() }));

const account: AccountForUi & { transactions: TransactionForUi[] } = {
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
  transactions: [],
};

describe("account balance surface", () => {
  it("uses an opaque dark fill behind the balance text", () => {
    render(
      <LocaleProvider initialLocale="en">
        <AccountDetailClient account={account} />
      </LocaleProvider>,
    );

    const label = screen.getByText("Current Balance");
    const card = label.closest("div.rounded-2xl");
    expect(card?.className).toContain("dark:bg-zinc-900");
    expect(card?.className).not.toContain("dark:bg-gradient-to-br");
    expect(card?.className).not.toContain("dark:bg-white/");
  });

  it("shows statement debt, minimum payment, and quick-pay links for credit accounts with balance owed", () => {
    const creditAccount: AccountForUi & { transactions: TransactionForUi[] } = {
      ...account,
      id: "acc-credit",
      type: "credit",
      number: "CRD-420001",
      nickname: "Platinum Card",
      balance: -800,
      creditLimit: 5000,
      dueDate: "15th of month",
    };

    render(
      <LocaleProvider initialLocale="en">
        <AccountDetailClient account={creditAccount} />
      </LocaleProvider>,
    );

    expect(screen.getByText(/Current Debt/i)).toBeInTheDocument();
    expect(screen.getByText("$800.00")).toBeInTheDocument();
    expect(screen.getByText(/Est\. Min\. Payment/i)).toBeInTheDocument();
    expect(screen.getByText("$40.00")).toBeInTheDocument();

    const payFullLink = screen.getByRole("link", { name: "Pay Full Balance" });
    expect(payFullLink).toHaveAttribute(
      "href",
      "/dashboard/transfer?toAccountId=acc-credit&amount=800.00",
    );

    const payMinLink = screen.getByRole("link", { name: "Pay Minimum" });
    expect(payMinLink).toHaveAttribute(
      "href",
      "/dashboard/transfer?toAccountId=acc-credit&amount=40.00",
    );
  });

  it("dispatches open-compound event from savings account detail", () => {
    const savingsAccount: AccountForUi & { transactions: TransactionForUi[] } = {
      ...account,
      id: "acc-savings",
      type: "savings",
      number: "SAV-420001",
      nickname: "High Yield",
      balance: 10000,
      interestRate: 3.5,
    };

    const handler = vi.fn();
    window.addEventListener("open-compound", handler);

    render(
      <LocaleProvider initialLocale="en">
        <AccountDetailClient account={savingsAccount} />
      </LocaleProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Simulate APY growth" }));
    expect(handler).toHaveBeenCalledTimes(1);
    window.removeEventListener("open-compound", handler);
  });
});
