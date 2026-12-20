import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/LegalPageLayout";

export const metadata: Metadata = {
  title: "Website Terms — THE AMPLE",
  description:
    "Website terms governing access to and use of Ample Black and the First Seller Edition portal.",
};

export default function WebsiteTermsPage() {
  return (
    <LegalPageLayout
      title="Website Terms"
      summary="These terms govern your access to and use of the Ample Black First Seller Edition website operated by Intellaris Private Limited."
      sections={[
        {
          heading: "Acceptance of Terms",
          body: [
            "By accessing or using this website, you agree to comply with these Website Terms and all applicable laws and regulations in India.",
            "If you do not agree with any part of these terms, please refrain from using the site.",
          ],
        },
        {
          heading: "First Seller Edition Access",
          body: [
            "Access to the seller onboarding workspace requires a valid Ample Seller Reference (ASR) ID issued to invited businesses.",
            "Invitations are non-transferable and may be reviewed or revoked if misused or obtained without authorization.",
          ],
        },
        {
          heading: "Intellectual Property",
          body: [
            "All branding, wordmarks, illustrations, typography, audio assets, and interface elements displayed on this website belong to Ample Black, Intellaris Private Limited, unless otherwise stated.",
            "You may not copy, reproduce, redistribute, or modify any materials without prior written permission.",
          ],
        },
        {
          heading: "Acceptable Use",
          body: [
            "You agree not to interfere with the security or availability of the website, attempt unauthorized access to seller records, or submit false business information.",
          ],
        },
        {
          heading: "Changes to These Terms",
          body: [
            "We may update these Website Terms from time to time as Ample Store progresses toward launch. Continued use of the website after updates are published constitutes acceptance of the revised terms.",
          ],
        },
      ]}
    />
  );
}
