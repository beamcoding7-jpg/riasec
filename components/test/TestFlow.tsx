"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react";

import { submitTest } from "@/app/(test)/test/actions";
import { Turnstile } from "@/components/Turnstile";
import { Button } from "@/components/ui/button";
import { strings } from "@/lib/strings";
import {
  clearTestDraft,
  getTestDraftServerSnapshot,
  getTestDraftSnapshot,
  sanitizeDraftAnswers,
  saveTestDraft,
  subscribeTestDraft,
} from "@/lib/test/draft";
import type { GradeLevel } from "@/lib/test/schema";
import { turnstileEnabled } from "@/lib/turnstile";

import { GradeIntro } from "./GradeIntro";
import { LikertScale } from "./LikertScale";
import { QuestionCard } from "./QuestionCard";
import { TestProgress } from "./TestProgress";

// เฉพาะข้อมูลที่ client ต้องใช้แสดงผล (dimension คำนวณฝั่ง server เท่านั้น)
export type TestQuestion = { id: string; text: string };

const AUTO_ADVANCE_MS = 260; // หน่วงสั้น ๆ ให้เห็นไฮไลต์แถวที่เลือกชัดก่อนเลื่อนข้อถัดไป
const MILESTONE_DURATION_MS = 2400;

export function TestFlow({ questions }: { questions: TestQuestion[] }) {
  const total = questions.length;
  const validIds = useMemo(() => new Set(questions.map((q) => q.id)), [questions]);
  const rawDraft = useSyncExternalStore(
    subscribeTestDraft,
    getTestDraftSnapshot,
    getTestDraftServerSnapshot,
  );
  const savedDraft = useMemo(() => sanitizeDraftAnswers(rawDraft, validIds), [rawDraft, validIds]);

  const [phase, setPhase] = useState<"intro" | "quiz">("intro");
  const [grade, setGrade] = useState<GradeLevel | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [index, setIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [milestoneMessage, setMilestoneMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const milestoneTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shownMilestones = useRef<Set<number>>(new Set());

  // เคลียร์ timer ค้างตอน unmount
  useEffect(() => {
    return () => {
      if (advanceTimer.current) clearTimeout(advanceTimer.current);
      if (milestoneTimer.current) clearTimeout(milestoneTimer.current);
    };
  }, []);

  const current = questions[index];
  const answeredCount = Object.keys(answers).length;
  const isComplete = answeredCount === total;
  const isLast = index === total - 1;
  const currentAnswered = answers[current.id] != null;

  const triggerMilestoneIfNeeded = useCallback((nextAnsweredCount: number) => {
    const msg = strings.test.milestoneToast[nextAnsweredCount];
    if (!msg || shownMilestones.current.has(nextAnsweredCount)) return;
    shownMilestones.current.add(nextAnsweredCount);
    setMilestoneMessage(msg);
    if (milestoneTimer.current) clearTimeout(milestoneTimer.current);
    milestoneTimer.current = setTimeout(() => setMilestoneMessage(null), MILESTONE_DURATION_MS);
  }, []);

  const handleSelect = useCallback(
    (value: number) => {
      const nextAnswers = { ...answers, [current.id]: value };
      const nextAnsweredCount = Object.keys(nextAnswers).length;
      const nextIndex = isLast ? index : Math.min(index + 1, total - 1);

      setAnswers(nextAnswers);
      setError(null);
      triggerMilestoneIfNeeded(nextAnsweredCount);

      if (grade) {
        saveTestDraft({ grade, answers: nextAnswers, index: nextIndex });
      }

      if (!isLast) {
        if (advanceTimer.current) clearTimeout(advanceTimer.current);
        advanceTimer.current = setTimeout(() => setIndex(nextIndex), AUTO_ADVANCE_MS);
      }
    },
    [answers, current.id, grade, index, isLast, total, triggerMilestoneIfNeeded],
  );

  const goBack = useCallback(() => {
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    setIndex((i) => {
      const next = Math.max(i - 1, 0);
      if (grade && Object.keys(answers).length > 0) {
        saveTestDraft({ grade, answers, index: next });
      }
      return next;
    });
  }, [answers, grade]);

  const goNext = useCallback(() => {
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    setIndex((i) => {
      const next = Math.min(i + 1, total - 1);
      if (grade && Object.keys(answers).length > 0) {
        saveTestDraft({ grade, answers, index: next });
      }
      return next;
    });
  }, [answers, grade, total]);

  // คีย์ลัดสำหรับ Desktop: กด 1–5 เพื่อตอบ และ ← / → เพื่อเปลี่ยนข้อ
  useEffect(() => {
    if (phase !== "quiz" || isPending) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;

      if (e.key >= "1" && e.key <= "5") {
        e.preventDefault();
        handleSelect(Number(e.key));
      } else if (e.key === "ArrowLeft" && index > 0) {
        e.preventDefault();
        goBack();
      } else if (e.key === "ArrowRight" && !isLast && currentAnswered) {
        e.preventDefault();
        goNext();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, isPending, handleSelect, index, isLast, currentAnswered, goBack, goNext]);

  function handleStartFresh() {
    clearTestDraft();
    setAnswers({});
    setIndex(0);
    shownMilestones.current.clear();
    setPhase("quiz");
  }

  function handleResumeDraft() {
    if (!savedDraft) return;
    const clampedIndex = Math.min(savedDraft.index, total - 1);
    setGrade(savedDraft.grade);
    setAnswers(savedDraft.answers);
    setIndex(clampedIndex);
    // ไม่ให้เด้ง milestone ซ้ำสำหรับด่านที่ผ่านไปแล้ว
    const count = Object.keys(savedDraft.answers).length;
    for (const m of [15, 30, 45]) {
      if (count >= m) shownMilestones.current.add(m);
    }
    setPhase("quiz");
  }

  function handleDiscardDraft() {
    clearTestDraft();
  }

  function handleSubmit() {
    if (!grade || !isComplete) {
      setError(strings.test.incomplete);
      return;
    }
    if (turnstileEnabled && !captchaToken) {
      setError(strings.common.captchaRequired);
      return;
    }
    setError(null);
    startTransition(async () => {
      const res = await submitTest({
        answers,
        gradeLevel: grade,
        captchaToken: captchaToken ?? undefined,
      });
      if (res?.error) setError(res.error);
    });
  }

  if (phase === "intro") {
    const draftSummary = savedDraft
      ? {
          grade: savedDraft.grade,
          answeredCount: Object.keys(savedDraft.answers).length,
          nextQuestionNumber: Math.min(savedDraft.index + 1, total),
          total,
        }
      : null;

    return (
      <GradeIntro
        value={grade}
        onChange={setGrade}
        onStart={handleStartFresh}
        draft={draftSummary}
        onResumeDraft={handleResumeDraft}
        onDiscardDraft={handleDiscardDraft}
      />
    );
  }

  return (
    <div className="space-y-4">
      <TestProgress
        current={index + 1}
        total={total}
        answeredCount={answeredCount}
        milestoneMessage={milestoneMessage}
      />

      {/* key = id ของคำถาม → re-mount ทุกครั้งที่เปลี่ยนข้อ */}
      <div
        key={current.id}
        className="animate-in fade-in slide-in-from-bottom-1 space-y-3 duration-200"
      >
        <QuestionCard text={current.text} />
        <LikertScale
          name={current.id}
          value={answers[current.id] ?? null}
          onSelect={handleSelect}
        />
      </div>

      {/* Turnstile โผล่เฉพาะข้อสุดท้ายและเฉพาะเมื่อเปิด flag */}
      {isLast && <Turnstile onToken={setCaptchaToken} />}

      {error && (
        <p role="alert" className="text-destructive text-center text-sm font-medium">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3 pt-1">
        <Button
          variant="outline"
          size="lg"
          className="flex-1"
          onClick={goBack}
          disabled={index === 0 || isPending}
        >
          {strings.test.back}
        </Button>
        {isLast ? (
          <Button
            size="lg"
            className="flex-1"
            onClick={handleSubmit}
            disabled={!isComplete || isPending}
          >
            {isPending ? strings.test.submitting : strings.test.submit}
          </Button>
        ) : (
          <Button
            size="lg"
            className="flex-1"
            onClick={goNext}
            disabled={!currentAnswered || isPending}
          >
            {strings.test.next}
          </Button>
        )}
      </div>

      <p className="text-muted-foreground hidden text-center font-mono text-xs sm:block">
        {strings.test.keyboardHint}
      </p>
    </div>
  );
}
