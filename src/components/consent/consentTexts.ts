/**
 * Texte des Consent-Dialogs (Wortlaut = Borlabs-Standardtext des Originals,
 * siehe _context/parity/consent-paritaet.md §1/§3). Freigabe durch DSB (D3) offen.
 */
export const TEXTS = {
  headline: 'Cookie-Einstellungen',
  prefsHeadline: 'Datenschutz-Präferenz',
  back: 'Zurück',
  p1: 'Wir benötigen Ihre Einwilligung, bevor Sie unsere Website weiter besuchen können.',
  p2: 'Wir verwenden Cookies und andere Technologien auf unserer Website. Einige von ihnen sind essenziell, während andere uns helfen, diese Website und Ihre Erfahrung zu verbessern.',
  p3: 'Personenbezogene Daten können verarbeitet werden (z. B. IP-Adressen), z. B. für personalisierte Anzeigen und Inhalte oder die Messung von Anzeigen und Inhalten.',
  p4Before: 'Weitere Informationen über die Verwendung Ihrer Daten finden Sie in unserer ',
  p4Link: 'Datenschutzerklärung',
  p5: 'Es besteht keine Verpflichtung, in die Verarbeitung Ihrer Daten einzuwilligen, um dieses Angebot zu nutzen.',
  p6Before: 'Sie können Ihre Auswahl jederzeit unter ',
  p6Link: 'Einstellungen',
  p6After: ' widerrufen oder anpassen.',
  p7: 'Bitte beachten Sie, dass aufgrund individueller Einstellungen möglicherweise nicht alle Funktionen der Website verfügbar sind.',
  usa: 'Einige Services verarbeiten personenbezogene Daten in den USA. Mit Ihrer Einwilligung zur Nutzung dieser Services willigen Sie auch in die Verarbeitung Ihrer Daten in den USA gemäß Art. 49 (1) lit. a GDPR ein. Der EuGH stuft die USA als ein Land mit unzureichendem Datenschutz nach EU-Standards ein. Es besteht beispielsweise die Gefahr, dass US-Behörden personenbezogene Daten in Überwachungsprogrammen verarbeiten, ohne dass für Europäerinnen und Europäer eine Klagemöglichkeit besteht.',
  btnAll: 'Ich akzeptiere alle',
  btnSave: 'Einwilligung speichern',
  btnEssential: 'Nur essenzielle Cookies akzeptieren',
  btnDetails: 'Individuelle Datenschutz-Präferenzen',
  // Detailansicht
  prefsIntro:
    'Hier finden Sie eine Übersicht über alle verwendeten Cookies. Sie können Ihre Einwilligung für ganze Kategorien geben oder sich weitere Informationen anzeigen lassen und bestimmte Cookies auswählen.',
  prefsSave: 'Speichern',
  prefsAll: 'Alle akzeptieren',
  prefsEssential: 'Nur essenzielle Cookies akzeptieren',
  // Fusszeile
  footerPreferences: 'Präferenzen',
  footerPrivacy: 'Datenschutzerklärung',
  footerImprint: 'Impressum',
  // A11y
  ariaClose: 'Dialog schließen',
  ariaCloseHint:
    'Mit diesem Button wird der Dialog geschlossen. Seine Funktionalität ist identisch mit der des Buttons Nur essenzielle Cookies akzeptieren.',
  ariaGroupLegend:
    'Es folgt eine Liste der Service-Gruppen, für die eine Einwilligung erteilt werden kann. Die erste Service-Gruppe ist essenziell und kann nicht abgewählt werden.',
  saved: 'Auswahl gespeichert',
  groupDescriptions: {
    essential:
      'Essenzielle Cookies sind für die Grundfunktionen der Website erforderlich und können nicht abgewählt werden.',
    statistics:
      'Statistik-Cookies sammeln Nutzungsdaten, die uns Aufschluss darüber geben, wie unsere Besucher mit unserer Website umgehen.',
    marketing:
      'Marketing Services werden von Drittanbietern oder Herausgebern genutzt, um personalisierte Werbung anzuzeigen. Sie tun dies, indem sie Besucher über Websites hinweg verfolgen.',
    externalMedia:
      'Inhalte von Videoplattformen und Social-Media-Plattformen werden standardmäßig blockiert. Wenn externe Services akzeptiert werden, ist für den Zugriff auf diese Inhalte keine manuelle Einwilligung mehr erforderlich.',
  },
} as const
