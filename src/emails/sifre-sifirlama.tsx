import { Body, Container, Head, Heading, Hr, Html, Link, Preview, Text } from "@react-email/components";

const main = { backgroundColor: "#f6f4ef", fontFamily: "Georgia, serif" };
const container = { backgroundColor: "#ffffff", margin: "0 auto", padding: "32px", maxWidth: "560px" };

const TEXT = {
  tr: {
    preview: "Şifre sıfırlama bağlantınız — GAIA Çiçeğe Dair",
    heading: "Şifrenizi sıfırlayın",
    body: "Hesabınız için bir şifre sıfırlama talebi aldık. Yeni şifrenizi belirlemek için aşağıdaki bağlantıya tıklayın. Bağlantı 1 saat geçerlidir.",
    cta: "Yeni şifre belirle",
    ignore: "Bu talebi siz yapmadıysanız bu e-postayı dikkate almayın; şifreniz değişmez.",
  },
  en: {
    preview: "Your password reset link — GAIA Çiçeğe Dair",
    heading: "Reset your password",
    body: "We received a request to reset the password for your account. Click the link below to set a new password. The link is valid for 1 hour.",
    cta: "Set a new password",
    ignore: "If you didn't request this, you can ignore this email; your password won't change.",
  },
};

export function SifreSifirlamaEmail({ resetUrl, lang = "tr" }: { resetUrl: string; lang?: "tr" | "en" }) {
  const t = TEXT[lang];
  return (
    <Html lang={lang}>
      <Head />
      <Preview>{t.preview}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Text style={{ color: "#5a6b4d", fontSize: "22px", letterSpacing: "1px" }}>GAIA · Çiçeğe Dair</Text>
          <Heading as="h2" style={{ color: "#1f2320" }}>{t.heading}</Heading>
          <Text style={{ color: "#4a4a44", fontSize: "15px" }}>{t.body}</Text>
          <Text style={{ fontSize: "15px" }}>
            <Link href={resetUrl} style={{ color: "#ffffff", background: "#3e5c4a", padding: "10px 18px", borderRadius: "6px", textDecoration: "none" }}>
              {t.cta}
            </Link>
          </Text>
          <Hr />
          <Text style={{ color: "#8a8a82", fontSize: "12px" }}>{t.ignore}</Text>
        </Container>
      </Body>
    </Html>
  );
}

export default SifreSifirlamaEmail;
