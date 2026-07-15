"use strict";

/*
  Current university-specific content.
  Figures are taken from official university sources and include a reference period.
  Never display a number without its corresponding period.
*/

const UNIVERSITY_INTELLIGENCE_DATA = Object.freeze({
  rwth: {
    characterTitle: "Große Ingenieuruniversität mit starkem Industriebezug",
    character:
      "RWTH Aachen prägt große Teile der Stadt und verbindet ein sehr breites Ingenieurangebot mit Informatik, Naturwissenschaften und anwendungsnaher Forschung. Das Studium ist besonders für Bewerber interessant, die ein technisch anspruchsvolles Umfeld, große Fakultäten und enge Kontakte zu Forschungseinrichtungen und Industrie suchen.",
    highlights: [
      ["Studierende", "44.382", "Wintersemester 2025/26"],
      ["International", "15.811", "aus 141 Ländern"],
      ["Struktur", "10 Fakultäten", "260 Institute"],
      ["Forschung", "3 Exzellenzcluster", "Stand 2026"]
    ],
    facts: {
      founded: "1870",
      campus: "Mehrere innerstädtische Campusbereiche und Campus Melaten",
      cityLife: "Ausgeprägte Studierendenstadt nahe Belgien und den Niederlanden",
      international: "Rund 36 % der Studierenden sind international",
      ranking: "Rankings programmspezifisch und jährlich prüfen",
      special: "Sehr große technische Fächervielfalt und Forschungsinfrastruktur"
    },
    fit: [
      "du ein besonders großes Angebot in Ingenieurwissenschaften suchst",
      "du Forschung, Industriekooperationen und technische Vertiefung wichtig findest",
      "du in einer stark durch die Universität geprägten Studierendenstadt leben möchtest"
    ],
    sources: [
      ["Zahlen & Fakten", "https://www.rwth-aachen.de/cms/root/wir/profil/~enw/daten-fakten/?lidx=1"],
      ["Internationale Studieninteressierte", "https://www.rwth-aachen.de/cms/root/studium/vor-dem-studium/~bdpsux/internationale-studieninteressierte/?lidx=1"]
    ],
    lastChecked: "15.07.2026"
  },

  "tu-berlin": {
    characterTitle: "Technikuniversität mitten in einer internationalen Metropole",
    character:
      "Die TU Berlin verbindet klassische Ingenieur- und Naturwissenschaften mit Informatik, Wirtschaft, Planung sowie gesellschafts- und kulturbezogenen Fächern. Ihr zentraler Campus liegt mitten in Berlin; dadurch bietet sie ein anderes Umfeld als eine klassische Campusuniversität.",
    highlights: [
      ["Studierende", "33.990", "Wintersemester 2025/26"],
      ["International", "10.386", "ausländische Studierende"],
      ["Lage", "Berlin-Charlottenburg", "zentraler Hauptcampus"],
      ["Netzwerk", "300+ Partner", "internationale Hochschulen"]
    ],
    facts: {
      founded: "1946 in heutiger Form",
      campus: "Hauptcampus in Charlottenburg sowie weitere Berliner Standorte",
      cityLife: "Großstadt mit umfangreicher Start-up-, Kultur- und Forschungslandschaft",
      international: "Mehr als 30 % ausländische Studierende im WS 2025/26",
      ranking: "Die Universität veröffentlicht eine eigene Rankingübersicht",
      special: "Breiter als viele andere technische Universitäten aufgestellt"
    },
    fit: [
      "du Technik mit Wirtschaft, Planung oder gesellschaftlichen Themen verbinden möchtest",
      "du ein internationales Großstadtumfeld bevorzugst",
      "du Zugang zu Berliner Forschung, Start-ups und Unternehmen suchst"
    ],
    sources: [
      ["TU Berlin Statistik", "https://www.tu.berlin/en/about/profile/tu-berlin-statistics"],
      ["Profil der TU Berlin", "https://www.tu.berlin/en/about/profile"]
    ],
    lastChecked: "15.07.2026"
  },

  "tu-braunschweig": {
    characterTitle: "Kompakte Forschungsuniversität in einer bedeutenden Mobilitätsregion",
    character:
      "Die TU Braunschweig ist kleiner und überschaubarer als viele andere TU9-Universitäten. Besondere Bedeutung haben Mobilität, Fahrzeugtechnik, Luftfahrt, Produktion, Bau, Informatik und Naturwissenschaften. Die Region ist eng mit Fahrzeugindustrie und Forschung verbunden.",
    highlights: [
      ["Studierende", "15.051", "Wintersemester 2025/26"],
      ["International", "ca. 3.200", "aus rund 120 Ländern"],
      ["Struktur", "6 Fakultäten", "mehr als 120 Institute"],
      ["Partnerschaften", "400+", "in mehr als 60 Ländern"]
    ],
    facts: {
      founded: "1745",
      campus: "Campusbereiche nahe der Braunschweiger Innenstadt",
      cityLife: "Kürzere Wege und geringere Stadtgröße als Berlin oder München",
      international: "Rund 3.200 internationale Studierende aus 120 Ländern",
      ranking: "Fachrankings sind aussagekräftiger als ein einzelner Gesamtplatz",
      special: "Starker Bezug zu Mobilität, Luftfahrt und regionaler Industrieforschung"
    },
    fit: [
      "du eine kleinere und übersichtlichere technische Universität bevorzugst",
      "du dich für Mobilität, Fahrzeugtechnik oder Luftfahrt interessierst",
      "du kurze Wege und ein ruhigeres Studentenstadtumfeld möchtest"
    ],
    sources: [
      ["Facts & Figures", "https://www.tu-braunschweig.de/en/tu-braunschweig/our-profile/facts-figures"],
      ["About TU Braunschweig", "https://www.tu-braunschweig.de/en/why-braunschweig/about-tu-braunschweig"]
    ],
    lastChecked: "15.07.2026"
  },

  "tu-darmstadt": {
    characterTitle: "International ausgerichtete Technikuniversität in der Rhein-Main-Region",
    character:
      "Die TU Darmstadt ist besonders stark in Informatik, Elektrotechnik, Maschinenbau, Bauwesen und Naturwissenschaften. Die Universität liegt in einer Region mit vielen Technologieunternehmen und Forschungseinrichtungen und weist einen hohen Anteil internationaler Studierender auf.",
    highlights: [
      ["Studierende", "24.437", "Wintersemester 2025/26"],
      ["International", "28 %", "ausländische Studierende"],
      ["Studienangebot", "114", "Studiengänge"],
      ["Campus", "5 Standorte", "175 Gebäude"]
    ],
    facts: {
      founded: "1877",
      campus: "Stadtmitte, Lichtwiese und weitere Standorte",
      cityLife: "Technologie- und Wissenschaftsstadt in der Rhein-Main-Region",
      international: "28 % ausländische Studierende im WS 2025/26",
      ranking: "Internationalität gehört laut Universität zu den besonders starken Profilmerkmalen",
      special: "Starkes Informatik- und Cybersicherheitsumfeld"
    },
    fit: [
      "du Informatik, Elektrotechnik oder klassische Ingenieurwissenschaften suchst",
      "du eine internationale Studierendenschaft wichtig findest",
      "du von der Nähe zu Frankfurt und zur Rhein-Main-Technologieregion profitieren möchtest"
    ],
    sources: [
      ["Facts and Figures", "https://www.tu-darmstadt.de/universitaet/index.en.jsp"],
      ["International Application", "https://www.tu-darmstadt.de/studieren/studieninteressierte/internationale_studieninteressierte/bewerbung_und_zulassung_international/index.en.jsp"]
    ],
    lastChecked: "15.07.2026"
  },

  "tu-dresden": {
    characterTitle: "Volluniversität mit starkem Technikprofil und breitem Fächerspektrum",
    character:
      "Die TU Dresden unterscheidet sich durch ihr besonders breites Angebot: Neben Ingenieur- und Naturwissenschaften gehören auch Geistes- und Sozialwissenschaften sowie Medizin zur Universität. Dadurch entstehen viele interdisziplinäre Möglichkeiten.",
    highlights: [
      ["Studierende", "ca. 29.000", "aktuelle Gesamtpopulation"],
      ["International", "ca. 20 %", "aus 128 Ländern"],
      ["Studienangebot", "119", "Studiengänge"],
      ["Forschung", "5 Cluster", "seit 2005"]
    ],
    facts: {
      founded: "1828",
      campus: "Großer Hauptcampus südlich der Dresdner Innenstadt",
      cityLife: "Kulturstadt mit vergleichsweise moderaten Lebenshaltungskosten",
      international: "Rund ein Fünftel der Studierenden ist international",
      ranking: "Rankingwerte sollten mit Fachbereich und Ausgabejahr angezeigt werden",
      special: "TU9-Technikprofil innerhalb einer sehr breit aufgestellten Volluniversität"
    },
    fit: [
      "du technische Fächer mit einem breiten universitären Umfeld verbinden möchtest",
      "du interdisziplinäre Möglichkeiten wichtig findest",
      "du eine größere Campusuniversität in einer kulturreichen Stadt suchst"
    ],
    sources: [
      ["Facts and Figures", "https://tu-dresden.de/tu-dresden/profil/zahlen-und-fakten?set_language=en"],
      ["International Facts", "https://tu-dresden.de/internationales/profil/zahlen-und-fakten-neu?set_language=en"]
    ],
    lastChecked: "15.07.2026"
  },

  hannover: {
    characterTitle: "Breite Universität mit starkem Ingenieur- und Forschungsprofil",
    character:
      "Die Leibniz Universität Hannover verbindet Ingenieurwissenschaften, Informatik und Naturwissenschaften mit Architektur, Wirtschaft, Recht und Geisteswissenschaften. Besonders in Elektrotechnik/Informatik und Maschinenbau ist der internationale Studierendenanteil hoch.",
    highlights: [
      ["Studierende", "25.378", "Wintersemester 2025/26"],
      ["International", "14 %", "3.564 Studierende"],
      ["Studienangebot", "82", "Studiengänge 2026"],
      ["Struktur", "9 Fakultäten", "und 3 Schools"]
    ],
    facts: {
      founded: "1831",
      campus: "Historisches Welfenschloss und mehrere Standorte im Stadtgebiet",
      cityLife: "Großstadt mit viel Grün, guter Verkehrsanbindung und Industrieumfeld",
      international: "14 % ausländische Studierende insgesamt; deutlich höher in einigen technischen Fakultäten",
      ranking: "Engineering und Computer Science 2026 in THE-Fächergruppe 201–250",
      special: "Sehr breite Fächerstruktur innerhalb einer forschungsstarken Universität"
    },
    fit: [
      "du Technik mit Wirtschaft, Architektur oder Naturwissenschaften kombinieren möchtest",
      "du eine große, aber weniger teure Stadt als München suchst",
      "du ein breites Hochschulumfeld statt einer reinen Technikuniversität bevorzugst"
    ],
    sources: [
      ["Facts and Figures", "https://www.uni-hannover.de/en/universitaet/profil/zahlen"],
      ["Rankings", "https://www.uni-hannover.de/en/universitaet/profil/zahlen/rankings"]
    ],
    lastChecked: "15.07.2026"
  },

  kit: {
    characterTitle: "Universität und Großforschungszentrum in einer gemeinsamen Institution",
    character:
      "Das KIT besitzt eine besondere Struktur: Es entstand aus der Universität Karlsruhe und dem Forschungszentrum Karlsruhe und gehört zugleich zur Helmholtz-Gemeinschaft. Dadurch verbindet es universitäres Studium mit sehr großer Forschungsinfrastruktur.",
    highlights: [
      ["Studierende", "23.083", "Wintersemester 2025/26"],
      ["Bachelor", "45", "grundständige Programme"],
      ["Technikanteil", "14.238", "Engineering-Studierende"],
      ["Innovation", "68 Spin-offs", "im Jahr 2025"]
    ],
    facts: {
      founded: "1825 als Universität; KIT seit 2009",
      campus: "Campus Süd in der Stadt sowie Nord, Ost und West",
      cityLife: "Technologie- und Studierendenstadt mit starkem IT-Umfeld",
      international: "Internationalität programmspezifisch offiziell prüfen",
      ranking: "KIT veröffentlicht eigene Übersichten zu QS, THE und Fachrankings",
      special: "Einzigartige Verbindung aus Universität und Helmholtz-Forschungszentrum"
    },
    fit: [
      "du forschungsnah studieren und große wissenschaftliche Infrastruktur nutzen möchtest",
      "du Informatik, Ingenieur- oder Naturwissenschaften suchst",
      "du ein technisch geprägtes Umfeld in einer mittelgroßen Stadt bevorzugst"
    ],
    sources: [
      ["Data and Facts", "https://www.kit.edu/kit/english/data.php"],
      ["University Rankings", "https://www.kit.edu/kit/english/rankings.php"]
    ],
    lastChecked: "15.07.2026"
  },

  tum: {
    characterTitle: "Sehr internationale Spitzenuniversität mit ausgeprägter Gründungskultur",
    character:
      "Die TUM ist die größte Universität im TU9-Verbund und verteilt sich auf mehrere Standorte. Neben Ingenieurwissenschaften, Informatik und Naturwissenschaften prägen Medizin, Life Sciences, Management und eine stark ausgebaute Start-up-Kultur das Profil.",
    highlights: [
      ["Studierende", "51.954", "Wintersemester 2025/26"],
      ["International", "45 %", "aus ca. 140 Ländern"],
      ["Studienangebot", "177", "Studiengänge"],
      ["QS 2027", "Platz 25", "weltweit"]
    ],
    facts: {
      founded: "1868",
      campus: "München, Garching, Weihenstephan, Straubing und weitere Standorte",
      cityLife: "Sehr großes Unternehmens- und Start-up-Umfeld, zugleich hohe Lebenshaltungskosten",
      international: "45 % internationale Studierende",
      ranking: "QS World University Ranking 2027: Platz 25 weltweit, Platz 1 in Deutschland",
      special: "Große fachliche Breite, hohe Internationalität und starkes Entrepreneurship-Profil"
    },
    fit: [
      "du ein sehr internationales und wettbewerbsorientiertes Umfeld suchst",
      "du Forschung, Start-ups und Kontakte zu globalen Unternehmen wichtig findest",
      "du mehrere Campusstandorte und hohe Lebenshaltungskosten einplanen kannst"
    ],
    sources: [
      ["TUM in Figures", "https://www.tum.de/en/about-tum/facts-and-figures/tum-in-figures"],
      ["TUM Rankings", "https://www.tum.de/en/about-tum/facts-and-figures/rankings"]
    ],
    lastChecked: "15.07.2026"
  },

  stuttgart: {
    characterTitle: "Ingenieuruniversität mit besonders engem Industrie- und Mobilitätsbezug",
    character:
      "Die Universität Stuttgart ist stark durch Maschinenbau, Fahrzeugtechnik, Luft- und Raumfahrt, Bauwesen, Architektur und Informatik geprägt. Der Standort liegt in einer der industriestärksten Regionen Deutschlands.",
    highlights: [
      ["Studierende", "20.536", "Wintersemester 2025/26"],
      ["Bachelor", "60+", "Bachelorstudiengänge"],
      ["QS 2026", "Platz 310", "weltweit"],
      ["THE 2026", "251–300", "weltweit"]
    ],
    facts: {
      founded: "1829",
      campus: "Campus Vaihingen und Campus Stadtmitte",
      cityLife: "Große Industrieregion mit hohen Wohnkosten und vielen Unternehmensstandorten",
      international: "Internationale Betreuung und Mentoringprogramme vorhanden",
      ranking: "QS 2026 Platz 310; Engineering & Technology im QS Subject Ranking 2025 Platz 182",
      special: "Besonders starker Transfer zwischen Ingenieurforschung und Industrie"
    },
    fit: [
      "du Maschinenbau, Mobilität, Luftfahrt, Architektur oder Bau besonders interessant findest",
      "du Industriekontakte und anwendungsnahe Forschung priorisierst",
      "du in einer wirtschaftsstarken Metropolregion studieren möchtest"
    ],
    sources: [
      ["Figures, Data and Facts", "https://www.uni-stuttgart.de/en/university/profile/figures/"],
      ["Rankings", "https://www.uni-stuttgart.de/en/university/profile/rankings/"]
    ],
    lastChecked: "15.07.2026"
  }
});

function getUniversityIntelligence(universityId) {
  return UNIVERSITY_INTELLIGENCE_DATA[universityId] || null;
}
