import type React from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useTodoGroups } from "@/hooks/use-todo-groups";
import { runTrackedUserAction } from "@/lib/session-history";
import { sortGroupsByUsage } from "@/lib/todo-group-utils";
import {
  applyFilters,
  applyFiltersAndSorting,
  createTodoSections,
  DELETE_HOLD_DURATION,
  mergeReorderedSectionWithHidden,
  mergeReorderedWithHidden,
} from "@/lib/todo-utils";
import type {
  SortMode,
  Todo,
  TodoFilters,
  TodoGroupColorName,
} from "@/types/todo";

export function useTodoListController() {
  const [todos, setTodos] = useLocalStorage<Todo[]>("better-home-todos", [
    {
      id: "default-todo",
      text: "Add your first task and press Enter",
      completed: false,
      important: false,
      groupId: null,
      createdAt: Date.now(),
    },
  ]);
  const {
    ensureGroup,
    groups: todoGroups,
    groupsById: todoGroupsById,
    removeGroup,
  } = useTodoGroups();
  const [newTodo, setNewTodo] = useState("");
  const [sortMode, setSortMode] = useLocalStorage<SortMode>(
    "better-home-todo-sort",
    "manual"
  );
  const [filters, setFilters] = useLocalStorage<TodoFilters>(
    "better-home-todo-filters",
    {
      hideCompleted: false,
      importantOnly: false,
    }
  );
  const [groupByEnabled, setGroupByEnabled] = useLocalStorage<boolean>(
    "better-home-todo-group-by",
    false
  );
  const [quickDelete, setQuickDelete] = useLocalStorage<boolean>(
    "better-home-todo-quick-delete",
    false
  );
  const [collapsedSections, setCollapsedSections] = useLocalStorage<
    Record<string, boolean>
  >("better-home-todo-collapsed-sections", {});
  const [editingTodoId, setEditingTodoId] = useState<string | null>(null);
  const [editTodoText, setEditTodoText] = useState("");
  const [holdingDelete, setHoldingDelete] = useState<string | null>(null);
  const holdTimeoutRef = useRef<number | null>(null);
  const textareaRefs = useRef<Map<string, HTMLTextAreaElement>>(new Map());

  const runTodoAction = <T>(label: string, action: () => T): T =>
    runTrackedUserAction(label, action);

  useEffect(
    () => () => {
      if (holdTimeoutRef.current) {
        clearTimeout(holdTimeoutRef.current);
      }
    },
    []
  );

  const syncTextareaHeight = (textarea: HTMLTextAreaElement) => {
    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight}px`;
  };

  const setTextareaRef = (todoId: string, node: HTMLTextAreaElement | null) => {
    if (!node) {
      textareaRefs.current.delete(todoId);
      return;
    }

    textareaRefs.current.set(todoId, node);
    syncTextareaHeight(node);
  };

  useLayoutEffect(() => {
    for (const textarea of textareaRefs.current.values()) {
      syncTextareaHeight(textarea);
    }
  });

  const assignTodoGroup = (todoId: string, groupId: string | null) => {
    runTodoAction("assign task group", () => {
      setTodos((prev) =>
        prev.map((todo) => (todo.id === todoId ? { ...todo, groupId } : todo))
      );
    });
  };

  const blurActiveElement = () => {
    const activeElement = document.activeElement;
    if (activeElement instanceof HTMLElement) {
      activeElement.blur();
    }
  };

  const cancelEditingTodo = () => {
    setEditingTodoId(null);
    setEditTodoText("");
  };

  const prepareTodoMenu = () => {
    blurActiveElement();
    cancelEditingTodo();
  };

  const deleteGroup = (groupId: string) => {
    runTodoAction("delete todo group", () => {
      removeGroup(groupId);
      setTodos((prev) =>
        prev.map((todo) =>
          todo.groupId === groupId ? { ...todo, groupId: null } : todo
        )
      );
    });
  };

  const createGroupForTodo = (
    todoId: string,
    name: string,
    color: TodoGroupColorName
  ) => {
    runTodoAction("create todo group", () => {
      assignTodoGroup(todoId, ensureGroup(name, color));
    });
  };

  const addTodo = () => {
    const trimmedText = newTodo.trim();
    if (!trimmedText) {
      return;
    }

    const todo: Todo = {
      id: crypto.randomUUID(),
      text: trimmedText,
      completed: false,
      important: false,
      groupId: null,
      createdAt: Date.now(),
    };

    runTodoAction("add task", () => {
      setTodos((prev) => [todo, ...prev]);
    });
    setNewTodo("");
  };

  const toggleTodo = (id: string) => {
    runTodoAction("toggle task", () => {
      setTodos((prev) =>
        prev.map((todo) =>
          todo.id === id ? { ...todo, completed: !todo.completed } : todo
        )
      );
    });
  };

  const toggleImportant = (id: string) => {
    runTodoAction("toggle task importance", () => {
      setTodos((prev) =>
        prev.map((todo) =>
          todo.id === id ? { ...todo, important: !todo.important } : todo
        )
      );
    });
  };

  const deleteTodo = (id: string) => {
    runTodoAction("delete task", () => {
      setTodos((prev) => prev.filter((todo) => todo.id !== id));
    });

    if (editingTodoId === id) {
      setEditingTodoId(null);
      setEditTodoText("");
    }

    setHoldingDelete(null);
    if (holdTimeoutRef.current) {
      clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }
  };

  const saveEditingTodo = (id: string) => {
    if (editingTodoId !== id) {
      return;
    }

    const trimmedText = editTodoText.trim();
    if (!trimmedText) {
      cancelEditingTodo();
      return;
    }

    runTodoAction("edit task text", () => {
      setTodos((prev) =>
        prev.map((todo) =>
          todo.id === id ? { ...todo, text: trimmedText } : todo
        )
      );
    });

    cancelEditingTodo();
  };

  const handleDeleteMouseDown = (id: string) => {
    setHoldingDelete(id);
    holdTimeoutRef.current = window.setTimeout(() => {
      deleteTodo(id);
    }, DELETE_HOLD_DURATION);
  };

  const handleDeleteMouseUp = () => {
    setHoldingDelete(null);
    if (holdTimeoutRef.current) {
      clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }
  };

  const handleDeletePressStart = (id: string) => {
    if (!quickDelete) handleDeleteMouseDown(id);
  };

  const handleDeleteActivate = (id: string) => {
    if (quickDelete) deleteTodo(id);
  };

  const handleReorder = (reorderedTodos: Todo[]) => {
    runTodoAction("reorder tasks", () => {
      setSortMode("manual");

      const hasActiveFilters = filters.hideCompleted || filters.importantOnly;
      if (!hasActiveFilters) {
        setTodos(reorderedTodos);
        return;
      }

      setTodos((prev) =>
        mergeReorderedWithHidden(reorderedTodos, prev, filters)
      );
    });
  };

  const handleGroupedReorder = (sectionId: string, reorderedTodos: Todo[]) => {
    runTodoAction("reorder grouped tasks", () => {
      setSortMode("manual");
      setTodos((prev) =>
        mergeReorderedSectionWithHidden(
          reorderedTodos,
          prev,
          filters,
          todoGroupsById,
          sectionId
        )
      );
    });
  };

  const toggleSectionCollapsed = (sectionId: string) => {
    runTodoAction("toggle collapsed task section", () => {
      setCollapsedSections((prev) => ({
        ...prev,
        [sectionId]: !(prev[sectionId] ?? false),
      }));
    });
  };

  const updateSortMode = (nextSortMode: SortMode) => {
    runTodoAction("change todo sort", () => {
      setSortMode(nextSortMode);
    });
  };

  const updateFilters = (
    value: TodoFilters | ((previousFilters: TodoFilters) => TodoFilters)
  ) => {
    runTodoAction("change todo filters", () => {
      setFilters(value);
    });
  };

  const updateGroupByEnabled = (enabled: boolean) => {
    runTodoAction("toggle todo grouping", () => {
      setGroupByEnabled(enabled);
    });
  };

  const handleNewTodoKeyDown = (
    event: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (
      event.key !== "Enter" ||
      event.shiftKey ||
      event.nativeEvent.isComposing
    ) {
      return;
    }

    event.preventDefault();
    addTodo();
  };

  const handleEditKeyDown = (
    event: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      event.currentTarget.blur();
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      cancelEditingTodo();
      event.currentTarget.blur();
      return;
    }

    if (event.key === " ") {
      event.stopPropagation();
    }
  };

  const handleEditBlur = (
    event: React.FocusEvent<HTMLTextAreaElement>,
    todoId: string
  ) => {
    syncTextareaHeight(event.currentTarget);
    saveEditingTodo(todoId);
  };

  const filteredTodos = useMemo(
    () => applyFilters(todos, filters),
    [filters, todos]
  );

  const displayedTodos = useMemo(
    () => applyFiltersAndSorting(todos, filters, sortMode),
    [filters, sortMode, todos]
  );

  const groupedSections = useMemo(
    () => createTodoSections(filteredTodos, sortMode, todoGroupsById),
    [filteredTodos, sortMode, todoGroupsById]
  );

  const groupsForContextMenu = useMemo(
    () => sortGroupsByUsage(todoGroups, todos),
    [todoGroups, todos]
  );

  const completedCount = todos.filter((todo) => todo.completed).length;
  const totalCount = todos.length;
  const canReorder = sortMode === "manual";
  const hasActiveFilters = filters.hideCompleted || filters.importantOnly;

  return {
    addTodo,
    assignTodoGroup,
    canReorder,
    collapsedSections,
    completedCount,
    createGroupForTodo,
    deleteGroup,
    displayedTodos,
    editTodoText,
    editingTodoId,
    filters,
    groupByEnabled,
    groupedSections,
    groupsForContextMenu,
    handleDeleteActivate,
    handleDeleteMouseUp,
    handleDeletePressStart,
    handleEditBlur,
    handleEditKeyDown,
    handleGroupedReorder,
    handleNewTodoKeyDown,
    handleReorder,
    hasActiveFilters,
    holdingDelete,
    newTodo,
    prepareTodoMenu,
    quickDelete,
    setEditTodoText,
    setEditingTodoId,
    setFilters: updateFilters,
    setGroupByEnabled: updateGroupByEnabled,
    setNewTodo,
    setQuickDelete,
    setSortMode: updateSortMode,
    setTextareaRef,
    sortMode,
    todoGroupsById,
    todos,
    toggleImportant,
    toggleSectionCollapsed,
    toggleTodo,
    totalCount,
  };
}
