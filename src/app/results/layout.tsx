import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quiz Results | Platform Match",
  robots: {
    index: false,
    follow: true,
  },
};

export default function ResultsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
