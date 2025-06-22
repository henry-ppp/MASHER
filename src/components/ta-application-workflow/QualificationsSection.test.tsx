import { render, screen } from "@testing-library/react";
import QualificationsSection from "./QualificationsSection";

describe("QualificationsSection", () => {
  it("renders the qualifications input", () => {
    render(<QualificationsSection />);
    expect(screen.getByLabelText(/Qualifications/i)).toBeInTheDocument();
  });
});
