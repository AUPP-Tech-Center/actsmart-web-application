import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ACTSmart Incubation Program — Cohort 3 Registration",
  description:
    "Official application portal for ACTSmart Incubation Program Cohort 3. Supporting student innovators and early-stage digital startups in Cambodia with structured mentorship, seed funding, and corporate networks.",
  icons: {
    icon: "/assets/logo/actsmart-logo.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </head>
      <body>{children}</body>
    </html>
  );
}
