import { render, screen, fireEvent } from "@testing-library/react";
import MajorSelect from "./MajorSelect";

describe("MajorSelect", () => {
  it("renders major select input", () => {
    render(<MajorSelect value="" onChange={() => {}} />);
    expect(screen.getByLabelText(/Major/i)).toBeInTheDocument();
  });

  it("updates selected major", () => {
    const onChange = vi.fn();
    render(<MajorSelect value="Math" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText(/Major/i), {
      target: { value: "Physics" },
    });
    expect(onChange).toHaveBeenCalledWith("Physics");
  });
});
