import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Text,
} from "@react-email/components";

const main = { backgroundColor: "#f6f4ef", fontFamily: "Georgia, serif" };
const container = {
  backgroundColor: "#ffffff",
  margin: "0 auto",
  padding: "32px",
  maxWidth: "560px",
};

const TEXT = {
  tr: {
    preview: "Kurumsal başvurunuz hakkında — GAIA Çiçeğe Dair",
    heading: "Başvurunuz hakkında",
    body: (n: string, c: string) => `Sayın ${n}, ${c} adına yaptığınız kurumsal başvuruyu şu an için onaylayamadık.`,
    reason: "Gerekçe",
    contact: "Sorularınız için bilgi@gaiacicegedair.com adresinden bize ulaşabilirsiniz.",
  },
  en: {
    preview: "About your corporate application — GAIA Çiçeğe Dair",
    heading: "About your application",
    body: (n: string, c: string) => `Dear ${n}, we are unable to approve the corporate application submitted for ${c} at this time.`,
    reason: "Reason",
    contact: "If you have any questions, please contact us at bilgi@gaiacicegedair.com.",
  },
};

export function FirmaReddedildiEmail({
  companyName,
  contactName,
  reason,
  lang = "tr",
}: {
  companyName: string;
  contactName: string;
  reason?: string;
  lang?: "tr" | "en";
}) {
  const t = TEXT[lang];
  return (
    <Html lang={lang}>
      <Head />
      <Preview>{t.preview}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Text style={{ color: "#5a6b4d", fontSize: "22px", letterSpacing: "1px" }}>
            GAIA · Çiçeğe Dair
          </Text>
          <Heading as="h2" style={{ color: "#1f2320" }}>
            {t.heading}
          </Heading>
          <Text style={{ color: "#4a4a44", fontSize: "15px" }}>
            {t.body(contactName, companyName)}
          </Text>
          {reason ? (
            <>
              <Hr />
              <Text style={{ color: "#8a8a82", fontSize: "12px", margin: 0 }}>
                {t.reason}
              </Text>
              <Text style={{ color: "#1f2320", fontSize: "15px" }}>{reason}</Text>
            </>
          ) : null}
          <Hr />
          <Text style={{ color: "#4a4a44", fontSize: "14px" }}>
            {t.contact}
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export default FirmaReddedildiEmail;
