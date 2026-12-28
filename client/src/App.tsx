import { MotionConfig } from "motion/react";
import { RouterProvider } from "react-router-dom";
import { BrandIntro } from "./components/common/BrandIntro";
import { IntroContext } from "./hooks/useIntroContext";
import { useSessionIntro } from "./hooks/useSessionIntro";
import { router } from "./routes/AppRoutes";

export default function App() {
  const { shouldShowIntro, introComplete, completeIntro } = useSessionIntro();

  return (
    <MotionConfig reducedMotion="user">
      <IntroContext.Provider value={{ introComplete }}>
        <RouterProvider router={router} />
        {shouldShowIntro && <BrandIntro onComplete={completeIntro} />}
      </IntroContext.Provider>
    </MotionConfig>
  );
}
