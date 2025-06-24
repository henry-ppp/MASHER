import { render, screen, fireEvent } from "@testing-library/react";
import { NotificationsButton } from "../../components/NotificationsButton";
import { vi } from "vitest";
import "@testing-library/jest-dom";
import React from "react";
import { useRouter } from "next/navigation";

// Mock the router
vi.mock("next/navigation", async () => {
  const actual = await vi.importActual<any>("next/navigation");
  return {
    ...actual,
    useRouter: vi.fn(),
  };
});

describe("NotificationsButton", () => {
  it("renders the notifications icon", () => {
    render(<NotificationsButton />);
    const button = screen.getByRole("button", { name: /notifications/i });
    expect(button).toBeInTheDocument();
  });

  it("calls router.push('/notifications') on click", () => {
    const mockPush = vi.fn();

    // Cast and override useRouter return value
    (useRouter as any).mockReturnValue({
      push: mockPush,
    });

    render(<NotificationsButton />);
    const button = screen.getByRole("button", { name: /notifications/i });
    fireEvent.click(button);
    expect(mockPush).toHaveBeenCalledWith("/notifications");
  });
});
