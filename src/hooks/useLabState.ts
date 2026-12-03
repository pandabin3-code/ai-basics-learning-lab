import { useState, useEffect, useCallback } from 'react';

export interface RubricRating {
  self: number; // 1~3
  team: number; // 1~3
}

export interface ProjectProgress {
  studentName: string;
  studentId: string;
  teamName: string;
  completedSteps: string[];
  roles: Record<string, string>;
  notes: Record<string, string>;
  quizAnswers: Record<string, number>;
  rubric: Record<string, RubricRating>;
  expectedEffect: string;
}

const DEFAULT_PROGRESS: ProjectProgress = {
  studentName: '',
  studentId: '',
  teamName: '',
  completedSteps: [],
  roles: {
    planner: '',
    collector: '',
    analyst: '',
    developer: '',
    presenter: '',
  },
  notes: {},
  quizAnswers: {},
  rubric: {
    define: { self: 0, team: 0 },
    preprocess: { self: 0, team: 0 },
    algorithm: { self: 0, team: 0 },
    train: { self: 0, team: 0 },
    evaluate: { self: 0, team: 0 },
  },
  expectedEffect: '',
};

export function useProjectProgress(storageKey: string) {
  const [progress, setProgress] = useState<ProjectProgress>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        return { ...DEFAULT_PROGRESS, ...JSON.parse(saved) };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_PROGRESS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch {
      // ignore storage errors
    }
  }, [storageKey, progress]);

  const toggleStepComplete = useCallback((stepId: string) => {
    setProgress((prev) => {
      const exists = prev.completedSteps.includes(stepId);
      return {
        ...prev,
        completedSteps: exists
          ? prev.completedSteps.filter((id) => id !== stepId)
          : [...prev.completedSteps, stepId],
      };
    });
  }, []);

  const markStepComplete = useCallback((stepId: string) => {
    setProgress((prev) =>
      prev.completedSteps.includes(stepId)
        ? prev
        : { ...prev, completedSteps: [...prev.completedSteps, stepId] }
    );
  }, []);

  const updateNote = useCallback((key: string, value: string) => {
    setProgress((prev) => ({
      ...prev,
      notes: { ...prev.notes, [key]: value },
    }));
  }, []);

  const updateRole = useCallback((roleKey: string, memberName: string) => {
    setProgress((prev) => ({
      ...prev,
      roles: { ...prev.roles, [roleKey]: memberName },
    }));
  }, []);

  const updateQuiz = useCallback((quizKey: string, optionIdx: number) => {
    setProgress((prev) => ({
      ...prev,
      quizAnswers: { ...prev.quizAnswers, [quizKey]: optionIdx },
    }));
  }, []);

  const updateRubric = useCallback(
    (itemKey: string, target: 'self' | 'team', score: number) => {
      setProgress((prev) => ({
        ...prev,
        rubric: {
          ...prev.rubric,
          [itemKey]: {
            ...(prev.rubric[itemKey] || { self: 0, team: 0 }),
            [target]: score,
          },
        },
      }));
    },
    []
  );

  const updateMeta = useCallback(
    (field: 'studentName' | 'studentId' | 'teamName' | 'expectedEffect', value: string) => {
      setProgress((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
  }, [storageKey]);

  return {
    progress,
    toggleStepComplete,
    markStepComplete,
    updateNote,
    updateRole,
    updateQuiz,
    updateRubric,
    updateMeta,
    resetProgress,
  };
}
