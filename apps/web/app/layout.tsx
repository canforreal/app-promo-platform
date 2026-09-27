import type { Metadata } from "next";
import type { ReactNode } from "react";

import { publicWebConfig } from "../src/config/public";

import "./styles.css";

export const metadata: Metadata = {
  title: "App Promo Platform",
  description: "Repository foundation placeholder",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" data-app-environment={publicWebConfig.appEnv}>
      <body>{children}</body>
    </html>
  );
}
