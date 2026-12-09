import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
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
    preview: "Kurumsal başvurunuz onaylandı — GAIA Çiçeğe Dair",
    welcome: (c: string) => `Hoş geldiniz, ${c}`,
    body: (n: string) =>
      `Sayın ${n}, kurumsal başvurunuz onaylandı. Artık portal üzerinden sipariş oluşturabilir, takviminizi yönetebilir ve raporlarınıza ulaşabilirsiniz.`,
    login: "Portala giriş yap",
  },
  en: {
    preview: "Your corporate account has been approved — GAIA Çiçeğe Dair",
    welcome: (c: string) => `Welcome, ${c}`,
    body: (n: string) =>
      `Dear ${n}, your corporate application has been approved. You can now place orders, manage your calendar and access your reports through the portal.`,
    login: "Sign in to the portal",
  },
};

export function FirmaOnaylandiEmail({
  companyName,
  contactName,
  loginUrl,
  lang = "tr",
}: {
  companyName: string;
  contactName: string;
  loginUrl: string;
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
            {t.welcome(companyName)}
          </Heading>
          <Text style={{ color: "#4a4a44", fontSize: "15px" }}>
            {t.body(contactName)}
          </Text>
          <Hr />
          <Text style={{ fontSize: "15px" }}>
            <Link href={loginUrl} style={{ color: "#5a6b4d" }}>
              {t.login}
            </Link>
          </Text>
          <Text style={{ color: "#8a8a82", fontSize: "12px" }}>
            GAIA Çiçeğe Dair · İstanbul
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export default FirmaOnaylandiEmail;
