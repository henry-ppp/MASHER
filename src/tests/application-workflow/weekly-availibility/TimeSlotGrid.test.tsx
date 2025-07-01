import { render, screen } from "@testing-library/react";
import TimeSlotGrid from "../../../components/ta-application-workflow/weekly-availabilty-form/TimeSlotGrid";

describe("TimeSlotGrid", () => {
  it("renders a grid with days of the week", () => {
    render(<TimeSlotGrid selectedSlots={{}} onChange={() => {}} />);
    expect(screen.getByText("Monday")).toBeInTheDocument();
    expect(screen.getByText("Friday")).toBeInTheDocument();
    expect(screen.getByText("Saturday")).toBeInTheDocument();
    expect(screen.getByText("Sunday")).toBeInTheDocument();
  });
});
