import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ApplicationTypeSection from "../../../components/ta-application-workflow/applications-preferences/ApplicationTypeSection";

describe("ApplicationTypeSection", () => {
  it("renders application type heading", () => {
    render(<ApplicationTypeSection />);
    expect(screen.getByText("Application Type")).toBeInTheDocument();
  });

  it("renders radio buttons for UTA and GTA with proper labels", () => {
    render(<ApplicationTypeSection />);
    expect(screen.getByLabelText("Undergraduate Teaching Assistant (UTA)")).toBeInTheDocument();
    expect(screen.getByLabelText("Graduate Teaching Assistant (GTA)")).toBeInTheDocument();
  });

  it("renders radio inputs with correct values", () => {
    render(<ApplicationTypeSection />);
    const utaRadio = screen.getByDisplayValue("UTA");
    const gtaRadio = screen.getByDisplayValue("GTA");
    
    expect(utaRadio).toBeInTheDocument();
    expect(gtaRadio).toBeInTheDocument();
    expect(utaRadio).toHaveAttribute("type", "radio");
    expect(gtaRadio).toHaveAttribute("type", "radio");
  });

  it("allows selecting UTA option", async () => {
    const user = userEvent.setup();
    render(<ApplicationTypeSection />);
    
    const utaRadio = screen.getByDisplayValue("UTA");
    await user.click(utaRadio);
    
    expect(utaRadio).toBeChecked();
  });

  it("allows selecting GTA option", async () => {
    const user = userEvent.setup();
    render(<ApplicationTypeSection />);
    
    const gtaRadio = screen.getByDisplayValue("GTA");
    await user.click(gtaRadio);
    
    expect(gtaRadio).toBeChecked();
  });

  it("has proper accessibility attributes", () => {
    render(<ApplicationTypeSection />);
    const utaRadio = screen.getByDisplayValue("UTA");
    const gtaRadio = screen.getByDisplayValue("GTA");
    
    expect(utaRadio).toHaveAttribute("id", "uta");
    expect(gtaRadio).toHaveAttribute("id", "gta");
    expect(utaRadio).toHaveAttribute("name", "type");
    expect(gtaRadio).toHaveAttribute("name", "type");
    expect(utaRadio).toBeEnabled();
    expect(gtaRadio).toBeEnabled();
  });

  it("has proper styling classes", () => {
    render(<ApplicationTypeSection />);
    const utaRadio = screen.getByDisplayValue("UTA");
    const gtaRadio = screen.getByDisplayValue("GTA");
    
    expect(utaRadio).toHaveClass("w-4", "h-4", "text-blue-600");
    expect(gtaRadio).toHaveClass("w-4", "h-4", "text-blue-600");
  });

  it("renders with value prop and displays correct selection", () => {
    render(<ApplicationTypeSection value="GTA" />);
    const gtaRadio = screen.getByDisplayValue("GTA");
    expect(gtaRadio).toBeChecked();
    const utaRadio = screen.getByDisplayValue("UTA");
    expect(utaRadio).not.toBeChecked();
  });
});
