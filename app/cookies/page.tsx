import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/LegalPageLayout";

export const metadata: Metadata = {
  title: "Cookies Policy — THE AMPLE",
  description:
    "Details on how cookies and local storage technologies are used on the Ample Black website.",
};

export default function CookiesPage() {
  return (
    <LegalPageLayout
      title="Cookies Policy"
      summary="This policy describes how Ample Black uses cookies and similar browser technologies to deliver a smooth, reliable experience."
      sections={[
        {
          heading: "What Are Cookies?",
          body: [
            "Cookies are small text files stored on your device by your browser when you visit a website. They help preserve session state, interface preferences, and security.",
          ],
        },
        {
          heading: "Essential Cookies",
          body: [
            "We use strictly necessary storage mechanisms required for core navigation, form interactions, and basic site reliability. These cannot be disabled without affecting how the site works.",
          ],
        },
        {
          heading: "Preference & Performance",
          body: [
            "Where applicable, lightweight preferences such as sound playback state or UI dismissals may be remembered during your visit to keep interactions effortless.",
          ],
        },
        {
          heading: "Managing Cookies",
          body: [
            "You can control or delete cookies at any time through your browser settings. Please note that disabling certain storage features may affect parts of the site experience.",
          ],
        },
      ]}
    />
  );
}
