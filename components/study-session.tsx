"use client";

import * as React from "react";
import { Check, RotateCcw, Shuffle, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type StudyCard = {
  id: string;
  front: string;
  back: string;
  position: number;
};

type StudySessionProps = {
  cards: StudyCard[];
};

function shuffleCards(cards: StudyCard[]) {
  const shuffledCards = [...cards];

  for (let index = shuffledCards.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffledCards[index], shuffledCards[swapIndex]] = [
      shuffledCards[swapIndex],
      shuffledCards[index],
    ];
  }

  return shuffledCards;
}

export function StudySession({ cards }: StudySessionProps) {
  const [studyCards, setStudyCards] = React.useState(cards);
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [showBack, setShowBack] = React.useState(false);
  const [correctCount, setCorrectCount] = React.useState(0);
  const [incorrectCount, setIncorrectCount] = React.useState(0);
  const [completed, setCompleted] = React.useState(false);

  const currentCard = studyCards[currentIndex];
  const initialCardCount = cards.length;
  const remainingCardCount = studyCards.length;
  const answeredCount = correctCount + incorrectCount;

  const resetSession = React.useCallback((nextCards: StudyCard[]) => {
    setStudyCards(nextCards);
    setCurrentIndex(0);
    setShowBack(false);
    setCorrectCount(0);
    setIncorrectCount(0);
    setCompleted(false);
  }, []);

  const handleAnswer = React.useCallback(
    (isCorrect: boolean) => {
      if (isCorrect) {
        setCorrectCount((count) => count + 1);
      } else {
        setIncorrectCount((count) => count + 1);
      }

      const remainingCards = studyCards.filter(
        (_, index) => index !== currentIndex,
      );

      if (remainingCards.length === 0) {
        setStudyCards([]);
        setCompleted(true);
        setShowBack(false);
        return;
      }

      setStudyCards(remainingCards);
      setCurrentIndex(Math.min(currentIndex, remainingCards.length - 1));
      setShowBack(false);
    },
    [currentIndex, studyCards],
  );

  const moveCard = React.useCallback(
    (direction: "previous" | "next") => {
      setCurrentIndex((index) => {
        if (direction === "previous") {
          return Math.max(0, index - 1);
        }

        return Math.min(remainingCardCount - 1, index + 1);
      });
      setShowBack(false);
    },
    [remainingCardCount],
  );

  const shuffleRemainingCards = React.useCallback(() => {
    setStudyCards((currentCards) => shuffleCards(currentCards));
    setCurrentIndex(0);
    setShowBack(false);
  }, []);

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target;

      if (
        completed ||
        remainingCardCount === 0 ||
        event.repeat ||
        (target instanceof HTMLElement &&
          (target.isContentEditable ||
            target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA" ||
            target.tagName === "SELECT"))
      ) {
        return;
      }

      if (event.code === "Space") {
        event.preventDefault();
        setShowBack(true);
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        moveCard("next");
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        moveCard("previous");
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [completed, moveCard, remainingCardCount]);

  if (initialCardCount === 0) {
    return (
      <Card className="bg-card/95">
        <CardHeader>
          <CardTitle>No cards to study yet</CardTitle>
          <CardDescription>
            Add cards to this deck before starting a study session.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (completed) {
    return (
      <Card className="bg-card/95">
        <CardHeader>
          <CardDescription>Session complete</CardDescription>
          <CardTitle className="text-3xl">Nice work</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-border/70 bg-background/80 p-4">
              <p className="text-sm text-muted-foreground">Studied</p>
              <p className="text-3xl font-semibold">{initialCardCount}</p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-background/80 p-4">
              <p className="text-sm text-muted-foreground">Correct</p>
              <p className="text-3xl font-semibold text-green-600">
                {correctCount}
              </p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-background/80 p-4">
              <p className="text-sm text-muted-foreground">Incorrect</p>
              <p className="text-3xl font-semibold text-destructive">
                {incorrectCount}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              className="rounded-full"
              onClick={() => resetSession(cards)}
            >
              <RotateCcw />
              Study again
            </Button>
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => resetSession(shuffleCards(cards))}
            >
              <Shuffle />
              Shuffle
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card/95">
      <CardHeader className="gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <CardDescription>
            Card {currentIndex + 1} of {remainingCardCount}
          </CardDescription>
          <CardTitle className="text-3xl pb-4">
            {showBack ? "Check your answer" : "Recall the answer"}
          </CardTitle>
        </div>
        <Button
          type="button"
          variant="outline"
          className="rounded-full"
          onClick={shuffleRemainingCards}
        >
          <Shuffle />
          Shuffle
        </Button>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{
              width: `${(answeredCount / initialCardCount) * 100}%`,
            }}
          />
        </div>

        <section className="rounded-[1.5rem] border border-border/70 bg-background/80 p-6">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Front
          </p>
          <p className="mt-3 text-xl leading-8 text-foreground">
            {currentCard.front}
          </p>
        </section>

        <section className="rounded-[1.5rem] border border-border/70 bg-background/80 p-6">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Back
          </p>
          <div className="relative mt-3">
            <p
              aria-hidden={!showBack}
              className={
                showBack
                  ? "text-xl leading-8 text-foreground"
                  : "invisible text-xl leading-8"
              }
            >
              {currentCard.back}
            </p>
            {!showBack ? (
              <p className="absolute inset-0 text-xl leading-8 text-muted-foreground">
                Press space or Show back to reveal the answer.
              </p>
            ) : null}
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-muted-foreground">
            Correct: {correctCount} / Incorrect: {incorrectCount}
          </div>

          <div className="flex min-h-9 flex-wrap gap-3">
            {showBack ? (
              <>
                <Button
                  type="button"
                  variant="destructive"
                  className="rounded-full"
                  onClick={() => handleAnswer(false)}
                >
                  <X />
                  Incorrect
                </Button>
                <Button
                  type="button"
                  className="rounded-full"
                  onClick={() => handleAnswer(true)}
                >
                  <Check />
                  Correct
                </Button>
              </>
            ) : (
              <Button
                type="button"
                className="rounded-full"
                onClick={() => setShowBack(true)}
              >
                Show back
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
