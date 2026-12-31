"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function VisitTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (!pathname || /^\/(admin|account|login|auth)(\/|$)/.test(pathname)) return;
    const day = new Date().toISOString().slice(0, 10);
    const key = `burunz-visit:${day}:${pathname}`;
    if (sessionStorage.getItem(key)) return;
    try {
      const supabase = createClient();
      void supabase.rpc("record_site_visit", { visit_path: pathname }).then(({ error }) => {
        if (!error) sessionStorage.setItem(key, "1");
      });
    } catch {
      // Tracking remains off until Supabase environment settings exist.
    }
  }, [pathname]);
  return null;
}

