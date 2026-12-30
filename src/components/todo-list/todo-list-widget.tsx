import {
  IconArrowDown,
  IconArrowUp,
  IconCheck,
  IconEyeOff,
  IconHandMove,
  IconPlus,
  IconStar,
  IconTrash,
  IconUsersGroup,
} from "@tabler/icons-react";
import { AnimatePresence, m, Reorder } from "motion/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/todo-scroll-area";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useContextMenuTarget } from "@/hooks/use-context-menu-target";
import type { SortMode, Todo, TodoListProps } from "@/types/todo";
import { TodoGroupPicker } from "./todo-group-picker";
import { TodoGroupSection } from "./todo-group-section";
import { TodoItemRow } from "./todo-item-row";
import { useTodoListController } from "./use-todo-list-controller";

export function TodoList({ fullSize = false }: TodoListProps) {
  const {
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
    prepareTodoMenu,
    hasActiveFilters,
    holdingDelete,
    newTodo,
    quickDelete,
    setEditTodoText,
    setEditingTodoId,
    setFilters,
    setGroupByEnabled,
    setNewTodo,
    setQuickDelete,
    setSortMode,
    setTextareaRef,
    sortMode,
    todoGroupsById,
    todos,
    toggleImportant,
    toggleSectionCollapsed,
    toggleTodo,
    totalCount,
  } = useTodoListController();
  const { targetId, triggerProps } = useContextMenuTarget();
  const menuTodo = todos.find((todo) => todo.id === targetId);

  const renderTodoItem = (todo: Todo) => (
    <TodoItemRow
      canReorder={canReorder}
      editingTodoId={editingTodoId}
      editTodoText={editTodoText}
      holdingDelete={holdingDelete}
      key={todo.id}
      onDeleteMouseDown={handleDeletePressStart}
      onDeleteMouseUp={handleDeleteMouseUp}
      onDeleteQuick={handleDeleteActivate}
      onEditBlur={handleEditBlur}
      onEditKeyDown={handleEditKeyDown}
      onSetEditingTodoId={setEditingTodoId}
      onSetEditTodoText={setEditTodoText}
      onSetTextareaRef={setTextareaRef}
      onToggleImportant={toggleImportant}
      onToggleTodo={toggleTodo}
      quickDelete={quickDelete}
      todo={todo}
      todoGroup={todo.groupId ? todoGroupsById.get(todo.groupId) : undefined}
    />
  );

  return (
    <TooltipProvider>
      <ContextMenu
        onOpenChange={(isOpen) => {
          if (isOpen) {
            prepareTodoMenu();
          }
        }}
      >
        <ContextMenuTrigger asChild>
          <Card
            className={`flex min-h-0 flex-1 flex-col gap-0 border-border/50 py-2 ${
              fullSize ? "w-full" : "max-h-48 w-full lg:max-h-none lg:w-71"
            }`}
            {...triggerProps}
          >
            <CardHeader className="px-3 pb-1">
              <div className="flex flex-row items-center justify-between gap-2">
                <CardTitle className="font-medium text-xs lowercase">
                  tasks
                </CardTitle>
                {totalCount > 0 && (
                  <span className="font-normal text-muted-foreground text-xs">
                    {completedCount}/{totalCount}
                  </span>
                )}
              </div>
            </CardHeader>
            <CardContent className="flex min-h-0 flex-1 flex-col gap-1.5 px-3">
              <div className="flex gap-1">
                <Textarea
                  className="max-h-18 min-h-6 flex-1 py-1.25 text-xs"
                  onChange={(event) => setNewTodo(event.target.value)}
                  onKeyDown={handleNewTodoKeyDown}
                  placeholder="add a task..."
                  rows={1}
                  value={newTodo}
                />
                <Button
                  aria-label="Enter to add task"
                  className="h-full w-8"
                  disabled={!newTodo.trim()}
                  onClick={addTodo}
                  size="icon"
                >
                  <IconPlus className="size-4" />
                  <span className="sr-only">Add task</span>
                </Button>
              </div>

              <ScrollArea className="min-h-0 flex-1" maskHeight={40}>
                <div className="flex min-h-full flex-col space-y-0.5 pr-0">
                  {groupByEnabled ? (
                    <>
                      {groupedSections.length === 0 && (
                        <div className="flex flex-1 items-center justify-center py-8">
                          <p className="text-muted-foreground text-xs lowercase">
                            {hasActiveFilters
                              ? "no matching tasks — clear filters from the menu above"
                              : "no tasks yet — type above and press enter"}
                          </p>
                        </div>
                      )}
                      {groupedSections.map((section) => (
                        <TodoGroupSection
                          color={section.color}
                          countLabel={`${section.items.filter((todo) => todo.completed).length}/${section.items.length}`}
                          isCollapsed={collapsedSections[section.id] ?? false}
                          key={section.id}
                          label={section.label}
                          onToggle={() => toggleSectionCollapsed(section.id)}
                        >
                          <Reorder.Group
                            as="div"
                            axis="y"
                            className="flex flex-col gap-px p-px"
                            onReorder={(reordered: Todo[]) =>
                              handleGroupedReorder(section.id, reordered)
                            }
                            values={section.items}
                          >
                            <AnimatePresence mode="popLayout">
                              {section.items.map(renderTodoItem)}
                            </AnimatePresence>
                          </Reorder.Group>
                        </TodoGroupSection>
                      ))}
                    </>
                  ) : (
                    <Reorder.Group
                      as="div"
                      axis="y"
                      className="flex flex-col gap-px"
                      onReorder={handleReorder}
                      values={displayedTodos}
                    >
                      <AnimatePresence mode="popLayout">
                        {displayedTodos.map(renderTodoItem)}
                        {displayedTodos.length === 0 && (
                          <m.div
                            animate={{ opacity: 1 }}
                            className="flex flex-1 items-center justify-center py-8"
                            exit={{ opacity: 0 }}
                            initial={{ opacity: 0 }}
                            key="empty-message"
                            transition={{ duration: 0.3 }}
                          >
                            <p className="text-muted-foreground text-xs lowercase">
                              {hasActiveFilters
                                ? "no matching tasks — clear filters from the menu above"
                                : "no tasks yet — type above and press enter"}
                            </p>
                          </m.div>
                        )}
                      </AnimatePresence>
                    </Reorder.Group>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </ContextMenuTrigger>
        {menuTodo ? (
          <ContextMenuContent
            className="w-60 bg-card/50 backdrop-blur-lg"
            onCloseAutoFocus={(event) => {
              event.preventDefault();
            }}
          >
            <TodoGroupPicker
              groups={groupsForContextMenu}
              key={menuTodo.id}
              onAssign={(groupId) => assignTodoGroup(menuTodo.id, groupId)}
              onCreate={(name, color) =>
                createGroupForTodo(menuTodo.id, name, color)
              }
              onDelete={deleteGroup}
              quickDelete={quickDelete}
              selectedGroupId={
                menuTodo.groupId && todoGroupsById.has(menuTodo.groupId)
                  ? menuTodo.groupId
                  : null
              }
            />
            <ContextMenuSeparator className="h-px" />
            <ContextMenuItem className="text-xs lowercase" disabled>
              actions
            </ContextMenuItem>
            <ContextMenuItem onClick={() => toggleTodo(menuTodo.id)}>
              <IconCheck className="mr-2 size-3.5" />
              <span className="text-xs lowercase">
                {menuTodo.completed ? "mark incomplete" : "mark complete"}
              </span>
            </ContextMenuItem>
          </ContextMenuContent>
        ) : (
          <ContextMenuContent className="w-48 bg-card/50 backdrop-blur-lg">
            <ContextMenuRadioGroup
              onValueChange={(value) => setSortMode(value as SortMode)}
              value={sortMode}
            >
              <ContextMenuItem className="text-xs lowercase" disabled>
                sorting
              </ContextMenuItem>
              <ContextMenuRadioItem
                className="text-xs lowercase"
                value="oldest"
              >
                <IconArrowDown className="size-3.5" />
                oldest first
              </ContextMenuRadioItem>
              <ContextMenuRadioItem
                className="text-xs lowercase"
                value="newest"
              >
                <IconArrowUp className="size-3.5" />
                newest first
              </ContextMenuRadioItem>
              <ContextMenuRadioItem
                className="text-xs lowercase"
                value="manual"
              >
                <IconHandMove className="size-3.5" />
                manual order
              </ContextMenuRadioItem>
            </ContextMenuRadioGroup>
            <ContextMenuSeparator />
            <ContextMenuItem className="text-xs lowercase" disabled>
              grouping
            </ContextMenuItem>
            <ContextMenuCheckboxItem
              checked={groupByEnabled}
              className="text-xs lowercase"
              onCheckedChange={(checked) => setGroupByEnabled(checked === true)}
            >
              <IconUsersGroup className="size-3.5" />
              group by group
            </ContextMenuCheckboxItem>
            <ContextMenuSeparator />
            <ContextMenuItem className="text-xs lowercase" disabled>
              filters
            </ContextMenuItem>
            <ContextMenuCheckboxItem
              checked={filters.hideCompleted}
              className="text-xs lowercase"
              onCheckedChange={(checked) =>
                setFilters((prev) => ({
                  ...prev,
                  hideCompleted: Boolean(checked),
                }))
              }
            >
              <IconEyeOff className="size-3.5" />
              hide completed
            </ContextMenuCheckboxItem>
            <ContextMenuCheckboxItem
              checked={filters.importantOnly}
              className="text-xs lowercase"
              onCheckedChange={(checked) =>
                setFilters((prev) => ({
                  ...prev,
                  importantOnly: Boolean(checked),
                }))
              }
            >
              <IconStar className="size-3.5" />
              important only
            </ContextMenuCheckboxItem>
            <ContextMenuSeparator />
            <ContextMenuItem className="text-xs lowercase" disabled>
              preferences
            </ContextMenuItem>
            <ContextMenuCheckboxItem
              checked={quickDelete}
              className="text-xs lowercase"
              onCheckedChange={(checked) => setQuickDelete(Boolean(checked))}
            >
              <IconTrash className="size-3.5" />
              quick delete
            </ContextMenuCheckboxItem>
          </ContextMenuContent>
        )}
      </ContextMenu>
    </TooltipProvider>
  );
}
