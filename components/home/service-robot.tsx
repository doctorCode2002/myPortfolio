"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { isMotionAllowed } from "@/lib/motion";
import {
  SERVICE_IDS,
  type ServiceGroup,
  type ServiceId,
} from "@/lib/content/services";

const ROBOTS: Record<
  ServiceId,
  { src: string; width: number; height: number }
> = {
  logo: { src: "/robots/logo.webp", width: 900, height: 1203 },
  identity: { src: "/robots/cap.webp", width: 808, height: 931 },
  aiDesign: { src: "/robots/prints.webp", width: 900, height: 1097 },
  video: { src: "/robots/camera.webp", width: 560, height: 769 },
  animation: { src: "/robots/juggle.webp", width: 1000, height: 1165 },
  uiux: { src: "/robots/wireframe.webp", width: 1000, height: 1109 },
  web: { src: "/robots/laptop.webp", width: 755, height: 878 },
  mobile: { src: "/robots/phone.webp", width: 1000, height: 654 },
  aiWorkflows: { src: "/robots/paper.webp", width: 900, height: 1291 },
};

/**
 * The blue wall beside the checklist. The robot doing the service you point at
 * comes up from its foot, one for each of the nine. It hops when a service is
 * ticked.
 * Everything here repeats the list, so screen readers skip it. Layout is in
 * globals.css under "services".
 */
export function ServiceStage({
  groups,
  group,
  on,
  body,
  hops,
}: {
  groups: { id: ServiceGroup; title: string }[];
  group: ServiceGroup | undefined;
  on: ServiceId | undefined;
  body: string;
  /** Goes up by one with every tick. */
  hops: number;
}): ReactNode {
  const stage = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  // The robots waiting below the edge never count as on screen, so the browser
  // would only load each one when it is called.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setNear(true);
        seen.disconnect();
      },
      { rootMargin: "100% 0px" }
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    if (!hops || !isMotionAllowed()) return;
    stage.current
      ?.querySelector("[data-on] img")
      ?.animate(
        [{ translate: "0 0" }, { translate: "0 -4%" }, { translate: "0 0" }],
        { duration: 380, easing: "ease-in-out" }
      );
  }, [hops]);

  return (
    <div
      ref={stage}
      aria-hidden="true"
      className="service-stage theme-pen bg-background"
    >
      {groups.map((g) => (
        <p
          key={g.id}
          data-on={g.id === group || undefined}
          className="service-name"
        >
          {g.title}
        </p>
      ))}
      <p key={body} className="service-body">
        {body}
      </p>
      {SERVICE_IDS.map((id) => (
        <div
          key={id}
          data-on={id === on || undefined}
          className={`service-robot service-robot-${id}`}
        >
          <Image
            {...ROBOTS[id]}
            alt=""
            loading={near ? "eager" : "lazy"}
            sizes="(min-width: 1024px) 40vw, 46vw"
            className="h-auto w-full"
          />
          {id === "video" ? <span className="service-flash" /> : null}
        </div>
      ))}
    </div>
  );
}
