"use client";

import * as React from "react";
import { container } from "@/infrastructure/config/container";
import { safeAuthErrorMessage } from "@/infrastructure/http/safe-error-message";

export type RegisterStep = "email" | "otp" | "complete";

export function useRegisterFlow() {
  const [step, setStep] = React.useState<RegisterStep>("email");
  const [email, setEmail] = React.useState("");
  const [registrationTicket, setRegistrationTicket] = React.useState("");
  const [cooldown, setCooldown] = React.useState(0);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(() => {
      setCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  const requestOtp = async (nextEmail: string) => {
    setLoading(true);
    setError(null);
    try {
      await container.requestRegisterOtpUseCase.execute(nextEmail);
      setEmail(nextEmail.trim());
      setStep("otp");
      setCooldown(60);
      return true;
    } catch (err) {
      setError(safeAuthErrorMessage(err, "Failed to send OTP"));
      return false;
    } finally {
      setLoading(false);
    }
  };

  const enterOtpStep = (nextEmail: string) => {
    setError(null);
    setEmail(nextEmail.trim());
    setStep("otp");
    setCooldown(60);
  };

  const verifyOtp = async (otp: string) => {
    setLoading(true);
    setError(null);
    try {
      const ticket = await container.verifyRegisterOtpUseCase.execute(
        email,
        otp,
      );
      setRegistrationTicket(ticket);
      setStep("complete");
      return true;
    } catch (err) {
      setError(safeAuthErrorMessage(err, "Invalid OTP"));
      return false;
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    if (!email || cooldown > 0 || loading) return false;
    setLoading(true);
    setError(null);
    try {
      await container.resendRegisterOtpUseCase.execute(email);
      setCooldown(60);
      return true;
    } catch (err) {
      setError(safeAuthErrorMessage(err, "Failed to resend OTP"));
      return false;
    } finally {
      setLoading(false);
    }
  };

  const completeRegistration = async (username: string, password: string) => {
    if (!registrationTicket) {
      setError("Registration session expired. Please verify OTP again.");
      setStep("otp");
      return null;
    }
    setLoading(true);
    setError(null);
    try {
      await container.completeRegistrationUseCase.execute({
        registrationTicket,
        username,
        password,
      });
      return true;
    } catch (err) {
      setError(
        safeAuthErrorMessage(err, "Failed to complete registration"),
      );
      return null;
    } finally {
      setLoading(false);
    }
  };

  const backToEmail = () => {
    setError(null);
    setRegistrationTicket("");
    setStep("email");
  };

  return {
    step,
    email,
    cooldown,
    loading,
    error,
    requestOtp,
    enterOtpStep,
    verifyOtp,
    resendOtp,
    completeRegistration,
    backToEmail,
  };
}
