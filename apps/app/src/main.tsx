import "@/styles/globals.css";
import { createRouter, RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { followAppearance } from "@/modules/appearance/appearance";
import { SoundsProvider } from "@/modules/sounds/components/sounds-provider";
import { routeTree } from "@/routeTree.gen";

const router = createRouter({
  routeTree,
  defaultPreload: "intent",
  defaultStaleReloadMode: "blocking",
  scrollRestoration: true,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

followAppearance();

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("The #root element is missing from index.html.");
}

createRoot(rootElement).render(
  <StrictMode>
    <SoundsProvider>
      <RouterProvider router={router} />
    </SoundsProvider>
  </StrictMode>
);
