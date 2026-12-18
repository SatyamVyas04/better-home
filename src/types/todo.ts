import type * as React from "react";

export interface Todo {
  completed: boolean;
  createdAt: number;
  groupId?: string | null;
  id: string;
  important: boolean;
  text: string;
}

export const TODO_GROUP_COLOR_NAMES = [
  "red",
  "orange",
  "yellow",
  "green",
  "mint",
  "teal",
  "cyan",
  "blue",
  "indigo",
  "purple",
  "pink",
  "brown",
] as const;

export type TodoGroupColorName = (typeof TODO_GROUP_COLOR_NAMES)[number];

export interface TodoGroup {
  color: TodoGroupColorName;
  id: string;
  name: string;
}

export type SortMode = "manual" | "oldest" | "newest";

export interface TodoFilters {
  hideCompleted: boolean;
  importantOnly: boolean;
}

export interface TodoGroupSectionData {
  color: TodoGroupColorName | null;
  groupId: string | null;
  id: string;
  items: Todo[];
  label: string;
}

export interface TodoItemRowProps {
  canReorder: boolean;
  editingTodoId: string | null;
  editTodoText: string;
  holdingDelete: string | null;
  onDeleteMouseDown: (id: string) => void;
  onDeleteMouseUp: () => void;
  onDeleteQuick: (id: string) => void;
  onEditBlur: (
    event: React.FocusEvent<HTMLTextAreaElement>,
    todoId: string
  ) => void;
  onEditKeyDown: (event: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onSetEditingTodoId: (todoId: string | null) => void;
  onSetEditTodoText: (value: string) => void;
  onSetTextareaRef: (todoId: string, node: HTMLTextAreaElement | null) => void;
  onToggleImportant: (id: string) => void;
  onToggleTodo: (id: string) => void;
  quickDelete?: boolean;
  todo: Todo;
  todoGroup?: TodoGroup;
}

export interface TodoListProps {
  fullSize?: boolean;
}

export interface TodoGroupPickerProps {
  groups: TodoGroup[];
  onAssign: (groupId: string | null) => void;
  onCreate: (name: string, color: TodoGroupColorName) => void;
  onDelete: (groupId: string) => void;
  quickDelete: boolean;
  selectedGroupId: string | null;
}

export interface TodoGroupSectionProps {
  children: React.ReactNode;
  color: TodoGroupColorName | null;
  countLabel: string;
  isCollapsed: boolean;
  label: string;
  onToggle: () => void;
}

export interface TodoGroupColorSwatchProps {
  colorName: TodoGroupColorName;
  isActive: boolean;
  onSelect: (colorName: TodoGroupColorName) => void;
}

export interface DeleteTodoGroupButtonProps {
  groupName: string;
  onDelete: () => void;
  quickDelete: boolean;
}
