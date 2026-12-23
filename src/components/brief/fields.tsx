"use client";

import { Check, ChevronDown, ImagePlus, Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  COUNTRIES,
  ECOLE_CYCLES,
  NICHES,
  normalizePhone,
  parsePhoneParts,
  type BriefData,
  type BriefErrors,
  type SetField,
} from "./constants";
import { formatFileSize, useObjectUrl, useObjectUrls } from "./use-file-preview";

export const inputBase =
  "w-full rounded-xl border border-black/10 bg-white px-4 py-3.5 text-[15px] text-foreground placeholder:text-foreground/30 outline-none transition-all duration-200 hover:border-black/25 focus:border-foreground focus:ring-4 focus:ring-primary/20";

export function Field({
  label,
  required,
  error,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string | undefined;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between">
        <label className="block text-[13px] font-medium text-muted-foreground">
          {label}
          {required ? <span className="text-primary font-bold"> *</span> : null}
        </label>
      </div>
      {children}
      {hint && !error ? (
        <p className="text-[12px] text-muted-foreground/80 leading-normal">{hint}</p>
      ) : null}
      {error ? (
        <p className="text-xs font-semibold text-destructive flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-destructive" />
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function TextInput({
  value,
  onChange,
  placeholder,
  type = "text",
  error,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string | undefined;
  type?: string;
  error?: string | undefined;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={cn(
        inputBase,
        "h-12",
        error && "border-destructive focus:border-destructive focus:ring-destructive/20",
      )}
    />
  );
}

export function PhoneInput({
  countryCode = "+212",
  nationalNumber,
  onCountryChange,
  onChange,
  error,
}: {
  countryCode: string;
  nationalNumber: string;
  onCountryChange: (dial: string) => void;
  onChange: (national: string, fullE164: string) => void;
  error?: string | undefined;
}) {
  const currentCountry = COUNTRIES.find((c) => c.dial === countryCode) ||
    COUNTRIES[0] || {
      code: "MA",
      name: "Maroc",
      dial: "+212",
      flag: "🇲🇦",
      placeholder: "6 12 34 56 78",
    };

  const handleInputChange = (raw: string) => {
    // Détecte si l'utilisateur a collé un numéro avec un indicatif international (+33, +212, etc.)
    if (raw.trim().startsWith("+")) {
      const parsed = parsePhoneParts(raw, countryCode);
      if (parsed.countryDial !== countryCode) {
        onCountryChange(parsed.countryDial);
      }
      onChange(parsed.national, parsed.fullE164);
      return;
    }
    const full = normalizePhone(raw, countryCode);
    onChange(raw, full);
  };

  const fullPreview = normalizePhone(nationalNumber, countryCode);

  return (
    <div className="space-y-1.5">
      <div
        className={cn(
          "flex h-12 w-full items-center rounded-xl border border-black/10 bg-white transition-all duration-200 hover:border-black/25 focus-within:border-foreground focus-within:ring-4 focus-within:ring-primary/20",
          error &&
            "border-destructive focus-within:border-destructive focus-within:ring-destructive/20",
        )}
      >
        {/* Sélecteur de pays avec drapeau, indicatif et sélecteur natif complet */}
        <div className="relative flex h-full items-center gap-1.5 rounded-l-xl border-r border-black/10 bg-black/[0.02] px-3.5 transition hover:bg-black/[0.05] shrink-0 cursor-pointer select-none group">
          <span className="text-xl leading-none" aria-hidden="true">
            {currentCountry.flag}
          </span>
          <span className="font-mono text-[13px] font-bold text-foreground">
            {currentCountry.dial}
          </span>
          <ChevronDown
            size={14}
            className="text-muted-foreground/60 transition group-hover:text-foreground shrink-0"
          />
          <select
            value={countryCode}
            onChange={(e) => {
              const newDial = e.target.value;
              onCountryChange(newDial);
              const full = normalizePhone(nationalNumber, newDial);
              onChange(nationalNumber, full);
            }}
            aria-label="Indicatif téléphonique du pays"
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          >
            {COUNTRIES.map((c) => (
              <option key={`${c.code}-${c.dial}`} value={c.dial}>
                {c.flag} {c.name} ({c.dial})
              </option>
            ))}
          </select>
        </div>

        {/* Numéro national */}
        <input
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          value={nationalNumber}
          onChange={(e) => handleInputChange(e.target.value)}
          placeholder={currentCountry.placeholder}
          className="h-full w-full bg-transparent px-3.5 text-[15px] font-mono text-foreground placeholder:font-sans placeholder:text-foreground/30 outline-none"
        />
      </div>

      {/* Aperçu direct du numéro complet formaté E.164 */}
      {fullPreview ? (
        <div className="flex items-center gap-1.5 px-1 text-[11px] text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          <span>
            Numéro WhatsApp international :{" "}
            <strong className="font-mono font-semibold text-foreground">{fullPreview}</strong>
          </span>
        </div>
      ) : null}
    </div>
  );
}

export function TextArea({
  value,
  onChange,
  placeholder,
  rows = 3,
  error,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string | undefined;
  rows?: number;
  error?: string | undefined;
}) {
  return (
    <textarea
      rows={rows}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={cn(
        inputBase,
        "resize-none leading-relaxed",
        error && "border-destructive focus:border-destructive focus:ring-destructive/20",
      )}
    />
  );
}

export function NicheCards({
  value,
  onSelect,
  error,
}: {
  value: BriefData["niche"];
  onSelect: (id: BriefData["niche"]) => void;
  error?: string | undefined;
}) {
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {NICHES.map((n) => {
          const Icon = n.icon;
          const selected = value === n.id;
          return (
            <button
              type="button"
              key={n.id}
              onClick={() => onSelect(n.id)}
              className={cn(
                "group relative flex items-center gap-3.5 rounded-xl border p-3.5 text-left transition-all duration-200 active:scale-[0.99]",
                selected
                  ? "border-foreground bg-white shadow-sm ring-2 ring-primary/60"
                  : "border-black/10 bg-white/60 hover:border-black/25 hover:bg-white text-foreground",
              )}
            >
              <span
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition duration-200",
                  selected
                    ? "bg-foreground text-primary"
                    : "bg-black/[0.04] text-foreground/70 group-hover:bg-black/[0.08] group-hover:text-foreground",
                )}
              >
                <Icon size={18} strokeWidth={2.2} />
              </span>
              <span className="text-[13.5px] font-semibold leading-tight text-foreground">
                {n.label}
              </span>
              {selected ? (
                <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-primary text-foreground">
                  <Check size={12} strokeWidth={3} />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      {error ? (
        <p className="text-xs font-semibold text-destructive flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-destructive" />
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function OuiNon({
  value,
  onSelect,
  error,
}: {
  value: BriefData["domaineOui"];
  onSelect: (v: "oui" | "non") => void;
  error?: string | undefined;
}) {
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2.5">
        {(["oui", "non"] as const).map((opt) => {
          const selected = value === opt;
          return (
            <button
              type="button"
              key={opt}
              onClick={() => onSelect(opt)}
              className={cn(
                "relative rounded-xl border py-3.5 text-center text-sm font-semibold transition-all duration-200 active:scale-[0.98]",
                selected
                  ? "border-foreground bg-white text-foreground ring-2 ring-primary/60 shadow-sm"
                  : "border-black/10 bg-white/60 text-muted-foreground hover:border-black/25 hover:text-foreground hover:bg-white",
              )}
            >
              {opt === "oui" ? "Oui, j'en ai un" : "Non, pas encore"}
            </button>
          );
        })}
      </div>
      {error ? (
        <p className="text-xs font-semibold text-destructive flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-destructive" />
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function CycleCheckboxes({
  value,
  onToggle,
  error,
}: {
  value: string[];
  onToggle: (c: string) => void;
  error?: string | undefined;
}) {
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {ECOLE_CYCLES.map((c) => {
          const checked = value.includes(c);
          return (
            <button
              type="button"
              key={c}
              onClick={() => onToggle(c)}
              className={cn(
                "flex items-center gap-2.5 rounded-xl border p-3 text-left text-sm transition-all duration-200 active:scale-[0.98]",
                checked
                  ? "border-foreground bg-white text-foreground ring-2 ring-primary/60 shadow-sm"
                  : "border-black/10 bg-white/60 text-foreground hover:border-black/25 hover:bg-white",
              )}
            >
              <span
                className={cn(
                  "flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition duration-200",
                  checked
                    ? "border-primary bg-primary text-foreground"
                    : "border-black/20 bg-white",
                )}
              >
                {checked ? <Check size={12} strokeWidth={3} /> : null}
              </span>
              <span className="font-semibold text-xs">{c}</span>
            </button>
          );
        })}
      </div>
      {error ? (
        <p className="text-xs font-semibold text-destructive flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-destructive" />
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function LogoUpload({
  file,
  onChange,
}: {
  file: File | null;
  onChange: (f: File | null) => void;
}) {
  const preview = useObjectUrl(file);

  return (
    <label className="block cursor-pointer">
      <div
        className={cn(
          "flex items-center gap-3.5 rounded-xl border-2 border-dashed p-3.5 transition duration-200",
          file
            ? "border-primary bg-primary/10 shadow-[0_0_0_2px_rgba(50,220,50,0.25)]"
            : "border-black/15 bg-white/60 hover:border-black/35 hover:bg-white",
        )}
      >
        {preview ? (
          <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-black/10 bg-white">
            <img
              src={preview}
              alt={`Aperçu du logo ${file?.name ?? ""}`}
              className="h-full w-full object-contain p-1.5"
            />
          </span>
        ) : (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-foreground text-primary">
            <Upload size={17} strokeWidth={2.2} />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">
            {file ? file.name : "Téléverser votre logo"}
          </p>
          <p className="text-xs text-muted-foreground">
            {file
              ? `${formatFileSize(file.size)} · Cliquez pour remplacer`
              : "PNG, JPG ou SVG (recommandé)"}
          </p>
        </div>
        {file ? (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onChange(null);
            }}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-black/10 text-foreground hover:bg-foreground hover:text-white transition"
            aria-label="Retirer le logo"
          >
            <X size={14} />
          </button>
        ) : null}
      </div>
      <input
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
      />
    </label>
  );
}

export function PhotosUpload({
  photos,
  onChange,
}: {
  photos: File[];
  onChange: (files: File[]) => void;
}) {
  const previews = useObjectUrls(photos);

  return (
    <div>
      <label className="block cursor-pointer">
        <div
          className={cn(
            "flex items-center gap-3.5 rounded-xl border-2 border-dashed p-4 transition duration-200",
            photos.length > 0
              ? "border-primary bg-primary/10 shadow-[0_0_0_2px_rgba(50,220,50,0.25)]"
              : "border-black/15 bg-white/60 hover:border-black/35 hover:bg-white",
          )}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-foreground text-primary">
            <ImagePlus size={17} strokeWidth={2.2} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground">
              {photos.length > 0
                ? `${photos.length} photo${photos.length > 1 ? "s" : ""} sélectionnée${photos.length > 1 ? "s" : ""}`
                : "Téléverser vos photos (locaux, réalisations, équipe)"}
            </p>
            <p className="text-xs text-muted-foreground">Jusqu'à 10 photos · PNG, JPG ou WEBP</p>
          </div>
        </div>
        <input
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            onChange([...photos, ...files].slice(0, 10));
          }}
        />
      </label>

      {photos.length > 0 ? (
        <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {photos.map((f, i) => {
            const src = previews[i];
            return (
              <li
                key={`${f.name}-${i}`}
                className="group relative aspect-square overflow-hidden rounded-xl border border-black/10 bg-white"
              >
                {src ? (
                  <img
                    src={src}
                    alt={`Aperçu de la photo ${i + 1} : ${f.name}`}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-muted-foreground">
                    <ImagePlus size={18} />
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onChange(photos.filter((_, j) => j !== i))}
                  className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-foreground/85 text-white backdrop-blur transition hover:bg-foreground"
                  aria-label={`Retirer ${f.name}`}
                >
                  <X size={12} />
                </button>
                <span className="pointer-events-none absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/75 to-transparent px-1.5 pb-1 pt-3 text-[10px] font-medium text-white">
                  {f.name}
                </span>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

export type { BriefErrors, SetField };
