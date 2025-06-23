import { render, screen } from "@testing-library/react";
import PreviousExperienceForm from "./PreviousExperienceForm";

describe("PreviousExperienceForm", () => {
  it("renders all section headers", () => {
    render(<PreviousExperienceForm />);
    expect(screen.getByText(/Previous TA Experience/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Summary of Previous TA Work/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Skills/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Qualifications/i)).toBeInTheDocument();
  });
});
