import { render, screen } from "@testing-library/react";
import ValidationErrorDisplay from "@/components/ta-application-workflow/ValidationErrorDisplay";
import "@testing-library/jest-dom";
import React from "react";

describe("ValidationErrorDisplay", () => {
  describe("when errors exist and isVisible is true", () => {
    const errors = [
      "First name is required",
      "Please enter a valid email address",
      "Student number must be 8 digits"
    ];

    beforeEach(() => {
      render(<ValidationErrorDisplay errors={errors} isVisible={true} />);
    });

    it("renders the error container", () => {
      const errorContainer = screen.getByRole("alert");
      expect(errorContainer).toBeInTheDocument();
    });

    it("renders the error icon", () => {
      const errorIcon = screen.getByRole("img", { hidden: true });
      expect(errorIcon).toBeInTheDocument();
    });

    it("renders the error heading", () => {
      const heading = screen.getByText("Please fix the following errors. All required fields must be filled, and some fields may have specific requirements (see below):");
      expect(heading).toBeInTheDocument();
    });

    it("renders all error messages as list items", () => {
      errors.forEach(error => {
        expect(screen.getByText(error)).toBeInTheDocument();
      });
    });

    it("renders errors in a list format", () => {
      const list = screen.getByRole("list");
      expect(list).toBeInTheDocument();
      
      const listItems = screen.getAllByRole("listitem");
      expect(listItems).toHaveLength(3);
    });

    it("applies correct styling classes", () => {
      const errorContainer = screen.getByRole("alert");
      expect(errorContainer).toHaveClass("bg-red-50", "border-red-200", "rounded-md", "p-4", "mb-6");
    });

    it("renders the error icon with correct styling", () => {
      const errorIcon = screen.getByRole("img", { hidden: true });
      expect(errorIcon).toHaveClass("h-5", "w-5", "text-red-400");
    });

    it("renders the heading with correct styling", () => {
      const heading = screen.getByText("Please fix the following errors. All required fields must be filled, and some fields may have specific requirements (see below):");
      expect(heading).toHaveClass("text-sm", "font-medium", "text-red-800");
    });
  });

  describe("when errors exist but isVisible is false", () => {
    const errors = ["First name is required"];

    it("does not render anything", () => {
      render(<ValidationErrorDisplay errors={errors} isVisible={false} />);
      
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(screen.queryByText("Please fix the following errors:")).not.toBeInTheDocument();
      expect(screen.queryByText("First name is required")).not.toBeInTheDocument();
    });
  });

  describe("when errors array is empty and isVisible is true", () => {
    it("does not render anything", () => {
      render(<ValidationErrorDisplay errors={[]} isVisible={true} />);
      
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(screen.queryByText("Please fix the following errors:")).not.toBeInTheDocument();
    });
  });

  describe("when errors array is empty and isVisible is false", () => {
    it("does not render anything", () => {
      render(<ValidationErrorDisplay errors={[]} isVisible={false} />);
      
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(screen.queryByText("Please fix the following errors:")).not.toBeInTheDocument();
    });
  });

  describe("with single error", () => {
    const singleError = ["Email is required"];

    beforeEach(() => {
      render(<ValidationErrorDisplay errors={singleError} isVisible={true} />);
    });

    it("renders single error correctly", () => {
      expect(screen.getByText("Email is required")).toBeInTheDocument();
      
      const listItems = screen.getAllByRole("listitem");
      expect(listItems).toHaveLength(1);
    });

    it("renders correct list structure", () => {
      const list = screen.getByRole("list");
      expect(list).toBeInTheDocument();
      
      const listItems = screen.getAllByRole("listitem");
      expect(listItems).toHaveLength(1);
    });
  });

  describe("with multiple errors", () => {
    const multipleErrors = [
      "First name is required",
      "Last name is required", 
      "Email is required",
      "Phone number is required",
      "Student number is required"
    ];

    beforeEach(() => {
      render(<ValidationErrorDisplay errors={multipleErrors} isVisible={true} />);
    });

    it("renders all multiple errors correctly", () => {
      multipleErrors.forEach(error => {
        expect(screen.getByText(error)).toBeInTheDocument();
      });
      
      const listItems = screen.getAllByRole("listitem");
      expect(listItems).toHaveLength(5);
    });

    it("maintains proper list structure with many items", () => {
      const list = screen.getByRole("list");
      expect(list).toHaveClass("list-disc", "pl-5", "space-y-1");
    });
  });

  describe("accessibility", () => {
    const errors = ["Test error"];

    beforeEach(() => {
      render(<ValidationErrorDisplay errors={errors} isVisible={true} />);
    });

    it("has proper semantic structure", () => {
      const alert = screen.getByRole("alert");
      expect(alert).toBeInTheDocument();
      
      const list = screen.getByRole("list");
      expect(list).toBeInTheDocument();
      
      const listItems = screen.getAllByRole("listitem");
      expect(listItems).toHaveLength(1);
    });

    it("has proper heading hierarchy", () => {
      const heading = screen.getByText("Please fix the following errors. All required fields must be filled, and some fields may have specific requirements (see below):");
      expect(heading.tagName).toBe("H3");
    });
  });

  describe("edge cases", () => {
    it("handles very long error messages", () => {
      const longError = [
        "This is a very long error message that might wrap to multiple lines and should still be displayed correctly without breaking the layout or styling of the component"
      ];
      
      render(<ValidationErrorDisplay errors={longError} isVisible={true} />);
      
      expect(screen.getByText(longError[0])).toBeInTheDocument();
    });

    it("handles special characters in error messages", () => {
      const specialChars = [
        "Email must contain @ symbol",
        "Password must be 8+ characters!",
        "Phone: (555) 123-4567",
        "GPA must be between 0.0 & 4.33"
      ];
      
      render(<ValidationErrorDisplay errors={specialChars} isVisible={true} />);
      
      specialChars.forEach(error => {
        expect(screen.getByText(error)).toBeInTheDocument();
      });
    });

    it("handles empty string errors", () => {
      const emptyStringErrors = ["", "Valid error", ""];
      
      render(<ValidationErrorDisplay errors={emptyStringErrors} isVisible={true} />);
      
      expect(screen.getByText("Valid error")).toBeInTheDocument();
      expect(screen.getAllByRole("listitem")).toHaveLength(3);
    });

    it("displays domain preferences validation errors correctly", () => {
      const domainErrors = [
        "Please select at least one domain preference",
        "Please select an application type (UTA or GTA)",
        "Please select at least one term you are available to work as a TA"
      ];
      
      render(<ValidationErrorDisplay errors={domainErrors} isVisible={true} />);
      
      domainErrors.forEach(error => {
        expect(screen.getByText(error)).toBeInTheDocument();
      });
      
      const listItems = screen.getAllByRole("listitem");
      expect(listItems).toHaveLength(3);
    });

    it("displays term availability validation errors correctly", () => {
      const termErrors = [
        "Please select at least one term you are available to work as a TA",
        "You can select up to 4 terms maximum"
      ];
      
      render(<ValidationErrorDisplay errors={termErrors} isVisible={true} />);
      
      termErrors.forEach(error => {
        expect(screen.getByText(error)).toBeInTheDocument();
      });
      
      const listItems = screen.getAllByRole("listitem");
      expect(listItems).toHaveLength(2);
    });
  });

  describe("component structure", () => {
    const errors = ["Test error"];

    beforeEach(() => {
      render(<ValidationErrorDisplay errors={errors} isVisible={true} />);
    });

    it("has correct DOM structure", () => {
      const alert = screen.getByRole("alert");
      expect(alert).toBeInTheDocument();
      
      // Check for flex container
      expect(alert.firstChild).toHaveClass("flex");
      
      // Check for icon container
      const iconContainer = alert.querySelector(".flex-shrink-0");
      expect(iconContainer).toBeInTheDocument();
      
      // Check for content container
      const contentContainer = alert.querySelector(".ml-3");
      expect(contentContainer).toBeInTheDocument();
    });

    it("renders SVG icon correctly", () => {
      const svg = screen.getByRole("img", { hidden: true });
      expect(svg.tagName).toBe("svg");
      expect(svg).toHaveAttribute("viewBox", "0 0 20 20");
      expect(svg).toHaveAttribute("fill", "currentColor");
    });
  });
}); 