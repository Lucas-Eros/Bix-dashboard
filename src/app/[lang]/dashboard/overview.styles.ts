"use client";

import styled, { css } from "styled-components";
import { PendingRegion } from "@/components/ui/pending-region";
import { media } from "@/styles/media";
import { theme } from "@/styles/theme";
import { OVERVIEW_AREAS } from "./overview-areas";

/** Selects the card a section dropped into the given slot of the board. */
const slot = (name: keyof typeof OVERVIEW_AREAS) => `& > [data-area="${OVERVIEW_AREAS[name]}"]`;

/*
 * Same arrangement as the reference: a wide chart beside the headline figure, then three cards
 * whose middle column lines up with the wide chart's right edge, then the latest transactions.
 */
const board = css`
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  grid-template-areas:
    "volume volume volume volume volume volume volume volume balance balance balance balance"
    "trend trend trend trend activity activity activity activity insights insights insights insights"
    "recent recent recent recent recent recent recent recent recent recent recent recent";
  gap: ${theme.space[4]};

  ${slot("volume")} {
    grid-area: volume;
    min-height: 27rem;
  }

  ${slot("balance")} {
    grid-area: balance;
    min-height: 27rem;
  }

  ${slot("trend")} {
    grid-area: trend;
    min-height: 22rem;
  }

  ${slot("activity")} {
    grid-area: activity;
    min-height: 22rem;
  }

  ${slot("insights")} {
    grid-area: insights;
    min-height: 22rem;
  }

  ${slot("recent")} {
    grid-area: recent;
    min-height: 16rem;
  }

  ${media.below("desktop")} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-areas:
      "volume volume"
      "balance insights"
      "trend trend"
      "activity activity"
      "recent recent";
  }

  ${media.below("compact")} {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas:
      "volume"
      "balance"
      "insights"
      "trend"
      "activity"
      "recent";

    ${slot("volume")},
    ${slot("balance")},
    ${slot("trend")},
    ${slot("activity")},
    ${slot("insights")} {
      min-height: 0;
    }
  }
`;

/** The overview's grid of cards, for the route-level loading state. */
export const Board = styled.div`
  ${board}
`;

/** The overview's grid of cards, shimmering while new filters are on their way. */
export const PendingBoard = styled(PendingRegion)`
  ${board}
`;
