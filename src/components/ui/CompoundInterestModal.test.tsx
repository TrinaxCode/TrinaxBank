import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { LocaleProvider } from "@/components/ui/LanguageSwitcher";
import { CompoundInterestModal } from "./CompoundInterestModal";

describe("CompoundInterestModal", () => {
  it("renders nothing when closed", () => {
    const { container } = render(
      <LocaleProvider initialLocale="en">
        <CompoundInterestModal isOpen={false} onClose={vi.fn()} />
      </LocaleProvider>,
    );
    expect(container.firstChild).toBeNull();
  });

  it("recalculates projected balance when inputs change and closes on Escape", () => {
    const onClose = vi.fn();
    render(
      <LocaleProvider initialLocale="en">
        <CompoundInterestModal isOpen={true} onClose={onClose} />
      </LocaleProvider>,
    );

    expect(
      screen.getByRole("heading", { name: "Compound Interest Simulator" }),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Initial Balance ($)"), {
      target: { value: "1000" },
    });
    fireEvent.change(screen.getByLabelText("Monthly Contribution ($)"), {
      target: { value: "0" },
    });
    fireEvent.change(screen.getByLabelText("Annual Rate (APY %)"), {
      target: { value: "12" },
    });
    fireEvent.change(screen.getByLabelText("Horizon (Years)"), {
      target: { value: "1" },
    });

    expect(screen.getByText("$1,126.78")).toBeInTheDocument();
    expect(screen.getByText("+$126.78")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
