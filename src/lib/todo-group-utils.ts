import type {
  Todo,
  TodoGroup,
  TodoGroupColorName,
  TodoGroupSectionData,
} from "@/types/todo";

const UNGROUPED_SECTION_ID = "ungrouped";
const GROUP_SECTION_PREFIX = "group:";

export function getGroupColorVar(colorName: TodoGroupColorName): string {
  return `var(--todo-group-${colorName})`;
}

export function getColorDisplayName(colorName: TodoGroupColorName): string {
  return colorName.charAt(0).toUpperCase() + colorName.slice(1);
}

export function getGroupSectionId(
  todo: Todo,
  groupsById: Map<string, TodoGroup>
): string {
  return todo.groupId && groupsById.has(todo.groupId)
    ? `${GROUP_SECTION_PREFIX}${todo.groupId}`
    : UNGROUPED_SECTION_ID;
}

export function createGroupSections(
  todos: Todo[],
  groupsById: Map<string, TodoGroup>
): TodoGroupSectionData[] {
  const sectionsById = new Map<string, TodoGroupSectionData>();

  for (const todo of todos) {
    const sectionId = getGroupSectionId(todo, groupsById);
    const existingSection = sectionsById.get(sectionId);

    if (existingSection) {
      existingSection.items.push(todo);
      continue;
    }

    const group = todo.groupId ? groupsById.get(todo.groupId) : undefined;
    sectionsById.set(sectionId, {
      color: group?.color ?? null,
      groupId: group?.id ?? null,
      id: sectionId,
      items: [todo],
      label: group?.name ?? "ungrouped",
    });
  }

  return [...sectionsById.values()].sort((a, b) => {
    if ((a.groupId === null) !== (b.groupId === null)) {
      return a.groupId === null ? 1 : -1;
    }

    return b.items.length - a.items.length || a.label.localeCompare(b.label);
  });
}

export function sortGroupsByUsage(
  groups: TodoGroup[],
  todos: Todo[]
): TodoGroup[] {
  const usageCount = new Map<string, number>();

  for (const { groupId } of todos) {
    if (groupId) {
      usageCount.set(groupId, (usageCount.get(groupId) ?? 0) + 1);
    }
  }

  return [...groups].sort(
    (a, b) =>
      (usageCount.get(b.id) ?? 0) - (usageCount.get(a.id) ?? 0) ||
      a.name.localeCompare(b.name)
  );
}
