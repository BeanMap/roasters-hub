import type { ComponentProps } from "react";
import type { ClerkProvider } from "@clerk/nextjs";

type Localization = NonNullable<ComponentProps<typeof ClerkProvider>["localization"]>;

/**
 * Sign-in dialog and account menu in Polish and German. Only the texts people
 * actually meet are listed: Clerk falls back to English for the rest, and the
 * full language packs would add ~50 kB to every page.
 */
const LOCALIZATIONS: Record<string, Localization> = {
  pl: {
    dividerText: "lub",
    formButtonPrimary: "Dalej",
    formFieldLabel__emailAddress: "Adres e-mail",
    formFieldLabel__password: "Hasło",
    formFieldLabel__firstName: "Imię",
    formFieldLabel__lastName: "Nazwisko",
    formFieldInputPlaceholder__emailAddress: "Wpisz adres e-mail",
    formFieldInputPlaceholder__password: "Wpisz hasło",
    formFieldAction__forgotPassword: "Nie pamiętasz hasła?",
    formFieldHintText__optional: "Opcjonalnie",
    socialButtonsBlockButton: "Kontynuuj z {{provider|titleize}}",
    backButton: "Wstecz",
    signIn: {
      start: { title: "Zaloguj się do Bean Map", subtitle: "Miło Cię widzieć! Zaloguj się, aby kontynuować", actionText: "Nie masz konta?", actionLink: "Załóż konto" },
      password: { title: "Wpisz hasło", subtitle: "Hasło do Twojego konta", actionLink: "Użyj innej metody" },
      emailCode: { title: "Sprawdź pocztę", subtitle: "Wysłaliśmy kod, aby potwierdzić logowanie", formTitle: "Kod weryfikacyjny", resendButton: "Nie masz kodu? Wyślij ponownie" },
    },
    signUp: {
      start: { title: "Załóż konto w Bean Map", subtitle: "Wypełnij dane, aby zacząć", actionText: "Masz już konto?", actionLink: "Zaloguj się" },
      emailCode: { title: "Potwierdź adres e-mail", subtitle: "Wpisz kod, który wysłaliśmy e-mailem", formTitle: "Kod weryfikacyjny", resendButton: "Nie masz kodu? Wyślij ponownie" },
    },
    userButton: { action__manageAccount: "Ustawienia konta", action__signOut: "Wyloguj się" },
  },
  de: {
    dividerText: "oder",
    formButtonPrimary: "Weiter",
    formFieldLabel__emailAddress: "E-Mail-Adresse",
    formFieldLabel__password: "Passwort",
    formFieldLabel__firstName: "Vorname",
    formFieldLabel__lastName: "Nachname",
    formFieldInputPlaceholder__emailAddress: "E-Mail-Adresse eingeben",
    formFieldInputPlaceholder__password: "Passwort eingeben",
    formFieldAction__forgotPassword: "Passwort vergessen?",
    formFieldHintText__optional: "Optional",
    socialButtonsBlockButton: "Weiter mit {{provider|titleize}}",
    backButton: "Zurück",
    signIn: {
      start: { title: "Bei Bean Map anmelden", subtitle: "Schön, dass du da bist! Melde dich an, um fortzufahren", actionText: "Noch kein Konto?", actionLink: "Registrieren" },
      password: { title: "Passwort eingeben", subtitle: "Das Passwort deines Kontos", actionLink: "Andere Methode verwenden" },
      emailCode: { title: "E-Mails prüfen", subtitle: "Wir haben dir einen Code zur Anmeldung geschickt", formTitle: "Bestätigungscode", resendButton: "Keinen Code erhalten? Erneut senden" },
    },
    signUp: {
      start: { title: "Konto bei Bean Map erstellen", subtitle: "Fülle die Angaben aus, um loszulegen", actionText: "Schon ein Konto?", actionLink: "Anmelden" },
      emailCode: { title: "E-Mail-Adresse bestätigen", subtitle: "Gib den Code aus unserer E-Mail ein", formTitle: "Bestätigungscode", resendButton: "Keinen Code erhalten? Erneut senden" },
    },
    userButton: { action__manageAccount: "Kontoeinstellungen", action__signOut: "Abmelden" },
  },
};

export function clerkLocalization(locale: string): Localization | undefined {
  return LOCALIZATIONS[locale];
}
