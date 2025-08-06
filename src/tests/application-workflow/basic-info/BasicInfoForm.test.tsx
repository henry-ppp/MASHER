import { render, screen, fireEvent } from "@testing-library/react";
import BasicInfoForm from "../../../components/ta-application-workflow/basic-info/BasicInfoForm";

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

describe("BasicInfoForm", () => {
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

  it("preserves other fields when updating student number", () => {
    const handleChange = vi.fn();
    const data = {
      firstName: "Jane",
      lastName: "Smith",
      email: "jane.smith@ubc.ca",
      phone: "(604) 555-9999",
      studentNumber: "12345678",
    };
    render(<BasicInfoForm data={data} onChange={handleChange} />);
    
    fireEvent.change(screen.getByLabelText(/Student Number/i), {
      target: { value: "87654321" },
    });
    
    expect(handleChange).toHaveBeenCalledWith({
      firstName: "Jane",
      lastName: "Smith",
      email: "jane.smith@ubc.ca",
      phone: "(604) 555-9999",
      studentNumber: "87654321",
    });
  });

  it("shows disabled fields as read-only", () => {
    render(<BasicInfoForm data={defaultData} onChange={() => {}} />);
    
    // Check that disabled fields are present but not interactive
    expect(screen.getByLabelText(/First Name/i)).toBeDisabled();
    expect(screen.getByLabelText(/Last Name/i)).toBeDisabled();
    expect(screen.getByLabelText(/Email Address/i)).toBeDisabled();
    expect(screen.getByLabelText(/Phone Number/i)).toBeDisabled();
    
    // Only student number should be enabled
    expect(screen.getByLabelText(/Student Number/i)).toBeEnabled();
  });
}); 