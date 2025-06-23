import { render, screen } from "@testing-library/react";
import WeeklyAvailabilityFormHeader from "./WeeklyAvailabilityFormHeader";

describe("WeeklyAvailabilityFormHeader", () => {
  it("renders the header text", () => {
    render(<WeeklyAvailabilityFormHeader />);
    expect(screen.getByText("Weekly Availability")).toBeInTheDocument();
  });
});
