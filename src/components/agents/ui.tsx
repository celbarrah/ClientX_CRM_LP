"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

/** Minimal replacements for the shadcn controls used by the Agents demos. */
export const Button = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "default" | "outline" | "ghost" }>(
  ({ className, variant = "default", ...p }, ref) => (
    <button ref={ref} className={cn("inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition disabled:opacity-50", variant === "outline" && "border border-line-strong bg-white hover:bg-surface", variant === "default" && "bg-ink text-white", className)} {...p} />
  ),
);
Button.displayName = "Button";
export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, ...p }, ref) => (
  <input ref={ref} className={cn("h-10 w-full rounded-md border border-line-strong bg-white px-3 text-sm outline-none focus:border-brand-deep", className)} {...p} />
));
Input.displayName = "Input";
export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...p }, ref) => (
  <textarea ref={ref} className={cn("min-h-24 w-full rounded-md border border-line-strong bg-white px-3 py-2 text-sm outline-none focus:border-brand-deep", className)} {...p} />
));
Textarea.displayName = "Textarea";
export const Label = ({ className, ...p }: React.LabelHTMLAttributes<HTMLLabelElement>) => <label className={cn("text-sm font-medium", className)} {...p} />;
