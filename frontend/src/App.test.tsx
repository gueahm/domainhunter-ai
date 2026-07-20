import React from "react";
import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders DomainHunter AI title", () => {
  render(<App />);
  const titleElements = screen.getAllByText(/DomainHunter/i);
  expect(titleElements.length).toBeGreaterThan(0);
});
