import React from "react";
import { render, screen } from "@testing-library/react";
import { vi } from "vitest";
import PreviousExperienceForm from "@/components/ta-application-workflow/previous-experience/PreviousExperienceForm";

describe("PreviousExperienceForm", () => {
  const mockData = {
    taSummary: "",
    skills: [],
    qualifications: [],
    relevantCourses: [],
  };

  const mockOnChange = vi.fn();

  it("renders all section headers", () => {
    render(<PreviousExperienceForm data={mockData} onChange={mockOnChange} />);
    expect(screen.getByText(/Previous TA Experience/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Summary of Previous TA Work/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Skills/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Qualifications/i)).toBeInTheDocument();
  });
});
