import { render, screen, fireEvent } from "@testing-library/react";
import BasicInfoForm from "../../../components/ta-application-workflow/basic-info/BasicInfoForm";

describe("BasicInfoForm", () => {
  const defaultData = {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    studentNumber: "",
  };

  it("renders all form fields", () => {
    render(<BasicInfoForm data={defaultData} onChange={() => {}} />);
    expect(screen.getByLabelText(/First Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Last Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Phone Number/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Student Number/i)).toBeInTheDocument();
  });

  it("displays current values in form fields", () => {
    const data = {
      firstName: "John",
      lastName: "Doe",
      email: "john.doe@ubc.ca",
      phone: "(604) 555-0123",
      studentNumber: "12345678",
    };
    render(<BasicInfoForm data={data} onChange={() => {}} />);
    
    expect(screen.getByDisplayValue("John")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Doe")).toBeInTheDocument();
    expect(screen.getByDisplayValue("john.doe@ubc.ca")).toBeInTheDocument();
    expect(screen.getByDisplayValue("(604) 555-0123")).toBeInTheDocument();
    expect(screen.getByDisplayValue("12345678")).toBeInTheDocument();
  });

  it("calls onChange when first name is updated", () => {
    const handleChange = vi.fn();
    render(<BasicInfoForm data={defaultData} onChange={handleChange} />);
    
    fireEvent.change(screen.getByLabelText(/First Name/i), {
      target: { value: "Jane" },
    });
    
    expect(handleChange).toHaveBeenCalledWith(
      expect.objectContaining({ firstName: "Jane" })
    );
  });

  it("calls onChange when last name is updated", () => {
    const handleChange = vi.fn();
    render(<BasicInfoForm data={defaultData} onChange={handleChange} />);
    
    fireEvent.change(screen.getByLabelText(/Last Name/i), {
      target: { value: "Smith" },
    });
    
    expect(handleChange).toHaveBeenCalledWith(
      expect.objectContaining({ lastName: "Smith" })
    );
  });

  it("calls onChange when email is updated", () => {
    const handleChange = vi.fn();
    render(<BasicInfoForm data={defaultData} onChange={handleChange} />);
    
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: "jane.smith@ubc.ca" },
    });
    
    expect(handleChange).toHaveBeenCalledWith(
      expect.objectContaining({ email: "jane.smith@ubc.ca" })
    );
  });

  it("calls onChange when phone number is updated", () => {
    const handleChange = vi.fn();
    render(<BasicInfoForm data={defaultData} onChange={handleChange} />);
    
    fireEvent.change(screen.getByLabelText(/Phone Number/i), {
      target: { value: "(604) 555-9999" },
    });
    
    expect(handleChange).toHaveBeenCalledWith(
      expect.objectContaining({ phone: "(604) 555-9999" })
    );
  });

  it("calls onChange when student number is updated", () => {
    const handleChange = vi.fn();
    render(<BasicInfoForm data={defaultData} onChange={handleChange} />);
    
    fireEvent.change(screen.getByLabelText(/Student Number/i), {
      target: { value: "87654321" },
    });
    
    expect(handleChange).toHaveBeenCalledWith(
      expect.objectContaining({ studentNumber: "87654321" })
    );
  });

  it("preserves other fields when updating a single field", () => {
    const handleChange = vi.fn();
    const data = {
      firstName: "John",
      lastName: "Doe",
      email: "john.doe@ubc.ca",
      phone: "(604) 555-0123",
      studentNumber: "12345678",
    };
    render(<BasicInfoForm data={data} onChange={handleChange} />);
    
    fireEvent.change(screen.getByLabelText(/First Name/i), {
      target: { value: "Jane" },
    });
    
    expect(handleChange).toHaveBeenCalledWith({
      firstName: "Jane",
      lastName: "Doe",
      email: "john.doe@ubc.ca",
      phone: "(604) 555-0123",
      studentNumber: "12345678",
    });
  });
}); 