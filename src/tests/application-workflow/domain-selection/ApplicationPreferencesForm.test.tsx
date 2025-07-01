import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import ApplicationPreferencesForm from "../../../components/ta-application-workflow/applications-preferences/ApplicationPreferencesForm";

describe("ApplicationPreferencesForm", () => {
  it("renders the form heading", () => {
    render(<ApplicationPreferencesForm />);
    expect(screen.getByText("Application Preferences")).toBeInTheDocument();
  });

  it("renders the form description", () => {
    render(<ApplicationPreferencesForm />);
    expect(screen.getByText(/configure your application preferences/i)).toBeInTheDocument();
  });

  it("renders both main sections", () => {
    render(<ApplicationPreferencesForm />);
    
    // Check that all section headers are present
    expect(screen.getByText("Application Type")).toBeInTheDocument();
    expect(screen.getByText("Top 3 Domain Preferences")).toBeInTheDocument();
    expect(screen.getByText("Term Availability")).toBeInTheDocument();
  });

  it("renders domain preference dropdowns", () => {
    render(<ApplicationPreferencesForm />);
    
    // Check for the three domain preference dropdowns
    const domainDropdowns = screen.getAllByRole("combobox");
    expect(domainDropdowns.length).toBeGreaterThanOrEqual(3); // At least 3 dropdowns for domains
    
    // Check for domain preference labels
    expect(screen.getByText("1st Preference")).toBeInTheDocument();
    expect(screen.getByText("2nd Preference")).toBeInTheDocument();
    expect(screen.getByText("3rd Preference")).toBeInTheDocument();
  });

  it("renders term availability checkboxes", () => {
    render(<ApplicationPreferencesForm />);
    
    // Check for term availability section
    expect(screen.getByText(/select all terms you are available/i)).toBeInTheDocument();
    
    // Check for all four term options
    expect(screen.getByText("Winter Term 1")).toBeInTheDocument();
    expect(screen.getByText("Winter Term 2")).toBeInTheDocument();
    expect(screen.getByText("Summer Term 1")).toBeInTheDocument();
    expect(screen.getByText("Summer Term 2")).toBeInTheDocument();
    
    // Check for checkboxes
    const checkboxes = screen.getAllByRole("checkbox");
    expect(checkboxes.length).toBeGreaterThanOrEqual(4); // 4 term checkboxes
  });

  it("renders domain options in dropdowns", () => {
    render(<ApplicationPreferencesForm />);
    
    // Check for some key domain options (using getAllByText to handle multiple instances)
    const softwareEngineeringOptions = screen.getAllByText("Software Engineering");
    expect(softwareEngineeringOptions.length).toBeGreaterThan(0);
    
    const aiOptions = screen.getAllByText("Artificial Intelligence (AI) / Machine Learning");
    expect(aiOptions.length).toBeGreaterThan(0);
    
    const cybersecurityOptions = screen.getAllByText("Cybersecurity");
    expect(cybersecurityOptions.length).toBeGreaterThan(0);
  });

  it("has proper form structure with sections", () => {
    render(<ApplicationPreferencesForm />);
    
    // The form should have a structured layout with proper spacing
    const form = screen.getByText("Application Preferences").closest("div");
    expect(form).toBeInTheDocument();
  });

  it("renders all required form elements", () => {
    render(<ApplicationPreferencesForm />);
    
    // Check for select dropdowns (domains only)
    const selectDropdowns = screen.getAllByRole("combobox");
    expect(selectDropdowns.length).toBeGreaterThanOrEqual(3); // 3 domain dropdowns
    
    // Check for checkboxes (terms)
    const checkboxes = screen.getAllByRole("checkbox");
    expect(checkboxes.length).toBeGreaterThanOrEqual(4); // 4 term checkboxes
    
    // Check for labels
    const labels = screen.getAllByText(/preference|term/i);
    expect(labels.length).toBeGreaterThan(0);
  });

  it("calls onChange when domain preferences change", async () => {
    const user = userEvent.setup();
    const mockOnChange = vi.fn();
    render(<ApplicationPreferencesForm onChange={mockOnChange} />);
    
    const domainDropdowns = screen.getAllByRole("combobox");
    const firstDropdown = domainDropdowns[0];
    
    await user.selectOptions(firstDropdown, "Software Engineering");
    
    expect(mockOnChange).toHaveBeenCalled();
  });

  it("calls onChange when term availability changes", async () => {
    const user = userEvent.setup();
    const mockOnChange = vi.fn();
    render(<ApplicationPreferencesForm onChange={mockOnChange} />);
    
    const winterTerm1Checkbox = screen.getByLabelText("Winter Term 1");
    await user.click(winterTerm1Checkbox);
    
    expect(mockOnChange).toHaveBeenCalled();
  });

  it("calls onChange when application type changes", async () => {
    const user = userEvent.setup();
    const mockOnChange = vi.fn();
    render(<ApplicationPreferencesForm onChange={mockOnChange} />);
    
    const utaRadio = screen.getByLabelText("Undergraduate Teaching Assistant (UTA)");
    await user.click(utaRadio);
    
    expect(mockOnChange).toHaveBeenCalled();
  });

  it("combines domain and term data in onChange calls", async () => {
    const user = userEvent.setup();
    const mockOnChange = vi.fn();
    render(<ApplicationPreferencesForm onChange={mockOnChange} />);
    
    // Select an application type
    const utaRadio = screen.getByLabelText("Undergraduate Teaching Assistant (UTA)");
    await user.click(utaRadio);
    
    // Select a domain
    const domainDropdowns = screen.getAllByRole("combobox");
    const firstDropdown = domainDropdowns[0];
    await user.selectOptions(firstDropdown, "Software Engineering");
    
    // Select a term
    const winterTerm1Checkbox = screen.getByLabelText("Winter Term 1");
    await user.click(winterTerm1Checkbox);
    
    // Check that onChange was called multiple times with combined data
    expect(mockOnChange).toHaveBeenCalledTimes(3);
  });

  it("works without onChange prop", async () => {
    const user = userEvent.setup();
    render(<ApplicationPreferencesForm />);
    
    // Should not throw error when onChange is not provided
    const winterTerm1Checkbox = screen.getByLabelText("Winter Term 1");
    await user.click(winterTerm1Checkbox);
    
    expect(winterTerm1Checkbox).toBeChecked();
  });

  it("renders custom domains when provided", () => {
    const customDomains = ["Custom Domain 1", "Custom Domain 2", "Custom Domain 3"];
    render(<ApplicationPreferencesForm domains={customDomains} />);
    
    customDomains.forEach(domain => {
      const domainOptions = screen.getAllByText(domain);
      expect(domainOptions.length).toBeGreaterThan(0);
    });
  });

  it("renders application type radio buttons", () => {
    render(<ApplicationPreferencesForm />);
    
    // Check for application type radio buttons
    expect(screen.getByText("Undergraduate Teaching Assistant (UTA)")).toBeInTheDocument();
    expect(screen.getByText("Graduate Teaching Assistant (GTA)")).toBeInTheDocument();
    
    // Check for radio buttons
    const radioButtons = screen.getAllByRole("radio");
    expect(radioButtons.length).toBeGreaterThanOrEqual(2); // 2 application type options
  });

  it("renders with data prop and displays correct values", () => {
    const data = {
      domains: ["Software Engineering", "Cybersecurity", "Databases"],
      applicationType: "GTA",
      preferredTerms: ["Winter Term 1", "Summer Term 2"]
    };
    render(<ApplicationPreferencesForm data={data} />);
    // Application type
    const gtaRadio = screen.getByDisplayValue("GTA");
    expect(gtaRadio).toBeChecked();
    // Domains
    const dropdowns = screen.getAllByRole("combobox");
    expect(dropdowns[0]).toHaveValue("Software Engineering");
    expect(dropdowns[1]).toHaveValue("Cybersecurity");
    expect(dropdowns[2]).toHaveValue("Databases");
    // Preferred terms
    expect(screen.getByLabelText("Winter Term 1")).toBeChecked();
    expect(screen.getByLabelText("Summer Term 2")).toBeChecked();
  });
});
