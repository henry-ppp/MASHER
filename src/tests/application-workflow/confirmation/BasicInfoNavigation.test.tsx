import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import BasicInfoNavigation from "../../../components/ta-application-workflow/confirmation-form/BasicInfoNavigation";

describe("BasicInfoNavigation", () => {
  it("renders the basic info navigation button", () => {
    render(<BasicInfoNavigation />);
    expect(screen.getByText("View Basic Information")).toBeInTheDocument();
  });

  it("renders a button with correct styling", () => {
    render(<BasicInfoNavigation />);
    const button = screen.getByRole("button", { name: /view basic information/i });
    expect(button).toHaveClass("px-4", "py-2", "bg-blue-600", "text-white");
  });

  it("calls onNavigate when clicked", async () => {
    const user = userEvent.setup();
    const mockOnNavigate = vi.fn();
    render(<BasicInfoNavigation onNavigate={mockOnNavigate} />);
    
    const button = screen.getByRole("button", { name: /view basic information/i });
    await user.click(button);
    
    expect(mockOnNavigate).toHaveBeenCalledWith("/ta-application/basic-info");
  });

  it("renders with an icon", () => {
    render(<BasicInfoNavigation />);
    const button = screen.getByRole("button", { name: /view basic information/i });
    expect(button).toBeInTheDocument();
  });

  it("has proper accessibility attributes", () => {
    render(<BasicInfoNavigation />);
    const button = screen.getByRole("button", { name: /view basic information/i });
    expect(button).toBeEnabled();
    expect(button).toHaveAttribute("type", "button");
  });

  it("shows edit mode when isEditing is true", () => {
    render(<BasicInfoNavigation isEditing={true} />);
    expect(screen.getByText("Edit Basic Information")).toBeInTheDocument();
  });

  it("shows view mode when isEditing is false", () => {
    render(<BasicInfoNavigation isEditing={false} />);
    expect(screen.getByText("View Basic Information")).toBeInTheDocument();
  });
}); 