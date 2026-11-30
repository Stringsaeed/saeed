"use client";

import { useEffect, useState } from "react";

// The time where I am, to the second. The server cannot know the visitor's
// clock, so the first paint holds the place with dashes of the same width
// and the time arrives after hydration.
const TIME_ZONE = "Africa/Cairo";

const format = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

const zoneOffset = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  timeZoneName: "longOffset",
});

// Cairo is EET (UTC+2) in standard time and EEST (UTC+3) during daylight
// saving. Intl supplies the offset, so the label follows the IANA rules.
function cairoZoneLabel(date: Date) {
  const offset = zoneOffset
    .formatToParts(date)
    .find((part) => part.type === "timeZoneName")?.value;
  return offset?.includes("+03") ? "EEST" : "EET";
}

export function LocalClock({ className }: { className?: string }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    // Ticks on the second, so it turns over with the system clock.
    let interval: ReturnType<typeof setInterval> | undefined;
    const timeout = setTimeout(
      () => {
        setNow(new Date());
        interval = setInterval(() => setNow(new Date()), 1000);
      },
      1000 - (Date.now() % 1000),
    );
    return () => {
      clearTimeout(timeout);
      if (interval) clearInterval(interval);
    };
  }, []);

  return (
    <time
      className={className}
      dateTime={now?.toISOString()}
      suppressHydrationWarning
    >
      {now ? format.format(now) : "--:--:--"}{" "}
      {cairoZoneLabel(now ?? new Date())}
    </time>
  );
}
