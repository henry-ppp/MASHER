import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { vi } from "vitest";
import SkillsSection from "../../../components/ta-application-workflow/previous-experience/SkillsSection";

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

describe("SkillsSection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock user data in localStorage
    localStorageMock.getItem.mockImplementation((key) => {
      if (key === 'user') {
        return JSON.stringify({ id: 'test-user-id', roles: ['student'] });
      }
      return null;
    });
  });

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
    
    const input = screen.getByPlaceholderText(/e.g., Python Programming, Communication Skills, Problem Solving/i);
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
    
    const input = screen.getByPlaceholderText(/e.g., Python Programming, Communication Skills, Problem Solving/i);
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
    
    const input = screen.getByPlaceholderText(/e.g., Python Programming, Communication Skills, Problem Solving/i);
    const addButton = screen.getByText("Add");
    
    fireEvent.change(input, { target: { value: "Python" } });
    fireEvent.click(addButton);
    
    // Should not call onChange since it's a duplicate
    expect(mockOnChange).not.toHaveBeenCalled();
  });

  it("adds a skill with basic input", () => {
    const mockOnChange = vi.fn();
    const mockData = {
      taSummary: "",
      skills: [],
      qualifications: [],
      relevantCourses: []
    };
    
    render(<SkillsSection data={mockData} onChange={mockOnChange} />);
    
    const input = screen.getByPlaceholderText(/e.g., Python Programming, Communication Skills, Problem Solving/i);
    const addButton = screen.getByText("Add");
    
    // Add a simple skill
    fireEvent.change(input, { target: { value: "Python" } });
    fireEvent.click(addButton);
    
    expect(mockOnChange).toHaveBeenCalledWith({
      ...mockData,
      skills: ["Python"]
    });
  });

  it("shows error for invalid characters", () => {
    const mockData = {
      taSummary: "",
      skills: [],
      qualifications: [],
      relevantCourses: []
    };
    
    render(<SkillsSection data={mockData} />);
    
    const input = screen.getByPlaceholderText(/e.g., Python Programming, Communication Skills, Problem Solving/i);
    
    fireEvent.change(input, { target: { value: "Python@123" } });
    
    expect(screen.getByTestId("skills-error")).toBeInTheDocument();
    expect(screen.getByText(/Skill can only contain letters, spaces, hyphens, parentheses, and commas/i)).toBeInTheDocument();
  });

  it("shows error for skills that are too long", () => {
    const mockData = {
      taSummary: "",
      skills: [],
      qualifications: [],
      relevantCourses: []
    };
    
    render(<SkillsSection data={mockData} />);
    
    const input = screen.getByPlaceholderText(/e.g., Python Programming, Communication Skills, Problem Solving/i);
    
    // Create a skill that's longer than MAX_LENGTH (50 characters)
    const longSkill = "A".repeat(51);
    fireEvent.change(input, { target: { value: longSkill } });
    
    expect(screen.getByTestId("skills-error")).toBeInTheDocument();
    expect(screen.getByText(/Skill must be at most 50 characters/i)).toBeInTheDocument();
  });
});
