import { render, screen } from "@testing-library/react";
import SkillsSection from "../../../components/ta-application-workflow/previous-experience/SkillsSection";

describe("SkillsSection", () => {
  it("renders the skills input", () => {
    render(<SkillsSection />);
    expect(screen.getByLabelText(/Skills/i)).toBeInTheDocument();
  });
});
