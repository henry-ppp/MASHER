import { render, screen, fireEvent } from "@testing-library/react";
import GPAInput from "../../../components/ta-application-workflow/academic-profile/GPAInput";

describe("GPAInput", () => {
  it("renders GPA input field", () => {
    render(<GPAInput value="" onChange={() => {}} />);
    expect(screen.getByLabelText(/Cumulative Average/i)).toBeInTheDocument();
  });

  it("updates GPA value", () => {
    const onChange = vi.fn();
    render(<GPAInput value="75" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText(/Cumulative Average/i), {
      target: { value: "85" },
    });
    expect(onChange).toHaveBeenCalledWith("85");
  });
});
