import { useMemo } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import type { TodoGroup, TodoGroupColorName } from "@/types/todo";

export function useTodoGroups() {
  const [groups, setGroups] = useLocalStorage<TodoGroup[]>(
    "better-home-todo-groups",
    []
  );

  const groupsById = useMemo(
    () => new Map(groups.map((group) => [group.id, group])),
    [groups]
  );

  const ensureGroup = (name: string, color: TodoGroupColorName): string => {
    const existingGroup = groups.find(
      (group) => group.name.toLowerCase() === name.toLowerCase()
    );

    if (existingGroup) {
      return existingGroup.id;
    }

    const newGroup: TodoGroup = { color, id: crypto.randomUUID(), name };
    setGroups((prev) => [newGroup, ...prev]);
    return newGroup.id;
  };

  const removeGroup = (groupId: string) => {
    setGroups((prev) => prev.filter((group) => group.id !== groupId));
  };

  return { ensureGroup, groups, groupsById, removeGroup };
}
