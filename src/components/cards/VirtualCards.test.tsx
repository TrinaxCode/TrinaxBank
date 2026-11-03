import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { LocaleProvider } from "@/components/ui/LanguageSwitcher";
import { VirtualCards } from "./VirtualCards";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/lib/actions", () => ({
  createVirtualCard: vi.fn(),
  toggleFreezeCard: vi.fn(),
  deleteVirtualCard: vi.fn(),
  simulateVirtualCardPurchase: vi.fn(),
}));

describe("virtual card surface", () => {
  it("uses an opaque dark fill so light text stays readable", () => {
    render(
      <LocaleProvider initialLocale="es">
        <VirtualCards
          initialCards={[
            {
              id: "card-1",
              cardNumber: "4111111111114242",
              cardHolder: "Demo User",
              expiryDate: "11/26",
              cvv: "123",
              isFrozen: false,
              isTemporary: true,
              expiresAt: "2026-10-29T00:00:00.000Z",
              maxUses: 1,
              usageCount: 0,
              createdAt: "2026-06-15T10:00:00.000Z",
            },
          ]}
        />
      </LocaleProvider>,
    );

    const number = screen.getByText(/4242/);
    const card = number.closest("div.rounded-2xl");
    expect(card?.className).toContain("dark:bg-zinc-900");
    expect(card?.className).not.toContain("dark:bg-gradient-to-br");
  });
});
