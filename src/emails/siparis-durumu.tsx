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

const STATUS_TEXT_EN: Record<string, { title: string; body: string }> = {
  paid: {
    title: "Your payment has been received",
    body: "We have received your card payment and your order has been added to our production schedule. You can track it from your corporate portal.",
  },
  approved: {
    title: "Your order has been approved",
    body: "Your request has been approved by the GAIA team and added to our production schedule.",
  },
  delivered: {
    title: "Your order has been delivered",
    body: "Your flowers have been delivered. Thank you for choosing us.",
  },
};

const STATUS_TEXT: Record<string, { title: string; body: string }> = {
  paid: {
    title: "Ödemeniz alındı",
    body: "Kart ödemeniz alındı ve siparişiniz üretim planına eklendi. Siparişin durumunu kurumsal panelinizden takip edebilirsiniz.",
  },
  approved: {
    title: "Siparişiniz onaylandı",
    body: "Talebiniz GAIA ekibi tarafından onaylandı ve üretim planına alındı.",
  },
  delivered: {
    title: "Siparişiniz teslim edildi",
    body: "Çiçekleriniz teslim edildi. Bizi tercih ettiğiniz için teşekkür ederiz.",
  },
};

export function SiparisDurumuEmail({
  recipientName,
  orderType,
  status,
  lang = "tr",
}: {
  recipientName: string;
  orderType: string;
  status: "paid" | "approved" | "delivered";
  lang?: "tr" | "en";
}) {
  const t = (lang === "en" ? STATUS_TEXT_EN : STATUS_TEXT)[status];
  return (
    <Html lang={lang}>
      <Head />
      <Preview>{t.title} — GAIA Çiçeğe Dair</Preview>
      <Body style={main}>
        <Container style={container}>
          <Text style={{ color: "#5a6b4d", fontSize: "22px", letterSpacing: "1px" }}>
            GAIA · Çiçeğe Dair
          </Text>
          <Heading as="h2" style={{ color: "#1f2320" }}>
            {t.title}
          </Heading>
          <Text style={{ color: "#4a4a44", fontSize: "15px" }}>
            {lang === "en"
              ? <>Dear {recipientName}, an update on your request <strong>{orderType}</strong>:{" "}{t.body}</>
              : <>Sayın {recipientName}, <strong>{orderType}</strong> talebiniz hakkında:{" "}{t.body}</>}
          </Text>
          <Hr />
          <Text style={{ color: "#8a8a82", fontSize: "12px" }}>
            GAIA Çiçeğe Dair · İstanbul
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export default SiparisDurumuEmail;
