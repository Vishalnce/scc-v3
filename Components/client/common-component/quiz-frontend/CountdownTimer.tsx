"use client";
import { useState, useEffect, useRef } from "react";

type CountdownTimerProps = {
  minutes: number;
  setTimeTaken: (seconds: number) => void;
  onFinish?: () => void;
};

export default function CountdownTimer({
  minutes,
  setTimeTaken,
  onFinish,
}: CountdownTimerProps) {
  const [secondsLeft, setSecondsLeft] = useState(minutes * 60);
  const startTimeRef = useRef(Date.now());
  const endTimeRef = useRef(Date.now() + minutes * 60 * 1000);
  const finishedRef = useRef(false);
  const onFinishRef = useRef(onFinish);
  const setTimeTakenRef = useRef(setTimeTaken);

  // Language changes rerender the parent. Refs keep new callbacks from
  // restarting this timer.
  useEffect(() => {
    onFinishRef.current = onFinish;
    setTimeTakenRef.current = setTimeTaken;
  }, [onFinish, setTimeTaken]);

  useEffect(() => {
    startTimeRef.current = Date.now();
    endTimeRef.current = startTimeRef.current + minutes * 60 * 1000;
    finishedRef.current = false;

    function updateTimer() {
      const remaining = Math.max(
        0,
        Math.ceil((endTimeRef.current - Date.now()) / 1000),
      );

      setSecondsLeft(remaining);

      if (remaining === 0 && !finishedRef.current) {
        finishedRef.current = true;
        const timeSpent = Math.round(
          (Date.now() - startTimeRef.current) / 1000,
        );
        setTimeTakenRef.current(timeSpent);
        onFinishRef.current?.();
      }
    }

    updateTimer();
    const intervalId = setInterval(updateTimer, 250);

    return () => clearInterval(intervalId);
  }, [minutes]);

  const displayMinutes = Math.floor(secondsLeft / 60);
  const displaySeconds = secondsLeft % 60;

  return (
    <div className="flex justify-end mb-3">
      <div className="flex items-center gap-2 border border-red-200 bg-red-50 px-3 py-1.5 rounded-lg">
        <span className="text-red-500 text-sm">⏱</span>

        <p className="text-sm font-semibold text-red-600">
          {displayMinutes.toString().padStart(2, "0")}:
          {displaySeconds.toString().padStart(2, "0")}
        </p>

        <span className="text-xs text-red-400">left</span>
      </div>
    </div>
  );
}
