import { ClerkProvider } from "@clerk/nextjs";
import { AccountUi } from "@/components/shared/AccountUi";
import { clerkLocalization } from "@/lib/clerk-localization";
import { DEMO_MODE } from "@/lib/demo";
import { localePath } from "@/lib/seo";

type Props = { locale: string; children: React.ReactNode };

function Clerk({ locale, children }: Props) {
  return (
    <ClerkProvider
      localization={clerkLocalization(locale)}
      signInUrl={localePath(locale, "/sign-in")}
      signUpUrl={localePath(locale, "/sign-up")}
    >
      <AccountUi>{children}</AccountUi>
    </ClerkProvider>
  );
}

/** Whole site. In the demo public pages do not load Clerk, so visitors get no account cookies. */
export function SiteAuthProvider(props: Props) {
  return DEMO_MODE ? props.children : <Clerk {...props} />;
}

/** Sign-in, dashboard and admin: these need Clerk even in the demo. */
export function AccountAreaProvider(props: Props) {
  return DEMO_MODE ? <Clerk {...props} /> : props.children;
}
