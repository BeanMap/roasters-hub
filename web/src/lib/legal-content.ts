import type { OPERATOR } from "@/lib/operator";

/**
 * Legal pages of the demo version, in one place so the languages stay in step.
 * Describe only what the code really does (see lib/demo.ts). Before turning the
 * demo off, these texts must be rewritten: accounts, forms and newsletter are
 * described here as closed.
 */
export type LegalPageId = "privacy" | "terms" | "cookies" | "impressum";
/** A string is a paragraph, an array is a bullet list. */
export type LegalSection = { title: string; body: (string | string[])[] };
type Operator = typeof OPERATOR;

export const LEGAL_UPDATED: Record<string, string> = {
  pl: "Ostatnia aktualizacja: 24 grudnia 2026",
  en: "Last updated: 24 December 2026",
  de: "Letzte Aktualisierung: 24. Dezember 2026",
};

const pl = (o: Operator): Record<LegalPageId, LegalSection[]> => {
  const later = "zostanie podane przed publicznym udostępnieniem portalu";
  const contact = o.email ? `Napisz na adres ${o.email}.` : `Adres e-mail do kontaktu: ${later}.`;
  const operator = [`Imię i nazwisko: ${o.name ?? later}`, `Adres: ${o.address ?? later}`, `E-mail: ${o.email ?? later}`];
  return {
    impressum: [
      { title: "Czym jest Bean Map", body: ["Bean Map to prywatny, niekomercyjny projekt w wersji demonstracyjnej. Pokazuje, jak mógłby działać katalog palarni i kawiarni specialty.", "Projekt prowadzi osoba prywatna. Nie jest to działalność gospodarcza: niczego tu nie sprzedajemy, nie wyświetlamy reklam i nie pobieramy opłat."] },
      { title: "Kto prowadzi projekt", body: [operator] },
      { title: "Poprawka lub usunięcie wpisu", body: [`Jeśli wpis dotyczy Twojego lokalu, możesz poprosić o poprawkę albo usunięcie. Nie musisz podawać powodu. ${contact}`, "Podaj nazwę lokalu lub link do wpisu. Tą samą drogą zgłosisz zdjęcie, opis lub logo, do których masz prawa, oraz każdą treść, którą uważasz za niezgodną z prawem."] },
      { title: "Skąd pochodzą dane", body: ["Informacje o lokalach pochodzą z publicznie dostępnych stron i katalogów, między innymi European Coffee Trip i OpenStreetMap, a część to dane przykładowe. Nazwy i znaki towarowe należą do ich właścicieli.", "Zdjęcia są poglądowe i mogą nie przedstawiać danego miejsca. Część pochodzi z serwisu Unsplash. Mapa: © autorzy OpenStreetMap."] },
    ],
    terms: [
      { title: "Wersja demonstracyjna", body: ["Bean Map jest w wersji demonstracyjnej. Portal można bezpłatnie przeglądać bez zakładania konta. Może zmienić się, przestać działać lub zostać wyłączony w każdej chwili."] },
      { title: "Dane w katalogu", body: ["Dane mogą być przykładowe, niepełne lub nieaktualne. Dotyczy to także godzin otwarcia, certyfikatów, pochodzenia kaw i powiązań między palarniami a kawiarniami. Przed wizytą lub zakupem sprawdź je bezpośrednio w lokalu.", "Obecność w katalogu nie oznacza, że lokal współpracuje z Bean Map, poleca go albo potwierdził swój wpis. Oznaczenie „Polecane” to przykład działania portalu, a nie reklama ani ranking."] },
      { title: "Co jest wyłączone", body: ["W wersji demonstracyjnej nie działają:", ["zakładanie nowych kont,", "zgłaszanie palarni i kawiarni,", "dodawanie recenzji i zdjęć,", "zapis do newslettera."]] },
      { title: "Czego prosimy nie robić", body: ["Nie wolno zakłócać działania portalu, omijać zabezpieczeń, masowo kopiować danych ani używać portalu w sposób niezgodny z prawem."] },
      { title: "Uwagi i zgłoszenia", body: [`Błąd, naruszenie praw albo prośbę o usunięcie wpisu możesz zgłosić bez podawania powodu. ${contact}`] },
      { title: "Twoje prawa", body: ["Te zasady nie ograniczają praw, które przysługują Ci z mocy przepisów."] },
    ],
    privacy: [
      { title: "Kto odpowiada za dane", body: ["Administratorem danych jest osoba prywatna prowadząca projekt Bean Map:", operator] },
      { title: "Gdy tylko przeglądasz portal", body: ["Nie zakładasz konta, nie wypełniasz formularzy i nie prowadzimy statystyk odwiedzin. Do wyświetlenia strony potrzebne są jednak dane techniczne:", ["Vercel (hosting) i Cloudflare (ochrona i ruch sieciowy) przetwarzają adres IP, typ przeglądarki i czas wejścia, aby dostarczyć i zabezpieczyć stronę.", "OpenStreetMap otrzymuje adres IP przeglądarki, gdy wyświetlasz mapę, bo z jego serwerów pobierane są jej fragmenty.", "Twoja lokalizacja jest używana tylko po kliknięciu przycisku na mapie i zgodzie w przeglądarce. Portal jej nie zapisuje, ale OpenStreetMap otrzymuje zapytania o fragmenty mapy tej okolicy."], "Podstawą jest prawnie uzasadniony interes: działanie i bezpieczeństwo strony (art. 6 ust. 1 lit. f RODO)."] },
      { title: "Dane lokali", body: ["Katalog zawiera dane firm z publicznych źródeł: nazwę, adres, stronę, profil w mediach społecznościowych, a czasem telefon lub e-mail. Gdy firmę prowadzi jedna osoba, mogą to być jej dane osobowe.", "Pochodzą z publicznych stron i katalogów, między innymi European Coffee Trip i OpenStreetMap. Podstawą jest prawnie uzasadniony interes: pokazanie działania katalogu miejsc (art. 6 ust. 1 lit. f RODO). Przechowujemy je do końca projektu albo do czasu, gdy poprosisz o usunięcie."] },
      { title: "Wcześniejsze konta i zapisy", body: ["Nowych kont ani zapisów do newslettera nie przyjmujemy. Dane podane wcześniej (konto, zgłoszenia, zapisane miejsca, zdjęcia, adres do newslettera, uproszczone statystyki odwiedzin profili) mogą być nadal przechowywane do czasu usunięcia. Newslettera nie wysyłamy.", "Konto usuniesz w swoim panelu, a o usunięcie pozostałych danych możesz poprosić.", ["Clerk obsługuje logowanie.", "Neon przechowuje bazę danych.", "Uploadthing przechowuje przesłane zdjęcia.", "Resend obsługuje wiadomości e-mail."]] },
      { title: "Przekazywanie poza Europę", body: ["Część wymienionych dostawców ma siedzibę w USA, więc dane mogą być tam przetwarzane. Zasady i zabezpieczenia opisują oni w swoich politykach prywatności."] },
      { title: "Twoje prawa", body: ["Możesz poprosić o dostęp do danych, ich poprawienie, usunięcie, ograniczenie przetwarzania lub przeniesienie. Możesz też sprzeciwić się ich przetwarzaniu albo wycofać wcześniejszą zgodę.", contact, "Możesz również złożyć skargę do Prezesa Urzędu Ochrony Danych Osobowych (uodo.gov.pl)."] },
    ],
    cookies: [
      { title: "Tylko to, co niezbędne", body: ["Wersja demonstracyjna nie używa cookies reklamowych, śledzących ani statystycznych."] },
      { title: "Cookies", body: [["beta_auth: pamięta przez 24 godziny, że podano kod dostępu.", "NEXT_LOCALE: pamięta wybrany język.", "Cookies serwisu Clerk: pojawiają się dopiero na stronie logowania, w panelu konta i w panelu administratora. Utrzymują zalogowanie.", "Cloudflare może ustawić techniczne cookies służące ochronie przed atakami."]] },
      { title: "Pamięć przeglądarki", body: ["Przeglądarka zapisuje lokalnie dwie rzeczy: czy ostatnio wybrano palarnie czy kawiarnie (beanmap_entity_type) i czy zamknięto informację o cookies (beanmap_cookie_banner_dismissed). Nie wysyłamy ich na serwer.", "Mogły w niej też zostać robocze wersje formularzy wypełnianych przed włączeniem wersji demonstracyjnej."] },
      { title: "Jak je usunąć", body: ["Cookies i dane stron usuniesz w ustawieniach przeglądarki. Po usunięciu trzeba będzie ponownie wpisać kod dostępu."] },
    ],
  };
};

const en = (o: Operator): Record<LegalPageId, LegalSection[]> => {
  const later = "to be given before the site opens to the public";
  const contact = o.email ? `Write to ${o.email}.` : `Contact e-mail: ${later}.`;
  const operator = [`Name: ${o.name ?? later}`, `Address: ${o.address ?? later}`, `E-mail: ${o.email ?? later}`];
  return {
    impressum: [
      { title: "What Bean Map is", body: ["Bean Map is a private, non-commercial project in a demo version. It shows how a directory of specialty roasters and cafés could work.", "It is run by a private individual, not a business. Nothing is sold here, there are no ads and no fees."] },
      { title: "Who runs the project", body: [operator] },
      { title: "Corrections and removal", body: [`If an entry is about your business, you can ask for a correction or removal. You do not need to give a reason. ${contact}`, "Include the name of the business or a link to the entry. Use the same address to report a photo, description or logo you hold rights to, or any content you believe is illegal."] },
      { title: "Where the data comes from", body: ["Information about places comes from publicly available websites and directories, including European Coffee Trip and OpenStreetMap, and some of it is sample data. Names and trademarks belong to their owners.", "Photos are illustrative and may not show the actual place. Some come from Unsplash. Map: © OpenStreetMap contributors."] },
    ],
    terms: [
      { title: "Demo version", body: ["Bean Map is a demo. You can browse it free of charge and without an account. It may change, stop working or be taken down at any time."] },
      { title: "Data in the directory", body: ["The data may be sample, incomplete or out of date. This includes opening hours, certifications, coffee origins and links between roasters and cafés. Check with the business before you visit or buy.", "Being listed does not mean that a business works with Bean Map, recommends it or has confirmed its entry. The “Featured” label shows how the site could work. It is not advertising or a ranking."] },
      { title: "What is turned off", body: ["The demo does not offer:", ["new accounts,", "roastery and café submissions,", "reviews and photo uploads,", "newsletter sign-up."]] },
      { title: "What you must not do", body: ["Do not disrupt the site, bypass its security, copy data in bulk or use the site unlawfully."] },
      { title: "Reports", body: [`You can report an error or an infringement, or ask for an entry to be removed, without giving a reason. ${contact}`] },
      { title: "Your rights", body: ["These terms do not limit the rights you have by law."] },
    ],
    privacy: [
      { title: "Who is responsible", body: ["The data controller is the private individual who runs the Bean Map project:", operator] },
      { title: "When you only browse", body: ["There is no account to open and no form to fill in, and we keep no visit statistics. Some technical data is still needed to show you the site:", ["Vercel (hosting) and Cloudflare (network and protection) process your IP address, browser type and time of visit to deliver and secure the site.", "OpenStreetMap receives your browser's IP address when you view a map, because map images load from its servers.", "Your location is used only after you click the button on the map and allow it in your browser. The site does not store it, but OpenStreetMap receives requests for map images of that area."], "The legal basis is legitimate interest: running and securing the site (Art. 6(1)(f) GDPR)."] },
      { title: "Data about places", body: ["The directory contains business data from public sources: name, address, website, social media profile and sometimes a phone number or e-mail. Where a business is run by one person, this may be their personal data.", "It comes from public websites and directories, including European Coffee Trip and OpenStreetMap. The legal basis is legitimate interest: showing how a directory of places works (Art. 6(1)(f) GDPR). We keep it until the project ends or you ask us to remove it."] },
      { title: "Earlier accounts and sign-ups", body: ["We do not accept new accounts or newsletter sign-ups. Data given earlier (account, submissions, saved places, photos, newsletter address, basic profile visit statistics) may still be stored until it is deleted. We do not send the newsletter.", "You can delete your account in your dashboard and ask us to delete the rest.", ["Clerk handles sign-in.", "Neon stores the database.", "Uploadthing stores uploaded photos.", "Resend handles e-mail."]] },
      { title: "Transfers outside Europe", body: ["Some of these providers are based in the USA, so data may be processed there. Their privacy policies describe the rules and safeguards."] },
      { title: "Your rights", body: ["You can ask for access to your data, correction, deletion, restriction or portability. You can also object to its use or withdraw earlier consent.", contact, "You may also complain to a data protection authority. In Poland this is the President of the Personal Data Protection Office (uodo.gov.pl)."] },
    ],
    cookies: [
      { title: "Essential only", body: ["The demo uses no advertising, tracking or analytics cookies."] },
      { title: "Cookies", body: [["beta_auth: remembers for 24 hours that the access code was entered.", "NEXT_LOCALE: remembers your language.", "Clerk cookies: set only on the sign-in page, in the account dashboard and in the admin panel. They keep you signed in.", "Cloudflare may set technical cookies that protect the site from attacks."]] },
      { title: "Browser storage", body: ["Your browser stores two things locally: whether you last chose roasters or cafés (beanmap_entity_type) and whether you closed the cookie notice (beanmap_cookie_banner_dismissed). We do not send them to the server.", "It may also still hold drafts of forms you filled in before the demo version was turned on."] },
      { title: "How to delete them", body: ["You can delete cookies and site data in your browser settings. You will then need to enter the access code again."] },
    ],
  };
};

const de = (o: Operator): Record<LegalPageId, LegalSection[]> => {
  const later = "wird vor der öffentlichen Freigabe angegeben";
  const contact = o.email ? `Schreibe an ${o.email}.` : `E-Mail-Adresse für Kontakt: ${later}.`;
  const operator = [`Name: ${o.name ?? later}`, `Anschrift: ${o.address ?? later}`, `E-Mail: ${o.email ?? later}`];
  return {
    impressum: [
      { title: "Was Bean Map ist", body: ["Bean Map ist ein privates, nicht kommerzielles Projekt in einer Demoversion. Es zeigt, wie ein Verzeichnis für Specialty-Röstereien und Cafés funktionieren könnte.", "Betrieben wird es von einer Privatperson, nicht von einem Unternehmen. Hier wird nichts verkauft, es gibt keine Werbung und keine Gebühren."] },
      { title: "Wer das Projekt betreibt", body: [operator] },
      { title: "Korrektur oder Löschung", body: [`Wenn ein Eintrag deinen Betrieb betrifft, kannst du eine Korrektur oder Löschung verlangen. Einen Grund musst du nicht nennen. ${contact}`, "Gib den Namen des Betriebs oder den Link zum Eintrag an. Auf demselben Weg kannst du Fotos, Texte oder Logos melden, an denen du Rechte hast, sowie Inhalte, die du für rechtswidrig hältst."] },
      { title: "Woher die Daten stammen", body: ["Die Angaben zu den Orten stammen aus öffentlich zugänglichen Websites und Verzeichnissen, unter anderem European Coffee Trip und OpenStreetMap. Ein Teil sind Beispieldaten. Namen und Marken gehören ihren Inhabern.", "Fotos sind Symbolbilder und zeigen möglicherweise nicht den jeweiligen Ort. Einige stammen von Unsplash. Karte: © OpenStreetMap-Mitwirkende."] },
    ],
    terms: [
      { title: "Demoversion", body: ["Bean Map ist eine Demoversion. Du kannst sie kostenlos und ohne Konto ansehen. Sie kann sich jederzeit ändern, ausfallen oder abgeschaltet werden."] },
      { title: "Daten im Verzeichnis", body: ["Die Daten können Beispiele, unvollständig oder veraltet sein. Das gilt auch für Öffnungszeiten, Zertifizierungen, Kaffeeherkunft und Verbindungen zwischen Röstereien und Cafés. Prüfe sie vor einem Besuch oder Kauf direkt beim Betrieb.", "Ein Eintrag bedeutet nicht, dass der Betrieb mit Bean Map zusammenarbeitet, es empfiehlt oder den Eintrag bestätigt hat. Die Kennzeichnung „Empfohlen“ zeigt nur, wie das Portal funktionieren könnte. Sie ist weder Werbung noch Rangliste."] },
      { title: "Was deaktiviert ist", body: ["In der Demoversion gibt es nicht:", ["neue Konten,", "Meldungen von Röstereien und Cafés,", "Bewertungen und Foto-Uploads,", "Newsletter-Anmeldung."]] },
      { title: "Was nicht erlaubt ist", body: ["Störe den Betrieb nicht, umgehe keine Schutzmaßnahmen, kopiere keine Daten in großem Umfang und nutze das Portal nicht rechtswidrig."] },
      { title: "Hinweise und Meldungen", body: [`Fehler, Rechtsverletzungen oder den Wunsch nach Löschung eines Eintrags kannst du ohne Angabe von Gründen melden. ${contact}`] },
      { title: "Deine Rechte", body: ["Diese Bedingungen schränken deine gesetzlichen Rechte nicht ein."] },
    ],
    privacy: [
      { title: "Wer verantwortlich ist", body: ["Verantwortlich ist die Privatperson, die das Projekt Bean Map betreibt:", operator] },
      { title: "Wenn du das Portal nur ansiehst", body: ["Du legst kein Konto an, füllst keine Formulare aus und wir führen keine Besuchsstatistik. Für die Anzeige der Seite sind trotzdem technische Daten nötig:", ["Vercel (Hosting) und Cloudflare (Netzwerk und Schutz) verarbeiten IP-Adresse, Browsertyp und Zeitpunkt des Besuchs, um die Seite auszuliefern und zu schützen.", "OpenStreetMap erhält die IP-Adresse deines Browsers, wenn du eine Karte ansiehst, weil die Kartenbilder von dort geladen werden.", "Dein Standort wird nur verwendet, wenn du auf die Schaltfläche in der Karte klickst und im Browser zustimmst. Das Portal speichert ihn nicht, aber OpenStreetMap erhält Anfragen nach Kartenbildern dieser Umgebung."], "Rechtsgrundlage ist das berechtigte Interesse an Betrieb und Sicherheit der Seite (Art. 6 Abs. 1 lit. f DSGVO)."] },
      { title: "Daten der Betriebe", body: ["Das Verzeichnis enthält Unternehmensdaten aus öffentlichen Quellen: Name, Anschrift, Website, Social-Media-Profil und manchmal Telefonnummer oder E-Mail. Wird ein Betrieb von einer einzelnen Person geführt, können das personenbezogene Daten sein.", "Sie stammen aus öffentlichen Websites und Verzeichnissen, unter anderem European Coffee Trip und OpenStreetMap. Rechtsgrundlage ist das berechtigte Interesse, die Funktion eines Ortsverzeichnisses zu zeigen (Art. 6 Abs. 1 lit. f DSGVO). Wir speichern sie bis zum Ende des Projekts oder bis du die Löschung verlangst."] },
      { title: "Frühere Konten und Anmeldungen", body: ["Neue Konten und Newsletter-Anmeldungen nehmen wir nicht an. Früher angegebene Daten (Konto, Meldungen, gespeicherte Orte, Fotos, Newsletter-Adresse, einfache Statistik der Profilbesuche) können bis zur Löschung noch gespeichert sein. Wir versenden keinen Newsletter.", "Dein Konto kannst du in deinem Dashboard löschen, die Löschung der übrigen Daten kannst du verlangen.", ["Clerk übernimmt die Anmeldung.", "Neon speichert die Datenbank.", "Uploadthing speichert hochgeladene Fotos.", "Resend verarbeitet E-Mails."]] },
      { title: "Übermittlung außerhalb Europas", body: ["Einige dieser Anbieter haben ihren Sitz in den USA, daher können Daten dort verarbeitet werden. Regeln und Garantien beschreiben sie in ihren Datenschutzerklärungen."] },
      { title: "Deine Rechte", body: ["Du kannst Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung oder Datenübertragung verlangen. Du kannst der Verarbeitung auch widersprechen oder eine frühere Einwilligung widerrufen.", contact, "Du kannst dich außerdem bei einer Datenschutzbehörde beschweren. In Polen ist das der Präsident des Amtes für den Schutz personenbezogener Daten (uodo.gov.pl)."] },
    ],
    cookies: [
      { title: "Nur das Notwendige", body: ["Die Demoversion verwendet keine Werbe-, Tracking- oder Statistik-Cookies."] },
      { title: "Cookies", body: [["beta_auth: merkt sich 24 Stunden lang, dass der Zugangscode eingegeben wurde.", "NEXT_LOCALE: merkt sich die gewählte Sprache.", "Cookies von Clerk: werden erst auf der Anmeldeseite, im Konto-Dashboard und im Adminbereich gesetzt. Sie halten dich angemeldet.", "Cloudflare kann technische Cookies zum Schutz vor Angriffen setzen."]] },
      { title: "Browserspeicher", body: ["Dein Browser speichert lokal zwei Angaben: ob du zuletzt Röstereien oder Cafés gewählt hast (beanmap_entity_type) und ob du den Cookie-Hinweis geschlossen hast (beanmap_cookie_banner_dismissed). Wir senden sie nicht an den Server.", "Dort können auch noch Entwürfe von Formularen liegen, die du vor dem Start der Demoversion ausgefüllt hast."] },
      { title: "So löschst du sie", body: ["Cookies und Websitedaten löschst du in den Browsereinstellungen. Danach musst du den Zugangscode erneut eingeben."] },
    ],
  };
};

const CONTENT = { pl, en, de };

export function legalSections(page: LegalPageId, locale: string, operator: Operator): LegalSection[] {
  return (CONTENT[locale as keyof typeof CONTENT] ?? pl)(operator)[page];
}
