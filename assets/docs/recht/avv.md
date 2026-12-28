# Auftragsverarbeitungsvertrag nach Art. 28 DSGVO (Entwurf)

zwischen dem Nutzer der Software (Verantwortlicher, „Auftraggeber“) und
[Anbieter] („Auftragnehmer“).

## 1. Gegenstand und Dauer

Der Auftragnehmer speichert und verarbeitet im Rahmen der Software
personenbezogene Daten, die der Auftraggeber eingibt. Der Vertrag gilt für
die Dauer der Nutzung der Software.

## 2. Art der Daten und Betroffene

<!-- AA06 A7T Entwurf [extern prüfen] (OP-181): Betroffene und Daten so, wie
die App sie verarbeitet (docs/pruefvorbereitung/01 Teil B). Gleich halten mit
docs/testbetrieb/vorlagen/02_AV-Vertrag.md § 2. -->
- Betroffene: Kunden, Interessenten und Ansprechpartner des Auftraggebers;
  Mitarbeiter und Inhaber des Auftraggebers; Absender und Empfänger von
  E-Mails im verbundenen Postfach.
- Daten zu Kunden: Namen, Anschriften, Telefonnummern, E-Mail-Adressen,
  ggf. USt-IdNr., Inhalte von Angeboten und Rechnungen, Zahlungseingänge,
  Fotos und Nachweise, Unterschriften, Termine.
- Daten zu Mitarbeitern: Name, E-Mail, Rolle, Einsätze, Arbeitszeiten,
  Abwesenheiten (Urlaub, Krankmeldungen), mit Zustimmung Wohnort (PLZ und
  Ort), ggf. Push-Adresse des Browsers.
- Besondere Kategorien (Art. 9 DSGVO): Krankmeldungen (Tage) sind
  Gesundheitsdaten; dazu, wenn die Funktion freigeschaltet ist, freiwillig
  hochgeladene Arbeitsunfähigkeitsbescheinigungen. Technische Maßnahmen dazu
  in der Anlage. [rechtlich prüfen lassen]
- E-Mails im verbundenen Postfach (Absender, Empfänger, Inhalt).
- Zugangsdaten der Nutzer (E-Mail, Passwort nur als Hash).

## 3. Pflichten des Auftragnehmers

- Verarbeitung nur auf dokumentierte Weisung des Auftraggebers (die
  Funktionen der Software gelten als Weisung).
- Vertraulichkeit aller beteiligten Personen.
- Technische und organisatorische Maßnahmen nach Art. 32 DSGVO (Anlage).
- Unterstützung bei Anfragen Betroffener und bei Datenpannen; Meldung von
  Datenpannen unverzüglich, möglichst innerhalb von 24 Stunden.
- Löschung oder Rückgabe aller Daten nach Vertragsende.
- Nachweis der Einhaltung auf Anfrage.

## 4. Unterauftragsverarbeiter

Der Auftraggeber stimmt folgenden Unterauftragsverarbeitern zu:

| Name | Leistung | Ort |
|---|---|---|
| Supabase Inc., USA | Datenbank, Anmeldung, Hosting | Rechenzentrum Frankfurt (AWS eu-central-1) |
| Anthropic (Anthropic PBC, USA, oder Anthropic Ireland, Limited) [vor Veröffentlichung ausfüllen: Vertragspartner] | KI-Funktionen, nur wenn genutzt | USA (Drittland; Standardvertragsklauseln) |
| OpenStreetMap Foundation (Nominatim) | Ortssuche für Entfernungen, nur Adresse ohne Namen | Großbritannien (Angemessenheitsbeschluss) |
| GitHub, Inc. | verschlüsselte Datensicherung, höchstens 30 Tage, ohne Schlüssel | USA |
| [vor Veröffentlichung ausfüllen: App-Hosting, z. B. Cloudflare Pages] | Auslieferung der App-Dateien | [Ort] |

Neue Unterauftragsverarbeiter werden mindestens [30] Tage vorher angekündigt;
der Auftraggeber kann widersprechen.

## Anlage: Technische und organisatorische Maßnahmen (Kurzfassung)

- Verschlüsselte Übertragung (TLS). Verschlüsselte Speicherung nur durch den
  Hoster (laut Angabe des Anbieters), keine eigene. <!-- AA06 A7T Entwurf [extern prüfen] (OP-182) -->
- Strikte Trennung der Daten je Kunde durch Zeilenschutz in der Datenbank
  (Row Level Security).
- Passwörter nur als Hash gespeichert.
- Rechnungen sind nach dem Erstellen gesperrt; Korrektur nur per Storno.
  (Keine GoBD-Prüfung oder Zertifizierung.)
- Sicherung von Datenbank und Dateien, verschlüsselt (RSA-4096 und AES-256),
  höchstens 30 Tage bei GitHub ohne Schlüssel. [Erst zusagen, wenn die
  Live-Sicherung eingerichtet ist (OP-120); Hoster-Sicherung erst im
  kostenpflichtigen Supabase-Tarif (OP-124).] <!-- AA06 A7T Entwurf [extern prüfen] (OP-178/179) -->
- Krankschreibungen (falls freigeschaltet): eigene, nicht öffentliche Ablage;
  Zugriff nur Mitarbeiter selbst und Betriebsleitung (Zeilen- und
  Ablageregeln); Öffnen nur über Links, die 5 Minuten gelten; keine
  KI-Auswertung; Löschung nach eingestellter Frist durch die App beim
  nächsten Öffnen durch die Betriebsleitung. Keine zusätzliche
  Verschlüsselung der Dateien durch den Auftragnehmer. <!-- AA06 A7T Entwurf [extern prüfen] (OP-182/183) -->
- Zugriff auf Produktionsdaten nur durch den Anbieter selbst, mit
  Zwei-Faktor-Anmeldung. [Im Supabase-Konto 2FA einschalten.]

Stand: [vor Veröffentlichung ausfüllen: Datum]
