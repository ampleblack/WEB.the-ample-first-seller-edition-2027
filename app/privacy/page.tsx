import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/LegalPageLayout";

export const metadata: Metadata = {
  title: "Privacy Policy — THE AMPLE",
  description:
    "How Ample Black and Intellaris Private Limited collect, use, and safeguard your information.",
};

export default function PrivacyPage() {
  return (
    <LegalPageLayout
      title="Privacy Policy"
      summary="Your privacy matters. This policy explains what information we collect during the First Seller Edition and how we protect and use it."
      sections={[
        {
          heading: "Information We Collect",
          body: [
            "When you verify an invitation using your Ample Seller Reference (ASR) ID or submit seller onboarding details, we may collect your name, business name, contact email, product catalogue information, and store preferences.",
            "We may also collect basic technical metadata such as browser type and device viewport size to maintain site performance and security.",
          ],
        },
        {
          heading: "How We Use Your Information",
          body: [
            "We use collected information to verify seller invitations, facilitate store setup and catalogue review, communicate onboarding updates, and improve the Ample Store launch experience.",
          ],
        },
        {
          heading: "Data Sharing & Protection",
          body: [
            "We do not sell personal or business information to third parties. Data may be shared only with trusted infrastructure or regulated service partners where necessary to deliver platform services.",
            "We apply reasonable administrative and technical safeguards to protect stored records against unauthorized access.",
          ],
        },
        {
          heading: "Your Rights",
          body: [
            "You may request access to, correction of, or deletion of your submitted seller onboarding information by emailing founder@ample.black.",
          ],
        },
      ]}
    />
  );
}
