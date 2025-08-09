import { render, screen } from "@testing-library/react";
import StepHeader from "../../components/ta-application-workflow/StepHeader";

describe("StepHeader", () => {
  it("renders the current step with active styling", () => {
    render(<StepHeader currentStep={1} steps={["Basic", "Academic", "Experience"]} />);

    expect(screen.getByText("Academic")).toHaveClass("font-semibold");
  });

  it("renders all provided steps", () => {
    const steps = ["Basic", "Academic", "Experience", "Availability", "Confirm"];
    render(<StepHeader currentStep={0} steps={steps} />);

    steps.forEach((step) => {
      expect(screen.getByText(step)).toBeInTheDocument();
    });
  });

  it("highlights only the active step", () => {
    const steps = ["Basic", "Academic", "Experience"];
    render(<StepHeader currentStep={1} steps={steps} />);

    const activeStep = screen.getByText("Academic");
    const inactiveStep = screen.getByText("Basic");

    expect(activeStep).toHaveClass("font-semibold");
    expect(inactiveStep).not.toHaveClass("font-semibold");
  });
});
