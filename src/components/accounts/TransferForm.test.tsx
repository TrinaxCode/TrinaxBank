import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LocaleProvider } from "@/components/ui/LanguageSwitcher";
import type { AccountForUi, BeneficiaryForUi } from "@/types/ui";
import { TransferForm } from "./TransferForm";

let mockSearchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => mockSearchParams,
}));
vi.mock("@/lib/actions", () => ({
  transfer: vi.fn(),
  transferExternal: vi.fn(),
}));

const accounts: AccountForUi[] = [
  {
    id: "acc-chk",
    userId: "user-1",
    type: "checking",
    number: "CHK-100001",
    nickname: "Everyday",
    balance: 2500,
    creditLimit: null,
    interestRate: null,
    dueDate: null,
    lastInterestAt: null,
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "acc-crd",
    userId: "user-1",
    type: "credit",
    number: "CRD-200002",
    nickname: "Rewards Card",
    balance: -450,
    creditLimit: 5000,
    interestRate: null,
    dueDate: "15th",
    lastInterestAt: null,
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
  },
];

const beneficiaries: BeneficiaryForUi[] = [
  {
    id: "ben-1",
    userId: "user-1",
    name: "Jane Smith",
    accountNumber: "CHK-777888",
    nickname: "Rent",
    createdAt: "2026-01-01T00:00:00Z",
  },
];

describe("TransferForm", () => {
  beforeEach(() => {
    mockSearchParams = new URLSearchParams();
  });

  it("prefills destination account, funded source account, and amount from searchParams", () => {
    mockSearchParams = new URLSearchParams("toAccountId=acc-crd&amount=450.00");

    render(
      <LocaleProvider initialLocale="en">
        <TransferForm accounts={accounts} externalFeeCents={100} />
      </LocaleProvider>,
    );

    expect(screen.getByLabelText("From Account")).toHaveValue("acc-chk");
    expect(screen.getByLabelText("To Account")).toHaveValue("acc-crd");
    expect(screen.getByLabelText("Amount")).toHaveValue(450);
  });

  it("populates destination account number when clicking a saved beneficiary in external mode", async () => {
    const user = userEvent.setup();
    render(
      <LocaleProvider initialLocale="en">
        <TransferForm
          accounts={accounts}
          beneficiaries={beneficiaries}
          externalFeeCents={100}
        />
      </LocaleProvider>,
    );

    await user.click(screen.getByRole("button", { name: "External" }));
    await user.click(screen.getByRole("button", { name: "Rent (CHK-777888)" }));

    expect(screen.getByLabelText("Target Account Number")).toHaveValue("CHK-777888");
  });
});
