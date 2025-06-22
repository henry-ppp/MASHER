import { render, screen } from "@testing-library/react";
import ApplicationTypeSection from "./ApplicationTypeSection";

describe("ApplicationTypeSection", () => {
  it("renders application type label", () => {
    render(<ApplicationTypeSection />);
    expect(screen.getByText(/type of application/i)).toBeInTheDocument();
  });

  it("renders radio buttons for UTA and GTA", () => {
    render(<ApplicationTypeSection />);
    expect(screen.getByLabelText(/UTA/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/GTA/i)).toBeInTheDocument();
  });
});
