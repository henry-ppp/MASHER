import { render, screen } from "@testing-library/react";
import ApplicationPreferencesForm from "./ApplicationPreferencesForm";

describe("ApplicationPreferencesForm", () => {
  it("renders the form heading", () => {
    render(<ApplicationPreferencesForm />);
    expect(screen.getByText("Application Preferences")).toBeInTheDocument();
  });

  it("renders the form description", () => {
    render(<ApplicationPreferencesForm />);
    expect(screen.getByText(/configure your application preferences/i)).toBeInTheDocument();
  });

  it("renders all three main sections", () => {
    render(<ApplicationPreferencesForm />);
    
    // Check that all section headers are present
    expect(screen.getByText("Application Type")).toBeInTheDocument();
    expect(screen.getByText("Top 3 Domain Preferences")).toBeInTheDocument();
    expect(screen.getByText("Availability for Term")).toBeInTheDocument();
  });

  it("renders application type options", () => {
    render(<ApplicationPreferencesForm />);
    
    // Check for UTA and GTA options
    expect(screen.getByLabelText("Undergraduate Teaching Assistant (UTA)")).toBeInTheDocument();
    expect(screen.getByLabelText("Graduate Teaching Assistant (GTA)")).toBeInTheDocument();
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

  it("renders term availability section", () => {
    render(<ApplicationPreferencesForm />);
    
    // Check for term selection
    expect(screen.getByText("Select Term")).toBeInTheDocument();
    expect(screen.getByText("Term 1")).toBeInTheDocument();
    expect(screen.getByText("Term 2")).toBeInTheDocument();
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
    
    // Check for radio buttons (application type)
    const radioButtons = screen.getAllByRole("radio");
    expect(radioButtons.length).toBeGreaterThanOrEqual(2); // UTA and GTA
    
    // Check for select dropdowns (domains and terms)
    const selectDropdowns = screen.getAllByRole("combobox");
    expect(selectDropdowns.length).toBeGreaterThanOrEqual(4); // 3 domain + 1 term
    
    // Check for labels
    const labels = screen.getAllByText(/preference|term|type/i);
    expect(labels.length).toBeGreaterThan(0);
  });
});
