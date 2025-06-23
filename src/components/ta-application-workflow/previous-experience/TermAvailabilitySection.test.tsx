import { render, screen } from "@testing-library/react";
import TermAvailabilitySection from "./TermAvailabilitySection";

describe("TermAvailabilitySection", () => {
  it("renders the term selection heading", () => {
    render(<TermAvailabilitySection />);
    expect(screen.getByText(/availability for term/i)).toBeInTheDocument();
  });

  it("renders a select input for term options", () => {
    render(<TermAvailabilitySection />);
    expect(screen.getByRole("combobox")).toBeInTheDocument();
  });
});
