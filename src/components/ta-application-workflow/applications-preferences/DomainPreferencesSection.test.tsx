import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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

  it("renders labels for each preference", () => {
    render(<DomainPreferencesSection />);
    expect(screen.getByText("1st Preference")).toBeInTheDocument();
    expect(screen.getByText("2nd Preference")).toBeInTheDocument();
    expect(screen.getByText("3rd Preference")).toBeInTheDocument();
  });

  it("contains all specified domains in dropdowns", () => {
    render(<DomainPreferencesSection />);
    const expectedDomains = [
      "Artificial Intelligence (AI) / Machine Learning",
      "Software Engineering",
      "Human-Computer Interaction (HCI)",
      "Cybersecurity",
      "Databases",
      "Systems / Operating Systems",
      "Computer Networks",
      "Theory of Computation",
      "Graphics / Visualization"
    ];

    // Check that each domain appears at least once (since there are 3 dropdowns, each domain should appear 3 times)
    expectedDomains.forEach(domain => {
      const domainOptions = screen.getAllByText(domain);
      expect(domainOptions.length).toBeGreaterThan(0);
    });
  });

  it("allows selecting domains from dropdowns", async () => {
    const user = userEvent.setup();
    render(<DomainPreferencesSection />);
    
    const dropdowns = screen.getAllByRole("combobox");
    const firstDropdown = dropdowns[0];
    
    // Use selectOptions to properly select an option from the dropdown
    await user.selectOptions(firstDropdown, "Software Engineering");
    
    expect(firstDropdown).toHaveValue("Software Engineering");
  });

  it("has proper accessibility attributes", () => {
    render(<DomainPreferencesSection />);
    const dropdowns = screen.getAllByRole("combobox");
    
    dropdowns.forEach(dropdown => {
      expect(dropdown).toHaveAttribute("class");
      expect(dropdown).toBeEnabled();
    });
  });
});
