import { render, screen, fireEvent } from "@testing-library/react";
import AcademicLevelRadio from "../../../components/ta-application-workflow/academic-profile/AcademicLevelRadio";

describe("AcademicLevelRadio", () => {
  it("renders both Undergraduate and Graduate options", () => {
    render(<AcademicLevelRadio value="" onChange={() => {}} />);
    expect(screen.getByLabelText("Undergraduate")).toBeInTheDocument();
    expect(screen.getByText("Graduate")).toBeInTheDocument();
  });

  it("updates selection on click", () => {
    const handleChange = vi.fn();
    render(<AcademicLevelRadio value="undergrad" onChange={handleChange} />);
    fireEvent.click(screen.getByText("Graduate"));
    expect(handleChange).toHaveBeenCalledWith("masters");
  });
});
