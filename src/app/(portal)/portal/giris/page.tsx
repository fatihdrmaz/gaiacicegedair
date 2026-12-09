import { PortalLogin } from '@/components/portal/auth';
import { FloatingLangSwitch } from '@/components/portal/i18n';
export default function GirisPage() {
  return (
    <>
      <FloatingLangSwitch />
      <PortalLogin />
    </>
  );
}
