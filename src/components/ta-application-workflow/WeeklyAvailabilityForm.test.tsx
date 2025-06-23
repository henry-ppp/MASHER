import { render, screen } from "@testing-library/react";
import WeeklyAvailabilityForm from "./WeeklyAvailabilityForm";

describe("WeeklyAvailabilityForm", () => {
  it("renders the title", () => {
    render(<WeeklyAvailabilityForm />);
    expect(screen.getByText("Weekly Availability")).toBeInTheDocument();
  });

  it("renders the calendar grid", () => {
    render(<WeeklyAvailabilityForm />);
    expect(screen.getByTestId("availability-grid")).toBeInTheDocument();
  });

  it("shows all days of the week", () => {
    render(<WeeklyAvailabilityForm />);
    ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].forEach(day => {
      expect(screen.getByText(day)).toBeInTheDocument();
    });
  });
});
