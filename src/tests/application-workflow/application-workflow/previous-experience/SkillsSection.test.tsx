import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { vi } from "vitest";
import SkillsSection from "../../../components/ta-application-workflow/previous-experience/SkillsSection";

describe("SkillsSection", () => {
  it("renders the skills input", () => {
    render(<SkillsSection />);
    expect(screen.getByLabelText(/Skills/i)).toBeInTheDocument();
  });

  it("displays existing skills", () => {
    const mockData = {
      taSummary: "",
      skills: ["Python", "Communication", "Grading"],
      qualifications: [],
      relevantCourses: []
    };
    render(<SkillsSection data={mockData} />);
    
    expect(screen.getByText("Python")).toBeInTheDocument();
    expect(screen.getByText("Communication")).toBeInTheDocument();
    expect(screen.getByText("Grading")).toBeInTheDocument();
  });

  it("adds a new skill when Add button is clicked", () => {
    const mockOnChange = vi.fn();
    const mockData = {
      taSummary: "",
      skills: [],
      qualifications: [],
      relevantCourses: []
    };
    
    render(<SkillsSection data={mockData} onChange={mockOnChange} />);
    
    const input = screen.getByPlaceholderText(/e.g., Python, Communication, Grading/i);
    const addButton = screen.getByText("Add");
    
    fireEvent.change(input, { target: { value: "JavaScript" } });
    fireEvent.click(addButton);
    
    expect(mockOnChange).toHaveBeenCalledWith({
      ...mockData,
      skills: ["JavaScript"]
    });
  });

  it("adds a skill when Enter key is pressed", () => {
    const mockOnChange = vi.fn();
    const mockData = {
      taSummary: "",
      skills: [],
      qualifications: [],
      relevantCourses: []
    };
    
    render(<SkillsSection data={mockData} onChange={mockOnChange} />);
    
    const input = screen.getByPlaceholderText(/e.g., Python, Communication, Grading/i);
    fireEvent.change(input, { target: { value: "React" } });
    fireEvent.keyDown(input, { key: "Enter", code: "Enter" });
    
    expect(mockOnChange).toHaveBeenCalledWith({
      ...mockData,
      skills: ["React"]
    });
  });

  it("removes a skill when remove button is clicked", () => {
    const mockOnChange = vi.fn();
    const mockData = {
      taSummary: "",
      skills: ["Python", "JavaScript"],
      qualifications: [],
      relevantCourses: []
    };
    
    render(<SkillsSection data={mockData} onChange={mockOnChange} />);
    
    const removeButtons = screen.getAllByText("×");
    fireEvent.click(removeButtons[0]); // Remove first skill (Python)
    
    expect(mockOnChange).toHaveBeenCalledWith({
      ...mockData,
      skills: ["JavaScript"]
    });
  });

  it("does not add duplicate skills", () => {
    const mockOnChange = vi.fn();
    const mockData = {
      taSummary: "",
      skills: ["Python"],
      qualifications: [],
      relevantCourses: []
    };
    
    render(<SkillsSection data={mockData} onChange={mockOnChange} />);
    
    const input = screen.getByPlaceholderText(/e.g., Python, Communication, Grading/i);
    const addButton = screen.getByText("Add");
    
    fireEvent.change(input, { target: { value: "Python" } });
    fireEvent.click(addButton);
    
    // Should not call onChange since it's a duplicate
    expect(mockOnChange).not.toHaveBeenCalled();
  });

  it("does not add empty skills", () => {
    const mockOnChange = vi.fn();
    const mockData = {
      taSummary: "",
      skills: [],
      qualifications: [],
      relevantCourses: []
    };
    
    render(<SkillsSection data={mockData} onChange={mockOnChange} />);
    
    const addButton = screen.getByText("Add");
    fireEvent.click(addButton);
    
    // Should not call onChange since it's empty
    expect(mockOnChange).not.toHaveBeenCalled();
  });

  it("shows error if skill exceeds 100 characters", () => {
    render(<SkillsSection data={{ taSummary: '', skills: [], qualifications: [], relevantCourses: [] }} />);
    const input = screen.getByPlaceholderText(/e.g., Python, Communication, Grading/i);
    fireEvent.change(input, { target: { value: 'a'.repeat(101) } });
    const addButton = screen.getByText("Add");
    fireEvent.click(addButton);
    expect(screen.getByText(/must be at most 100 characters/i)).toBeInTheDocument();
  });

  it("shows error if skill contains invalid characters", async () => {
    render(<SkillsSection data={{ taSummary: '', skills: [], qualifications: [], relevantCourses: [] }} />);
    const input = screen.getByPlaceholderText(/e.g., Python, Communication, Grading/i);
    fireEvent.change(input, { target: { value: 'Skill #invalid' } });
    const addButton = screen.getByText("Add");
    fireEvent.click(addButton);
    expect(await screen.findByTestId("skills-error", {}, { timeout: 5000 })).toHaveTextContent(/contains invalid characters/i);
  });

  it("sanitizes HTML tags from skill input", () => {
    const mockOnChange = vi.fn();
    render(<SkillsSection data={{ taSummary: '', skills: [], qualifications: [], relevantCourses: [] }} onChange={mockOnChange} />);
    const input = screen.getByPlaceholderText(/e.g., Python, Communication, Grading/i);
    fireEvent.change(input, { target: { value: 'Skill <b>bold</b>' } });
    const addButton = screen.getByText("Add");
    fireEvent.click(addButton);
    expect(mockOnChange).toHaveBeenCalledWith(expect.objectContaining({ skills: ['Skill bold'] }));
  });
});
