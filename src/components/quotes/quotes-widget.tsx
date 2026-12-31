import { IconBlockquote } from "@tabler/icons-react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import {
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { quotesDefault } from "@/constants/quotes-default";
import type { QuoteEntry, ResolvedQuoteEntry } from "@/types/quotes";

const SESSION_QUOTE_STORAGE_KEY = "better-home-footer-session-quote";
const LAST_QUOTE_STORAGE_KEY = "better-home-footer-last-quote";
const QUOTE_HISTORY_STORAGE_KEY = "better-home-footer-quote-history";
const QUOTE_NEAR_SIXTY_MAX_CHARACTERS = 70;
const QUOTE_MEDIUM_MAX_CHARACTERS = 120;
const QUOTE_NEAR_SIXTY_ROTATION_INTERVAL_MS = 6000;
const QUOTE_MEDIUM_ROTATION_INTERVAL_MS = 8000;
const QUOTE_LONG_ROTATION_INTERVAL_MS = 10_000;
const QUOTE_COPY_FEEDBACK_MS = 1600;
const TOKEN_SPLIT_REGEX = /([,.!?:;()[\]"'—–-]+|\s+)/;
const WHITESPACE_TOKEN_REGEX = /^\s+$/;
const STRONG_EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];
const TODO_HIGHLIGHT_COLOR_VARS = [
  "--todo-group-pink",
  "--todo-group-cyan",
  "--todo-group-blue",
  "--todo-group-purple",
  "--todo-group-green",
  "--todo-group-orange",
] as const;

const POSITIVE_WORDS = new Set([
  "accept",
  "accomplish",
  "achievement",
  "achieve",
  "action",
  "adapt",
  "align",
  "appreciate",
  "aspire",
  "authentic",
  "balance",
  "become",
  "believe",
  "benefit",
  "better",
  "blessing",
  "bold",
  "brave",
  "bright",
  "build",
  "calm",
  "care",
  "celebrate",
  "centered",
  "change",
  "clarity",
  "compassion",
  "confident",
  "confidence",
  "conquer",
  "consistency",
  "courage",
  "create",
  "dedication",
  "delight",
  "devotion",
  "discipline",
  "discover",
  "dream",
  "drive",
  "effort",
  "elevate",
  "embrace",
  "empathy",
  "empower",
  "encourage",
  "endurance",
  "energy",
  "enjoy",
  "excel",
  "faith",
  "flourish",
  "flow",
  "focus",
  "forgive",
  "freedom",
  "friendship",
  "future",
  "gentle",
  "give",
  "glory",
  "good",
  "goodness",
  "grace",
  "gratitude",
  "grounded",
  "grow",
  "growth",
  "guidance",
  "happiness",
  "harmony",
  "heal",
  "heart",
  "help",
  "hope",
  "honor",
  "humble",
  "imagine",
  "important",
  "improve",
  "inspire",
  "integrity",
  "intent",
  "joy",
  "kind",
  "kindness",
  "learn",
  "light",
  "love",
  "live",
  "mastery",
  "meaning",
  "meditate",
  "meditation",
  "mindful",
  "motivate",
  "optimism",
  "opportunity",
  "patience",
  "peace",
  "perfect",
  "persist",
  "possibility",
  "power",
  "practice",
  "presence",
  "progress",
  "purpose",
  "reflect",
  "refresh",
  "renew",
  "resilient",
  "resolve",
  "respect",
  "rise",
  "service",
  "shine",
  "simplicity",
  "smile",
  "spark",
  "stability",
  "steady",
  "strength",
  "success",
  "support",
  "thrive",
  "transform",
  "triumph",
  "truth",
  "uplift",
  "victory",
  "vitality",
  "wellbeing",
  "wisdom",
  "wonder",
  "worthy",
  "work",
]);

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    }
    textarea.remove();
    return copied;
  }
}

function trimQuoteText(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function normalizeHighlightToken(word: string): string {
  return word.toLowerCase().replace(/(^[^a-z0-9]+)|([^a-z0-9]+$)/g, "");
}

function normalizeHighlightKeywords(
  highlightKeywords: unknown
): string[] | undefined {
  if (!Array.isArray(highlightKeywords)) {
    return;
  }

  const normalizedKeywordSet = new Set<string>();
  for (const highlightKeyword of highlightKeywords) {
    if (typeof highlightKeyword !== "string") {
      continue;
    }

    const normalizedKeyword = normalizeHighlightToken(highlightKeyword);
    if (!normalizedKeyword) {
      continue;
    }

    normalizedKeywordSet.add(normalizedKeyword);
  }

  return normalizedKeywordSet.size > 0
    ? Array.from(normalizedKeywordSet)
    : undefined;
}

function buildCuratedHighlightKeywordSet(
  highlightKeywords?: string[]
): Set<string> | null {
  if (!highlightKeywords?.length) {
    return null;
  }

  const normalizedKeywordSet = new Set<string>();
  for (const highlightKeyword of highlightKeywords) {
    const normalizedKeyword = normalizeHighlightToken(highlightKeyword);
    if (!normalizedKeyword) {
      continue;
    }

    normalizedKeywordSet.add(normalizedKeyword);
  }

  return normalizedKeywordSet.size > 0 ? normalizedKeywordSet : null;
}

function normalizeQuoteRecord(
  quoteRecord: QuoteEntry,
  quoteIndex: number
): ResolvedQuoteEntry | null {
  const normalizedHighlightKeywords = normalizeHighlightKeywords(
    quoteRecord.highlightKeywords
  );

  const normalizedText = trimQuoteText(quoteRecord.text);
  const normalizedAttribution = quoteRecord.attribution.trim() || "unknown";
  if (!normalizedText) {
    return null;
  }

  return {
    attribution: normalizedAttribution,
    highlightKeywords: normalizedHighlightKeywords,
    key: `authors:${quoteIndex}:${normalizedText}`,
    text: normalizedText,
  };
}

function resolveQuotePool(): ResolvedQuoteEntry[] {
  const normalizedQuotePool: ResolvedQuoteEntry[] = [];

  for (const [quoteIndex, sourceRecord] of quotesDefault.entries()) {
    const normalizedRecord = normalizeQuoteRecord(sourceRecord, quoteIndex);
    if (normalizedRecord) {
      normalizedQuotePool.push(normalizedRecord);
    }
  }

  return normalizedQuotePool;
}

function readRecentQuoteKeys(): string[] {
  const rawValue = window.localStorage.getItem(QUOTE_HISTORY_STORAGE_KEY);
  if (!rawValue) {
    return [];
  }

  try {
    const parsed = JSON.parse(rawValue) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(
      (historyItem): historyItem is string =>
        typeof historyItem === "string" && historyItem.length > 0
    );
  } catch {
    return [];
  }
}

function writeRecentQuoteKeys(recentQuoteKeys: string[]): void {
  window.localStorage.setItem(
    QUOTE_HISTORY_STORAGE_KEY,
    JSON.stringify(recentQuoteKeys)
  );
}

function appendRecentQuoteKey(quoteKey: string, historyLimit: number): void {
  const maxHistorySize = Math.max(1, historyLimit);
  const currentHistory = readRecentQuoteKeys();
  const updatedHistory = [
    quoteKey,
    ...currentHistory.filter((historyKey) => historyKey !== quoteKey),
  ].slice(0, maxHistorySize);

  writeRecentQuoteKeys(updatedHistory);
}

function pickQuote(
  quotePool: ResolvedQuoteEntry[],
  recentQuoteKeys: string[],
  previousQuoteKey?: string | null
): ResolvedQuoteEntry {
  const normalizedPool = quotePool;
  const fallbackQuote: ResolvedQuoteEntry = normalizedPool[0] ?? {
    key: "fallback:empty-pool",
    text: "add quotes to start the rotation.",
    attribution: "better-home",
  };

  if (normalizedPool.length === 0) {
    return fallbackQuote;
  }

  const recentQuoteKeySet = new Set(recentQuoteKeys);
  const recentQuoteIndexByKey = new Map<string, number>();

  for (const [historyIndex, historyKey] of recentQuoteKeys.entries()) {
    recentQuoteIndexByKey.set(historyKey, historyIndex);
  }

  let randomPool = normalizedPool.filter(
    (quote) => !recentQuoteKeySet.has(quote.key)
  );

  if (previousQuoteKey) {
    randomPool = randomPool.filter((quote) => quote.key !== previousQuoteKey);
  }

  if (randomPool.length === 0 && previousQuoteKey) {
    const candidatePool = normalizedPool.filter(
      (quote) => quote.key !== previousQuoteKey
    );

    // When every quote has been seen recently, pick the least recently seen quote.
    let leastRecentlySeenQuote = candidatePool[0] ?? fallbackQuote;
    let maxRecencyIndex = -1;

    for (const candidateQuote of candidatePool) {
      const recencyIndex = recentQuoteIndexByKey.get(candidateQuote.key) ?? -1;

      if (recencyIndex > maxRecencyIndex) {
        maxRecencyIndex = recencyIndex;
        leastRecentlySeenQuote = candidateQuote;
      }
    }

    return leastRecentlySeenQuote;
  }

  if (randomPool.length === 0) {
    randomPool = normalizedPool;
  }

  const randomIndex = Math.floor(Math.random() * randomPool.length);
  return randomPool[randomIndex] ?? fallbackQuote;
}

function getQuoteRotationIntervalMs(quoteText: string): number {
  const quoteLength = trimQuoteText(quoteText).length;

  if (quoteLength <= QUOTE_NEAR_SIXTY_MAX_CHARACTERS) {
    return QUOTE_NEAR_SIXTY_ROTATION_INTERVAL_MS;
  }

  if (quoteLength <= QUOTE_MEDIUM_MAX_CHARACTERS) {
    return QUOTE_MEDIUM_ROTATION_INTERVAL_MS;
  }

  return QUOTE_LONG_ROTATION_INTERVAL_MS;
}

function parseStoredQuote(rawValue: string | null): ResolvedQuoteEntry | null {
  if (!rawValue) {
    return null;
  }

  try {
    const parsed = JSON.parse(rawValue) as Partial<ResolvedQuoteEntry>;
    if (
      typeof parsed.key !== "string" ||
      typeof parsed.text !== "string" ||
      typeof parsed.attribution !== "string"
    ) {
      return null;
    }

    const normalizedText = parsed.text.replace(/\s+/g, " ").trim();
    const normalizedAttribution = parsed.attribution.trim();
    const normalizedHighlightKeywords = normalizeHighlightKeywords(
      parsed.highlightKeywords
    );
    if (!(normalizedText && normalizedAttribution)) {
      return null;
    }

    return {
      attribution: normalizedAttribution,
      highlightKeywords: normalizedHighlightKeywords,
      key: parsed.key,
      text: normalizedText,
    };
  } catch {
    return null;
  }
}

function getPositiveHighlightColor(
  word: string,
  curatedHighlightKeywordSet?: Set<string> | null
): string | null {
  const normalizedWord = normalizeHighlightToken(word);
  if (!normalizedWord) {
    return null;
  }

  if (curatedHighlightKeywordSet) {
    if (!curatedHighlightKeywordSet.has(normalizedWord)) {
      return null;
    }
  } else if (getWordTone(normalizedWord) !== "positive") {
    return null;
  }

  let hashValue = 0;
  for (let index = 0; index < normalizedWord.length; index += 1) {
    hashValue =
      (hashValue * 31 + normalizedWord.charCodeAt(index)) % 2_147_483_647;
  }

  const colorVariable =
    TODO_HIGHLIGHT_COLOR_VARS[hashValue % TODO_HIGHLIGHT_COLOR_VARS.length] ??
    "--todo-group-green";

  return `var(${colorVariable})`;
}

function getPositiveHighlightSweepDurationSeconds(
  quoteDurationMs: number
): number {
  return Math.max(0.72, Math.min(1, quoteDurationMs / 3200));
}

function getPositiveHighlightBarStyle(highlightColor: string): CSSProperties {
  return {
    backgroundColor: `color-mix(in oklab, ${highlightColor} 35%, transparent)`,
    borderRadius: "0.15em",
    transformOrigin: "center",
  };
}

function getWordTone(word: string): "positive" | null {
  if (!word) {
    return null;
  }

  if (POSITIVE_WORDS.has(word)) {
    return "positive";
  }

  return null;
}

function AnimatedQuoteText({
  quoteText,
  quoteDurationMs,
  highlightKeywords,
  className,
  staggerDelay = 0.042,
}: {
  quoteText: string;
  quoteDurationMs: number;
  highlightKeywords?: string[];
  className?: string;
  staggerDelay?: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  const curatedHighlightKeywordSet = useMemo(
    () => buildCuratedHighlightKeywordSet(highlightKeywords),
    [highlightKeywords]
  );

  const tokenOccurrences = new Map<string, number>();
  let tokenPosition = 0;
  const quoteTokens = quoteText.split(TOKEN_SPLIT_REGEX).filter(Boolean);

  return (
    <p className={className}>
      {quoteTokens.map((token) => {
        const keyCount = (tokenOccurrences.get(token) ?? 0) + 1;
        tokenOccurrences.set(token, keyCount);

        const tokenKey = `${token}-${keyCount}`;
        if (WHITESPACE_TOKEN_REGEX.test(token)) {
          return <span key={tokenKey}>{token}</span>;
        }

        const highlightColor = getPositiveHighlightColor(
          token,
          curatedHighlightKeywordSet
        );

        if (prefersReducedMotion) {
          if (!highlightColor) {
            return <span key={tokenKey}>{token}</span>;
          }

          return (
            <span className="relative inline-block" key={tokenKey}>
              <span
                aria-hidden
                className="absolute inset-0 rounded-[0.18em]"
                style={getPositiveHighlightBarStyle(highlightColor)}
              />
              <span className="relative z-10">{token}</span>
            </span>
          );
        }

        const transitionDelay = tokenPosition * staggerDelay;
        tokenPosition += 1;

        if (highlightColor) {
          const highlightSweepDurationSeconds =
            getPositiveHighlightSweepDurationSeconds(quoteDurationMs);

          return (
            <span className="relative inline-block" key={tokenKey}>
              <m.span
                animate={{
                  scaleX: [0, 1.03, 0.97],
                  skewX: ["0deg", "-17.5deg", "-15deg"],
                }}
                aria-hidden
                className="absolute -inset-x-1 inset-y-1 rounded-sm"
                initial={{
                  scaleX: 0,
                  skewX: "0deg",
                }}
                style={getPositiveHighlightBarStyle(highlightColor)}
                transition={{
                  delay: transitionDelay,
                  duration: highlightSweepDurationSeconds,
                  ease: STRONG_EASE_OUT,
                }}
              />
              <span className="relative z-10">{token}</span>
            </span>
          );
        }

        return (
          <m.span
            animate={{
              color: [
                "hsl(var(--foreground) / 0.45)",
                "hsl(var(--foreground) / 0.98)",
                "hsl(var(--foreground) / 0.8)",
              ],
              filter: ["blur(6px)", "blur(2px)", "blur(0px)"],
              opacity: [0, 0.86, 1],
              y: [1.2, 0.35, 0],
            }}
            initial={{
              color: "hsl(var(--foreground) / 0.35)",
              filter: "blur(7px)",
              opacity: 0.08,
              y: 1.2,
            }}
            key={tokenKey}
            transition={{
              delay: transitionDelay,
              duration: 0.52,
              ease: [0.23, 1, 0.32, 1],
              times: [0, 0.58, 1],
            }}
          >
            {token}
          </m.span>
        );
      })}
    </p>
  );
}

function useActiveQuote(): ResolvedQuoteEntry {
  const quotePool = useMemo(() => resolveQuotePool(), []);

  const [activeQuote, setActiveQuote] = useState<ResolvedQuoteEntry>(() => {
    const quoteFromSession = parseStoredQuote(
      window.sessionStorage.getItem(SESSION_QUOTE_STORAGE_KEY)
    );

    if (
      quoteFromSession &&
      quotePool.some((quote) => quote.key === quoteFromSession.key)
    ) {
      return quoteFromSession;
    }

    const selectedQuote = pickQuote(
      quotePool,
      readRecentQuoteKeys(),
      window.localStorage.getItem(LAST_QUOTE_STORAGE_KEY)
    );

    return selectedQuote;
  });

  useEffect(() => {
    if (quotePool.length <= 1) {
      return;
    }

    let rotationTimer: number | null = null;

    const clearExistingTimer = () => {
      if (rotationTimer !== null) {
        window.clearTimeout(rotationTimer);
        rotationTimer = null;
      }
    };

    const scheduleNextRotation = () => {
      clearExistingTimer();

      if (document.hidden) {
        return;
      }

      rotationTimer = window.setTimeout(() => {
        setActiveQuote((previousQuote) =>
          pickQuote(quotePool, readRecentQuoteKeys(), previousQuote.key)
        );
      }, getQuoteRotationIntervalMs(activeQuote.text));
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        clearExistingTimer();
      } else {
        scheduleNextRotation();
      }
    };

    scheduleNextRotation();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearExistingTimer();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [activeQuote.text, quotePool]);

  useEffect(() => {
    window.sessionStorage.setItem(
      SESSION_QUOTE_STORAGE_KEY,
      JSON.stringify(activeQuote)
    );
    window.localStorage.setItem(LAST_QUOTE_STORAGE_KEY, activeQuote.key);
    appendRecentQuoteKey(activeQuote.key, quotePool.length);
  }, [activeQuote, quotePool.length]);

  return activeQuote;
}

export default function FooterQuote() {
  const activeQuote = useActiveQuote();
  const quoteDurationMs = getQuoteRotationIntervalMs(activeQuote.text);
  const fullQuoteWithAttribution = `${activeQuote.text} ~ ${activeQuote.attribution}`;
  const [isCopied, setIsCopied] = useState(false);
  const copyFeedbackTimerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (copyFeedbackTimerRef.current !== null) {
        window.clearTimeout(copyFeedbackTimerRef.current);
      }
    },
    []
  );

  const copyActiveQuote = async () => {
    if (await copyTextToClipboard(fullQuoteWithAttribution)) {
      toast.success("copied");
      setIsCopied(true);
      if (copyFeedbackTimerRef.current !== null) {
        window.clearTimeout(copyFeedbackTimerRef.current);
      }
      copyFeedbackTimerRef.current = window.setTimeout(() => {
        setIsCopied(false);
      }, QUOTE_COPY_FEEDBACK_MS);
    }
  };

  const handleQuoteKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      void copyActiveQuote();
    }
  };

  return (
    <div className="w-full flex-1 overflow-hidden">
      <div className="flex items-center gap-1 rounded-md border border-border/60 bg-muted/35">
        <span className="shrink-0 rounded-l bg-primary/10 px-1 py-1.5 font-medium text-[9px] text-primary uppercase tracking-wide">
          <IconBlockquote className="size-3.5" />
        </span>

        <div className="min-w-0 flex-1 px-1 py-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <div
                aria-label={`Copy quote: ${fullQuoteWithAttribution}`}
                className="relative cursor-pointer select-none rounded-sm transition-colors duration-150 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
                onClick={() => void copyActiveQuote()}
                onKeyDown={handleQuoteKeyDown}
                role="button"
                tabIndex={0}
              >
                <AnimatePresence mode="wait">
                  <m.div
                    animate={{
                      filter: "blur(0px)",
                      opacity: 1,
                      scale: 1,
                      y: 0,
                    }}
                    className="relative flex items-center gap-1 rounded-sm"
                    exit={{
                      filter: "blur(2px)",
                      opacity: 0,
                      scale: 0.996,
                      transition: {
                        duration: 0.16,
                        ease: STRONG_EASE_OUT,
                      },
                      y: -1.2,
                    }}
                    initial={{
                      filter: "blur(4px)",
                      opacity: 0,
                      scale: 0.988,
                      y: 1.6,
                    }}
                    key={`${activeQuote.text}-${activeQuote.attribution}`}
                    transition={{
                      duration: 0.22,
                      ease: STRONG_EASE_OUT,
                    }}
                  >
                    <div
                      aria-hidden
                      className="relative min-w-0 flex-1 will-change-contents"
                    >
                      <AnimatedQuoteText
                        className="line-clamp-1 h-3.5! min-w-0 flex-1 -translate-y-1.25 overflow-visible text-[12px] text-foreground leading-6"
                        highlightKeywords={activeQuote.highlightKeywords}
                        quoteDurationMs={quoteDurationMs}
                        quoteText={activeQuote.text}
                        staggerDelay={0.0135}
                      />
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <span className="shrink-0 truncate rounded bg-primary/10 px-1.5 py-px text-[10px] text-primary tracking-tighter">
                        ~ {activeQuote.attribution}
                      </span>
                    </div>
                  </m.div>
                </AnimatePresence>
              </div>
            </TooltipTrigger>
            <TooltipContent side="top">
              <p className="text-[10px]">
                {isCopied ? "copied" : "click to copy"}
              </p>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}
