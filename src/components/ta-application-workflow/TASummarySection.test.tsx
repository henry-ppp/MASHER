import { render, screen } from "@testing-library/react";
import TASummarySection from "./TASummarySection";

describe("TASummarySection", () => {
  it("renders the TA summary textarea", () => {
    render(<TASummarySection />);
    expect(screen.getByLabelText(/Summary of Previous TA Work/i)).toBeInTheDocument();
  });
});
