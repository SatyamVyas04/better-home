import { IconCheck, IconPlus, IconTrash } from "@tabler/icons-react";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ContextMenuItem } from "@/components/ui/context-menu";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getColorDisplayName, getGroupColorVar } from "@/lib/todo-group-utils";
import { DELETE_HOLD_DURATION } from "@/lib/todo-utils";
import { cn } from "@/lib/utils";
import {
  type DeleteTodoGroupButtonProps,
  TODO_GROUP_COLOR_NAMES,
  type TodoGroupColorName,
  type TodoGroupColorSwatchProps,
  type TodoGroupPickerProps,
} from "@/types/todo";

const DEFAULT_GROUP_COLOR: TodoGroupColorName = "blue";

export function TodoGroupPicker({
  groups,
  onAssign,
  onCreate,
  onDelete,
  quickDelete,
  selectedGroupId,
}: TodoGroupPickerProps) {
  const [draftName, setDraftName] = useState("");
  const [draftColor, setDraftColor] = useState(DEFAULT_GROUP_COLOR);

  const createGroup = () => {
    const name = draftName.trim();
    if (!name) {
      return;
    }

    onCreate(name, draftColor);
    setDraftName("");
    setDraftColor(DEFAULT_GROUP_COLOR);
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  };

  const handleDraftKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    event.stopPropagation();

    if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      createGroup();
    }
  };

  return (
    <>
      <ContextMenuItem className="text-xs lowercase" disabled>
        group settings
      </ContextMenuItem>
      <div className="space-y-1.5 px-1 pb-1">
        <div className="flex gap-1">
          <Input
            aria-label="New group name"
            className="h-7 flex-1 text-xs"
            onChange={(event) => setDraftName(event.target.value)}
            onKeyDown={handleDraftKeyDown}
            onPointerDown={(event) => event.stopPropagation()}
            placeholder="new group name"
            value={draftName}
          />
          <Button
            aria-label="Create group"
            className="h-7 w-7"
            disabled={!draftName.trim()}
            onClick={createGroup}
            onMouseDown={(event) => event.preventDefault()}
            size="icon"
            type="button"
          >
            <IconPlus className="size-3.5" />
          </Button>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 px-2 py-1">
          {TODO_GROUP_COLOR_NAMES.map((colorName) => (
            <ColorSwatch
              colorName={colorName}
              isActive={draftColor === colorName}
              key={colorName}
              onSelect={setDraftColor}
            />
          ))}
        </div>
        <div className="mt-1 max-h-36 overflow-y-auto rounded-md border border-border/60 p-1">
          <div className="flex items-center gap-1 rounded-sm p-0.5">
            <ContextMenuItem
              className="h-6 flex-1 gap-2 px-2 text-xs lowercase"
              onSelect={() => onAssign(null)}
            >
              <span
                aria-hidden="true"
                className="size-2.5 rounded-full bg-muted-foreground/35"
              />
              <span>no group</span>
              {!selectedGroupId && <IconCheck className="ml-auto size-3.5" />}
            </ContextMenuItem>
          </div>
          {groups.map((group) => (
            <div
              className="flex items-center gap-1 rounded-sm p-0.5"
              key={group.id}
            >
              <ContextMenuItem
                className="h-6 min-w-0 flex-1 gap-2 px-2 text-xs"
                onSelect={() => onAssign(group.id)}
              >
                <span
                  aria-hidden="true"
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: getGroupColorVar(group.color) }}
                />
                <span className="min-w-0 flex-1 truncate">{group.name}</span>
                <span className="ml-1 inline-flex size-3.5 shrink-0 items-center justify-center">
                  {selectedGroupId === group.id ? (
                    <IconCheck className="size-3.5" />
                  ) : null}
                </span>
              </ContextMenuItem>
              <DeleteGroupButton
                groupName={group.name}
                onDelete={() => onDelete(group.id)}
                quickDelete={quickDelete}
              />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function ColorSwatch({
  colorName,
  isActive,
  onSelect,
}: TodoGroupColorSwatchProps) {
  const colorVar = getGroupColorVar(colorName);

  return (
    <button
      aria-label={`select ${getColorDisplayName(colorName)} group color`}
      aria-pressed={isActive}
      className={cn(
        "flex size-6 items-center justify-center rounded-full transition-all duration-300 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        isActive && "scale-110"
      )}
      onClick={() => onSelect(colorName)}
      onMouseDown={(event) => {
        event.preventDefault();
        event.stopPropagation();
      }}
      style={{
        backgroundColor: colorVar,
        boxShadow: isActive
          ? `0 0 0 2px var(--background), 0 0 0 4px ${colorVar}`
          : undefined,
      }}
      type="button"
    >
      {isActive && (
        <IconCheck className="size-3 text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]" />
      )}
    </button>
  );
}

function DeleteGroupButton({
  groupName,
  onDelete,
  quickDelete,
}: DeleteTodoGroupButtonProps) {
  const [isHolding, setIsHolding] = useState(false);
  const holdTimeoutRef = useRef<number | null>(null);

  const cancelHold = () => {
    setIsHolding(false);
    if (holdTimeoutRef.current !== null) {
      window.clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }
  };

  useEffect(
    () => () => {
      if (holdTimeoutRef.current !== null) {
        window.clearTimeout(holdTimeoutRef.current);
      }
    },
    []
  );

  const startHold = () => {
    setIsHolding(true);
    holdTimeoutRef.current = window.setTimeout(onDelete, DELETE_HOLD_DURATION);
  };

  return (
    <TooltipProvider>
      <Tooltip delayDuration={500}>
        <TooltipTrigger asChild>
          <button
            aria-label={`Delete group ${groupName}`}
            className="relative inline-flex size-7 shrink-0 items-center justify-center overflow-clip rounded-sm hover:bg-destructive/10"
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              if (quickDelete) {
                onDelete();
              }
            }}
            onPointerCancel={cancelHold}
            onPointerDown={(event) => {
              event.preventDefault();
              event.stopPropagation();
              if (!quickDelete) {
                startHold();
              }
            }}
            onPointerLeave={cancelHold}
            onPointerUp={(event) => {
              event.preventDefault();
              event.stopPropagation();
              cancelHold();
            }}
            type="button"
          >
            {!quickDelete && (
              <div
                aria-hidden="true"
                className={cn(
                  "absolute bottom-0 left-0 flex h-full w-full items-center justify-center bg-destructive text-destructive-foreground transition-[clip-path]",
                  isHolding
                    ? "duration-1500 ease-linear [clip-path:inset(0px_0px_0px_0px)]"
                    : "duration-200 ease-out [clip-path:inset(100%_0px_0px_0px)]"
                )}
              >
                <IconTrash className="size-3.5" />
              </div>
            )}
            <IconTrash className="size-3.5 text-destructive" />
          </button>
        </TooltipTrigger>
        <TooltipContent className="text-xs" side="right">
          <p className="lowercase">
            {quickDelete ? "delete" : "hold to delete"}
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
