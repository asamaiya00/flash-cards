"use client";

import * as React from "react";
import { PencilLine, Plus } from "lucide-react";
import { useRouter } from "next/navigation";

import { createCard, updateCard } from "@/app/decks/actions";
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
import { Textarea } from "@/components/ui/textarea";

type EditableCard = {
  id: string;
  front: string;
  back: string;
};

type CardEditorDialogProps = {
  deckId: string;
  card?: EditableCard;
  buttonLabel?: string;
  buttonVariant?: React.ComponentProps<typeof Button>["variant"];
  buttonSize?: React.ComponentProps<typeof Button>["size"];
  buttonClassName?: string;
};

type FieldErrors = {
  front?: string;
  back?: string;
};

export function CardEditorDialog({
  deckId,
  card,
  buttonLabel,
  buttonVariant = card ? "outline" : "default",
  buttonSize = card ? "sm" : "lg",
  buttonClassName,
}: CardEditorDialogProps) {
  const router = useRouter();
  const frontRef = React.useRef<HTMLTextAreaElement>(null);
  const [open, setOpen] = React.useState(false);
  const [front, setFront] = React.useState(card?.front ?? "");
  const [back, setBack] = React.useState(card?.back ?? "");
  const [fieldErrors, setFieldErrors] = React.useState<FieldErrors>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();
  const isEditing = Boolean(card);
  const triggerLabel =
    buttonLabel ?? (isEditing ? "Edit card" : "Add new card");

  const resetForm = React.useCallback(() => {
    setFront(card?.front ?? "");
    setBack(card?.back ?? "");
    setFieldErrors({});
    setFormError(null);
  }, [card?.back, card?.front]);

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
        const result = card
          ? await updateCard({
              cardId: card.id,
              deckId,
              front,
              back,
            })
          : await createCard({
              deckId,
              front,
              back,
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
        {isEditing ? <PencilLine /> : <Plus />}
        {triggerLabel}
      </DialogTrigger>

      <DialogContent initialFocus={frontRef}>
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit card" : "Add a new card"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the front and back so the prompt and answer stay in sync."
              : "Add a prompt on the front and the answer on the back."}
          </DialogDescription>
        </DialogHeader>

        <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label htmlFor="card-front" className="text-sm font-medium">
              Front
            </label>
            <Textarea
              id="card-front"
              ref={frontRef}
              value={front}
              maxLength={500}
              placeholder="What question, term, or prompt should appear on the front?"
              aria-invalid={fieldErrors.front ? "true" : undefined}
              disabled={pending}
              onChange={(event) => {
                setFront(event.target.value);
                if (fieldErrors.front) {
                  setFieldErrors((current) => ({
                    ...current,
                    front: undefined,
                  }));
                }
              }}
            />
            <p
              className={
                fieldErrors.front
                  ? "text-sm text-destructive"
                  : "text-sm text-muted-foreground"
              }
            >
              {fieldErrors.front ?? "This is the side you will recall from."}
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="card-back" className="text-sm font-medium">
              Back
            </label>
            <Textarea
              id="card-back"
              value={back}
              maxLength={2000}
              placeholder="Add the answer, explanation, or notes for the reverse side."
              aria-invalid={fieldErrors.back ? "true" : undefined}
              disabled={pending}
              onChange={(event) => {
                setBack(event.target.value);
                if (fieldErrors.back) {
                  setFieldErrors((current) => ({
                    ...current,
                    back: undefined,
                  }));
                }
              }}
            />
            <p
              className={
                fieldErrors.back
                  ? "text-sm text-destructive"
                  : "text-sm text-muted-foreground"
              }
            >
              {fieldErrors.back ?? "Use the back for the answer or explanation."}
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
              {pending
                ? isEditing
                  ? "Saving..."
                  : "Adding..."
                : isEditing
                  ? "Save card"
                  : "Add card"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
