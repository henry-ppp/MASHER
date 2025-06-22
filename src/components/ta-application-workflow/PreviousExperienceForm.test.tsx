import { render, screen } from "@testing-library/react";
import PreviousExperienceForm from "./PreviousExperienceForm";

describe("PreviousExperienceForm", () => {
  it("renders all expected input fields", () => {
    render(<PreviousExperienceForm />);

    expect(screen.getByLabelText(/previous ta experience/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/skills and qualifications/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/course preferences/i)).toBeInTheDocument();
  });

  it("has a submit or continue button", () => {
    render(<PreviousExperienceForm />);
    expect(screen.getByRole("button", { name: /continue/i })).toBeInTheDocument();
  });
});
