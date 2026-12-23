import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider, useToast } from "./ToastContext";

function Trigger({ type = "success", message = "Saved", duration }) {
  const toast = useToast();

  return (
    <button type="button" onClick={() => toast[type](message, duration)}>
      show
    </button>
  );
}

function renderToast(props) {
  return render(
    <ToastProvider>
      <Trigger {...props} />
    </ToastProvider>
  );
}

function showToast() {
  fireEvent.click(screen.getByRole("button", { name: "show" }));
}

describe("ToastProvider", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows a toast and auto-dismisses it after the default duration", () => {
    renderToast({ message: "Profile updated!" });

    expect(screen.queryByText("Profile updated!")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveAttribute("aria-live", "polite");

    showToast();
    expect(screen.getByText("Profile updated!")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2999);
    });
    expect(screen.getByText("Profile updated!")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.queryByText("Profile updated!")).not.toBeInTheDocument();
  });

  it("dismisses a toast via the close button", () => {
    renderToast({ type: "error", message: "Something failed" });
    showToast();

    expect(screen.getByText("Something failed")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Dismiss notification" }));

    expect(screen.queryByText("Something failed")).not.toBeInTheDocument();
  });

  it("supports stacking multiple toasts and the warning type", () => {
    renderToast({ type: "warning", message: "Heads up" });
    showToast();
    showToast();

    expect(screen.getAllByText("Heads up")).toHaveLength(2);

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(screen.queryAllByText("Heads up")).toHaveLength(0);
  });

  it("keeps a toast when auto-dismiss is disabled with duration 0", () => {
    renderToast({ type: "info", message: "Sticky", duration: 0 });
    showToast();

    act(() => {
      vi.advanceTimersByTime(60_000);
    });

    expect(screen.getByText("Sticky")).toBeInTheDocument();
  });
});
