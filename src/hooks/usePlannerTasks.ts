import { useCallback, useEffect, useMemo, useState } from 'react';
import type { PlannerTask, TaskCategory, TaskPriority } from '../types/planner';

const STORAGE_KEY = 'ar_planner_tasks_v1';

function isValidTask(item: unknown): item is PlannerTask {
  if (typeof item !== 'object' || item === null) return false;
  const obj = item as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    typeof obj.dateKey === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(obj.dateKey) &&
    typeof obj.title === 'string' &&
    typeof obj.completed === 'boolean'
  );
}

function loadTasksFromStorage(): PlannerTask[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidTask);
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

  const moveTaskDate = useCallback((id: string, newDateKey: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(newDateKey)) return;
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, dateKey: newDateKey } : task))
    );
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task))
    );
  }, []);

  const deleteTask = useCallback((id: string): PlannerTask | null => {
    let removed: PlannerTask | null = null;
    setTasks((prev) => {
      const target = prev.find((t) => t.id === id) ?? null;
      removed = target;
      return prev.filter((task) => task.id !== id);
    });
    return removed;
  }, []);

  const restoreTask = useCallback((task: PlannerTask) => {
    setTasks((prev) => {
      if (prev.some((t) => t.id === task.id)) return prev;
      return [...prev, task];
    });
  }, []);

  const importTasks = useCallback((incoming: unknown): number => {
    if (!Array.isArray(incoming)) return 0;
    const valid = incoming.filter(isValidTask);
    if (valid.length === 0) return 0;
    setTasks((prev) => {
      const byId = new Map<string, PlannerTask>();
      for (const item of prev) byId.set(item.id, item);
      for (const item of valid) {
        byId.set(item.id, {
          ...item,
          category: item.category ?? 'أخرى',
          priority: item.priority ?? 'عادي',
          createdAt: typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
        });
      }
      return Array.from(byId.values());
    });
    return valid.length;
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
    moveTaskDate,
    toggleTask,
    deleteTask,
    restoreTask,
    importTasks,
  };
}
