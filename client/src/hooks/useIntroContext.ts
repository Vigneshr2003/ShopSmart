import { createContext, useContext } from "react";

interface IntroContextValue {
  /** True once the initial brand curtain has lifted or been bypassed. */
  readonly introComplete: boolean;
}

export const IntroContext = createContext<IntroContextValue>({
  introComplete: true,
});

export function useIntroStatus(): IntroContextValue {
  return useContext(IntroContext);
}
