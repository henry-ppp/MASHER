import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TermAvailabilitySection from "./TermAvailabilitySection";

describe("TermAvailabilitySection", () => {
  it("renders the term selection heading", () => {
    render(<TermAvailabilitySection />);
    expect(screen.getByText(/availability for term/i)).toBeInTheDocument();
  });

  it("renders a select input for term options", () => {
    render(<TermAvailabilitySection />);
    expect(screen.getByRole("combobox")).toBeInTheDocument();
  });

  it("renders a label for the term selection", () => {
    render(<TermAvailabilitySection />);
    expect(screen.getByText("Select Term")).toBeInTheDocument();
  });

  it("contains both Term 1 and Term 2 options", () => {
    render(<TermAvailabilitySection />);
    expect(screen.getByText("Term 1")).toBeInTheDocument();
    expect(screen.getByText("Term 2")).toBeInTheDocument();
  });

  it("allows selecting Term 1", async () => {
    const user = userEvent.setup();
    render(<TermAvailabilitySection />);
    
    const dropdown = screen.getByRole("combobox");
    await user.selectOptions(dropdown, "Term 1");
    
    expect(dropdown).toHaveValue("Term 1");
  });

  it("allows selecting Term 2", async () => {
    const user = userEvent.setup();
    render(<TermAvailabilitySection />);
    
    const dropdown = screen.getByRole("combobox");
    await user.selectOptions(dropdown, "Term 2");
    
    expect(dropdown).toHaveValue("Term 2");
  });

  it("has proper accessibility attributes", () => {
    render(<TermAvailabilitySection />);
    const dropdown = screen.getByRole("combobox");
    
    expect(dropdown).toHaveAttribute("class");
    expect(dropdown).toBeEnabled();
  });

  it("shows default 'Select term' option", () => {
    render(<TermAvailabilitySection />);
    expect(screen.getByText("Select term")).toBeInTheDocument();
  });
});
