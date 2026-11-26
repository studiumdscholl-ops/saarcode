"use client";

import { useSyncExternalStore } from "react";
import { EMPTY_COURSE, getServerSnapshot, getSnapshot, subscribe } from "@/lib/quiz-store";
import {
  getServerSnapshot as getProgressServerSnapshot,
  getSnapshot as getProgressSnapshot,
  subscribe as subscribeProgress,
} from "@/lib/progress-store";

export function useCourseQuizState(courseId: string) {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)[courseId] ?? EMPTY_COURSE;
}

export function useCompletedChapters(courseId: string) {
  const progress = useSyncExternalStore(subscribeProgress, getProgressSnapshot, getProgressServerSnapshot);
  return progress[courseId] ?? {};
}

/**
 * Current time in ms, read via an external store so prerendering stays deterministic
 * (the server snapshot is 0). Rounded up to the full minute so the snapshot is stable between renders.
 */
const subscribeNow = (cb: () => void) => {
  const id = window.setInterval(cb, 60_000);
  return () => window.clearInterval(id);
};
const getNow = () => Math.ceil(Date.now() / 60_000) * 60_000;
const getServerNow = () => 0;

export function useNow() {
  return useSyncExternalStore(subscribeNow, getNow, getServerNow);
}
