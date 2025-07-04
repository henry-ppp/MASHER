import { render, screen, fireEvent } from "@testing-library/react";
import { vi } from "vitest";
import TimeSlotSelector from "../../../components/ta-application-workflow/weekly-availabilty-form/TimeSlotSelector";

describe("TimeSlotSelector", () => {
  it("renders with default time slot", () => {
    render(<TimeSlotSelector day="Monday" onChange={() => {}} />);
    expect(screen.getByText("Monday")).toBeInTheDocument();
  });

  it("calls onChange when a checkbox is clicked", () => {
    const mockChange = vi.fn();
    render(<TimeSlotSelector day="Tuesday" onChange={mockChange} />);

    const checkbox = screen.getByLabelText(/9-10am/i);
    fireEvent.click(checkbox);
    expect(mockChange).toHaveBeenCalled();
  });
});
