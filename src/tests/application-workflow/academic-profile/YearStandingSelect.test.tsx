import { render, screen, fireEvent } from "@testing-library/react";
import YearStandingSelect from "../../../components/ta-application-workflow/academic-profile/YearStandingSelect";

describe("YearStandingSelect", () => {
  it("renders year dropdown", () => {
    render(<YearStandingSelect value="" onChange={() => {}} />);
    expect(screen.getByLabelText(/Year Standing/i)).toBeInTheDocument();
  });

  it("updates year value", () => {
    const onChange = vi.fn();
    render(<YearStandingSelect value="1st Year" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText(/Year Standing/i), {
      target: { value: "2nd Year" },
    });
    expect(onChange).toHaveBeenCalledWith("2nd Year");
  });
});
