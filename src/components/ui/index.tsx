"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ChevronDown, type LucideIcon } from "lucide-react";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "outline";
  size?: "sm" | "md";
  leftIcon?: LucideIcon;
};

export function AppleButton({ variant = "secondary", size = "md", leftIcon: Icon, className = "", children, type = "button", ...props }: ButtonProps) {
  const styles = variant === "primary"
    ? "glass-button-primary text-white"
    : variant === "outline"
      ? "border border-[var(--card-border)] bg-white/[0.03] text-[var(--text-main)] hover:bg-white/[0.07]"
      : "glass-button-secondary";
  return <button {...props} type={type} className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary-color)] disabled:pointer-events-none disabled:opacity-50 ${size === "sm" ? "min-h-8 px-3 py-1.5 text-[11px]" : "min-h-10 px-4 py-2 text-sm"} ${styles} ${className}`}>{Icon && <Icon className="h-3.5 w-3.5" />}{children}</button>;
}

export function AppleCard({ children, className = "", ...props }: React.HTMLAttributes<HTMLDivElement> & { variant?: "glass" | "default" }) {
  return <div {...props} className={`surface ${className}`}>{children}</div>;
}

export function AppleInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`glass-input min-h-10 w-full rounded-xl px-3.5 py-2.5 text-sm ${props.className || ""}`} />;
}

type SelectOption = { label: string; value: string };
type AppleSelectProps = Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "onChange"> & {
  options?: SelectOption[];
  onValueChange?: (value: string) => void;
  onChange?: (event: { target: { value: string } }) => void;
};

function extractOptionLabel(node: React.ReactNode, fallback: string): string {
  if (node === null || node === undefined) return fallback;
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) {
    return node.map(part => extractOptionLabel(part, "")).join("");
  }
  return fallback;
}

export function AppleSelect({ options: suppliedOptions, onValueChange, onChange, children, className = "", style, placeholder = "Select an option", ...props }: AppleSelectProps & { placeholder?: string }) {
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const options = suppliedOptions ?? React.Children.toArray(children).flatMap(child => {
    if (!React.isValidElement<{ value?: string; children?: React.ReactNode }>(child)) return [];
    const value = child.props.value;
    if (value === undefined) return [];
    return [{ value, label: extractOptionLabel(child.props.children, value) }];
  });
  const selectedIndex = options.findIndex(option => option.value === props.value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  useEffect(() => {
    if (!open) return;
    setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        setHighlightedIndex(i => (options.length === 0 ? -1 : (i + 1) % options.length));
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setHighlightedIndex(i => (options.length === 0 ? -1 : (i - 1 + options.length) % options.length));
      } else if (event.key === "Enter" && highlightedIndex >= 0 && options[highlightedIndex]) {
        event.preventDefault();
        const option = options[highlightedIndex];
        onValueChange?.(option.value);
        onChange?.({ target: { value: option.value } });
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, options.length, highlightedIndex, selectedIndex]);

  return (
    <div ref={rootRef} className="relative min-w-0">
      <button
        type="button"
        id={props.id}
        disabled={props.disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={props["aria-label"]}
        onClick={() => setOpen(value => !value)}
        style={style}
        className={`glass-select flex min-h-10 w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium ${className}`}
      >
        <span className={`truncate ${selected ? "" : "text-[var(--text-sub)]"}`}>{selected?.label ?? placeholder}</span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-[var(--text-sub)] transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -5, scale: 0.98 }}
            animate={{ opacity: 1, y: 6, scale: 1 }}
            exit={{ opacity: 0, y: -3, scale: 0.98 }}
            transition={{ duration: 0.14, ease: "easeOut" }}
            role="listbox"
            aria-label={props["aria-label"]}
            className="absolute left-0 right-0 top-full z-[80] max-h-72 overflow-y-auto rounded-2xl border border-[var(--card-border)] bg-[color-mix(in_srgb,var(--bg-canvas)_88%,#171821)] p-1.5 shadow-[0_24px_64px_-24px_rgba(0,0,0,0.8)] backdrop-blur-2xl"
          >
            {options.map((option, index) => {
              const isSelected = option.value === props.value;
              const isHighlighted = index === highlightedIndex;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onClick={() => {
                    onValueChange?.(option.value);
                    onChange?.({ target: { value: option.value } });
                    setOpen(false);
                  }}
                  className={`flex min-h-9 w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors ${isSelected ? "bg-[color-mix(in_srgb,var(--primary-color)_18%,transparent)] text-[var(--text-main)]" : isHighlighted ? "bg-white/[0.07] text-[var(--text-main)]" : "text-[var(--text-sub)] hover:bg-white/[0.07] hover:text-[var(--text-main)]"}`}
                >
                  <span className="truncate">{option.label}</span>
                  {isSelected && <Check className="h-4 w-4 shrink-0 text-[var(--primary-color)]" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function AppleTabs({ children }: { children: React.ReactNode }) { return <div className="surface flex flex-wrap gap-1 rounded-full p-1">{children}</div>; }
export function AppleBadge({ children }: { children: React.ReactNode }) { return <span className="rounded-full border border-[var(--card-border)] px-2 py-1 text-[10px]">{children}</span>; }
export function AppleModal({ children }: { children: React.ReactNode }) { return <motion.div className="glass-modal rounded-2xl p-6">{children}</motion.div>; }
