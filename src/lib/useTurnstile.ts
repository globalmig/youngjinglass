"use client";

/**
 * Cloudflare Turnstile(보이지 않는 방식): 제출할 때 토큰을 한 번 받습니다.
 *   const { containerRef, getToken } = useTurnstile(siteKey);  // <div ref={containerRef} />
 * getToken은 실패하거나 20초가 지나면 null을 돌려줍니다.
 */
import { useCallback, useEffect, useRef } from "react";

interface TurnstileApi {
  render(
    element: HTMLElement,
    options: {
      sitekey: string;
      execution: "execute";
      appearance: "interaction-only";
      callback: (token: string) => void;
      "error-callback": () => boolean;
    },
  ): string;
  execute(id: string): void;
  reset(id: string): void;
  remove(id: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const TIMEOUT = 20_000;
let loading: Promise<TurnstileApi | null> | null = null;

function loadTurnstile() {
  loading ??= new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve(window.turnstile ?? null);
    script.onerror = () => {
      loading = null; // 다음 제출 때 다시 시도
      script.remove();
      resolve(null);
    };
    document.head.appendChild(script);
  });
  return loading;
}

export function useTurnstile(siteKey: string | undefined) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const settle = useRef<(token: string | null) => void>(() => {});

  const prepare = useCallback(async () => {
    if (!siteKey) return null;
    const api = await loadTurnstile();
    if (!api || !containerRef.current) return null;
    widgetId.current ??= api.render(containerRef.current, {
      sitekey: siteKey,
      execution: "execute",
      appearance: "interaction-only",
      callback: (token) => settle.current(token),
      "error-callback": () => {
        settle.current(null);
        return true;
      },
    });
    return { api, id: widgetId.current };
  }, [siteKey]);

  /** 위젯이 놓인 요소를 화면에서 없애기 전에 부릅니다. */
  const dispose = useCallback(() => {
    if (widgetId.current) window.turnstile?.remove(widgetId.current);
    widgetId.current = null;
  }, []);

  useEffect(() => {
    void prepare();
    return dispose;
  }, [prepare, dispose]);

  const getToken = useCallback(async () => {
    const widget = await prepare();
    if (!widget) return null;
    return new Promise<string | null>((resolve) => {
      const timer = setTimeout(() => resolve(null), TIMEOUT);
      settle.current = (token) => {
        clearTimeout(timer);
        resolve(token);
      };
      widget.api.reset(widget.id); // 토큰은 한 번만 쓸 수 있어 매번 새로 받습니다.
      widget.api.execute(widget.id);
    });
  }, [prepare]);

  return { containerRef, getToken, dispose };
}
