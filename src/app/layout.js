import localFont from "next/font/local";
import { SnackbarProvider } from "@/Components/common/Snackbar";
import "./globals.css";

const delight = localFont({
  src: "../../public/font/delight-vf.ttf",
  variable: "--font-delight",
  weight: "100 900",
  display: "swap",
});

export const metadata = {
  title: "WTW Lead CRM — Admin Dashboard",
  description: "WTW Lead CRM Admin Dashboard",
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${delight.variable} h-full antialiased`}>
      <body className="min-h-full bg-transparent text-[#0F172A] font-delight">
        <SnackbarProvider>{children}</SnackbarProvider>
      </body>
    </html>
  );
}
