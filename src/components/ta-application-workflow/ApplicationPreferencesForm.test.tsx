import { render, screen } from "@testing-library/react";
import ApplicationPreferencesForm from "./ApplicationPreferencesForm";

describe("ApplicationPreferencesForm", () => {
  it("renders the form heading", () => {
    render(<ApplicationPreferencesForm />);
    expect(screen.getByText(/application preferences/i)).toBeInTheDocument();
  });
});
