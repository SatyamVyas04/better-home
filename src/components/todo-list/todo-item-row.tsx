import {
  IconGripVertical,
  IconStar,
  IconStarFilled,
  IconTrash,
} from "@tabler/icons-react";
import { AnimatePresence, m, Reorder } from "motion/react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getGroupColorVar } from "@/lib/todo-group-utils";
import { cn } from "@/lib/utils";
import type { TodoItemRowProps } from "@/types/todo";

export function TodoItemRow({
  canReorder,
  editTodoText,
  editingTodoId,
  holdingDelete,
  onDeleteMouseDown,
  onDeleteMouseUp,
  onDeleteQuick,
  onEditBlur,
  onEditKeyDown,
  onSetEditTodoText,
  onSetEditingTodoId,
  onSetTextareaRef,
  onToggleImportant,
  onToggleTodo,
  quickDelete = false,
  todo,
  todoGroup,
}: TodoItemRowProps) {
  const todoGroupColor = todoGroup
    ? getGroupColorVar(todoGroup.color)
    : undefined;

  const isHoldingDelete = holdingDelete === todo.id;
  const isEditing = editingTodoId === todo.id;

  return (
    <Reorder.Item
      animate={{
        filter: "blur(0px)",
        opacity: 1,
        y: 0,
        scale: 1,
      }}
      className="relative"
      data-menu-target={todo.id}
      dragListener={canReorder}
      exit={{
        filter: "blur(4px)",
        opacity: 0,
        y: 10,
        scale: 0.95,
      }}
      initial={{
        filter: "blur(4px)",
        opacity: 0,
        y: 10,
        scale: 0.95,
      }}
      transition={{
        duration: 0.3,
        ease: "easeOut",
      }}
      value={todo}
    >
      <div
        className={cn(
          "group mr-px flex items-center gap-1 rounded-md border border-border/50 px-1.5 py-1 transition-[background-color,border-color] hover:bg-accent/30 has-[:focus-visible]:bg-accent/30",
          isEditing && "bg-accent/30"
        )}
      >
        <div
          className={
            canReorder
              ? "cursor-grab active:cursor-grabbing"
              : "cursor-not-allowed opacity-50"
          }
        >
          <IconGripVertical className="size-3.5 text-muted-foreground" />
        </div>
        <Checkbox
          checked={todo.completed}
          className="size-3.5 rounded-sm shrink-0 after:-left-1 after:-right-4 after:-top-2 after:-bottom-2"
          id={todo.id}
          onCheckedChange={() => onToggleTodo(todo.id)}
        />
        <div className="ml-0.5 flex w-full -translate-y-px items-center justify-center">
          <Textarea
            className={cn(
              "mt-0.75 min-h-5 w-full wrap-anywhere rounded-sm border-0 not-active:bg-transparent! px-1 py-px text-xs leading-3.5 tracking-tight",
              isEditing
                ? "resize-y overflow-auto"
                : "resize-none overflow-hidden",
              todo.completed && "text-muted-foreground line-through"
            )}
            onBlur={(event) => onEditBlur(event, todo.id)}
            onChange={(event) => {
              if (!isEditing) onSetEditingTodoId(todo.id);
              onSetEditTodoText(event.target.value);
            }}
            onFocus={() => {
              if (isEditing) return;
              onSetEditingTodoId(todo.id);
              onSetEditTodoText(todo.text);
            }}
            onKeyDown={onEditKeyDown}
            onPointerDown={(event) => event.stopPropagation()}
            ref={(node) => onSetTextareaRef(todo.id, node)}
            rows={1}
            value={isEditing ? editTodoText : todo.text}
          />
        </div>
        <div className="group/actions ml-auto flex items-center gap-1 pl-1">
          <AnimatePresence mode="wait">
            {todo.important ? (
              <m.button
                animate={{ filter: "blur(0px)", opacity: 1, scale: 1 }}
                aria-label="Unmark important"
                className="relative -my-0.75 flex size-6 translate-x-6 transform items-center justify-center rounded-sm transition-transform group-has-focus-visible/actions:translate-x-0 group-hover:translate-x-0 group-active:translate-x-0 focus-visible:translate-x-0 hover:bg-accent/50"
                exit={{ filter: "blur(4px)", opacity: 0, scale: 0.8 }}
                initial={{ filter: "blur(4px)", opacity: 0, scale: 0.8 }}
                key="star-filled"
                onClick={() => onToggleImportant(todo.id)}
                transition={{ duration: 0.2, ease: "easeOut" }}
                type="button"
              >
                <IconStarFilled className="size-3.5 text-yellow-500" />
              </m.button>
            ) : (
              <Button
                aria-label="Mark important"
                className="relative -my-0.75 size-6 translate-x-6 transform opacity-0 transition-all group-has-focus-visible/actions:translate-x-0 group-has-focus-visible/actions:opacity-100 group-hover:translate-x-0 group-hover:opacity-100 group-active:translate-x-0 group-active:opacity-100 focus-visible:translate-x-0 focus-visible:opacity-100"
                onClick={() => onToggleImportant(todo.id)}
                size="icon-sm"
                variant="ghost"
              >
                <IconStar className="size-3.5 text-muted-foreground transition-colors hover:text-yellow-500" />
              </Button>
            )}
          </AnimatePresence>

          <Tooltip delayDuration={500}>
            <TooltipTrigger asChild>
              <Button
                className="relative -my-0.75 size-6 translate-x-6 transform overflow-clip opacity-0 transition-all group-has-focus-visible/actions:translate-x-0 group-has-focus-visible/actions:opacity-100 group-hover:translate-x-0 group-hover:opacity-100 group-active:translate-x-0 group-active:opacity-100 focus-visible:translate-x-0 focus-visible:opacity-100"
                onClick={() => onDeleteQuick(todo.id)}
                onMouseDown={() => onDeleteMouseDown(todo.id)}
                onMouseLeave={onDeleteMouseUp}
                onMouseUp={onDeleteMouseUp}
                onTouchEnd={onDeleteMouseUp}
                onTouchStart={() => onDeleteMouseDown(todo.id)}
                size="icon-sm"
                variant="ghost"
              >
                {!quickDelete && (
                  <div
                    aria-hidden="true"
                    className={cn(
                      "absolute bottom-0 left-0 flex h-full w-full items-center justify-center bg-destructive text-destructive-foreground transition-[clip-path]",
                      isHoldingDelete
                        ? "duration-1500 ease-linear [clip-path:inset(0px_0px_0px_0px)]"
                        : "duration-200 ease-out [clip-path:inset(100%_0px_0px_0px)]"
                    )}
                  >
                    <IconTrash className="size-3.5" />
                  </div>
                )}
                <IconTrash className="size-3.5 text-destructive" />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="text-xs" side="top">
              <p className="lowercase">
                {quickDelete ? "delete task" : "hold to delete"}
              </p>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
      <AnimatePresence mode="wait">
        {todoGroup && todoGroupColor && (
          <m.div
            animate={{
              filter: "blur(0px)",
              opacity: 1,
              scale: 1,
            }}
            className="absolute top-0 right-0 bottom-0 w-3 rounded-md"
            exit={{
              filter: "blur(4px)",
              opacity: 0,
              scale: 0.8,
            }}
            initial={{
              filter: "blur(4px)",
              opacity: 0,
              scale: 0.8,
            }}
            key="group"
            style={{
              background:
                "linear-gradient(to right, transparent 40%, " +
                todoGroupColor +
                ")",
            }}
            transition={{
              duration: 0.2,
              ease: "easeOut",
            }}
          >
            <Tooltip delayDuration={200}>
              <TooltipTrigger asChild>
                <div className="h-full w-full" />
              </TooltipTrigger>
              <TooltipContent
                className="p-1 pl-2 text-[10px] lowercase"
                side="right"
              >
                <p>{todoGroup.name}</p>
              </TooltipContent>
            </Tooltip>
          </m.div>
        )}
      </AnimatePresence>
    </Reorder.Item>
  );
}
