import { render, screen, fireEvent } from "@testing-library/react";
import AcademicLevelRadio from "./AcademicLevelRadio";

describe("AcademicLevelRadio", () => {
  it("renders both Undergraduate and Master's options", () => {
    render(<AcademicLevelRadio value="" onChange={() => {}} />);
    expect(screen.getByLabelText("Undergraduate")).toBeInTheDocument();
    expect(screen.getByLabelText("Master’s")).toBeInTheDocument();
  });

  it("updates selection on click", () => {
    const handleChange = vi.fn();
    render(<AcademicLevelRadio value="undergrad" onChange={handleChange} />);
    fireEvent.click(screen.getByLabelText("Master’s"));
    expect(handleChange).toHaveBeenCalledWith("masters");
  });
});
