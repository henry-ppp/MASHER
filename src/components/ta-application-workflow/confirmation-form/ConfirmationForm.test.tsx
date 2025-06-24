// components/ta-application-workflow/ConfirmationForm.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ConfirmationForm from "./ConfirmationForm";

describe("ConfirmationForm", () => {
  it("renders the confirmation message", () => {
    render(<ConfirmationForm />);
    expect(
      screen.getByText(/Please confirm the accuracy of your application/i)
    ).toBeInTheDocument();
  });

  it("renders the confirmation checkbox", () => {
    render(<ConfirmationForm />);
    expect(screen.getByRole("checkbox")).toBeInTheDocument();
  });

  it("disables submit until checkbox is checked", async () => {
    const user = userEvent.setup();
    render(<ConfirmationForm />);

    const submitButton = screen.getByRole("button", { name: /submit/i });
    expect(submitButton).toBeDisabled();

    const checkbox = screen.getByRole("checkbox");
    await user.click(checkbox);
    expect(submitButton).toBeEnabled();
  });

  it("calls onSubmit when confirmed", async () => {
    const handleSubmit = vi.fn();
    const user = userEvent.setup();
    render(<ConfirmationForm onSubmit={handleSubmit} />);

    const checkbox = screen.getByRole("checkbox");
    await user.click(checkbox);

    const submitButton = screen.getByRole("button", { name: /submit/i });
    await user.click(submitButton);

    expect(handleSubmit).toHaveBeenCalled();
  });
});
