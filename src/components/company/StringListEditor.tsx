"use client";

import { Plus, Trash2 } from "lucide-react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface StringListEditorProps {
  label: string;
  hint?: string;
  ids: string[];
  register: (index: number) => UseFormRegisterReturn;
  itemError: (index: number) => string | undefined;
  listError?: string;
  max: number;
  /** Example text for the row at this index, so rows do not all show the same hint. */
  placeholder: (index: number) => string;
  addLabel: string;
  removeLabel: string;
  itemLabel: (index: number) => string;
  onAdd: () => void;
  onRemove: (index: number) => void;
}

/** A list of single-line inputs with add/remove, used for requirements and application questions. */
export function StringListEditor({
  label,
  hint,
  ids,
  register,
  itemError,
  listError,
  max,
  placeholder,
  addLabel,
  removeLabel,
  itemLabel,
  onAdd,
  onRemove,
}: StringListEditorProps) {
  return (
    <fieldset className="space-y-3">
      <legend className="mb-1 text-sm font-medium">{label}</legend>
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}

      <ul className="space-y-3">
        {ids.map((id, index) => {
          const error = itemError(index);
          return (
            <li key={id} className="space-y-1.5">
              <div className="flex items-center gap-2">
                <Label htmlFor={`${id}-input`} className="sr-only">
                  {itemLabel(index)}
                </Label>
                <Input
                  id={`${id}-input`}
                  placeholder={placeholder(index)}
                  aria-invalid={!!error}
                  {...register(index)}
                />
                <button
                  type="button"
                  onClick={() => onRemove(index)}
                  aria-label={`${removeLabel}: ${itemLabel(index)}`}
                  className="grid size-10 shrink-0 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-ember"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </div>
              {error ? (
                <p role="alert" className="text-xs text-ember">
                  {error}
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>

      {listError ? (
        <p role="alert" className="text-xs text-ember">
          {listError}
        </p>
      ) : null}

      <Button type="button" variant="secondary" size="sm" onClick={onAdd} disabled={ids.length >= max}>
        <Plus aria-hidden="true" />
        {addLabel}
      </Button>
    </fieldset>
  );
}
