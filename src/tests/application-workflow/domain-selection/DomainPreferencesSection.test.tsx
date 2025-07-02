import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import DomainPreferencesSection from "../../../components/ta-application-workflow/applications-preferences/DomainPreferencesSection";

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

  it("calls onChange when domain preferences change", async () => {
    const user = userEvent.setup();
    const mockOnChange = vi.fn();
    render(<DomainPreferencesSection onChange={mockOnChange} />);
    
    const dropdowns = screen.getAllByRole("combobox");
    const firstDropdown = dropdowns[0];
    
    await user.selectOptions(firstDropdown, "Software Engineering");
    
    expect(mockOnChange).toHaveBeenCalledWith({ domains: ["Software Engineering"] });
  });

  it("calls onChange with multiple domains when multiple preferences are selected", async () => {
    const user = userEvent.setup();
    const mockOnChange = vi.fn();
    render(<DomainPreferencesSection onChange={mockOnChange} />);
    
    const dropdowns = screen.getAllByRole("combobox");
    const firstDropdown = dropdowns[0];
    const secondDropdown = dropdowns[1];
    
    await user.selectOptions(firstDropdown, "Software Engineering");
    await user.selectOptions(secondDropdown, "Cybersecurity");
    
    // Check that onChange was called with both domains
    expect(mockOnChange).toHaveBeenCalledWith({ domains: ["Software Engineering", "Cybersecurity"] });
  });

  it("filters out empty selections when calling onChange", async () => {
    const user = userEvent.setup();
    const mockOnChange = vi.fn();
    render(<DomainPreferencesSection onChange={mockOnChange} />);
    
    const dropdowns = screen.getAllByRole("combobox");
    const firstDropdown = dropdowns[0];
    const secondDropdown = dropdowns[1];
    
    // Select only the first preference
    await user.selectOptions(firstDropdown, "Software Engineering");
    
    // The second and third preferences should be empty and filtered out
    expect(mockOnChange).toHaveBeenCalledWith({ domains: ["Software Engineering"] });
  });

  it("has proper accessibility attributes", () => {
    render(<DomainPreferencesSection />);
    const dropdowns = screen.getAllByRole("combobox");
    
    dropdowns.forEach(dropdown => {
      expect(dropdown).toHaveAttribute("class");
      expect(dropdown).toBeEnabled();
    });
  });

  it("works without onChange prop", async () => {
    const user = userEvent.setup();
    render(<DomainPreferencesSection />);
    
    const dropdowns = screen.getAllByRole("combobox");
    const firstDropdown = dropdowns[0];
    
    // Should not throw error when onChange is not provided
    await user.selectOptions(firstDropdown, "Software Engineering");
    
    expect(firstDropdown).toHaveValue("Software Engineering");
  });

  it("renders custom domains when provided", () => {
    const customDomains = ["Custom Domain 1", "Custom Domain 2", "Custom Domain 3"];
    render(<DomainPreferencesSection domains={customDomains} />);
    
    customDomains.forEach(domain => {
      const domainOptions = screen.getAllByText(domain);
      expect(domainOptions.length).toBeGreaterThan(0);
    });
  });

  it("maintains state when multiple selections are made", async () => {
    const user = userEvent.setup();
    const mockOnChange = vi.fn();
    render(<DomainPreferencesSection onChange={mockOnChange} />);
    
    const dropdowns = screen.getAllByRole("combobox");
    const firstDropdown = dropdowns[0];
    const secondDropdown = dropdowns[1];
    const thirdDropdown = dropdowns[2];
    
    // Select all three preferences
    await user.selectOptions(firstDropdown, "Software Engineering");
    await user.selectOptions(secondDropdown, "Cybersecurity");
    await user.selectOptions(thirdDropdown, "Databases");
    
    // Check that all dropdowns maintain their values
    expect(firstDropdown).toHaveValue("Software Engineering");
    expect(secondDropdown).toHaveValue("Cybersecurity");
    expect(thirdDropdown).toHaveValue("Databases");
    
    // Check that onChange was called with all three domains
    expect(mockOnChange).toHaveBeenCalledWith({ domains: ["Software Engineering", "Cybersecurity", "Databases"] });
  });

  it("renders with value prop and displays correct selections", () => {
    const value = ["Software Engineering", "Cybersecurity", "Databases"];
    render(<DomainPreferencesSection value={value} />);
    const dropdowns = screen.getAllByRole("combobox");
    expect(dropdowns[0]).toHaveValue("Software Engineering");
    expect(dropdowns[1]).toHaveValue("Cybersecurity");
    expect(dropdowns[2]).toHaveValue("Databases");
  });

  it("prevents selecting the same domain in multiple dropdowns", async () => {
    const user = userEvent.setup();
    // Controlled wrapper
    function ControlledDomainPreferences() {
      const [value, setValue] = React.useState<string[]>([]);
      return (
        <DomainPreferencesSection
          value={value}
          onChange={({ domains }) => setValue(domains)}
        />
      );
    }
    render(<ControlledDomainPreferences />);
    const dropdowns = screen.getAllByRole("combobox");
    const firstDropdown = dropdowns[0];
    const secondDropdown = dropdowns[1];
    const thirdDropdown = dropdowns[2];

    // Select 'Software Engineering' in the first dropdown
    await user.selectOptions(firstDropdown, "Software Engineering");
    // 'Software Engineering' should not be available in the second and third dropdowns
    let secondOptions = Array.from(secondDropdown.querySelectorAll('option')).map(o => o.value).filter(v => v !== "");
    let thirdOptions = Array.from(thirdDropdown.querySelectorAll('option')).map(o => o.value).filter(v => v !== "");
    expect(secondOptions).not.toContain("Software Engineering");
    expect(thirdOptions).not.toContain("Software Engineering");

    // Select 'Cybersecurity' in the second dropdown
    await user.selectOptions(secondDropdown, "Cybersecurity");
    // 'Cybersecurity' should not be available in the third dropdown
    thirdOptions = Array.from(thirdDropdown.querySelectorAll('option')).map(o => o.value).filter(v => v !== "");
    expect(thirdOptions).not.toContain("Cybersecurity");
  });
});
