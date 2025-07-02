import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import GPAInput from "../../../components/ta-application-workflow/academic-profile/GPAInput";
import { vi } from "vitest";

describe("GPAInput", () => {
  it("renders GPA input field", () => {
    render(<GPAInput value="" onChange={() => {}} />);
    expect(screen.getByLabelText(/Cumulative Average/i)).toBeInTheDocument();
  });

  it("updates GPA value", () => {
    const onChange = vi.fn();
    render(<GPAInput value="75" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText(/Cumulative Average/i), {
      target: { value: "85" },
    });
    expect(onChange).toHaveBeenCalledWith("85");
  });

  it("shows error for invalid format (letters)", () => {
    render(<GPAInput value="" onChange={() => {}} />);
    const input = screen.getByLabelText(/Cumulative Average/i);
    fireEvent.change(input, { target: { value: "abc" } });
    expect(screen.getByTestId("gpa-error")).toHaveTextContent("GPA must be a number (max 2 decimals).");
  });

  it("shows error for out of range GPA", () => {
    render(<GPAInput value="" onChange={() => {}} />);
    const input = screen.getByLabelText(/Cumulative Average/i);
    fireEvent.change(input, { target: { value: "5.0" } });
    expect(screen.getByTestId("gpa-error")).toHaveTextContent("GPA must be between 0 and 4.3.");
  });

  it("shows error for HTML injection", () => {
    const onChange = vi.fn();
    render(<GPAInput value="" onChange={onChange} />);
    const input = screen.getByLabelText(/Cumulative Average/i);
    fireEvent.change(input, { target: { value: "<script>1.0</script>" } });
    // Should sanitize to '1.0', which is valid, so no error
    expect(screen.queryByTestId("gpa-error")).not.toBeInTheDocument();
    expect(onChange).toHaveBeenCalledWith("1.0");
  });

  it("accepts valid GPA with decimals", () => {
    const onChange = vi.fn();
    render(<GPAInput value="" onChange={onChange} />);
    const input = screen.getByLabelText(/Cumulative Average/i);
    fireEvent.change(input, { target: { value: "3.85" } });
    expect(onChange).toHaveBeenCalledWith("3.85");
    // No error should be shown
    expect(screen.queryByTestId("gpa-error")).not.toBeInTheDocument();
  });
});
