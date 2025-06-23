import { render, screen } from "@testing-library/react";
import DomainPreferencesSection from "./DomainPreferencesSection";

describe("DomainPreferencesSection", () => {
  it("renders the section title", () => {
    render(<DomainPreferencesSection />);
    expect(screen.getByText(/top 3 domain preferences/i)).toBeInTheDocument();
  });

  it("renders 3 dropdowns for domain preferences", () => {
    render(<DomainPreferencesSection />);
    const dropdowns = screen.getAllByRole("combobox");
    expect(dropdowns).toHaveLength(3);
  });
});
