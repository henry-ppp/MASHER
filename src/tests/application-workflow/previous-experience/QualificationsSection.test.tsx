import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { vi } from "vitest";
import QualificationsSection from "../../../components/ta-application-workflow/previous-experience/QualificationsSection";

describe("QualificationsSection", () => {
  it("renders the qualifications input", () => {
    render(<QualificationsSection />);
    expect(screen.getByLabelText(/Qualifications/i)).toBeInTheDocument();
  });

  it("displays existing qualifications", () => {
    const mockData = {
      taSummary: "",
      skills: [],
      qualifications: ["Teaching Certificate", "Programming Course"],
      relevantCourses: []
    };
    render(<QualificationsSection data={mockData} />);
    
    expect(screen.getByText("Teaching Certificate")).toBeInTheDocument();
    expect(screen.getByText("Programming Course")).toBeInTheDocument();
  });

  it("adds a new qualification when Add button is clicked", () => {
    const mockOnChange = vi.fn();
    const mockData = {
      taSummary: "",
      skills: [],
      qualifications: [],
      relevantCourses: []
    };
    
    render(<QualificationsSection data={mockData} onChange={mockOnChange} />);
    
    const input = screen.getByPlaceholderText(/e.g., Teaching Certificate, Programming Course, Online Training/i);
    const addButton = screen.getByText("Add");
    
    fireEvent.change(input, { target: { value: "Data Science Certificate" } });
    fireEvent.click(addButton);
    
    expect(mockOnChange).toHaveBeenCalledWith({
      ...mockData,
      qualifications: ["Data Science Certificate"]
    });
  });

  it("adds a qualification when Enter key is pressed", () => {
    const mockOnChange = vi.fn();
    const mockData = {
      taSummary: "",
      skills: [],
      qualifications: [],
      relevantCourses: []
    };
    
    render(<QualificationsSection data={mockData} onChange={mockOnChange} />);
    
    const input = screen.getByPlaceholderText(/e.g., Teaching Certificate, Programming Course, Online Training/i);
    fireEvent.change(input, { target: { value: "Machine Learning Course" } });
    fireEvent.keyDown(input, { key: "Enter", code: "Enter" });
    
    expect(mockOnChange).toHaveBeenCalledWith({
      ...mockData,
      qualifications: ["Machine Learning Course"]
    });
  });

  it("removes a qualification when remove button is clicked", () => {
    const mockOnChange = vi.fn();
    const mockData = {
      taSummary: "",
      skills: [],
      qualifications: ["Teaching Certificate", "Programming Course"],
      relevantCourses: []
    };
    
    render(<QualificationsSection data={mockData} onChange={mockOnChange} />);
    
    const removeButtons = screen.getAllByText("×");
    fireEvent.click(removeButtons[0]); // Remove first qualification (Teaching Certificate)
    
    expect(mockOnChange).toHaveBeenCalledWith({
      ...mockData,
      qualifications: ["Programming Course"]
    });
  });

  it("does not add duplicate qualifications", () => {
    const mockOnChange = vi.fn();
    const mockData = {
      taSummary: "",
      skills: [],
      qualifications: ["Teaching Certificate"],
      relevantCourses: []
    };
    
    render(<QualificationsSection data={mockData} onChange={mockOnChange} />);
    
    const input = screen.getByPlaceholderText(/e.g., Teaching Certificate, Programming Course, Online Training/i);
    const addButton = screen.getByText("Add");
    
    fireEvent.change(input, { target: { value: "Teaching Certificate" } });
    fireEvent.click(addButton);
    
    // Should not call onChange since it's a duplicate
    expect(mockOnChange).not.toHaveBeenCalled();
  });

  it("does not add empty qualifications", () => {
    const mockOnChange = vi.fn();
    const mockData = {
      taSummary: "",
      skills: [],
      qualifications: [],
      relevantCourses: []
    };
    
    render(<QualificationsSection data={mockData} onChange={mockOnChange} />);
    
    const addButton = screen.getByText("Add");
    fireEvent.click(addButton);
    
    // Should not call onChange since it's empty
    expect(mockOnChange).not.toHaveBeenCalled();
  });

  it("shows error if qualification exceeds 80 characters", () => {
    render(<QualificationsSection data={{ taSummary: '', skills: [], qualifications: [], relevantCourses: [] }} />);
    const input = screen.getByPlaceholderText(/e.g., Teaching Certificate, Programming Course, Online Training/i);
    fireEvent.change(input, { target: { value: 'a'.repeat(81) } });
    const addButton = screen.getByText("Add");
    fireEvent.click(addButton);
    expect(screen.getByText(/must be at most 80 characters/i)).toBeInTheDocument();
  });

  it("shows error if qualification contains invalid characters", async () => {
    render(<QualificationsSection data={{ taSummary: '', skills: [], qualifications: [], relevantCourses: [] }} />);
    const input = screen.getByPlaceholderText(/e.g., Teaching Certificate, Programming Course, Online Training/i);
    fireEvent.change(input, { target: { value: 'Qualification #invalid' } });
    const addButton = screen.getByText("Add");
    fireEvent.click(addButton);
    expect(await screen.findByTestId("qualifications-error", {}, { timeout: 5000 })).toHaveTextContent(/can only contain letters, spaces, hyphens, parentheses, and commas/i);
  });

  it("sanitizes HTML tags from qualification input", () => {
    const mockOnChange = vi.fn();
    render(<QualificationsSection data={{ taSummary: '', skills: [], qualifications: [], relevantCourses: [] }} onChange={mockOnChange} />);
    const input = screen.getByPlaceholderText(/e.g., Teaching Certificate, Programming Course, Online Training/i);
    fireEvent.change(input, { target: { value: 'Qualification <b>bold</b>' } });
    const addButton = screen.getByText("Add");
    fireEvent.click(addButton);
    expect(mockOnChange).toHaveBeenCalledWith(expect.objectContaining({ qualifications: ['Qualification bold'] }));
  });
});
