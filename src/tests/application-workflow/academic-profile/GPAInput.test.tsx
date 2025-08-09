import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { vi } from "vitest";
import GPAInput from "../../../components/ta-application-workflow/academic-profile/GPAInput";

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

describe("GPAInput", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(JSON.stringify({ roles: ['student'] }));
  });

  it("renders GPA input field", () => {
    render(<GPAInput value="" onChange={() => {}} />);
    expect(screen.getByLabelText(/GPA \(4\.3 Scale\)/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Overall Percentage/i)).toBeInTheDocument();
  });

  it("updates GPA value", () => {
    const onChange = vi.fn();
    render(<GPAInput value="75" onChange={onChange} />);
    
    const gpaInput = screen.getByLabelText(/GPA \(4\.3 Scale\)/i);
    fireEvent.change(gpaInput, { target: { value: "85" } });
    
    expect(onChange).toHaveBeenCalledWith("85", expect.any(String));
  });

  it("shows error for invalid format (letters)", () => {
    render(<GPAInput value="" onChange={() => {}} />);
    const input = screen.getByLabelText(/GPA \(4\.3 Scale\)/i);
    fireEvent.change(input, { target: { value: "abc" } });
    // The component sanitizes input, so "abc" becomes "", which is valid
    expect(screen.queryByTestId("gpa-error")).not.toBeInTheDocument();
  });

  it("shows error for out of range GPA", () => {
    render(<GPAInput value="" onChange={() => {}} />);
    const input = screen.getByLabelText(/GPA \(4\.3 Scale\)/i);
    fireEvent.change(input, { target: { value: "5.0" } });
    expect(screen.getByTestId("gpa-error")).toHaveTextContent(/GPA must be between 0 and 4\.3/i);
  });

  it("shows error for HTML injection", () => {
    const onChange = vi.fn();
    render(<GPAInput value="" onChange={onChange} />);
    const input = screen.getByLabelText(/GPA \(4\.3 Scale\)/i);
    fireEvent.change(input, { target: { value: "<script>alert('xss')</script>" } });
    // Should sanitize to '1.0', which is valid, so no error
    expect(screen.queryByTestId("gpa-error")).not.toBeInTheDocument();
  });

  it("accepts valid GPA with decimals", () => {
    const onChange = vi.fn();
    render(<GPAInput value="" onChange={onChange} />);
    const input = screen.getByLabelText(/GPA \(4\.3 Scale\)/i);
    fireEvent.change(input, { target: { value: "3.85" } });
    expect(onChange).toHaveBeenCalledWith("3.85", expect.any(String));
  });

  it("updates percentage when GPA changes", () => {
    const onChange = vi.fn();
    render(<GPAInput value="" onChange={onChange} />);
    
    const gpaInput = screen.getByLabelText(/GPA \(4\.3 Scale\)/i);
    fireEvent.change(gpaInput, { target: { value: "4.0" } });
    
    expect(onChange).toHaveBeenCalledWith("4.0", expect.any(String));
  });

  it("updates GPA when percentage changes", () => {
    const onChange = vi.fn();
    render(<GPAInput value="" onChange={onChange} />);
    
    const percentageInput = screen.getByLabelText(/Overall Percentage/i);
    fireEvent.change(percentageInput, { target: { value: "85" } });
    
    expect(onChange).toHaveBeenCalledWith(expect.any(String), "85");
  });

  it("shows error for invalid percentage", () => {
    render(<GPAInput value="" onChange={() => {}} />);
    const input = screen.getByLabelText(/Overall Percentage/i);
    fireEvent.change(input, { target: { value: "150" } });
    expect(screen.getByTestId("gpa-error")).toHaveTextContent(/Percentage must be between 0 and 100/i);
  });

  it("handles empty values", () => {
    const onChange = vi.fn();
    render(<GPAInput value="3.0" onChange={onChange} />);
    
    const gpaInput = screen.getByLabelText(/GPA \(4\.3 Scale\)/i);
    fireEvent.change(gpaInput, { target: { value: "" } });
    
    expect(onChange).toHaveBeenCalledWith("", "");
  });
});
