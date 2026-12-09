import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

// Never talk to EmailJS from tests
vi.mock("@emailjs/browser", () => ({ default: { send: vi.fn() } }));
import emailjs from "@emailjs/browser";
import { ContactSection } from "@/Component/ContactSection";

function fill({ name = "Ada", email = "ada@example.com", message = "Hello there, nice portfolio!", website = "" } = {}) {
  fireEvent.change(screen.getByLabelText("Your Name"), { target: { value: name } });
  fireEvent.change(screen.getByLabelText("Your Email"), { target: { value: email } });
  fireEvent.change(screen.getByLabelText("Your Message"), { target: { value: message } });
  if (website) fireEvent.change(document.getElementById("website"), { target: { value: website } });
}

const submit = () => fireEvent.submit(screen.getByRole("button", { name: /send message/i }).closest("form"));

describe("Contact form", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    emailjs.send.mockReset();
    render(<ContactSection />);
    // the form "appears" now; real people take longer than 3 seconds
    fireEvent.focus(screen.getByLabelText("Your Name"));
  });

  const later = () => vi.setSystemTime(new Date("2026-01-01T00:00:10Z"));

  it("sends only name, email and message, then shows success", async () => {
    emailjs.send.mockResolvedValue({ status: 200 });
    later();
    fill();
    submit();
    expect(await screen.findByText(/your message was sent/i)).toBeInTheDocument();
    expect(emailjs.send).toHaveBeenCalledTimes(1);
    const [service, template, params, options] = emailjs.send.mock.calls[0];
    expect(service).toBe("test-service");
    expect(template).toBe("test-template");
    expect(params).toEqual({ user_name: "Ada", user_email: "ada@example.com", message: "Hello there, nice portfolio!" });
    expect(options).toMatchObject({ publicKey: "test-public-key", blockHeadless: true });
  });

  it("ignores bots that fill the hidden field", async () => {
    later();
    fill({ website: "http://spam.example" });
    submit();
    expect(await screen.findByText(/your message was sent/i)).toBeInTheDocument();
    expect(emailjs.send).not.toHaveBeenCalled();
  });

  it("ignores submissions faster than a person could type", async () => {
    fill();
    submit();
    expect(await screen.findByText(/your message was sent/i)).toBeInTheDocument();
    expect(emailjs.send).not.toHaveBeenCalled();
  });

  it("asks for a longer message", async () => {
    later();
    fill({ message: "hi" });
    submit();
    expect(await screen.findByText(/at least 10 characters/i)).toBeInTheDocument();
    expect(emailjs.send).not.toHaveBeenCalled();
  });

  it("shows a friendly error with the email address when sending fails", async () => {
    emailjs.send.mockRejectedValue(new Error("network"));
    later();
    fill();
    submit();
    expect(await screen.findByText(/couldn't be sent/i)).toHaveTextContent("v1gneashm007@gmail.com");
  });
});
