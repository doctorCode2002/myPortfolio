"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { Picture, type PictureName } from "@/components/site/picture";
import { isMotionAllowed } from "@/lib/motion";
import {
  SERVICE_IDS,
  type ServiceGroup,
  type ServiceId,
} from "@/lib/content/services";

const ROBOTS: Record<ServiceId, PictureName> = {
  logo: "/robots/logo",
  identity: "/robots/cap",
  aiDesign: "/robots/prints",
  video: "/robots/camera",
  animation: "/robots/juggle",
  uiux: "/robots/wireframe",
  web: "/robots/laptop",
  mobile: "/robots/phone",
  aiWorkflows: "/robots/paper",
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
          <Picture
            name={ROBOTS[id]}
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
