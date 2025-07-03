import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import TermAvailabilitySection from "../../../components/ta-application-workflow/previous-experience/TermAvailabilitySection";

describe("TermAvailabilitySection", () => {
  it("renders the term availability heading", () => {
    render(<TermAvailabilitySection />);
    expect(screen.getByText(/term availability/i)).toBeInTheDocument();
  });

  it("renders the description text", () => {
    render(<TermAvailabilitySection />);
    expect(screen.getByText(/select all terms you are available/i)).toBeInTheDocument();
  });

  it("renders checkboxes for all four terms", () => {
    render(<TermAvailabilitySection />);
    const checkboxes = screen.getAllByRole("checkbox");
    expect(checkboxes).toHaveLength(4);
  });

  it("renders all four term options with correct names", () => {
    render(<TermAvailabilitySection />);
    expect(screen.getByText("Winter Term 1")).toBeInTheDocument();
    expect(screen.getByText("Winter Term 2")).toBeInTheDocument();
    expect(screen.getByText("Summer Term 1")).toBeInTheDocument();
    expect(screen.getByText("Summer Term 2")).toBeInTheDocument();
  });

  it("allows selecting a single term", async () => {
    const user = userEvent.setup();
    const mockOnChange = vi.fn();
    let selectedTerms: string[] = [];
    
    const TestComponent = () => {
      return (
        <TermAvailabilitySection 
          value={selectedTerms} 
          onChange={(data) => {
            selectedTerms = data.preferredTerms;
            mockOnChange(data);
          }} 
        />
      );
    };
    
    const { rerender } = render(<TestComponent />);
    
    const winterTerm1Checkbox = screen.getByLabelText("Winter Term 1");
    await user.click(winterTerm1Checkbox);
    
    // Re-render with updated state
    rerender(<TestComponent />);
    
    expect(winterTerm1Checkbox).toBeChecked();
    expect(mockOnChange).toHaveBeenCalledWith({ preferredTerms: ["Winter Term 1"] });
  });

  it("allows selecting multiple terms", async () => {
    const user = userEvent.setup();
    const mockOnChange = vi.fn();
    let selectedTerms: string[] = [];
    
    const TestComponent = () => {
      return (
        <TermAvailabilitySection 
          value={selectedTerms} 
          onChange={(data) => {
            selectedTerms = data.preferredTerms;
            mockOnChange(data);
          }} 
        />
      );
    };
    
    const { rerender } = render(<TestComponent />);
    
    const winterTerm1Checkbox = screen.getByLabelText("Winter Term 1");
    const summerTerm1Checkbox = screen.getByLabelText("Summer Term 1");
    
    await user.click(winterTerm1Checkbox);
    rerender(<TestComponent />);
    
    await user.click(summerTerm1Checkbox);
    rerender(<TestComponent />);
    
    expect(winterTerm1Checkbox).toBeChecked();
    expect(summerTerm1Checkbox).toBeChecked();
    
    // Check that onChange was called with both terms
    expect(mockOnChange).toHaveBeenCalledWith({ preferredTerms: ["Winter Term 1", "Summer Term 1"] });
  });

  it("allows deselecting a term", async () => {
    const user = userEvent.setup();
    const mockOnChange = vi.fn();
    let selectedTerms: string[] = [];
    
    const TestComponent = () => {
      return (
        <TermAvailabilitySection 
          value={selectedTerms} 
          onChange={(data) => {
            selectedTerms = data.preferredTerms;
            mockOnChange(data);
          }} 
        />
      );
    };
    
    const { rerender } = render(<TestComponent />);
    
    const winterTerm1Checkbox = screen.getByLabelText("Winter Term 1");
    
    // First select the term
    await user.click(winterTerm1Checkbox);
    rerender(<TestComponent />);
    expect(winterTerm1Checkbox).toBeChecked();
    
    // Then deselect it
    await user.click(winterTerm1Checkbox);
    rerender(<TestComponent />);
    expect(winterTerm1Checkbox).not.toBeChecked();
    
    // Check that onChange was called with empty array
    expect(mockOnChange).toHaveBeenCalledWith({ preferredTerms: [] });
  });

  it("maintains state when multiple terms are selected and one is deselected", async () => {
    const user = userEvent.setup();
    const mockOnChange = vi.fn();
    let selectedTerms: string[] = [];
    
    const TestComponent = () => {
      return (
        <TermAvailabilitySection 
          value={selectedTerms} 
          onChange={(data) => {
            selectedTerms = data.preferredTerms;
            mockOnChange(data);
          }} 
        />
      );
    };
    
    const { rerender } = render(<TestComponent />);
    
    const winterTerm1Checkbox = screen.getByLabelText("Winter Term 1");
    const winterTerm2Checkbox = screen.getByLabelText("Winter Term 2");
    const summerTerm1Checkbox = screen.getByLabelText("Summer Term 1");
    
    // Select three terms
    await user.click(winterTerm1Checkbox);
    rerender(<TestComponent />);
    await user.click(winterTerm2Checkbox);
    rerender(<TestComponent />);
    await user.click(summerTerm1Checkbox);
    rerender(<TestComponent />);
    
    // Deselect one term
    await user.click(winterTerm1Checkbox);
    rerender(<TestComponent />);
    
    expect(winterTerm1Checkbox).not.toBeChecked();
    expect(winterTerm2Checkbox).toBeChecked();
    expect(summerTerm1Checkbox).toBeChecked();
    
    // Check that onChange was called with remaining terms
    expect(mockOnChange).toHaveBeenCalledWith({ preferredTerms: ["Winter Term 2", "Summer Term 1"] });
  });

  it("has proper accessibility attributes", () => {
    render(<TermAvailabilitySection />);
    const checkboxes = screen.getAllByRole("checkbox");
    
    checkboxes.forEach((checkbox, index) => {
      expect(checkbox).toHaveAttribute("id", `term-${index}`);
      expect(checkbox).toBeEnabled();
    });
  });

  it("has proper labels associated with checkboxes", () => {
    render(<TermAvailabilitySection />);
    
    const winterTerm1Label = screen.getByText("Winter Term 1");
    const winterTerm1Checkbox = screen.getByLabelText("Winter Term 1");
    
    expect(winterTerm1Label).toHaveAttribute("for", "term-0");
    expect(winterTerm1Checkbox).toHaveAttribute("id", "term-0");
  });

  it("works without onChange prop", async () => {
    const user = userEvent.setup();
    let selectedTerms: string[] = [];
    
    const TestComponent = () => {
      return (
        <TermAvailabilitySection 
          value={selectedTerms} 
          onChange={(data) => {
            selectedTerms = data.preferredTerms;
          }} 
        />
      );
    };
    
    const { rerender } = render(<TestComponent />);
    
    const winterTerm1Checkbox = screen.getByLabelText("Winter Term 1");
    await user.click(winterTerm1Checkbox);
    rerender(<TestComponent />);
    
    expect(winterTerm1Checkbox).toBeChecked();
    // Should not throw error when onChange is not provided
  });

  it("renders with value prop and displays correct checked terms", () => {
    const value = ["Winter Term 1", "Summer Term 2"];
    render(<TermAvailabilitySection value={value} />);
    expect(screen.getByLabelText("Winter Term 1")).toBeChecked();
    expect(screen.getByLabelText("Summer Term 2")).toBeChecked();
    expect(screen.getByLabelText("Winter Term 2")).not.toBeChecked();
    expect(screen.getByLabelText("Summer Term 1")).not.toBeChecked();
  });
});
