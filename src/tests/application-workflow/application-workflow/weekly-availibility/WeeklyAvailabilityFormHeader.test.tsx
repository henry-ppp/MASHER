import { render, screen } from "@testing-library/react";
import WeeklyAvailabilityFormHeader from "../../../components/ta-application-workflow/weekly-availabilty-form/WeeklyAvailabilityFormHeader";

describe("WeeklyAvailabilityFormHeader", () => {
  it("renders the header text", () => {
    render(<WeeklyAvailabilityFormHeader />);
    expect(screen.getByText("Weekly Availability")).toBeInTheDocument();
  });
});
