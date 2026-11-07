"use client";

import { useEffect, useState } from "react";

type OtpTimerProps = {
  seconds: number;
  onExpire: () => void;
};

export default function OtpTimer({ seconds, onExpire }: OtpTimerProps) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    setRemaining(seconds);
  }, [seconds]);

  useEffect(() => {
    if (remaining <= 0) {
      onExpire();
      return;
    }

    const timer = window.setTimeout(() => setRemaining((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [remaining, onExpire]);

  const minutes = Math.floor(remaining / 60);
  const secs = String(remaining % 60).padStart(2, "0");

  return <p className="text-sm text-my-text-color">Resend available in {minutes}:{secs}</p>;
}
