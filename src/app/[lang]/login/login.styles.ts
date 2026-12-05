"use client";

import styled from "styled-components";
import { LoginVideo } from "@/components/auth/login-video";
import { media } from "@/styles/media";
import { theme } from "@/styles/theme";

export const Page = styled.div`
  /* The video's own background color, so the video blends into the page. */
  background: ${theme.colors.canvas};
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  gap: ${theme.space[4]};
  min-height: 100dvh;
  padding: ${theme.space[4]};

  ${media.below("login")} {
    grid-template-columns: minmax(0, 1fr);
    padding: ${theme.space[4]};
  }
`;

export const Showcase = styled.div`
  display: grid;
  place-items: center;
  padding: ${theme.space[8]};
  overflow: hidden;

  ${media.below("login")} {
    display: none;
  }
`;

/* Same width as the video, and the container unit (1cqi = 1% of this width) scales the texts with it. */
export const Stage = styled.div`
  container-type: inline-size;
  display: grid;
  gap: ${theme.space[4]};
  width: 100%;
  max-width: 40rem;
`;

export const Brand = styled.p`
  font-family: ${theme.fonts.brandTitle};
  font-size: 16cqi;
  font-weight: ${theme.fontWeights.bold};
  line-height: ${theme.lineHeights.none};
  text-align: center;
`;

export const Slogan = styled.p`
  font-family: ${theme.fonts.brandSlogan};
  font-size: 6cqi;
  font-weight: ${theme.fontWeights.medium};
  line-height: ${theme.lineHeights.tight};
  text-align: center;
`;

export const Video = styled(LoginVideo)`
  display: block;
  width: 100%;
  height: auto;
  border-radius: ${theme.radii.xxl};
`;

export const Panel = styled.div`
  display: grid;
`;

export const Content = styled.main`
  display: grid;
  gap: ${theme.space[4]};
  width: 100%;
  align-content: center;
  justify-items: stretch;
  padding: ${theme.space[8]} clamp(2rem, 7vw, 6rem);
  border-radius: ${theme.radii.card};
  background: ${theme.colors.white};
  /* Fjalla One has a single weight: bold would be synthesized, so every weight here stays regular. */
  font-family: ${theme.fonts.form}, ${theme.fonts.sans};
  font-weight: ${theme.fontWeights.regular};
  text-align: center;
`;

export const Title = styled.h1`
  font-size: clamp(2rem, 1.5rem + 1.5vw, 2.75rem);
  font-weight: ${theme.fontWeights.regular};
  line-height: ${theme.lineHeights.tight};
  letter-spacing: ${theme.letterSpacings.tighter};
`;

export const Description = styled.p`
  max-width: 20rem;
  margin: 0 auto ${theme.space[4]};
  color: ${theme.colors.muted};
  font-size: ${theme.fontSizes.base};
`;

export const Hint = styled.p`
  margin-top: ${theme.space[4]};
  color: ${theme.colors.muted};
  font-size: ${theme.fontSizes.md};
`;
