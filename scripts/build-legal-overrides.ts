/* eslint-disable no-console */
/**
 * Erzeugt data/legal-overrides.json aus data/wp-pages-raw.json + den Ersatztexten
 * aus omlocal-operativ/website/recht/datenschutz-final.md (Stand 2026-12-28).
 *
 * Reproduzierbar: der Import (import-all.ts) liest NUR data/legal-overrides.json;
 * dieses Skript ist die Herleitung. Unveraenderte Absaetze werden 1:1 aus dem
 * Parser-Ergebnis des Originals (data/wp-pages-raw.json) uebernommen - nur die
 * in datenschutz-final.md §2 genannten Positionen werden ersetzt/gestrichen.
 *
 * Aufruf: npx tsx scripts/build-legal-overrides.ts
 */
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import { elementorHtmlToBlocks, htmlToLexical } from '../src/seed/html-blocks'

const RAW_FILE = path.resolve(process.cwd(), 'data', 'wp-pages-raw.json')
const OUT_FILE = path.resolve(process.cwd(), 'data', 'legal-overrides.json')

/* ------------------------------------------------------------------ *
 * Ersatztexte (wortgleich aus datenschutz-final.md §3, HTML-Markup)
 * ------------------------------------------------------------------ */

const E0 = `
<p>Stand 28.12.2026</p>
<p>Wir haben die Erklärung an unsere technische Umstellung (eigenes Einwilligungswerkzeug, Formulardienst Brevo, Terminbuchung) angepasst.</p>
`

const E9 = `
<p>Namentlich setzen wir derzeit folgende Dienstleister ein: Brevo (Brevo SAS, Paris, für Kunden aus Deutschland vertreten durch die Brevo GmbH, Berlin) für das Kontaktformular und die Leadverwaltung; Microsoft (Microsoft Ireland Operations, Ltd., Dublin) für die Terminbuchung über Microsoft Bookings; Google (Google Ireland Limited, Dublin, und Google LLC, USA) für die Reichweitenmessung mit Google Analytics 4 und den Google Tag Manager; Cloudflare (Cloudflare, Inc., USA) für die Auslieferung des Kontaktformulars und dessen Zwischenspeicher; sowie den Betreiber unseres Hosting- und Serverdienstes (siehe Abschnitt „Hosting"). Einzelheiten zu Zweck, Rechtsgrundlage, Dauer und Übermittlung in Drittländer entnehmen Sie den jeweiligen Abschnitten dieser Datenschutzerklärung.</p>
`

const E1 = `
<p><strong>Verwendung von Cookies und Einwilligungsverwaltung</strong></p>
<p><strong>1. Beschreibung und Umfang der Datenverarbeitung</strong></p>
<p>Bei Ihrem Besuch unserer Webseite speichern wir Informationen auf Ihrem Endgerät und greifen auf Informationen zu, die bereits auf Ihrem Endgerät gespeichert sind. Technisch erforderliche Cookies setzen wir ohne Einwilligung ein. Alle übrigen Cookies und Speichertechnologien setzen wir nur ein, nachdem Sie die jeweilige Gruppe im Einwilligungsdialog zugelassen haben.</p>
<p>Die Einwilligungen verwalten wir mit einem eigenen Einwilligungswerkzeug (Consent-Banner), das Bestandteil unserer Webseite ist und auf unserem Server betrieben wird. Ein Dienstleister wird für die Verwaltung der Einwilligungen nicht eingesetzt. Das Werkzeug zeigt beim ersten Aufruf unserer Webseite einen Dialog, in dem Sie über folgende Gruppen entscheiden: „Essenziell", „Statistik", „Marketing" und „Externe Medien". Die Gruppe „Essenziell" ist für den Betrieb der Webseite erforderlich und kann nicht abgewählt werden. Die übrigen Gruppen sind nicht vorausgewählt. Sie können jede Gruppe einzeln zulassen, alle Gruppen zulassen, nur die essenziellen Cookies zulassen oder den Dialog schließen; das Schließen des Dialogs gilt als Entscheidung für die essenziellen Cookies. Die Webseite bleibt in jedem Fall nutzbar.</p>
<p>Ihre Entscheidung wird in einem Cookie mit dem Namen omlocal-consent gespeichert. In diesem Cookie werden gespeichert: Ihre Auswahl zu den Gruppen „Statistik", „Marketing" und „Externe Medien", der Zeitpunkt der Entscheidung, eine zufällig erzeugte Kennung, die Version der Einwilligung, die Version des Textes und der Einstellungen des Dialogs, die Adresse der Seite, auf der Sie die Entscheidung getroffen haben, sowie die Browserkennung (User-Agent), die Ihr Gerät übermittelt. Die Entscheidung wird ausschließlich in Ihrem Browser gespeichert und nicht an einen Server von uns übermittelt. Das Cookie hat eine Laufzeit von 60 Tagen. Nach Ablauf dieser Frist und immer dann, wenn wir den Text oder die Einstellungen des Dialogs ändern, fragen wir Ihre Entscheidung erneut ab.</p>
<p>Wir setzen folgende Cookies ein (Name – Anbieter – Zweck – Gruppe – Laufzeit):</p>
<ul>
<li>omlocal-consent – OMlocal! GmbH (eigene Domain) – Speichert Ihre Entscheidung im Einwilligungsdialog (Auswahl, Zeitpunkt, Kennung, Versionen) – Essenziell – 60 Tage</li>
<li>omlocal-termin-bookings – OMlocal! GmbH (eigene Domain) – Speichert, dass Sie den Terminbuchungskalender von Microsoft Bookings freigegeben haben – Essenziell – 60 Tage</li>
<li>_ga, _ga_JZBZE11RZN – Google Ireland Limited – Unterscheidet Besucher und Sitzungen für die Reichweitenmessung (Google Analytics 4) – Statistik – 2 Jahre, danach Verfall</li>
<li>_cfuvid – Cloudflare, Inc. (Domain sibforms.com, für Brevo) – Sitzungskennung beim Laden des Kontaktformulars von Brevo; wird nur gesetzt, wenn die Formularseite nicht aus dem Zwischenspeicher von Cloudflare geliefert wird – Externe Medien – Ende der Browser-Sitzung</li>
<li>Cookies von outlook.office365.com – Microsoft Ireland Operations, Ltd. – Betrieb des Terminbuchungskalenders; Namen und Laufzeiten legt Microsoft fest – Externe Medien – von Microsoft festgelegt</li>
</ul>
<p>Ergänzend speichern wir im sitzungsbezogenen Speicher Ihres Browsers (sessionStorage) Ihre Auswahl auf der Seite /terminbuchen/ und die Freigabe des Kalenders für die laufende Sitzung (Einträge omlocal.termin.choice und omlocal.termin.bookingsUnblock). Diese Einträge werden gelöscht, wenn Sie Ihren Browser schließen.</p>
<p>Technisch erforderliche Cookies dienen allein der Funktionalität unserer Webseite: Ohne sie kann der Einwilligungsdialog Ihre Entscheidung nicht speichern und die Terminseite Ihre Freigabe nicht wiedererkennen. Die übrigen Cookies werden nur eingesetzt, wenn Sie die Gruppe zugelassen haben, der sie zugeordnet sind. Cookies von Google werden erst gesetzt, nachdem Sie die Gruppe „Statistik" zugelassen haben. Cookies von sibforms.com und outlook.office365.com werden erst gesetzt, nachdem Sie das jeweilige Formular oder den Kalender ausdrücklich durch Klick geladen haben.</p>
<p><strong>2. Zweck der Datenverarbeitung</strong></p>
<p>Wir speichern Ihre Entscheidung, um Ihnen die Webseite so auszuliefern, wie Sie sie eingestellt haben, und um die von Ihnen erteilte Einwilligung nachweisen zu können. Die Angaben im Cookie omlocal-consent und im Cookie omlocal-termin-bookings werden nicht zu anderen Zwecken ausgewertet.</p>
<p>Die Gruppe „Statistik" ermöglicht uns die Auswertung der Nutzung unserer Webseite (Abschnitt „Einsatz von Google Analytics 4"). Der Gruppe „Marketing" ist zurzeit kein Dienst zugeordnet; wir setzen keine Dienste zur personalisierten Werbung ein und verarbeiten keine Daten zu Marketingzwecken. Die Gruppe erscheint im Dialog, damit Ihre Entscheidung nicht erneuert werden muss, wenn wir einen solchen Dienst später aufnehmen; wir weisen an dieser Stelle darauf hin, wenn das der Fall ist. Der Gruppe „Externe Medien" sind der Terminbuchungskalender und das Kontaktformular zugeordnet; beide werden zusätzlich erst durch Ihren Klick geladen.</p>
<p><strong>3. Rechtsgrundlage für die Datenverarbeitung</strong></p>
<p>Für die Speicherung von Informationen auf Ihrem Endgerät und den Zugriff auf Informationen auf Ihrem Endgerät sind die Bestimmungen des Telekommunikation-Digitale-Dienste-Datenschutz-Gesetzes (TDDDG) einschlägig. Technisch erforderliche Cookies speichern wir auf Grundlage von § 25 Abs. 2 Nr. 2 TDDDG; sie sind für die von Ihnen gewünschte Nutzung unserer Webseite erforderlich. Alle übrigen Cookies und Speichertechnologien speichern wir und greifen auf sie zu auf Grundlage Ihrer Einwilligung nach § 25 Abs. 1 TDDDG in Verbindung mit Art. 6 Abs. 1 S. 1 lit. a DSGVO. Soweit im Anschluss an die Speicherung personenbezogene Daten verarbeitet werden, richtet sich die Verarbeitung nach den in den Abschnitten zu dem jeweiligen Dienst genannten Rechtsgrundlagen.</p>
<p>Die Angaben zum Nachweis Ihrer Entscheidung (Zeitpunkt, Auswahl, Versionen, Kennung) verarbeiten wir auf Grundlage von Art. 6 Abs. 1 S. 1 lit. f DSGVO. Unser berechtigtes Interesse liegt darin, die Einwilligung nachweisen und unsere Rechenschaftspflicht nach Art. 5 Abs. 2 DSGVO erfüllen zu können. [DSB: alternativ lit. c — dann beide Begründungen tauschen.]</p>
<p><strong>4. Dauer der Speicherung</strong></p>
<p>Das Cookie omlocal-consent wird 60 Tage nach Ihrer Entscheidung ungültig; danach fragen wir Sie erneut. Das Cookie omlocal-termin-bookings wird 60 Tage nach Ihrer Freigabe ungültig. Die Einträge im sessionStorage werden mit dem Schließen Ihres Browsers gelöscht. Die Laufzeiten der übrigen Cookies entnehmen Sie der Tabelle in Ziffer 1. Alle Cookies können Sie jederzeit über die Einstellungen Ihres Browsers löschen.</p>
<p><strong>5. Ausübung Ihrer Rechte</strong></p>
<p>Sie können Ihre Einwilligung jederzeit mit Wirkung für die Zukunft ändern oder widerrufen. Rufen Sie dazu den Button „Cookie Einstellungen" auf, der auf jeder Seite unten in der Fußzeile steht; dort öffnen sich Ihre gespeicherten Einstellungen mit den vier Gruppen. Ihre Einstellungen können Sie auch hier öffnen: <a href="#cookie-einstellungen">Cookie Einstellungen</a>.</p>
<p>Wenn Sie eine zuvor zugelassene Gruppe abwählen, wird die Seite nach dem Speichern neu geladen. Damit werden Skripte, die auf Ihrer Einwilligung beruhen, beendet und die von ihnen gesetzten Cookies können nicht weiter ausgelesen werden. Der Widerruf berührt nicht die Rechtmäßigkeit der Verarbeitung, die auf Grundlage Ihrer Einwilligung bis zum Widerruf erfolgt ist. Unabhängig davon können Sie Cookies in den Einstellungen Ihres Browsers löschen oder blockieren; die Webseite bleibt dann nutzbar, einzelne Funktionen (Terminbuchung, Kontaktformular) stehen ohne Klick auf das jeweilige Element nicht zur Verfügung.</p>
`

const E4 = `
<p><strong>Kontaktformulare und Leadverwaltung über Brevo</strong></p>
<p><strong>1. Beschreibung und Umfang der Datenverarbeitung</strong></p>
<p>Unser Kontaktformular auf der Seite /kontakt/ ist ein Formular, das wir in der von uns eingesetzten Brevo-Plattform erstellt haben und das als eingebetteter Inhalt (iframe) in unsere Internetseite eingefügt ist. Es wird nicht beim Aufruf der Seite geladen. Die Seite zeigt an dieser Stelle zunächst nur einen Platzhalter, der den Anbieter des Formulars nennt. Erst wenn Sie diesen Platzhalter ausdrücklich freigeben (Klick zum Laden des Formulars), wird das Formular von Servern des Anbieters Brevo geladen; dabei werden auch Schriftarten und Stildateien von Servern von Brevo abgerufen. Kontaktiert werden dabei ausschließlich die Domains 1175672f.sibforms.com (Formularinhalt), sibforms.com (Stildatei und Skript) und assets.brevo.com (Schriftdateien); weitere Inhalte, insbesondere Analyse-, Werbe- oder Captcha-Dienste Dritter, werden nicht geladen. Vor dieser Freigabe findet keine Verbindung zu Brevo statt, und es werden keine Inhalte von Brevo in Ihrem Browser ausgeführt. Beim Laden werden keine Cookies gespeichert und keine Einträge im lokalen Speicher Ihres Browsers (localStorage, sessionStorage, IndexedDB) angelegt; nur wenn die Formularseite nicht aus einem Zwischenspeicher (CDN-Cache von Cloudflare) ausgeliefert wird, setzt Cloudflare ein Session-Cookie namens _cfuvid.</p>
<p>Dasselbe Formular wird auf der Seite /terminbuchen/ für die Warteliste (weniger als 20 Standorte) eingebunden. Für die dort eingegebenen Daten gelten die Angaben dieses Abschnitts entsprechend.</p>
<p>Wenn Sie das Formular nach der Freigabe ausfüllen und absenden, werden die von Ihnen eingegebenen Daten unmittelbar an Brevo übermittelt und dort als Kontakt in der Liste „OMlocal Website Leads" gespeichert. Ein Server von uns ist an der Übermittlung nicht beteiligt; die eingegebenen Daten werden auf unserer Internetseite nicht gespeichert.</p>
<p>Dabei werden folgende Daten verarbeitet:</p>
<ul>
<li>Ihr Name</li>
<li>Ihr Unternehmen (Firmenname)</li>
<li>E-Mail-Adresse (Pflichtfeld)</li>
<li>Telefonnummer (freiwillige Angabe)</li>
<li>Website-Adresse Ihres Unternehmens</li>
<li>Anzahl Ihrer Filialen bzw. Standorte (Auswahl „1-10", „11-100", „101-500", „501-1000", „mehr als 1000")</li>
<li>Ihre Nachricht (Freitext, freiwillige Angabe, höchstens 500 Zeichen)</li>
<li>Ihre Bestätigung der Datenschutzerklärung (Ankreuzfeld; sie wird am Kontakt als Feld „OPT_IN" mit dem Wert „ja" gespeichert)</li>
<li>die technischen Verbindungsdaten, die beim Laden des Formulars und beim Absenden an Brevo übertragen werden, insbesondere Ihre IP-Adresse, Angaben zu Ihrem Browser und Betriebssystem, die aufgerufene Seite sowie Datum und Uhrzeit des Aufrufs. Beim Laden des Formulars werden diese Angaben mit dem Abruf der Formularseite, der Stildatei, des Skripts und der Schriftdateien von den in Ziffer 4 genannten Servern technisch mitgesendet (HTTP-Anfrage); ein Cookie wird dabei nicht mitgeschickt. (noch zu bestätigen: welchen Umfang diese Verbindungsdaten bei Brevo haben und wie lange sie gespeichert werden; die Messung erfasst nur den Netzwerkverkehr des Browsers, nicht die Server-Logs.)</li>
</ul>
<p>Weitere Angaben – die Herkunftsseite (Referrer-Domain), Kampagnenparameter (UTM_SOURCE, UTM_CAMPAIGN) oder ein aus Ihrer IP-Adresse gebildeter Hashwert – werden über dieses Formular nicht erhoben. (noch zu bestätigen: ob und in welchem Feld Brevo das Datum und die Uhrzeit der Absendung am Kontakt vermerkt; ob die beim Abruf des Formulars technisch mitgesendete Herkunftsseite (HTTP-Referer) in Server-Logs abgelegt wird – als Feld am Kontakt wird sie nicht gespeichert.)</p>
<p>Ihre E-Mail-Adresse wird nicht durch eine Bestätigungs-E-Mail überprüft. Eine Bestätigungsmail mit Bestätigungslink (sogenanntes Double-Opt-In) versenden wir in diesem Zusammenhang nicht. Dass Sie die Datenschutzerklärung zur Kenntnis genommen haben, halten wir ausschließlich über das von Ihnen gesetzte Ankreuzfeld am Kontakt in Brevo fest (Feld „OPT_IN"). [DSB: Single-Opt-In tragfähig? siehe §4 Nr. 5.]</p>
<p>Über Brevo versenden wir in diesem Zusammenhang keine E-Mails. Insbesondere führen wir über Brevo derzeit keinen Newsletter, keine Werbe-E-Mails und keine automatischen Bestätigungsmails an Sie. Antworten auf Ihre Anfrage erhalten Sie per E-Mail von info@omlocal.de. Eine Nutzung Ihrer Daten für Werbezwecke oder eine Weitergabe an Dritte zu Werbezwecken findet nicht statt.</p>
<p><strong>2. Zweck der Datenverarbeitung</strong></p>
<p>Wir verarbeiten Ihre Daten, um Ihre Kontakt-, Termin- oder Wartelistenanfrage zu bearbeiten, Ihnen zu antworten und Ihre Anfrage mit unseren Angeboten abzugleichen. Die Speicherung in der Brevo-Liste „OMlocal Website Leads" dient der zentralen Verwaltung und Nachverfolgung von Anfragen (Leadverwaltung). Das von Ihnen gesetzte Ankreuzfeld am Kontakt dokumentiert, dass Sie die Datenschutzerklärung zur Kenntnis genommen haben.</p>
<p>Die Freigabe des Platzhalters dient allein dem Zweck, das Formular und die zu seiner Darstellung nötigen Schriftarten und Stildateien anzuzeigen.</p>
<p>Eine automatisierte Entscheidungsfindung einschließlich Profiling findet nicht statt.</p>
<p><strong>3. Rechtsgrundlage für die Datenverarbeitung</strong></p>
<p>Soweit Ihre Anfrage auf den Abschluss oder die Durchführung eines Vertrages gerichtet ist – etwa die Anforderung eines Angebots, einer Demo oder eines Termins –, ist Rechtsgrundlage für die Verarbeitung Art. 6 Abs. 1 S. 1 lit. b DSGVO (Durchführung vorvertraglicher Maßnahmen auf Ihre Anfrage).</p>
<p>Im Übrigen – insbesondere bei allgemeinen Anfragen ohne Vertragsbezug – ist Rechtsgrundlage Art. 6 Abs. 1 S. 1 lit. f DSGVO. Unser berechtigtes Interesse liegt darin, Ihre Anfrage sachgerecht und effizient zu bearbeiten, Anfragen in unserem Kontaktsystem nachzuvollziehen und die Absendung zu dokumentieren. Die Verarbeitung beschränkt sich auf die von Ihnen im Formular angegebenen Daten; Sie können der Verarbeitung jederzeit widersprechen (siehe Ziffer 7).</p>
<p>Das Laden des eingebetteten Formulars und der damit verbundenen Inhalte von Servern von Brevo erfolgt ausschließlich nach Ihrer ausdrücklichen Freigabe durch Klick. Die Freigabe ist eine Einwilligung in die Speicherung von Informationen auf Ihrem Endgerät und den Zugriff auf Informationen auf Ihrem Endgerät nach § 25 Abs. 1 TDDDG und – soweit damit eine Verarbeitung personenbezogener Daten, insbesondere die Übermittlung Ihrer IP-Adresse an Brevo, verbunden ist – eine Einwilligung nach Art. 6 Abs. 1 S. 1 lit. a DSGVO. Sie können diese Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen (siehe Ziffer 7). Die Einwilligung betrifft nur das Laden des Formulars; die Verarbeitung der von Ihnen im Formular eingegebenen Daten stützt sich auf die vorstehend genannten Rechtsgrundlagen. Die Freigabe wird nicht gespeichert; beim nächsten Aufruf der Seite steht wieder der Platzhalter.</p>
<p>Die Bestätigung der Datenschutzerklärung im Formular ist eine Kenntnisnahme- und Dokumentationsbestätigung, keine Einwilligung im Sinne des Art. 6 Abs. 1 S. 1 lit. a DSGVO. Auf eine Einwilligung stützen wir die Verarbeitung der Formulardaten nicht.</p>
<p><strong>4. Empfänger der Daten und Auftragsverarbeiter</strong></p>
<p>Zur Speicherung und Verwaltung der Formularanfragen setzen wir den Dienst Brevo ein. Anbieter der Plattform ist die Brevo, eine vereinfachte Aktiengesellschaft (société par actions simplifiée) mit Sitz in 9-17, rue Salneuve, 75017 Paris, Frankreich, eingetragen im Handelsregister von Paris unter der Nummer 498 019 298. Für Kunden mit Sitz in Deutschland, der Schweiz oder Österreich tritt nach den ergänzenden Bedingungen von Brevo die Brevo GmbH, Köpenicker Str. 126, 10179 Berlin, eingetragen im Handelsregister des Amtsgerichts Berlin-Charlottenburg unter HRB 133191, als Vertragspartner und Rechnungssteller auf. (noch zu bestätigen: welche der beiden Gesellschaften in unserem Konto und in der mit uns geschlossenen Vereinbarung tatsächlich Vertragspartner ist.)</p>
<p>Brevo verarbeitet die Daten ausschließlich als Auftragsverarbeiter auf unsere Weisung. Mit Brevo haben wir die Vereinbarung zur Auftragsverarbeitung abgeschlossen, die Bestandteil der Brevo-Nutzungsbedingungen ist. (noch zu bestätigen: DPA im Brevo-Konto akzeptiert und als PDF abgelegt; Datum und Vertragspartei der abgeschlossenen Vereinbarung.)</p>
<p>Das eingebettete Formular und die zu seiner Darstellung nötigen Schriftarten und Stildateien werden über die Domains 1175672f.sibforms.com (Formularinhalt), sibforms.com (Stildatei und Skript) und assets.brevo.com (Schriftdateien) ausgeliefert; diese Domains gehören zum Angebot von Brevo und werden über das Content Delivery Network von Cloudflare bereitgestellt. Beim Laden des Formulars werden in der Regel keine Cookies gesetzt; nur wenn die Formularseite nicht aus dem Cloudflare-Zwischenspeicher geliefert wird, setzt Cloudflare das Session-Cookie _cfuvid (Domain .sibforms.com, HttpOnly, Secure, SameSite=None, Laufzeit bis zum Ende der Sitzung); gesetzt wird es von Cloudflare, nicht von der Brevo-Formularanwendung. (noch zu bestätigen: welche Gesellschaft und welche Subunternehmer die Auslieferung übernehmen und ob Brevo oder Cloudflare dabei Daten in eigener Verantwortung verarbeiten.)</p>
<p>Brevo setzt weitere Auftragsverarbeiter (Subunternehmer) ein und informiert über neue Subunternehmer vorab; wir können dem bei Vorliegen von Gründen widersprechen. Nach der von Brevo veröffentlichten Subunternehmerliste sind dies unter anderem OVH Hosting (Hosting, Serverstandort Frankreich), Google Cloud Platform (Hosting, Serverstandort Belgien), Cloudflare (Content Delivery Network und Web Application Firewall, Sitz USA, Serverstandorte USA/EU) und Zendesk (Support-System, Sitz USA) sowie Gesellschaften der Brevo-Gruppe, darunter die Brevo GmbH (Deutschland), die Brevo CRM Solutions Limited (Indien), die Brevo Inc. (USA) und die Yodel GmbH (Österreich).</p>
<p>Soweit Brevo Daten zur Verwaltung unseres Kundenkontos, zur Abrechnung, zur Erstellung von Statistiken oder zur Rechtsverteidigung verarbeitet, erfolgt dies in eigener Verantwortung von Brevo nach dessen eigener Datenschutzerklärung.</p>
<p>Weitere Empfänger Ihrer Daten sind der Betreiber unseres Hosting- und Serverdienstes (siehe Abschnitt „Hosting"), bei dem der Aufruf unserer Seite einschließlich des Platzhalters verarbeitet wird, sowie unsere E-Mail-Infrastruktur für die Beantwortung von Anfragen. Eine darüber hinausgehende Weitergabe an Dritte findet nicht statt, es sei denn, wir sind hierzu gesetzlich verpflichtet.</p>
<p><strong>5. Ort der Verarbeitung und Übermittlung in Drittländer</strong></p>
<p>Nach den Angaben von Brevo werden die Daten auf Servern innerhalb der Europäischen Union verarbeitet. Als Hosting-Anbieter nennt Brevo OVH mit Standorten in Frankreich und Deutschland sowie Google Cloud mit Standort Belgien.</p>
<p>Da Brevo die in Ziffer 4 genannten Subunternehmer einsetzt, kann im Rahmen der Auftragsverarbeitung – insbesondere bei Wartung, Support oder Betrieb – eine Übermittlung Ihrer Daten in Drittländer erfolgen, auch in die USA und nach Indien. Nach der von Brevo veröffentlichten Subunternehmerliste erfolgt eine solche Übermittlung auf Grundlage von Standardvertragsklauseln (Art. 46 Abs. 2 lit. c DSGVO), des EU-US Data Privacy Framework (Art. 45 DSGVO) oder von Binding Corporate Rules, jeweils ergänzt um zusätzliche Schutzmaßnahmen. Sie können eine Kopie der mit den Dienstleistern abgeschlossenen Garantien anfordern, indem Sie eine E-Mail an die in dieser Datenschutzerklärung angegebene E-Mail-Adresse senden. Für die Auslieferung des eingebetteten Formulars über sibforms.com und assets.brevo.com können nach den Angaben von Brevo dieselben Dienstleister eingesetzt werden, darunter Cloudflare als Content Delivery Network. (noch zu bestätigen: ob beim Laden des Formulars oder bei unserer konkreten Nutzung – Speicherung von Kontakten, kein Versand – ein Drittlandzugriff stattfindet und welche der Garantien tatsächlich eingreift.)</p>
<p><strong>6. Dauer der Speicherung</strong></p>
<p>Ihre Daten werden gelöscht, sobald sie zur Erreichung des Zwecks ihrer Erhebung nicht mehr erforderlich sind. Dies ist der Fall, wenn Ihre Anfrage abschließend bearbeitet ist; spätestens aber sechs Monate nach der abschließenden Bearbeitung Ihrer Anfrage. (noch zu bestätigen: Fristenvorschlag sechs Monate; alternativ 12 Monate oder die Frist, die der DSB vorgibt.) Für das Kontaktformular löschen wir dabei den zugehörigen Kontakt in der Brevo-Liste „OMlocal Website Leads"; ein eigener Datensatz dazu entsteht auf unserer Seite nicht. Das Ankreuzfeld („OPT_IN") ist Bestandteil des Kontakts und wird mit ihm gelöscht.</p>
<p>Gesetzliche Aufbewahrungspflichten bleiben unberührt. Soweit wir nicht löschen dürfen – etwa für Handelsbriefe nach § 257 HGB oder für steuerlich relevante Unterlagen nach § 147 AO –, werden Ihre Daten bis zum Ablauf der jeweiligen Frist aufbewahrt und nur für diesen Zweck bzw. zur Geltendmachung, Ausübung oder Verteidigung von Rechtsansprüchen verarbeitet.</p>
<p>Kommt es zu einem Vertragsverhältnis, gelten die Fristen des jeweiligen Vertragsverhältnisses.</p>
<p>Die technischen Verbindungsdaten, die beim Laden des Formulars und beim Absenden an Brevo übertragen werden, werden von Brevo nach dessen Maßgabe gespeichert und gelöscht. (noch zu bestätigen: Speicherdauer bei Brevo.) Die technischen Daten, die unser Server beim Aufruf unserer Seite verarbeitet (siehe Abschnitt „Hosting"), werden nach den im Abschnitt „Hosting" genannten Fristen gelöscht.</p>
<p>Nach Beendigung unserer Nutzung von Brevo löscht oder anonymisiert Brevo die von uns hochgeladenen Daten nach Maßgabe seiner Vereinbarung zur Auftragsverarbeitung; im Übrigen sind wir für die Löschung verantwortlich, sobald der Zweck entfällt.</p>
<p><strong>7. Ausübung Ihrer Rechte</strong></p>
<p>Ihnen stehen die in dieser Datenschutzerklärung beschriebenen Rechte auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16 DSGVO), Löschung (Art. 17 DSGVO), Einschränkung der Verarbeitung (Art. 18 DSGVO), Datenübertragbarkeit (Art. 20 DSGVO) und ein Beschwerderecht bei der zuständigen Aufsichtsbehörde zu. Wegen der Verarbeitung Ihrer Daten über das Kontaktformular können Sie uns unter info@omlocal.de erreichen. Das gilt auch für Daten, die bei Brevo gespeichert sind; wir leiten Ihr Anliegen an Brevo weiter.</p>
<p>Sie haben außerdem das Recht, der Verarbeitung Ihrer Daten aus Gründen, die sich aus Ihrer besonderen Situation ergeben, jederzeit zu widersprechen (Art. 21 Abs. 1 DSGVO), soweit wir diese auf Art. 6 Abs. 1 S. 1 lit. f DSGVO stützen. In einem solchen Fall können wir Ihre Anfrage nicht weiter bearbeiten. Bereits gespeicherte Daten löschen wir, soweit keine gesetzlichen Aufbewahrungspflichten entgegenstehen oder wir sie nicht zur Geltendmachung, Ausübung oder Verteidigung von Rechtsansprüchen benötigen.</p>
<p>Das Kontaktformular wird als eingebetteter Inhalt von Brevo erst geladen, nachdem Sie dies ausdrücklich freigegeben haben. Bis zu dieser Freigabe werden keine Daten an Brevo übertragen und keine Skripte von Brevo in Ihrem Browser ausgeführt. Mit der Freigabe werden Inhalte von 1175672f.sibforms.com, sibforms.com und assets.brevo.com geladen; dabei werden Ihre IP-Adresse und Angaben zu Ihrem Browser an Brevo übermittelt. Dabei werden keine Cookies gespeichert und keine Einträge im lokalen Speicher Ihres Browsers (localStorage, sessionStorage, IndexedDB) angelegt. Nur wenn die Formularseite nicht aus dem Zwischenspeicher von Cloudflare geliefert wird, setzt Cloudflare ein Session-Cookie _cfuvid (Domain .sibforms.com, HttpOnly, Secure, SameSite=None), das von Cloudflare und nicht von der Brevo-Formularanwendung gesetzt wird und mit dem Ende Ihrer Browser-Sitzung verfällt. Rechtsgrundlage ist Ihre Einwilligung nach § 25 Abs. 1 TDDDG und Art. 6 Abs. 1 S. 1 lit. a DSGVO (Ziffer 3). Sie können diese Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen. Der Widerruf berührt nicht die Rechtmäßigkeit der bis dahin erfolgten Verarbeitung. (noch zu bestätigen: an welcher Stelle der Widerruf technisch vorgesehen ist – etwa über die Cookie-Einstellungen unserer Seite – und ob die Freigabe dort gespeichert wird.)</p>
`

const E5 = `
<p><strong>Einsatz von Microsoft Bookings</strong></p>
<p><strong>1. Umfang der Verarbeitung personenbezogener Daten</strong></p>
<p>Auf der Seite /terminbuchen/ können Sie einen Termin mit uns buchen. Für die Terminbuchung setzen wir Microsoft Bookings ein, einen Dienst der Microsoft Ireland Operations, Ltd., One Microsoft Place, South County Business Park, Leopardstown, Dublin 18, D18 P521, Irland (nachfolgend: Microsoft).</p>
<p>Der Buchungskalender wird nicht beim Aufruf der Seite geladen. An seiner Stelle steht zunächst ein Platzhalter mit einem Hinweis auf Microsoft. Erst wenn Sie „Inhalt entsperren" anklicken, wird der Kalender als eingebetteter Rahmen (iframe) von outlook.office365.com in die Seite eingefügt; dabei werden Ihre IP-Adresse, Angaben zu Ihrem Browser und Betriebssystem sowie die Adresse der aufgerufenen Seite an Microsoft übermittelt und es können Cookies von outlook.office365.com gesetzt werden. Mit der Schaltfläche „Erforderlichen Service akzeptieren und Inhalte entsperren" speichern wir Ihre Freigabe in einem Cookie (omlocal-termin-bookings) für 60 Tage; bei „Inhalt entsperren" gilt die Freigabe nur für die laufende Browser-Sitzung. Nach einer gespeicherten Freigabe lädt der Kalender bei späteren Aufrufen der Seite ohne erneuten Klick.</p>
<p>Der Kalender wird in einem Microsoft-365-Mandanten betrieben, den die Agentur omfire für uns verwaltet. [DSB: Namensnennung des Mandantenbetreibers und Bewertung einer gemeinsamen Verantwortlichkeit, siehe §4 Nr. 4]</p>
<p>Wenn Sie einen Termin buchen, verarbeitet Microsoft die von Ihnen eingegebenen Angaben – insbesondere Ihren Namen, Ihre E-Mail-Adresse, gegebenenfalls Ihre Telefonnummer, den Anlass Ihrer Anfrage und den von Ihnen gewählten Termin – und übermittelt uns die Buchungsbestätigung und die Buchungsdaten. [DSB: tatsächliche Felder des Bookings-Formulars vor Veröffentlichung erheben; heute im POC nicht gemessen]</p>
<p><strong>2. Zweck der Datenverarbeitung</strong></p>
<p>Die Verarbeitung dient der Anzeige des Buchungskalenders, der Ermöglichung der Terminbuchung, der Vorbereitung und Durchführung des vereinbarten Termins sowie der Nachverfolgung Ihrer Anfrage.</p>
<p><strong>3. Rechtsgrundlage für die Verarbeitung personenbezogener Daten</strong></p>
<p>Rechtsgrundlage für die Verarbeitung der Buchungsdaten ist Art. 6 Abs. 1 S. 1 lit. b DSGVO, soweit die Buchung auf den Abschluss oder die Durchführung eines Vertrages gerichtet ist (Durchführung vorvertraglicher Maßnahmen auf Ihre Anfrage). Im Übrigen ist Rechtsgrundlage Art. 6 Abs. 1 S. 1 lit. f DSGVO; unser berechtigtes Interesse liegt in der einfachen und nachvollziehbaren Organisation unserer Termine.</p>
<p>Das Laden des Kalenders erfolgt erst auf Ihren Klick. Soweit damit eine Speicherung von Informationen auf Ihrem Endgerät und der Zugriff auf Informationen auf Ihrem Endgerät verbunden ist (Cookies von outlook.office365.com), ist Rechtsgrundlage Ihre Einwilligung nach § 25 Abs. 1 TDDDG in Verbindung mit Art. 6 Abs. 1 S. 1 lit. a DSGVO, die Sie mit dem Klick erteilen. Sie können die Freigabe jederzeit widerrufen; siehe Ziffer 5. [DSB: lit. f für das Laden statt Einwilligung — dann Ziff. 3 Satz 3 streichen]</p>
<p><strong>4. Dauer der Speicherung</strong></p>
<p>Die durch Microsoft Bookings verarbeiteten Daten werden so lange gespeichert, wie es für die Verwaltung und Durchführung des vereinbarten Termins erforderlich ist, und darüber hinaus im Rahmen der gesetzlichen Aufbewahrungspflichten. Entfällt der Zweck und besteht keine Aufbewahrungspflicht, werden die Daten gelöscht. Das Cookie omlocal-termin-bookings wird 60 Tage nach Ihrer Freigabe ungültig. [DSB: Löschfrist der Buchungsdaten bei uns festlegen; Angaben von Microsoft zur Speicherdauer in den Datenschutzhinweisen verlinken]</p>
<p><strong>5. Ausübung Ihrer Rechte</strong></p>
<p>Sie haben das Recht, aus Gründen, die sich aus Ihrer besonderen Situation ergeben, jederzeit Widerspruch gegen die Verarbeitung einzulegen, die auf Art. 6 Abs. 1 S. 1 lit. f DSGVO gestützt ist (Art. 21 Abs. 1 DSGVO). Wir verarbeiten Ihre personenbezogenen Daten danach nicht mehr, es sei denn, wir können zwingende schutzwürdige Gründe für die Verarbeitung nachweisen, die Ihre Interessen, Rechte und Freiheiten überwiegen, oder die Verarbeitung dient der Geltendmachung, Ausübung oder Verteidigung von Rechtsansprüchen.</p>
<p>Die Freigabe des Kalenders können Sie jederzeit widerrufen, indem Sie das Cookie omlocal-termin-bookings in den Einstellungen Ihres Browsers löschen. Der Kalender wird danach erst wieder geladen, wenn Sie ihn erneut freigeben. Der Widerruf berührt nicht die Rechtmäßigkeit der bis dahin erfolgten Verarbeitung.</p>
<p>Weitere Informationen über die Verarbeitung Ihrer personenbezogenen Daten durch Microsoft finden Sie in der Datenschutzerklärung von Microsoft: <a href="https://privacy.microsoft.com/de-de/privacystatement">https://privacy.microsoft.com/de-de/privacystatement</a>.</p>
`

const E6 = `
<p><strong>Einsatz von Google Tag Manager</strong></p>
<p><strong>1. Umfang der Verarbeitung personenbezogener Daten</strong></p>
<p>Wir nutzen den Google Tag Manager der Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland, für die außerhalb der Europäischen Union und der Schweiz Google LLC, 1600 Amphitheatre Parkway, Mountain View, CA 94043, USA (nachfolgend: Google). Mit dem Google Tag Manager verwalten und bündeln wir Tags, mit denen Dienste auf unserer Webseite eingebunden und ausgewertet werden. Der Container hat die Kennung GTM-KPFMKJPK. Nach unseren Angaben greift der Google Tag Manager selbst nicht auf die Daten zu, die über die von ihm ausgelösten Tags erhoben werden; diese Daten werden von dem jeweiligen Dienst nach dessen Bestimmungen verarbeitet. Welche Dienste über den Tag Manager geladen werden, entnehmen Sie den Abschnitten zu diesen Diensten in dieser Datenschutzerklärung; derzeit ist dies Google Analytics 4.</p>
<p>Der Google Tag Manager wird nicht beim Aufruf der Seite geladen. Er wird erst geladen, nachdem Sie im Einwilligungsdialog die Gruppe „Statistik" zugelassen haben. Solange Sie keine Entscheidung getroffen haben und bei der Entscheidung „nur essenzielle Cookies" oder eine Entscheidung ohne Gruppe „Statistik" wird der Google Tag Manager nicht geladen; es werden dann keine Daten an Google übermittelt. Bis zu Ihrer Entscheidung ist der Consent Mode von Google auf „denied" gesetzt.</p>
<p><strong>2. Zweck der Datenverarbeitung</strong></p>
<p>Der Zweck ist die einheitliche Verwaltung und die Einbindung der von uns eingesetzten Dienste, derzeit Google Analytics 4.</p>
<p><strong>3. Rechtsgrundlage für die Verarbeitung personenbezogener Daten</strong></p>
<p>Rechtsgrundlage für das Laden des Google Tag Managers und die damit verbundene Verarbeitung ist Ihre Einwilligung nach § 25 Abs. 1 TDDDG in Verbindung mit Art. 6 Abs. 1 S. 1 lit. a DSGVO. Sie können Ihre Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen.</p>
<p><strong>4. Dauer der Speicherung</strong></p>
<p>Die Laufzeiten der Cookies, die die über den Tag Manager geladenen Dienste setzen, entnehmen Sie dem Abschnitt zu dem jeweiligen Dienst. Angaben dazu, wie lange Google Daten in seinen Serverprotokollen aufbewahrt, finden Sie in den Datenschutzhinweisen von Google: <a href="https://policies.google.com/privacy?hl=de">https://policies.google.com/privacy?hl=de</a>.</p>
<p><strong>5. Ausübung Ihrer Rechte</strong></p>
<p>Sie können Ihre Einwilligung jederzeit ändern oder widerrufen. Rufen Sie dazu den Button „Cookie Einstellungen" in der Fußzeile jeder Seite auf (siehe Abschnitt „Verwendung von Cookies und Einwilligungsverwaltung", Ziffer 5) und wählen Sie die Gruppe „Statistik" ab. Die Seite wird danach neu geladen; der Google Tag Manager und die über ihn geladenen Dienste werden nicht mehr ausgeführt.</p>
`

const E7 = `
<p><strong>Einsatz von Google Analytics 4 (GA 4)</strong></p>
<p><strong>1. Umfang der Verarbeitung personenbezogener Daten</strong></p>
<p>Wir nutzen Google Analytics 4, einen Webanalysedienst der Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland, für die außerhalb der Europäischen Union und der Schweiz Google LLC, 1600 Amphitheatre Parkway, Mountain View, CA 94043, USA (nachfolgend: Google). Die Messung hat die Kennung G-JZBZE11RZN.</p>
<p>Google Analytics 4 wird ausschließlich über den Google Tag Manager geladen und nur, wenn Sie im Einwilligungsdialog die Gruppe „Statistik" zugelassen haben. Ohne diese Einwilligung wird kein Skript von Google geladen und kein Ereignis übermittelt.</p>
<p>Bei einem Seitenaufruf übermittelt Google Analytics 4 Ereignisse an Google. Erfasst werden: der Seitenaufruf (page_view) mit Adresse und Titel der Seite, die Zeit bis zum Laden der Seite (page_load_time) und auf der Seite /kontakt/ der Beginn einer Eingabe in das Kontaktformular (form_start) mit dem Namen des Formulars, der Zielseite und dem ersten Feld; die von Ihnen eingegebenen Werte werden dabei nicht übermittelt. [DSB: Ereignisliste vor Veröffentlichung gegen die Konfiguration des Containers abgleichen]</p>
<p>Mit den Ereignissen werden übermittelt: die aufgerufene Seite und ihr Titel, die Seite, von der Sie gekommen sind (Referrer), Angaben zu Browser, Betriebssystem, Sprache und Bildschirmauflösung, die ungefähre Region (aus Ihrer gekürzten IP-Adresse), der Zeitpunkt, eine Client-Kennung aus dem Cookie _ga sowie Sitzungskennungen. Eine User-ID, mit der Sie über Geräte hinweg wiedererkannt werden könnten, setzen wir nicht ein. Die Funktion „Google Signale" nutzen wir nicht. Eine Ausspielung von Werbung über Google Ads findet nicht statt.</p>
<p>Weitere Informationen zur Verarbeitung der Daten durch Google erhalten Sie hier: <a href="https://policies.google.com/privacy?hl=de">https://policies.google.com/privacy?hl=de</a></p>
<p><strong>2. Zweck der Datenverarbeitung</strong></p>
<p>Die Verwendung von Google Analytics 4 dient uns dazu, die Nutzung unserer Webseite auszuwerten und Berichte über die Aktivitäten auf unserer Webseite zu erstellen. Die Berichte dienen der Analyse der Leistung unserer Webseite und der Verbesserung unseres Angebots. Eine Verwendung der Daten zur Ausspielung personalisierter Werbung findet nicht statt.</p>
<p><strong>3. Rechtsgrundlage für die Verarbeitung personenbezogener Daten</strong></p>
<p>Rechtsgrundlage für die Verarbeitung der personenbezogenen Daten der Nutzer ist Ihre Einwilligung nach § 25 Abs. 1 TDDDG in Verbindung mit Art. 6 Abs. 1 S. 1 lit. a DSGVO.</p>
<p><strong>4. Dauer der Speicherung</strong></p>
<p>Google Analytics 4 speichert die Ereignisse und die Nutzerdaten nach unserer Einstellung zwei Monate; danach werden sie automatisch gelöscht. [DSB: Einstellung „Datenaufbewahrung" im GA4-Konto abgleichen] Die Cookies _ga und _ga_JZBZE11RZN haben eine Laufzeit von zwei Jahren und verfallen danach; sie können Sie jederzeit in den Einstellungen Ihres Browsers löschen.</p>
<p><strong>5. Ausübung Ihrer Rechte</strong></p>
<p>Sie können Ihre Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen. Rufen Sie dazu den Button „Cookie Einstellungen" in der Fußzeile jeder Seite auf und wählen Sie die Gruppe „Statistik" ab; die Seite wird danach neu geladen. Der Widerruf berührt nicht die Rechtmäßigkeit der Verarbeitung, die auf Grundlage der Einwilligung bis zum Widerruf erfolgt ist.</p>
<p>Sie können die Erfassung Ihrer Daten durch Google Analytics außerdem verhindern, indem Sie das Browser-Add-on zur Deaktivierung von Google Analytics installieren: <a href="https://tools.google.com/dlpage/gaoptout?hl=de">https://tools.google.com/dlpage/gaoptout?hl=de</a>. Weitere Informationen zu Widerspruchs- und Beseitigungsmöglichkeiten gegenüber Google finden Sie unter: <a href="https://policies.google.com/technologies/partner-sites">https://policies.google.com/technologies/partner-sites</a>.</p>
`

const E8 = `
<p>Sie können Ihre Einwilligung in die Nutzung integrierter Dienste Dritter jederzeit mit Wirkung für die Zukunft widerrufen und Ihre Einstellungen ändern. Öffnen Sie dazu in der Fußzeile jeder Seite den Button „Cookie Einstellungen" oder hier Ihre Einstellungen: <a href="#cookie-einstellungen">Cookie Einstellungen</a>.</p>
`

/* ------------------------------------------------------------------ */

const raw = JSON.parse(fs.readFileSync(RAW_FILE, 'utf8')) as any[]
const page = raw.find((p) => p.slug === 'datenschutz')
if (!page) throw new Error('datenschutz fehlt in wp-pages-raw.json')

const conv = elementorHtmlToBlocks(page.content.rendered, { slug: 'datenschutz', heroMediaId: null })
const rtIndex = conv.blocks.findIndex(
  (b: any) => b.blockType === 'richText' && (b.content?.root?.children?.length ?? 0) > 50,
)
if (rtIndex < 0) throw new Error('kein grosser richText-Block in datenschutz')
const original: any[] = conv.blocks[rtIndex].content.root.children

const textOf = (n: any): string => {
  if (!n) return ''
  if (n.type === 'text') return n.text ?? ''
  if (n.type === 'linebreak') return '\n'
  return (n.children ?? []).map(textOf).join('')
}
const texts = original.map(textOf)
const idxExact = (needle: string): number => {
  const hits = texts.map((t, i) => (t === needle ? i : -1)).filter((i) => i >= 0)
  if (hits.length !== 1) throw new Error(`Marker nicht eindeutig: "${needle}" -> ${hits.length}`)
  return hits[0]
}
const idxPrefix = (needle: string): number => {
  const hits = texts.map((t, i) => (t.startsWith(needle) ? i : -1)).filter((i) => i >= 0)
  if (hits.length !== 1) throw new Error(`Praefix nicht eindeutig: "${needle}" -> ${hits.length}`)
  return hits[0]
}

const lex = (html: string): any[] => htmlToLexical(html).root.children as any[]

type Range = { start: number; end: number; nodes: any[] }
const edits: Range[] = [
  // A01/E0: Stand-Datum + Aenderungshinweis
  { start: idxExact('Stand 16.09.2024'), end: idxExact('Stand 16.09.2024') + 1, nodes: lex(E0) },
  // A03/E9: benannte Empfaenger + Drittlaender (Einschub nach [28])
  {
    start: idxPrefix('Wenn wir beispielsweise US-Dienstleister einsetzen') + 1,
    end: idxPrefix('Wenn wir beispielsweise US-Dienstleister einsetzen') + 1,
    nodes: lex(E9),
  },
  // A04-A10/A21/E1: Verwendung von Cookies + Einwilligungsverwaltung
  {
    start: idxExact('Verwendung von Cookies'),
    end: idxExact('Email-Kontakt'),
    nodes: lex(E1),
  },
  // A12-A16/E4: Kontaktformular -> Kontaktformulare und Leadverwaltung ueber Brevo
  { start: idxExact('Kontaktformular'), end: idxExact('Hosting'), nodes: lex(E4) },
  // A17/E8: Widerrufslink Integrierte Dienste Dritter
  {
    start: idxPrefix('Hier können Sie jederzeit Ihre Zustimmung zur Nutzung integrierter Dienste Dritter'),
    end:
      idxPrefix('Hier können Sie jederzeit Ihre Zustimmung zur Nutzung integrierter Dienste Dritter') + 1,
    nodes: lex(E8),
  },
  // A18/E7: Google Analytics 4
  {
    start: idxExact('Einsatz von Google Analytics 4 (GA 4)'),
    end: idxExact('Einsatz von Google Maps'),
    nodes: lex(E7),
  },
  // A19: Google ReCaptcha streichen (Turnstile ist nicht aktiv, Befund B1)
  { start: idxExact('Einsatz von Google ReCaptcha'), end: idxExact('Einsatz von Google Webfonts'), nodes: [] },
  // A20/E6: Google Tag Manager
  { start: idxExact('Einsatz von Google Tag Manager'), end: idxExact('Einsatz von Borlabs Cookie'), nodes: lex(E6) },
  // A21/E2: Borlabs Cookie streichen
  { start: idxExact('Einsatz von Borlabs Cookie'), end: idxExact('Einsatz von Microsoft Bookings'), nodes: [] },
  // A22/E5: Microsoft Bookings
  {
    start: idxExact('Einsatz von Microsoft Bookings'),
    end: idxPrefix('Diese Datenschutzerklärung wurde mit Unterstützung von'),
    nodes: lex(E5),
  },
]

edits.sort((a, b) => a.start - b.start)
for (let i = 1; i < edits.length; i++) {
  if (edits[i].start < edits[i - 1].end) throw new Error('ueberlappende Edits')
}

const children: any[] = []
let pos = 0
for (const e of edits) {
  children.push(...original.slice(pos, e.start))
  children.push(...e.nodes)
  pos = e.end
}
children.push(...original.slice(pos))

const content = {
  root: { type: 'root', format: '', indent: 0, version: 1, direction: 'ltr', children },
}

// Lexical-Link-Knoten brauchen EINDEUTIGE ids: lexLink bildet die id aus href+Text,
// die beiden "Cookie Einstellungen"-Links (E1 Ziff. 5 + E8) kollidieren sonst.
// Ziel ist "#cookie-einstellungen" (nicht "#"): Payloads Link-url-Hook
// (baseFields.ts beforeChange) verwirft "#" als ungueltige URL und schreibt
// encodeURIComponent("#") = "%23" in die DB. bindTextLinks in ConsentRoot.tsx
// haengt data-consent-open an jeden <a> mit Text "Cookie Einstellungen" auf
// /datenschutz/ - unabhaengig vom href.
{
  let n = 0
  const dedupe = (nodes: any[]) => {
    for (const node of nodes) {
      if (node.type === 'link') {
        const label = (node.children ?? []).map((c: any) => c.text ?? '').join('')
        const url = node.fields?.url ?? ''
        node.id = crypto.createHash('md5').update(`legal|${n++}|${url}|${label}`).digest('hex').slice(0, 24)
      }
      if (Array.isArray(node.children)) dedupe(node.children)
    }
  }
  dedupe(children)
}

const out = {
  _note:
    'Erzeugt von scripts/build-legal-overrides.ts aus data/wp-pages-raw.json + omlocal-operativ/website/recht/datenschutz-final.md (Stand 2026-12-28). Nicht haendig editieren; Generator anpassen und neu laufen lassen. Unveraenderte Absaetze sind 1:1 aus dem Original-Parser uebernommen.',
  pages: {
    datenschutz: {
      source: 'omlocal-operativ/website/recht/datenschutz-final.md',
      stand: '28.12.2026',
      replace: 'largest-richText',
      content,
    },
  },
}
fs.writeFileSync(OUT_FILE, JSON.stringify(out, null, 1) + '\n')
console.log('geschrieben:', OUT_FILE, 'knoten:', children.length, 'original:', original.length)
