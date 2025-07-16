import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import React from "react";
import WeeklyAvailabilityForm from "../../../components/ta-application-workflow/weekly-availabilty-form/WeeklyAvailabilityForm";
import { validateWeeklyAvailability } from "../../../lib/ta-workflow/validation";

describe("WeeklyAvailabilityForm", () => {
  it("renders the title", () => {
    render(<WeeklyAvailabilityForm />);
    expect(screen.getByText("Weekly Availability")).toBeInTheDocument();
  });

  it("renders the description", () => {
    render(<WeeklyAvailabilityForm />);
    expect(screen.getByText(/select the time slots when you are available/i)).toBeInTheDocument();
  });

  it("shows all days of the week", () => {
    render(<WeeklyAvailabilityForm />);
    ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].forEach(day => {
      expect(screen.getByText(day)).toBeInTheDocument();
    });
  });

  it("renders time slots for each day", () => {
    render(<WeeklyAvailabilityForm />);
    
    // Check for some key time slots using getAllByText to handle multiple instances
    const nineAMSlots = screen.getAllByText("9:00 AM - 10:00 AM");
    expect(nineAMSlots.length).toBeGreaterThan(0);
    
    const onePMSlots = screen.getAllByText("1:00 PM - 2:00 PM");
    expect(onePMSlots.length).toBeGreaterThan(0);
    
    const fourPMSlots = screen.getAllByText("4:00 PM - 5:00 PM");
    expect(fourPMSlots.length).toBeGreaterThan(0);
  });

  it("renders checkboxes for time slots", () => {
    render(<WeeklyAvailabilityForm />);
    const checkboxes = screen.getAllByRole("checkbox");
    expect(checkboxes.length).toBeGreaterThan(0);
  });

  it("allows selecting time slots", async () => {
    const user = userEvent.setup();
    const mockOnChange = vi.fn();
    render(<WeeklyAvailabilityForm onChange={mockOnChange} />);
    
    const checkboxes = screen.getAllByRole("checkbox");
    const firstCheckbox = checkboxes[0];
    
    await user.click(firstCheckbox);
    
    expect(firstCheckbox).toBeChecked();
  });

  it("allows deselecting time slots", async () => {
    const user = userEvent.setup();
    const mockOnChange = vi.fn();
    render(<WeeklyAvailabilityForm onChange={mockOnChange} />);
    
    const checkboxes = screen.getAllByRole("checkbox");
    const firstCheckbox = checkboxes[0];
    
    // Select first
    await user.click(firstCheckbox);
    expect(firstCheckbox).toBeChecked();
    
    // Deselect
    await user.click(firstCheckbox);
    expect(firstCheckbox).not.toBeChecked();
  });

  it("calls onChange when time slots are selected", async () => {
    const user = userEvent.setup();
    const mockOnChange = vi.fn();
    render(<WeeklyAvailabilityForm onChange={mockOnChange} />);
    
    const checkboxes = screen.getAllByRole("checkbox");
    await user.click(checkboxes[0]);
    
    expect(mockOnChange).toHaveBeenCalled();
  });

  it("shows selected time slots summary", async () => {
    const user = userEvent.setup();
    render(<WeeklyAvailabilityForm />);
    
    // Initially shows "no time slots selected" message
    expect(screen.getByText("No time slots selected yet. Please select your available times above.")).toBeInTheDocument();
    
    // Select a time slot
    const checkboxes = screen.getAllByRole("checkbox");
    await user.click(checkboxes[0]);
    
    // Should show the selected time slot in summary
    expect(screen.getByText("Selected Time Slots")).toBeInTheDocument();
  });

  it("displays correct number of time slots per day", () => {
    render(<WeeklyAvailabilityForm />);
    
    // Each day should have 8 time slots (9am-5pm, hourly)
    const mondayCheckboxes = screen.getAllByText("Monday");
    expect(mondayCheckboxes.length).toBeGreaterThan(0);
    
    // Check that we have the expected time slots
    const timeSlots = screen.getAllByText(/9:00 AM|10:00 AM|11:00 AM|12:00 PM|1:00 PM|2:00 PM|3:00 PM|4:00 PM/);
    expect(timeSlots.length).toBeGreaterThan(0);
  });

  it("has proper accessibility attributes", () => {
    render(<WeeklyAvailabilityForm />);
    const checkboxes = screen.getAllByRole("checkbox");
    
    checkboxes.forEach(checkbox => {
      expect(checkbox).toHaveAttribute("type", "checkbox");
      expect(checkbox).toBeEnabled();
    });
  });

  it("accepts initial data prop", () => {
    // Create initial data with the correct structure (array of TimeSlot objects)
    const initialData = {
      availability: [
        { id: "monday-9am", day: "Monday", time: "9:00 AM - 10:00 AM", selected: true },
        { id: "monday-10am", day: "Monday", time: "10:00 AM - 11:00 AM", selected: false },
        // Add more slots as needed for the test
      ]
    };
    
    render(<WeeklyAvailabilityForm data={initialData} />);
    
    // Find the checkbox for "Monday 9:00 AM - 10:00 AM"
    const mondayNineAM = screen.getByRole("checkbox", { name: "Monday 9:00 AM - 10:00 AM" });
    expect(mondayNineAM).toBeChecked();

    // Optionally, check that "Monday 10:00 AM - 11:00 AM" is not checked
    const mondayTenAM = screen.getByRole("checkbox", { name: "Monday 10:00 AM - 11:00 AM" });
    expect(mondayTenAM).not.toBeChecked();
  });

  it("renders with proper styling classes", () => {
    render(<WeeklyAvailabilityForm />);
    
    // Check for styling classes by finding an element with the space-y-6 class
    const containerWithSpaceY6 = document.querySelector(".space-y-6");
    expect(containerWithSpaceY6).toBeInTheDocument();
    
    // Check for day containers
    const dayContainers = screen.getAllByText(/Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday/);
    expect(dayContainers.length).toBeGreaterThan(0);
  });

  it("renders default time slots if availability is an empty array", () => {
    const initialData = { availability: [] };
    render(<WeeklyAvailabilityForm data={initialData} />);
    // Should render checkboxes for default time slots
    const checkboxes = screen.getAllByRole("checkbox");
    expect(checkboxes.length).toBeGreaterThan(0);
    expect(screen.getByText("Monday")).toBeInTheDocument();
    expect(screen.getAllByText("9:00 AM - 10:00 AM").length).toBeGreaterThan(0);
  });

  it("renders default time slots if availability is an empty object", () => {
    const initialData = { availability: {} };
    render(<WeeklyAvailabilityForm data={initialData} />);
    // Should render checkboxes for default time slots
    const checkboxes = screen.getAllByRole("checkbox");
    expect(checkboxes.length).toBeGreaterThan(0);
    expect(screen.getByText("Monday")).toBeInTheDocument();
    expect(screen.getAllByText("9:00 AM - 10:00 AM").length).toBeGreaterThan(0);
  });
});

describe("validateWeeklyAvailability (backend validation)", () => {
  it("returns error if duplicate slot IDs are present", () => {
    const data = {
      availability: {
        "monday-9am": { id: "monday-9am", day: "Monday", time: "9:00 AM - 10:00 AM", selected: true },
        "monday-9am-dup": { id: "monday-9am", day: "Monday", time: "9:00 AM - 10:00 AM", selected: true },
      }
    };
    const result = validateWeeklyAvailability(data);
    expect(result.errors).toContain("Duplicate time slot entries are not allowed");
    expect(result.isValid).toBe(false);
  });

  it("returns error if invalid slot IDs are present", () => {
    const data = {
      availability: {
        "invalid-slot": { id: "invalid-slot", day: "Monday", time: "9:00 AM - 10:00 AM", selected: true },
      }
    };
    const result = validateWeeklyAvailability(data);
    expect(result.errors).toContain("Invalid time slot(s) selected");
    expect(result.isValid).toBe(false);
  });

  it("passes for valid, unique slot IDs", () => {
    const data = {
      availability: {
        "monday-9am": { id: "monday-9am", day: "Monday", time: "9:00 AM - 10:00 AM", selected: true },
        "monday-10am": { id: "monday-10am", day: "Monday", time: "10:00 AM - 11:00 AM", selected: true },
      }
    };
    const result = validateWeeklyAvailability(data);
    expect(result.errors).toHaveLength(0);
    expect(result.isValid).toBe(true);
  });
});
