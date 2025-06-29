import { render, screen, fireEvent } from "@testing-library/react";
import MajorSelect from "@/components/ta-application-workflow/academic-profile/MajorSelect";

describe("MajorSelect", () => {
  it("renders major select input", () => {
    render(<MajorSelect value="" onChange={() => {}} />);
    expect(screen.getByLabelText(/Major/i)).toBeInTheDocument();
  });

  it("displays all four available majors", () => {
    render(<MajorSelect value="" onChange={() => {}} />);
    
    expect(screen.getByText("Computer Science")).toBeInTheDocument();
    expect(screen.getByText("Mathematics")).toBeInTheDocument();
    expect(screen.getByText("Statistics")).toBeInTheDocument();
    expect(screen.getByText("Physics")).toBeInTheDocument();
  });

  it("updates selected major to Computer Science", () => {
    const onChange = vi.fn();
    render(<MajorSelect value="" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText(/Major/i), {
      target: { value: "Computer Science" },
    });
    expect(onChange).toHaveBeenCalledWith("Computer Science");
  });

  it("updates selected major to Mathematics", () => {
    const onChange = vi.fn();
    render(<MajorSelect value="" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText(/Major/i), {
      target: { value: "Mathematics" },
    });
    expect(onChange).toHaveBeenCalledWith("Mathematics");
  });

  it("updates selected major to Statistics", () => {
    const onChange = vi.fn();
    render(<MajorSelect value="" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText(/Major/i), {
      target: { value: "Statistics" },
    });
    expect(onChange).toHaveBeenCalledWith("Statistics");
  });

  it("updates selected major to Physics", () => {
    const onChange = vi.fn();
    render(<MajorSelect value="" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText(/Major/i), {
      target: { value: "Physics" },
    });
    expect(onChange).toHaveBeenCalledWith("Physics");
  });

  it("displays current value when provided", () => {
    render(<MajorSelect value="Computer Science" onChange={() => {}} />);
    const select = screen.getByLabelText(/Major/i) as HTMLSelectElement;
    expect(select.value).toBe("Computer Science");
  });
});
