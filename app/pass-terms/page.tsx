import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/LegalPageLayout";

export const metadata: Metadata = {
  title: "Member Pass T&Cs — THE AMPLE",
  description:
    "Terms and conditions governing the Ample Black ACI Card private membership pass.",
};

export default function PassTermsPage() {
  return (
    <LegalPageLayout
      title="Member Pass T&Cs"
      summary="Terms governing the issuance, scope, and use of the Ample Black ACI Card private membership pass."
      sections={[
        {
          heading: "Nature of the Pass",
          body: [
            "The Ample Black ACI Card is a private membership pass issued by Ample, operated by Intellaris Private Limited.",
            "It is not a credit card, debit card, prepaid payment instrument (PPI), or banking instrument.",
          ],
        },
        {
          heading: "Membership Privileges",
          body: [
            "Eligible pass holders may receive access to curated store experiences, partner privileges, and member benefits subject to availability, geography, and program rules.",
          ],
        },
        {
          heading: "Facilitation Role",
          body: [
            "Ample operates as a technology and service facilitation platform and does not independently undertake banking or lending activities. Any financial services are facilitated through regulated service partners where applicable.",
          ],
        },
        {
          heading: "Eligibility & Verification",
          body: [
            "Issuance and continued access remain subject to verification requirements, partner terms, and applicable regulatory obligations.",
          ],
        },
      ]}
    />
  );
}
