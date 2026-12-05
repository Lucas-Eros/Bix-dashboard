import type { ReactNode } from "react";
import { CardHeader, CardSurface, CardTitle } from "./card.styles";

type CardProps = {
  /** Id of the heading; the section is labelled by it. */
  titleId: string;
  title: ReactNode;
  /** Optional control on the right of the title, such as a link. */
  action?: ReactNode;
  /** Text read with the title by assistive technology; hidden on screen. */
  description?: string;
  /** Slot of the page grid the card sits in (see the overview layout). */
  area?: string;
  children: ReactNode;
};

/** Pale rounded card with a title row: the building block of every signed-in view. */
export function Card({ titleId, title, action, description, area, children }: CardProps) {
  const descriptionId = description ? `${titleId}-description` : undefined;

  return (
    <CardSurface data-area={area} aria-labelledby={titleId} aria-describedby={descriptionId}>
      <CardHeader>
        <CardTitle id={titleId}>{title}</CardTitle>
        {action}
      </CardHeader>
      {description ? (
        <p id={descriptionId} className="visually-hidden">
          {description}
        </p>
      ) : null}
      {children}
    </CardSurface>
  );
}
