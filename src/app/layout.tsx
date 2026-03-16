import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { SiteHeader } from "@/components/site-header";
import { ThemeProvider } from "@/components/theme-provider";
import Script from "next/script";
import { Toaster } from "sonner";
import AppBoot from "@/components/app-boot";
import { cookies } from "next/headers";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "FarmZap",
  description: "Modern Farm Management",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const preset = cookies().get("themePreset")?.value || undefined
  const sidebarState = cookies().get("sidebar_state")
  const defaultOpen = sidebarState ? sidebarState.value === "true" : true

  return (
    <html lang="pt-BR" suppressHydrationWarning data-theme-preset={preset}>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Script
          id="theme-preset-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var preset = localStorage.getItem('themePreset');
                if (preset) {
                  document.documentElement.setAttribute('data-theme-preset', preset);
                }
              } catch (e) {}
            `,
          }}
        />
        <ThemeProvider attribute="class" defaultTheme="system" disableTransitionOnChange>
          <SidebarProvider defaultOpen={defaultOpen}>
            <AppBoot>
              <AppSidebar />
              <SidebarInset>
                <SiteHeader />
                <Toaster richColors position="top-center" />
                {children}
              </SidebarInset>
            </AppBoot>
          </SidebarProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
