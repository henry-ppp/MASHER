import { render, fireEvent } from "@testing-library/react";
import { vi } from "vitest";
import TimeSlotCell from "../../../components/ta-application-workflow/weekly-availabilty-form/TimeSlotCell";

describe("TimeSlotCell", () => {
  it("toggles selection when clicked", () => {
    const handleChange = vi.fn();
    const { getByRole } = render(
      <TimeSlotCell selected={false} onChange={handleChange} />
    );

    const button = getByRole("button");
    fireEvent.click(button);
    expect(handleChange).toHaveBeenCalled();
  });

  it("applies selected class when selected", () => {
    const { getByRole } = render(
      <TimeSlotCell selected={true} onChange={() => {}} />
    );

    const button = getByRole("button");
    expect(button).toHaveClass("bg-blue-500");
  });
});
