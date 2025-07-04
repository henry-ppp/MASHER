import { render, screen, fireEvent } from "@testing-library/react";
import ProfileButton from "../../components/ProfileButton";
import "@testing-library/jest-dom";
import { vi } from "vitest";
import React from "react";

// ✅ Declare mockPush at module scope
const mockPush = vi.fn();

// ✅ Mock router using that top-level mockPush
vi.mock("next/navigation", async () => {
  const actual = await vi.importActual<any>("next/navigation");
  return {
    ...actual,
    useRouter: () => ({
      push: mockPush,
    }),
  };
});

describe("ProfileButton", () => {
  beforeEach(() => {
    mockPush.mockClear(); // reset before each test
  });

  it("renders the profile icon", () => {
    render(<ProfileButton />);
    const button = screen.getByRole("button", { name: /go to profile/i });
    expect(button).toBeInTheDocument();
  });

  it("calls router.push('/profile') on click", () => {
    render(<ProfileButton />);
    const button = screen.getByRole("button", { name: /go to profile/i });
    fireEvent.click(button);
    expect(mockPush).toHaveBeenCalledWith("/profile");
  });
});
