import { render, screen } from "@testing-library/react";
import HomePage from "./page";

describe("HomePage", () => {
  it("renders product-led startup workbench copy without AI framing", () => {
    render(<HomePage />);

    expect(screen.getByText("创业机会研究工作台")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /发现行业机会/ })).toBeInTheDocument();
    expect(screen.queryByText(/AI助手|AI 顾问|聊天机器人/)).not.toBeInTheDocument();
  });
});
