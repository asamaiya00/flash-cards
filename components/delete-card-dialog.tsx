"use client";

import * as React from "react";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

import { deleteCard } from "@/app/decks/actions";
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

type DeleteCardDialogProps = {
  deckId: string;
  cardId: string;
};

export function DeleteCardDialog({ deckId, cardId }: DeleteCardDialogProps) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (pending) {
        return;
      }

      setOpen(nextOpen);

      if (!nextOpen) {
        setFormError(null);
      }
    },
    [pending],
  );

  const handleDelete = () => {
    setFormError(null);

    startTransition(() => {
      void (async () => {
        const result = await deleteCard({ deckId, cardId });

        if (result.status === "error") {
          setFormError(result.formError ?? "Unable to delete this card.");
          return;
        }

        setOpen(false);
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
            variant="destructive"
            size="sm"
            className="rounded-full"
          />
        }
      >
        <Trash2 />
        Delete card
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete this card?</DialogTitle>
          <DialogDescription>
            This will permanently delete this card from the deck. This action
            cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-6 space-y-5">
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
            <Button
              type="button"
              variant="destructive"
              className="rounded-full"
              disabled={pending}
              onClick={handleDelete}
            >
              {pending ? "Deleting..." : "Delete card"}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
