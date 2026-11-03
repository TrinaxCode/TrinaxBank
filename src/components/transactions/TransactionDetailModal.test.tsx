import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LocaleProvider } from "@/components/ui/LanguageSwitcher";
import type { TransactionForUi } from "@/types/ui";
import { TransactionDetailModal } from "./TransactionDetailModal";

const transaction: TransactionForUi = {
  id: "tx-1",
  userId: "user-1",
  accountId: "acc-1",
  targetAccountId: null,
  type: "deposit",
  amount: 40,
  description: "Coffee at the corner",
  reference: "REF-COFFEE",
  category: "food",
  status: "completed",
  notes: "Morning coffee",
  createdAt: "2026-06-15T10:00:00.000Z",
};

describe("transaction receipt print", () => {
  it("prints only the receipt, not the surrounding page", async () => {
    const user = userEvent.setup();
    const print = vi.spyOn(window, "print").mockImplementation(() => {});

    render(
      <LocaleProvider initialLocale="en">
        <main data-testid="app-shell">Dashboard balance</main>
        <TransactionDetailModal transaction={transaction} onClose={() => {}} />
      </LocaleProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Print Receipt" }));

    const host = document.getElementById("print-receipt-host");
    expect(print).toHaveBeenCalledOnce();
    expect(document.body.classList.contains("printing-receipt")).toBe(true);
    expect(host).not.toBeNull();
    expect(host?.textContent).toContain("Coffee at the corner");
    expect(host?.textContent).toContain("REF-COFFEE");
    expect(host?.textContent).toContain("Morning coffee");
    expect(host?.textContent).not.toContain("Print Receipt");
    expect(host?.textContent).not.toContain("Dashboard balance");
    expect(host?.querySelector(".print-receipt")).not.toBeNull();

    window.dispatchEvent(new Event("afterprint"));

    expect(document.getElementById("print-receipt-host")).toBeNull();
    expect(document.body.classList.contains("printing-receipt")).toBe(false);
    print.mockRestore();
  });
});
