"use client";

import * as React from "react";
import { PencilLine } from "lucide-react";
import { useRouter } from "next/navigation";

import { updateDeck } from "@/app/decks/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type DeckEditorDialogProps = {
  deckId: string;
  initialTitle: string;
  initialDescription: string | null;
  buttonLabel?: string;
  buttonVariant?: React.ComponentProps<typeof Button>["variant"];
  buttonSize?: React.ComponentProps<typeof Button>["size"];
  buttonClassName?: string;
};

type FieldErrors = {
  title?: string;
  description?: string;
};

export function DeckEditorDialog({
  deckId,
  initialTitle,
  initialDescription,
  buttonLabel = "Edit deck",
  buttonVariant = "outline",
  buttonSize = "default",
  buttonClassName,
}: DeckEditorDialogProps) {
  const router = useRouter();
  const titleRef = React.useRef<HTMLInputElement>(null);
  const [open, setOpen] = React.useState(false);
  const [title, setTitle] = React.useState(initialTitle);
  const [description, setDescription] = React.useState(initialDescription ?? "");
  const [fieldErrors, setFieldErrors] = React.useState<FieldErrors>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  const resetForm = React.useCallback(() => {
    setTitle(initialTitle);
    setDescription(initialDescription ?? "");
    setFieldErrors({});
    setFormError(null);
  }, [initialDescription, initialTitle]);

  React.useEffect(() => {
    if (!open) {
      resetForm();
    }
  }, [open, resetForm]);

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (pending) {
        return;
      }

      setOpen(nextOpen);

      if (!nextOpen) {
        resetForm();
      }
    },
    [pending, resetForm],
  );

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldErrors({});
    setFormError(null);

    startTransition(() => {
      void (async () => {
        const result = await updateDeck({
          deckId,
          title,
          description,
        });

        if (result.status === "error") {
          setFieldErrors(result.fieldErrors ?? {});
          setFormError(result.formError ?? null);
          return;
        }

        setOpen(false);
        resetForm();
        router.refresh();
      })();
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant={buttonVariant}
            size={buttonSize}
            className={buttonClassName}
          />
        }
      >
        <PencilLine />
        {buttonLabel}
      </DialogTrigger>

      <DialogContent initialFocus={titleRef}>
        <DialogHeader>
          <DialogTitle>Edit deck info</DialogTitle>
          <DialogDescription>
            Update the title and description so this deck stays easy to find.
          </DialogDescription>
        </DialogHeader>

        <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label htmlFor="deck-title" className="text-sm font-medium">
              Title
            </label>
            <Input
              id="deck-title"
              ref={titleRef}
              value={title}
              maxLength={80}
              placeholder="Spanish verbs"
              aria-invalid={fieldErrors.title ? "true" : undefined}
              disabled={pending}
              onChange={(event) => {
                setTitle(event.target.value);
                if (fieldErrors.title) {
                  setFieldErrors((current) => ({
                    ...current,
                    title: undefined,
                  }));
                }
              }}
            />
            <p
              className={
                fieldErrors.title
                  ? "text-sm text-destructive"
                  : "text-sm text-muted-foreground"
              }
            >
              {fieldErrors.title ?? "Keep it short and recognizable."}
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="deck-description" className="text-sm font-medium">
              Description
            </label>
            <Textarea
              id="deck-description"
              value={description}
              maxLength={500}
              placeholder="What this deck covers, how you want to review it, or any study notes."
              aria-invalid={fieldErrors.description ? "true" : undefined}
              disabled={pending}
              onChange={(event) => {
                setDescription(event.target.value);
                if (fieldErrors.description) {
                  setFieldErrors((current) => ({
                    ...current,
                    description: undefined,
                  }));
                }
              }}
            />
            <p
              className={
                fieldErrors.description
                  ? "text-sm text-destructive"
                  : "text-sm text-muted-foreground"
              }
            >
              {fieldErrors.description ??
                "Optional, but helpful once you have several decks."}
            </p>
          </div>

          {formError ? (
            <p className="text-sm text-destructive">{formError}</p>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              disabled={pending}
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" className="rounded-full" disabled={pending}>
              {pending ? "Saving..." : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
