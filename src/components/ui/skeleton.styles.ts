"use client";

import styled, { css, keyframes } from "styled-components";
import { media } from "@/styles/media";
import { theme } from "@/styles/theme";

/*
 * One light band sweeps across the viewport (the background is fixed to it), so every
 * placeholder on screen catches the shimmer at the same time, as one surface.
 */
const shimmer = keyframes`
  from {
    background-position: -150vw 0;
  }

  to {
    background-position: 50vw 0;
  }
`;

/* A quick round trip shows nothing; a slow one fades the wash in. */
const appear = keyframes`
  from {
    opacity: 0;
  }
`;

const shine = css`
  --shine: rgb(255 255 255 / 0.7);

  background-image: linear-gradient(100deg, transparent 40%, var(--shine) 50%, transparent 60%);
  background-size: 200vw 100%;
  background-attachment: fixed;
  animation: ${shimmer} 1.6s linear infinite;

  ${media.reducedMotion} {
    background-image: none;
    animation: none;
  }
`;

/** A placeholder shape: a line of text, a figure, a bar. Size and form come from the caller. */
export const Bone = styled.span.attrs({ "aria-hidden": true })`
  ${shine}
  display: block;
  flex: none;
  border-radius: ${theme.radii.xs};
  background-color: color-mix(in srgb, ${theme.colors.fill} 82%, ${theme.colors.borderStrong});
`;

/** The data of a view: while it is pending, its cards shimmer under a pale wash and are busy. */
export const Region = styled.div`
  /* Cards hold their own overlay while new filters are on their way. */
  & > * {
    position: relative;
  }

  /* The cards stay readable under a pale wash with the same shimmer, and take no clicks. */
  &[data-pending="true"] > *::after {
    ${shine}
    content: "";
    position: absolute;
    z-index: ${theme.zIndices.overlay};
    inset: 0;
    border-radius: inherit;
    background-color: color-mix(in srgb, ${theme.colors.card} 55%, transparent);
    cursor: progress;
    animation:
      ${appear} 200ms ease 150ms both,
      ${shimmer} 1.6s linear infinite;

    ${media.reducedMotion} {
      animation: none;
    }
  }
`;
