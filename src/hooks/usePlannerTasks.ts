import { useCallback, useEffect, useMemo, useState } from 'react';
import type { PlannerTask, TaskCategory, TaskPriority } from '../types/planner';

const STORAGE_KEY = 'ar_planner_tasks_v1';

function loadTasksFromStorage(): PlannerTask[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is PlannerTask =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.id === 'string' &&
        typeof item.dateKey === 'string' &&
        typeof item.title === 'string' &&
        typeof item.completed === 'boolean'
    );
  } catch {
    return [];
  }
}

export interface NewTaskInput {
  dateKey: string;
  title: string;
  note?: string;
  time?: string;
  category?: TaskCategory;
  priority?: TaskPriority;
}

export function usePlannerTasks() {
  const [tasks, setTasks] = useState<PlannerTask[]>(() => loadTasksFromStorage());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [tasks]);

  const addTask = useCallback((input: NewTaskInput) => {
    const trimmedTitle = input.title.trim();
    if (!trimmedTitle) return null;

    const newTask: PlannerTask = {
      id: typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      dateKey: input.dateKey,
      title: trimmedTitle,
      note: input.note?.trim() || undefined,
      time: input.time?.trim() || undefined,
      category: input.category ?? 'عمل',
      priority: input.priority ?? 'عادي',
      completed: false,
      createdAt: Date.now(),
    };

    setTasks((prev) => [...prev, newTask]);
    return newTask;
  }, []);

  const updateTask = useCallback(
    (id: string, updates: Partial<Omit<PlannerTask, 'id' | 'createdAt'>>) => {
      setTasks((prev) =>
        prev.map((task) => {
          if (task.id !== id) return task;
          return {
            ...task,
            ...updates,
            title: updates.title !== undefined ? updates.title.trim() || task.title : task.title,
            note: updates.note !== undefined ? updates.note.trim() || undefined : task.note,
            time: updates.time !== undefined ? updates.time.trim() || undefined : task.time,
          };
        })
      );
    },
    []
  );

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task))
    );
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }, []);

  const tasksByDate = useMemo(() => {
    const map: Record<string, PlannerTask[]> = {};
    for (const task of tasks) {
      if (!map[task.dateKey]) {
        map[task.dateKey] = [];
      }
      map[task.dateKey].push(task);
    }
    for (const key of Object.keys(map)) {
      map[key].sort((a, b) => {
        if (a.time && b.time) return a.time.localeCompare(b.time);
        if (a.time) return -1;
        if (b.time) return 1;
        return a.createdAt - b.createdAt;
      });
    }
    return map;
  }, [tasks]);

  return {
    tasks,
    tasksByDate,
    addTask,
    updateTask,
    toggleTask,
    deleteTask,
  };
}
