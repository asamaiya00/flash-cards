"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { createDeck } from "@/app/dashboard/actions";
import { Button, buttonVariants } from "@/components/ui/button";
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
import { cn } from "@/lib/utils";

type NewDeckDialogProps = {
  canCreateDeck?: boolean;
  buttonLabel?: string;
  buttonVariant?: React.ComponentProps<typeof Button>["variant"];
  buttonSize?: React.ComponentProps<typeof Button>["size"];
  buttonClassName?: string;
};

type FieldErrors = {
  title?: string;
  description?: string;
};

export function NewDeckDialog({
  canCreateDeck = true,
  buttonLabel = "Add new deck",
  buttonVariant = "default",
  buttonSize = "lg",
  buttonClassName,
}: NewDeckDialogProps) {
  const router = useRouter();
  const titleRef = React.useRef<HTMLInputElement>(null);
  const [open, setOpen] = React.useState(false);
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [fieldErrors, setFieldErrors] = React.useState<FieldErrors>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  const resetForm = React.useCallback(() => {
    setTitle("");
    setDescription("");
    setFieldErrors({});
    setFormError(null);
  }, []);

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
        const result = await createDeck({
          title,
          description,
        });

        if (result.status === "error") {
          setFieldErrors(result.fieldErrors ?? {});
          setFormError(result.formError ?? null);
          return;
        }

        resetForm();
        setOpen(false);
        router.refresh();
      })();
    });
  };

  if (!canCreateDeck) {
    return (
      <Link
        href="/pricing"
        className={cn(
          buttonVariants({ variant: buttonVariant, size: buttonSize }),
          buttonClassName,
        )}
      >
        Upgrade for more decks
      </Link>
    );
  }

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
        <Plus />
        {buttonLabel}
      </DialogTrigger>

      <DialogContent initialFocus={titleRef}>
        <DialogHeader>
          <DialogTitle>Create a new deck</DialogTitle>
          <DialogDescription>
            Give your deck a title and an optional description so it is easy to
            recognize later.
          </DialogDescription>
        </DialogHeader>

        <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label htmlFor="new-deck-title" className="text-sm font-medium">
              Title
            </label>
            <Input
              id="new-deck-title"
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
              {fieldErrors.title ?? "Use a clear name you can spot quickly."}
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="new-deck-description"
              className="text-sm font-medium"
            >
              Description
            </label>
            <Textarea
              id="new-deck-description"
              value={description}
              maxLength={500}
              placeholder="What you want to memorize, review cadence, or topic notes."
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
                "Optional, but helpful when you have several decks."}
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
              {pending ? "Creating..." : "Create deck"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
