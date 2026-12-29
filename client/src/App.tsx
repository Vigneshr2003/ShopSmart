import { MotionConfig } from "motion/react";
import { RouterProvider } from "react-router-dom";
import { BrandIntro } from "./components/common/BrandIntro";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import { IntroContext } from "./hooks/useIntroContext";
import { useSessionIntro } from "./hooks/useSessionIntro";
import { router } from "./routes/AppRoutes";

export default function App() {
  const { shouldShowIntro, introComplete, completeIntro } = useSessionIntro();

  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <WishlistProvider>
          <CartProvider>
            <IntroContext.Provider value={{ introComplete }}>
              <RouterProvider router={router} />
              {shouldShowIntro && <BrandIntro onComplete={completeIntro} />}
            </IntroContext.Provider>
          </CartProvider>
        </WishlistProvider>
      </AuthProvider>
    </MotionConfig>
  );
}
