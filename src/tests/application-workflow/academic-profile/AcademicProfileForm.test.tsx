import { render, screen, fireEvent } from "@testing-library/react";
import { vi } from "vitest";
import AcademicProfileForm from "../../../components/ta-application-workflow/academic-profile/AcademicProfileForm";

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

describe("AcademicProfileForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(JSON.stringify({ roles: ['student'] }));
  });

  const setup = () => {
    const onChange = vi.fn();
    const utils = render(
      <AcademicProfileForm
        data={{
          programLevel: "undergrad",
          yearStanding: "",
          major: "",
          gpa: "",
          percentage: "",
        }}
        onChange={onChange}
        userRoles={['student']}
      />
    );
    return { ...utils, onChange };
  };

  it("renders all fields", () => {
    setup();
    expect(screen.getByText("Undergraduate")).toBeInTheDocument();
    expect(screen.getByText("Graduate")).toBeInTheDocument();
    expect(screen.getByLabelText(/Year Standing/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Major/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/GPA \(4\.3 Scale\)/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Overall Percentage/i)).toBeInTheDocument();
  });

  it("displays program level as read-only", () => {
    setup();
    // Program level should be displayed but not interactive
    expect(screen.getByText("Undergraduate")).toBeInTheDocument();
    expect(screen.getByText("Graduate")).toBeInTheDocument();
    // The radio buttons should be disabled
    const radioButtons = screen.getAllByRole("radio");
    expect(radioButtons[0]).toBeDisabled();
    expect(radioButtons[1]).toBeDisabled();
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
    fireEvent.change(screen.getByLabelText(/GPA \(4\.3 Scale\)/i), {
      target: { value: "3.8" },
    });
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ gpa: "3.8", percentage: expect.any(String) })
    );
  });

  it("calls onChange when typing percentage", () => {
    const { onChange } = setup();
    fireEvent.change(screen.getByLabelText(/Overall Percentage/i), {
      target: { value: "85" },
    });
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ gpa: expect.any(String), percentage: "85" })
    );
  });

  it("displays academic information title", () => {
    setup();
    expect(screen.getByText("Academic Information & Qualifications")).toBeInTheDocument();
  });

  it("shows program level auto-detection message", () => {
    setup();
    expect(screen.getByText(/Auto-detected from your profile/i)).toBeInTheDocument();
  });
});
