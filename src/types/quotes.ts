export interface QuoteHighlightMetadata {
  highlightKeywords?: string[];
}

export interface QuoteEntry extends QuoteHighlightMetadata {
  attribution: string;
  text: string;
}

export interface ResolvedQuoteEntry extends QuoteEntry {
  key: string;
}
