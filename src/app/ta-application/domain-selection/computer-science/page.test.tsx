import { render, screen } from "@testing-library/react";
import { vi } from "vitest";
import DomainSelectionPage from "./page";

// Mock the AnalyticsSidebar component
vi.mock("@/app/components/analytics/sidebar", () => ({
  default: function MockAnalyticsSidebar() {
    return <div data-testid="analytics-sidebar">Analytics Sidebar</div>;
  }
}));

describe("DomainSelectionPage", () => {
  it("renders the page title", () => {
    render(<DomainSelectionPage />);
    expect(screen.getByText("Domain & Term Preferences")).toBeInTheDocument();
  });

  it("renders the page description", () => {
    render(<DomainSelectionPage />);
    expect(screen.getByText(/please select your preferred domains and terms/i)).toBeInTheDocument();
    expect(screen.getByText(/this information will help us match you/i)).toBeInTheDocument();
  });

  it("renders the analytics sidebar", () => {
    render(<DomainSelectionPage />);
    expect(screen.getByTestId("analytics-sidebar")).toBeInTheDocument();
  });

  it("renders the application preferences form", () => {
    render(<DomainSelectionPage />);
    expect(screen.getByText("Application Preferences")).toBeInTheDocument();
  });

  it("renders action buttons", () => {
    render(<DomainSelectionPage />);
    expect(screen.getByText("Save Draft")).toBeInTheDocument();
    expect(screen.getByText("Continue")).toBeInTheDocument();
  });

  it("renders all form sections", () => {
    render(<DomainSelectionPage />);
    
    // Check that all the main sections are present
    expect(screen.getByText("Application Type")).toBeInTheDocument();
    expect(screen.getByText("Top 3 Domain Preferences")).toBeInTheDocument();
    expect(screen.getByText("Availability for Term")).toBeInTheDocument();
  });

  it("renders form elements", () => {
    render(<DomainSelectionPage />);
    
    // Check for radio buttons
    const radioButtons = screen.getAllByRole("radio");
    expect(radioButtons.length).toBeGreaterThanOrEqual(2);
    
    // Check for select dropdowns
    const selectDropdowns = screen.getAllByRole("combobox");
    expect(selectDropdowns.length).toBeGreaterThanOrEqual(4);
  });

  it("has proper page structure", () => {
    render(<DomainSelectionPage />);
    
    // Check for main layout elements
    const main = screen.getByRole("main");
    expect(main).toBeInTheDocument();
    
    // Check for the white card container by finding an element with bg-white class
    const whiteCard = document.querySelector(".bg-white");
    expect(whiteCard).toBeInTheDocument();
    expect(whiteCard).toHaveClass("bg-white", "rounded-lg", "shadow-sm");
  });
}); 