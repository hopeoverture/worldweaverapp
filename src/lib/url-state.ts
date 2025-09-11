"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useCallback } from "react";

export function useUrlState() {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  
  const setMany = useCallback((patch: Record<string, string | null | undefined>) => {
    const next = new URLSearchParams(sp.toString());
    
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === undefined || v === "") {
        next.delete(k);
      } else {
        next.set(k, String(v));
      }
    }
    
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }, [sp, router, pathname]);

  const set = useCallback((key: string, value: string | null | undefined) => {
    setMany({ [key]: value });
  }, [setMany]);

  const get = useCallback((key: string, defaultValue?: string) => {
    return sp.get(key) ?? defaultValue;
  }, [sp]);

  const getAll = useCallback(() => {
    const params: Record<string, string> = {};
    sp.forEach((value, key) => {
      params[key] = value;
    });
    return params;
  }, [sp]);

  return { 
    sp, 
    setMany, 
    set, 
    get, 
    getAll 
  };
}