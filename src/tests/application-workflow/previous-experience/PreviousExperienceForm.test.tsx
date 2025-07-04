import React from "react";
import { render, screen } from "@testing-library/react";
import { vi } from "vitest";
import PreviousExperienceForm from "../../../components/ta-application-workflow/previous-experience/PreviousExperienceForm";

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

  it("renders the form with all sections", () => {
    render(<PreviousExperienceForm />);
    
    expect(screen.getByText("Previous TA Experience")).toBeInTheDocument();
    expect(screen.getByLabelText(/Summary of Previous TA Work/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Skills/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Qualifications/i)).toBeInTheDocument();
  });

  it("displays provided data in all sections", () => {
    const mockData = {
      taSummary: "I have experience as a TA for Computer Science courses",
      skills: ["Python", "Communication"],
      qualifications: ["Teaching Certificate"],
      relevantCourses: []
    };
    
    render(<PreviousExperienceForm data={mockData} />);
    
    expect(screen.getByDisplayValue("I have experience as a TA for Computer Science courses")).toBeInTheDocument();
    expect(screen.getByText("Python")).toBeInTheDocument();
    expect(screen.getByText("Communication")).toBeInTheDocument();
    expect(screen.getByText("Teaching Certificate")).toBeInTheDocument();
  });
});
