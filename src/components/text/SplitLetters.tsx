"use client";

export function SplitLetters({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`split-line ${className}`} aria-label={text}>
      {Array.from(text).map((letter, index) => (
        <span data-l aria-hidden="true" key={`${letter}-${index}`}>
          {letter === " " ? "\u00a0" : letter}
        </span>
      ))}
    </span>
  );
}
