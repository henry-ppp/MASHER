import { render, screen } from "@testing-library/react";
import TASummarySection from "../../../components/ta-application-workflow/previous-experience/TASummarySection";

describe("TASummarySection", () => {
  it("renders the TA summary textarea", () => {
    render(<TASummarySection />);
    expect(screen.getByLabelText(/Summary of Previous TA Work/i)).toBeInTheDocument();
  });
});
