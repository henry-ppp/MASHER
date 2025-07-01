import { render, screen, fireEvent } from "@testing-library/react";
import AcademicProfileForm from "../../../components/ta-application-workflow/academic-profile/AcademicProfileForm";

describe("AcademicProfileForm", () => {
  const setup = () => {
    const onChange = vi.fn();
    const utils = render(
      <AcademicProfileForm
        data={{
          programLevel: "",
          yearStanding: "",
          major: "",
          gpa: "",
        }}
        onChange={onChange}
      />
    );
    return { ...utils, onChange };
  };

  it("renders all fields", () => {
    setup();
    expect(screen.getByLabelText("Undergraduate")).toBeInTheDocument();
    expect(screen.getByLabelText("Graduate")).toBeInTheDocument();
    expect(screen.getByLabelText(/Year Standing/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Major/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Cumulative Average/i)).toBeInTheDocument();
  });

  it("calls onChange when selecting program level", () => {
    const { onChange } = setup();
    fireEvent.click(screen.getByLabelText("Graduate"));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ programLevel: "masters" })
    );
  });

  it("calls onChange when selecting year standing", () => {
    const { onChange } = setup();
    fireEvent.change(screen.getByLabelText(/Year Standing/i), {
      target: { value: "3rd Year" },
    });
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ yearStanding: "3rd Year" })
    );
  });

  it("calls onChange when selecting major", () => {
    const { onChange } = setup();
    fireEvent.change(screen.getByLabelText(/Major/i), {
      target: { value: "Computer Science" },
    });
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ major: "Computer Science" })
    );
  });

  it("calls onChange when typing GPA", () => {
    const { onChange } = setup();
    fireEvent.change(screen.getByLabelText(/Cumulative Average/i), {
      target: { value: "82" },
    });
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ gpa: "82" })
    );
  });
});
