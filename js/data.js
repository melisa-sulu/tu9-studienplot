"use strict";
/*
  STUDIENPILOT — DATA.JS v0.5

  Kapsam:
  - TU9
  - Bachelor
  - 1. Fachsemester
  - Popüler teknik, bilimsel ve dijital programlar
  - Mevcut dashboard.js ve rules.js ile uyumludur

  ÖNEMLİ:
  Bu sürüm program kataloğunu genişletir.
  admission/deadline alanları verification.status = "pending" olan
  programlarda resmî program sayfasından henüz ayrıntılı doğrulanmamıştır.
*/

function createProgram({
  id,
  name,
  subjectArea,
  applicationType,
  language = "Deutsch",
  degree = "Bachelor of Science",
  degreeShort = "B.Sc.",
  durationSemesters = 6,
  ects = 180,
  startSemesters = ["winter"],
  deadline = null,
  admissionType = "unklar",
  admissionLabel = "Offiziellen Status prüfen",
  vpdRequired = false,
  uniAssistRequired = false,
  aptitudeTest = false,
  officialUrl = ""
}) {
  const languages = String(language)
    .split("/")
    .map((item) => item.trim())
    .filter(Boolean);

  return {
    id,
    name: `${name} ${degreeShort}`,
    plainName: name,
    degree,
    degreeShort,
    subjectArea,
    language,
    languages,
    durationSemesters,
    ects,
    firstSemesterOnly: true,
    startSemesters,

    /* Legacy compatibility */
    applicationType,
    deadline,
    ncStatus: admissionLabel,

    admission: {
      type: admissionType,
      label: admissionLabel,
      historicalNc: null,
      historicalNcSemester: null
    },

    applicationRoutes: {
      germany: {
        portal: applicationType,
        vpdRequired: false,
        uniAssistRequired: false
      },
      euEEA: {
        portal: applicationType,
        vpdRequired: false,
        uniAssistRequired: false
      },
      nonEU: {
        portal: applicationType,
        vpdRequired,
        uniAssistRequired
      },
      default: {
        portal: applicationType,
        vpdRequired,
        uniAssistRequired
      }
    },

    deadlines: {
      winter: {
        germany: { end: deadline },
        "eu-eea": { end: deadline },
        "non-eu": { end: deadline },
        default: { end: deadline }
      },
      summer: null
    },

    requirements: {
      languageRequired: languages.some((item) =>
        item.toLocaleLowerCase("de-DE").includes("deutsch")
      ),
      previousStudyDocuments: true,
      vpdRequired,
      uniAssistRequired,
      aptitudeTest,
      examRightCheck: true,
      preInternshipRequired: false,
      portfolioRequired: false
    },

    verification: {
      status: "pending",
      lastVerifiedAt: null,
      officialUrl
    }
  };
}

const TU9_UNIVERSITIES = [
  {
    id: "rwth",
    shortName: "RWTH",
    name: "RWTH Aachen University",
    city: "Aachen",
    image: "assets/images/universities/rwth.jpg",
    accent: "#1f6fb2",
    verification: { status: "pending", lastVerifiedAt: null },
    programs: [
      createProgram({ id: "rwth-informatik", name: "Informatik", subjectArea: "Informatik", applicationType: "RWTHonline", language: "Deutsch" }),
      createProgram({ id: "rwth-computer-engineering", name: "Computer Engineering", subjectArea: "Informatik", applicationType: "RWTHonline", language: "Deutsch" }),
      createProgram({ id: "rwth-maschinenbau", name: "Maschinenbau", subjectArea: "Maschinenbau", applicationType: "RWTHonline", language: "Deutsch" }),
      createProgram({ id: "rwth-wirtschaftsingenieurwesen-maschinenbau", name: "Wirtschaftsingenieurwesen – Fachrichtung Maschinenbau", subjectArea: "Wirtschaftsingenieurwesen", applicationType: "RWTHonline", language: "Deutsch" }),
      createProgram({ id: "rwth-computational-engineering-science", name: "Computational Engineering Science", subjectArea: "Computational Engineering", applicationType: "RWTHonline", language: "Deutsch" }),
      createProgram({ id: "rwth-mensch-technik-interaktion", name: "Mensch-Technik-Interaktion und -Kommunikation", subjectArea: "Interdisziplinär", applicationType: "RWTHonline", language: "Deutsch" }),
      createProgram({ id: "rwth-elektrotechnik-informationstechnik", name: "Elektrotechnik und Informationstechnik", subjectArea: "Elektrotechnik", applicationType: "RWTHonline", language: "Deutsch" }),
      createProgram({ id: "rwth-wirtschaftsingenieurwesen-elektrische-energietechnik", name: "Wirtschaftsingenieurwesen – Elektrische Energietechnik", subjectArea: "Wirtschaftsingenieurwesen", applicationType: "RWTHonline", language: "Deutsch" }),
      createProgram({ id: "rwth-bauingenieurwesen", name: "Bauingenieurwesen", subjectArea: "Bauingenieurwesen", applicationType: "RWTHonline", language: "Deutsch" }),
      createProgram({ id: "rwth-umweltingenieurwissenschaften", name: "Umweltingenieurwissenschaften", subjectArea: "Umwelt", applicationType: "RWTHonline", language: "Deutsch" }),
      createProgram({ id: "rwth-verkehrsingenieurwesen-mobilitaet", name: "Verkehrsingenieurwesen und Mobilität", subjectArea: "Mobilität", applicationType: "RWTHonline", language: "Deutsch" }),
      createProgram({ id: "rwth-wirtschaftsingenieurwesen-bau", name: "Wirtschaftsingenieurwesen – Bauingenieurwesen", subjectArea: "Wirtschaftsingenieurwesen", applicationType: "RWTHonline", language: "Deutsch" }),
      createProgram({ id: "rwth-architektur", name: "Architektur", subjectArea: "Architektur", applicationType: "RWTHonline", language: "Deutsch" }),
      createProgram({ id: "rwth-mathematik", name: "Mathematik", subjectArea: "Mathematik", applicationType: "RWTHonline", language: "Deutsch" }),
      createProgram({ id: "rwth-physik", name: "Physik", subjectArea: "Physik", applicationType: "RWTHonline", language: "Deutsch" }),
      createProgram({ id: "rwth-chemie", name: "Chemie", subjectArea: "Chemie", applicationType: "RWTHonline", language: "Deutsch" }),
      createProgram({ id: "rwth-materialwissenschaften", name: "Materialwissenschaften", subjectArea: "Materialwissenschaft", applicationType: "RWTHonline", language: "Deutsch" })
    ]
  },
  {
    id: "tu-berlin",
    shortName: "TU Berlin",
    name: "Technische Universität Berlin",
    city: "Berlin",
    image: "assets/images/universities/tu-berlin.jpg",
    accent: "#c61f3a",
    verification: { status: "pending", lastVerifiedAt: null },
    programs: [
      createProgram({ id: "tu-berlin-informatik", name: "Informatik", subjectArea: "Informatik", applicationType: "TU-Portal / uni-assist", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tu-berlin-technische-informatik", name: "Technische Informatik", subjectArea: "Informatik", applicationType: "TU-Portal / uni-assist", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tu-berlin-wirtschaftsinformatik", name: "Wirtschaftsinformatik", subjectArea: "Wirtschaftsinformatik", applicationType: "TU-Portal / uni-assist", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tu-berlin-digital-media-technology", name: "Digital Media & Technology", subjectArea: "Medieninformatik", applicationType: "TU-Portal / uni-assist", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tu-berlin-elektrotechnik", name: "Elektrotechnik", subjectArea: "Elektrotechnik", applicationType: "TU-Portal / uni-assist", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tu-berlin-maschinenbau", name: "Maschinenbau", subjectArea: "Maschinenbau", applicationType: "TU-Portal / uni-assist", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tu-berlin-verkehrswesen", name: "Verkehrswesen", subjectArea: "Mobilität", applicationType: "TU-Portal / uni-assist", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tu-berlin-bauingenieurwesen", name: "Bauingenieurwesen", subjectArea: "Bauingenieurwesen", applicationType: "TU-Portal / uni-assist", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tu-berlin-umweltingenieurwesen", name: "Umweltingenieurwesen", subjectArea: "Umwelt", applicationType: "TU-Portal / uni-assist", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tu-berlin-architektur", name: "Architektur", subjectArea: "Architektur", applicationType: "TU-Portal / uni-assist", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tu-berlin-stadtplanung", name: "Stadtplanung", subjectArea: "Stadtplanung", applicationType: "TU-Portal / uni-assist", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tu-berlin-biotechnologie", name: "Biotechnologie", subjectArea: "Biotechnologie", applicationType: "TU-Portal / uni-assist", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tu-berlin-energie-prozesstechnik", name: "Energie- und Prozesstechnik", subjectArea: "Verfahrenstechnik", applicationType: "TU-Portal / uni-assist", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tu-berlin-erneuerbare-energiesysteme", name: "Erneuerbare Energiesysteme", subjectArea: "Energie", applicationType: "TU-Portal / uni-assist", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tu-berlin-lebensmitteltechnologie", name: "Lebensmitteltechnologie", subjectArea: "Lebensmittel", applicationType: "TU-Portal / uni-assist", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tu-berlin-mathematik", name: "Mathematik", subjectArea: "Mathematik", applicationType: "TU-Portal / uni-assist", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tu-berlin-technomathematik", name: "Technomathematik", subjectArea: "Mathematik", applicationType: "TU-Portal / uni-assist", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tu-berlin-physik", name: "Physik", subjectArea: "Physik", applicationType: "TU-Portal / uni-assist", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tu-berlin-chemie", name: "Chemie", subjectArea: "Chemie", applicationType: "TU-Portal / uni-assist", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tu-berlin-wirtschaftsingenieurwesen", name: "Wirtschaftsingenieurwesen", subjectArea: "Wirtschaftsingenieurwesen", applicationType: "TU-Portal / uni-assist", language: "Deutsch", vpdRequired: true })
    ]
  },
  {
    id: "tu-braunschweig",
    shortName: "TU Braunschweig",
    name: "Technische Universität Braunschweig",
    city: "Braunschweig",
    image: "assets/images/universities/tu-braunschweig.jpg",
    accent: "#d71920",
    verification: { status: "pending", lastVerifiedAt: null },
    programs: [
      createProgram({ id: "tu-braunschweig-informatik", name: "Informatik", subjectArea: "Informatik", applicationType: "TU Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "tu-braunschweig-wirtschaftsinformatik", name: "Wirtschaftsinformatik", subjectArea: "Wirtschaftsinformatik", applicationType: "TU Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "tu-braunschweig-elektrotechnik", name: "Elektrotechnik", subjectArea: "Elektrotechnik", applicationType: "TU Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "tu-braunschweig-informations-systemtechnik", name: "Informations-Systemtechnik", subjectArea: "Informatik", applicationType: "TU Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "tu-braunschweig-maschinenbau", name: "Maschinenbau", subjectArea: "Maschinenbau", applicationType: "TU Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "tu-braunschweig-wirtschaftsingenieurwesen-maschinenbau", name: "Wirtschaftsingenieurwesen Maschinenbau", subjectArea: "Wirtschaftsingenieurwesen", applicationType: "TU Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "tu-braunschweig-bauingenieurwesen", name: "Bauingenieurwesen", subjectArea: "Bauingenieurwesen", applicationType: "TU Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "tu-braunschweig-umweltingenieurwesen", name: "Umweltingenieurwesen", subjectArea: "Umwelt", applicationType: "TU Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "tu-braunschweig-verkehrsingenieurwesen", name: "Verkehrsingenieurwesen", subjectArea: "Mobilität", applicationType: "TU Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "tu-braunschweig-wirtschaftsingenieurwesen-bau", name: "Wirtschaftsingenieurwesen Bauingenieurwesen", subjectArea: "Wirtschaftsingenieurwesen", applicationType: "TU Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "tu-braunschweig-architektur", name: "Architektur", subjectArea: "Architektur", applicationType: "TU Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "tu-braunschweig-mathematik", name: "Mathematik", subjectArea: "Mathematik", applicationType: "TU Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "tu-braunschweig-physik", name: "Physik", subjectArea: "Physik", applicationType: "TU Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "tu-braunschweig-chemie", name: "Chemie", subjectArea: "Chemie", applicationType: "TU Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "tu-braunschweig-biologie", name: "Biologie", subjectArea: "Biologie", applicationType: "TU Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "tu-braunschweig-pharmazie", name: "Pharmazie", subjectArea: "Pharmazie", applicationType: "TU Bewerbungsportal", language: "Deutsch" })
    ]
  },
  {
    id: "tu-darmstadt",
    shortName: "TU Darmstadt",
    name: "Technische Universität Darmstadt",
    city: "Darmstadt",
    image: "assets/images/universities/tu-darmstadt.jpg",
    accent: "#00549f",
    verification: { status: "pending", lastVerifiedAt: null },
    programs: [
      createProgram({ id: "tu-darmstadt-informatik", name: "Informatik", subjectArea: "Informatik", applicationType: "TUCaN", language: "Deutsch" }),
      createProgram({ id: "tu-darmstadt-informationssystemtechnik", name: "Informationssystemtechnik", subjectArea: "Informatik", applicationType: "TUCaN", language: "Deutsch" }),
      createProgram({ id: "tu-darmstadt-wirtschaftsinformatik", name: "Wirtschaftsinformatik", subjectArea: "Wirtschaftsinformatik", applicationType: "TUCaN", language: "Deutsch" }),
      createProgram({ id: "tu-darmstadt-maschinenbau-sustainable-engineering", name: "Maschinenbau – Sustainable Engineering", subjectArea: "Maschinenbau", applicationType: "TUCaN", language: "Deutsch" }),
      createProgram({ id: "tu-darmstadt-ingenieurwissenschaften-mechanik", name: "Ingenieurwissenschaften und Mechanik", subjectArea: "Ingenieurwissenschaften", applicationType: "TUCaN", language: "Deutsch" }),
      createProgram({ id: "tu-darmstadt-elektrotechnik-informationstechnik", name: "Elektrotechnik und Informationstechnik", subjectArea: "Elektrotechnik", applicationType: "TUCaN", language: "Deutsch" }),
      createProgram({ id: "tu-darmstadt-mechatronik", name: "Mechatronik", subjectArea: "Mechatronik", applicationType: "TUCaN", language: "Deutsch" }),
      createProgram({ id: "tu-darmstadt-medizintechnik", name: "Medizintechnik", subjectArea: "Medizintechnik", applicationType: "TUCaN", language: "Deutsch" }),
      createProgram({ id: "tu-darmstadt-materialwissenschaft", name: "Materialwissenschaft", subjectArea: "Materialwissenschaft", applicationType: "TUCaN", language: "Deutsch" }),
      createProgram({ id: "tu-darmstadt-bauingenieurwesen", name: "Bauingenieurwesen", subjectArea: "Bauingenieurwesen", applicationType: "TUCaN", language: "Deutsch" }),
      createProgram({ id: "tu-darmstadt-umweltingenieurwissenschaften", name: "Umweltingenieurwissenschaften", subjectArea: "Umwelt", applicationType: "TUCaN", language: "Deutsch" }),
      createProgram({ id: "tu-darmstadt-wirtschaftsingenieurwesen-bau", name: "Wirtschaftsingenieurwesen – Bauingenieurwesen", subjectArea: "Wirtschaftsingenieurwesen", applicationType: "TUCaN", language: "Deutsch" }),
      createProgram({ id: "tu-darmstadt-wirtschaftsingenieurwesen-elektrotechnik", name: "Wirtschaftsingenieurwesen – Elektrotechnik und Informationstechnik", subjectArea: "Wirtschaftsingenieurwesen", applicationType: "TUCaN", language: "Deutsch" }),
      createProgram({ id: "tu-darmstadt-wirtschaftsingenieurwesen-maschinenbau", name: "Wirtschaftsingenieurwesen – Maschinenbau", subjectArea: "Wirtschaftsingenieurwesen", applicationType: "TUCaN", language: "Deutsch" }),
      createProgram({ id: "tu-darmstadt-mathematik", name: "Mathematik", subjectArea: "Mathematik", applicationType: "TUCaN", language: "Deutsch" }),
      createProgram({ id: "tu-darmstadt-physik", name: "Physik", subjectArea: "Physik", applicationType: "TUCaN", language: "Deutsch" }),
      createProgram({ id: "tu-darmstadt-chemie", name: "Chemie", subjectArea: "Chemie", applicationType: "TUCaN", language: "Deutsch" }),
      createProgram({ id: "tu-darmstadt-biologie", name: "Biologie", subjectArea: "Biologie", applicationType: "TUCaN", language: "Deutsch" }),
      createProgram({ id: "tu-darmstadt-psychologie", name: "Psychologie", subjectArea: "Psychologie", applicationType: "TUCaN", language: "Deutsch" })
    ]
  },
  {
    id: "tu-dresden",
    shortName: "TU Dresden",
    name: "Technische Universität Dresden",
    city: "Dresden",
    image: "assets/images/universities/tu-dresden.jpg",
    accent: "#002557",
    verification: { status: "pending", lastVerifiedAt: null },
    programs: [
      createProgram({ id: "tu-dresden-informatik", name: "Informatik", subjectArea: "Informatik", applicationType: "Selma", language: "Deutsch" }),
      createProgram({ id: "tu-dresden-medieninformatik", name: "Medieninformatik", subjectArea: "Informatik", applicationType: "Selma", language: "Deutsch" }),
      createProgram({ id: "tu-dresden-wirtschaftsinformatik", name: "Wirtschaftsinformatik", subjectArea: "Wirtschaftsinformatik", applicationType: "Selma", language: "Deutsch" }),
      createProgram({ id: "tu-dresden-wirtschaftsingenieurwesen", name: "Wirtschaftsingenieurwesen", subjectArea: "Wirtschaftsingenieurwesen", applicationType: "Selma", language: "Deutsch" }),
      createProgram({ id: "tu-dresden-wirtschaftswissenschaften", name: "Wirtschaftswissenschaften", subjectArea: "Wirtschaft", applicationType: "Selma", language: "Deutsch" }),
      createProgram({ id: "tu-dresden-maschinenbau", name: "Maschinenbau", subjectArea: "Maschinenbau", applicationType: "Selma", language: "Deutsch" }),
      createProgram({ id: "tu-dresden-verfahrenstechnik", name: "Verfahrenstechnik", subjectArea: "Verfahrenstechnik", applicationType: "Selma", language: "Deutsch" }),
      createProgram({ id: "tu-dresden-elektrotechnik", name: "Elektrotechnik", subjectArea: "Elektrotechnik", applicationType: "Selma", language: "Deutsch" }),
      createProgram({ id: "tu-dresden-mechatronik", name: "Mechatronik", subjectArea: "Mechatronik", applicationType: "Selma", language: "Deutsch" }),
      createProgram({ id: "tu-dresden-bauingenieurwesen", name: "Bauingenieurwesen", subjectArea: "Bauingenieurwesen", applicationType: "Selma", language: "Deutsch" }),
      createProgram({ id: "tu-dresden-hydrowissenschaften", name: "Hydrowissenschaften", subjectArea: "Umwelt", applicationType: "Selma", language: "Deutsch" }),
      createProgram({ id: "tu-dresden-geodaesie-geoinformation", name: "Geodäsie und Geoinformation", subjectArea: "Geoinformatik", applicationType: "Selma", language: "Deutsch" }),
      createProgram({ id: "tu-dresden-mathematik", name: "Mathematik", subjectArea: "Mathematik", applicationType: "Selma", language: "Deutsch" }),
      createProgram({ id: "tu-dresden-physik", name: "Physik", subjectArea: "Physik", applicationType: "Selma", language: "Deutsch" }),
      createProgram({ id: "tu-dresden-chemie", name: "Chemie", subjectArea: "Chemie", applicationType: "Selma", language: "Deutsch" }),
      createProgram({ id: "tu-dresden-biologie", name: "Biologie", subjectArea: "Biologie", applicationType: "Selma", language: "Deutsch" }),
      createProgram({ id: "tu-dresden-molekulare-biotechnologie", name: "Molekulare Biotechnologie", subjectArea: "Biotechnologie", applicationType: "Selma", language: "Deutsch" }),
      createProgram({ id: "tu-dresden-psychologie", name: "Psychologie", subjectArea: "Psychologie", applicationType: "Selma", language: "Deutsch" }),
      createProgram({ id: "tu-dresden-international-relations", name: "International Relations", subjectArea: "Sozialwissenschaft", applicationType: "Selma", language: "Deutsch" })
    ]
  },
  {
    id: "hannover",
    shortName: "LUH",
    name: "Leibniz Universität Hannover",
    city: "Hannover",
    image: "assets/images/universities/leibniz-hannover.jpg",
    accent: "#005a9c",
    verification: { status: "pending", lastVerifiedAt: null },
    programs: [
      createProgram({ id: "hannover-informatik", name: "Informatik", subjectArea: "Informatik", applicationType: "LUH Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "hannover-technische-informatik", name: "Technische Informatik", subjectArea: "Informatik", applicationType: "LUH Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "hannover-wirtschaftsinformatik", name: "Wirtschaftsinformatik", subjectArea: "Wirtschaftsinformatik", applicationType: "LUH Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "hannover-elektrotechnik-informationstechnik", name: "Elektrotechnik und Informationstechnik", subjectArea: "Elektrotechnik", applicationType: "LUH Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "hannover-maschinenbau", name: "Maschinenbau", subjectArea: "Maschinenbau", applicationType: "LUH Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "hannover-mechatronik", name: "Mechatronik", subjectArea: "Mechatronik", applicationType: "LUH Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "hannover-produktion-logistik", name: "Produktion und Logistik", subjectArea: "Produktion", applicationType: "LUH Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "hannover-bau-umweltingenieurwesen", name: "Bau- und Umweltingenieurwesen", subjectArea: "Bauingenieurwesen", applicationType: "LUH Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "hannover-geodaesie-geoinformatik", name: "Geodäsie und Geoinformatik", subjectArea: "Geoinformatik", applicationType: "LUH Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "hannover-architektur", name: "Architektur", subjectArea: "Architektur", applicationType: "LUH Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "hannover-landschaftsarchitektur-umweltplanung", name: "Landschaftsarchitektur und Umweltplanung", subjectArea: "Umweltplanung", applicationType: "LUH Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "hannover-mathematik", name: "Mathematik", subjectArea: "Mathematik", applicationType: "LUH Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "hannover-physik", name: "Physik", subjectArea: "Physik", applicationType: "LUH Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "hannover-chemie", name: "Chemie", subjectArea: "Chemie", applicationType: "LUH Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "hannover-biochemie", name: "Biochemie", subjectArea: "Biochemie", applicationType: "LUH Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "hannover-life-science", name: "Life Science", subjectArea: "Biologie", applicationType: "LUH Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "hannover-wirtschaftswissenschaft", name: "Wirtschaftswissenschaft", subjectArea: "Wirtschaft", applicationType: "LUH Bewerbungsportal", language: "Deutsch" })
    ]
  },
  {
    id: "kit",
    shortName: "KIT",
    name: "Karlsruher Institut für Technologie",
    city: "Karlsruhe",
    image: "assets/images/universities/kit.jpg",
    accent: "#009682",
    verification: { status: "pending", lastVerifiedAt: null },
    programs: [
      createProgram({ id: "kit-informatik", name: "Informatik", subjectArea: "Informatik", applicationType: "KIT Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "kit-wirtschaftsinformatik", name: "Wirtschaftsinformatik", subjectArea: "Wirtschaftsinformatik", applicationType: "KIT Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "kit-computational-data-science", name: "Computational and Data Science", subjectArea: "Data Science", applicationType: "KIT Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "kit-mechanical-engineering-international", name: "Mechanical Engineering (International)", subjectArea: "Maschinenbau", applicationType: "KIT Bewerbungsportal", language: "Englisch" }),
      createProgram({ id: "kit-maschinenbau", name: "Maschinenbau", subjectArea: "Maschinenbau", applicationType: "KIT Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "kit-elektrotechnik-informationstechnik", name: "Elektrotechnik und Informationstechnik", subjectArea: "Elektrotechnik", applicationType: "KIT Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "kit-mechatronik-informationstechnik", name: "Mechatronik und Informationstechnik", subjectArea: "Mechatronik", applicationType: "KIT Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "kit-medizintechnik", name: "Medizintechnik", subjectArea: "Medizintechnik", applicationType: "KIT Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "kit-materialwissenschaft-werkstofftechnik", name: "Materialwissenschaft und Werkstofftechnik", subjectArea: "Materialwissenschaft", applicationType: "KIT Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "kit-wirtschaftsingenieurwesen", name: "Wirtschaftsingenieurwesen", subjectArea: "Wirtschaftsingenieurwesen", applicationType: "KIT Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "kit-bauingenieurwesen", name: "Bauingenieurwesen", subjectArea: "Bauingenieurwesen", applicationType: "KIT Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "kit-architektur", name: "Architektur", subjectArea: "Architektur", applicationType: "KIT Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "kit-chemieingenieurwesen-verfahrenstechnik", name: "Chemieingenieurwesen und Verfahrenstechnik", subjectArea: "Verfahrenstechnik", applicationType: "KIT Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "kit-bioingenieurwesen", name: "Bioingenieurwesen", subjectArea: "Bioingenieurwesen", applicationType: "KIT Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "kit-mathematik", name: "Mathematik", subjectArea: "Mathematik", applicationType: "KIT Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "kit-physik", name: "Physik", subjectArea: "Physik", applicationType: "KIT Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "kit-chemie", name: "Chemie", subjectArea: "Chemie", applicationType: "KIT Bewerbungsportal", language: "Deutsch" }),
      createProgram({ id: "kit-digital-economics", name: "Digital Economics", subjectArea: "Wirtschaft", applicationType: "KIT Bewerbungsportal", language: "Deutsch" })
    ]
  },
  {
    id: "tum",
    shortName: "TUM",
    name: "Technische Universität München",
    city: "München",
    image: "assets/images/universities/tum.jpg",
    accent: "#0065bd",
    verification: { status: "pending", lastVerifiedAt: null },
    programs: [
      createProgram({ id: "tum-informatik", name: "Informatik", subjectArea: "Informatik", applicationType: "TUMonline", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tum-informatik-games-engineering", name: "Informatik: Games Engineering", subjectArea: "Informatik", applicationType: "TUMonline", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tum-information-engineering", name: "Information Engineering", subjectArea: "Informatik", applicationType: "TUMonline", language: "Englisch", vpdRequired: true }),
      createProgram({ id: "tum-wirtschaftsinformatik", name: "Wirtschaftsinformatik", subjectArea: "Wirtschaftsinformatik", applicationType: "TUMonline", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tum-elektrotechnik-informationstechnik", name: "Elektrotechnik und Informationstechnik", subjectArea: "Elektrotechnik", applicationType: "TUMonline", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tum-maschinenwesen", name: "Maschinenwesen", subjectArea: "Maschinenbau", applicationType: "TUMonline", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tum-ingenieurwissenschaften", name: "Ingenieurwissenschaften", subjectArea: "Ingenieurwissenschaften", applicationType: "TUMonline", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tum-aerospace", name: "Aerospace", subjectArea: "Luft- und Raumfahrttechnik", applicationType: "TUMonline", language: "Englisch", vpdRequired: true }),
      createProgram({ id: "tum-bauingenieurwesen", name: "Bauingenieurwesen", subjectArea: "Bauingenieurwesen", applicationType: "TUMonline", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tum-umweltingenieurwesen", name: "Umweltingenieurwesen", subjectArea: "Umwelt", applicationType: "TUMonline", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tum-architektur", name: "Architektur", subjectArea: "Architektur", applicationType: "TUMonline", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tum-geodesy-earth-observation", name: "Geodesy and Earth Observation", subjectArea: "Geoinformatik", applicationType: "TUMonline", language: "Englisch", vpdRequired: true }),
      createProgram({ id: "tum-geowissenschaften", name: "Geowissenschaften", subjectArea: "Geowissenschaften", applicationType: "TUMonline", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tum-management-technology", name: "Management and Technology", subjectArea: "Wirtschaft", applicationType: "TUMonline", language: "Deutsch / Englisch", vpdRequired: true }),
      createProgram({ id: "tum-mathematik", name: "Mathematik", subjectArea: "Mathematik", applicationType: "TUMonline", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tum-physik", name: "Physik", subjectArea: "Physik", applicationType: "TUMonline", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tum-chemie", name: "Chemie", subjectArea: "Chemie", applicationType: "TUMonline", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tum-molekulare-biotechnologie", name: "Molekulare Biotechnologie", subjectArea: "Biotechnologie", applicationType: "TUMonline", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tum-life-sciences-biologie", name: "Life Sciences Biologie", subjectArea: "Biologie", applicationType: "TUMonline", language: "Deutsch", vpdRequired: true }),
      createProgram({ id: "tum-lebensmitteltechnologie", name: "Lebensmitteltechnologie", subjectArea: "Lebensmittel", applicationType: "TUMonline", language: "Deutsch", vpdRequired: true })
    ]
  },
  {
    id: "stuttgart",
    shortName: "Universität Stuttgart",
    name: "Universität Stuttgart",
    city: "Stuttgart",
    image: "assets/images/universities/uni-stuttgart.jpg",
    accent: "#003b70",
    verification: { status: "pending", lastVerifiedAt: null },
    programs: [
      createProgram({ id: "stuttgart-informatik", name: "Informatik", subjectArea: "Informatik", applicationType: "C@MPUS", language: "Deutsch" }),
      createProgram({ id: "stuttgart-software-engineering", name: "Software Engineering", subjectArea: "Informatik", applicationType: "C@MPUS", language: "Deutsch" }),
      createProgram({ id: "stuttgart-medieninformatik", name: "Medieninformatik", subjectArea: "Informatik", applicationType: "C@MPUS", language: "Deutsch" }),
      createProgram({ id: "stuttgart-simulation-technology", name: "Simulation Technology", subjectArea: "Computational Engineering", applicationType: "C@MPUS", language: "Deutsch" }),
      createProgram({ id: "stuttgart-maschinenbau", name: "Maschinenbau", subjectArea: "Maschinenbau", applicationType: "C@MPUS", language: "Deutsch" }),
      createProgram({ id: "stuttgart-mechatronik", name: "Mechatronik", subjectArea: "Mechatronik", applicationType: "C@MPUS", language: "Deutsch" }),
      createProgram({ id: "stuttgart-fahrzeugtechnik", name: "Fahrzeugtechnik", subjectArea: "Fahrzeugtechnik", applicationType: "C@MPUS", language: "Deutsch" }),
      createProgram({ id: "stuttgart-technologiemanagement", name: "Technologiemanagement", subjectArea: "Management", applicationType: "C@MPUS", language: "Deutsch" }),
      createProgram({ id: "stuttgart-elektrotechnik-informationstechnik", name: "Elektrotechnik und Informationstechnik", subjectArea: "Elektrotechnik", applicationType: "C@MPUS", language: "Deutsch" }),
      createProgram({ id: "stuttgart-luft-raumfahrttechnik", name: "Luft- und Raumfahrttechnik", subjectArea: "Luft- und Raumfahrttechnik", applicationType: "C@MPUS", language: "Deutsch" }),
      createProgram({ id: "stuttgart-technische-kybernetik", name: "Technische Kybernetik", subjectArea: "Technische Kybernetik", applicationType: "C@MPUS", language: "Deutsch" }),
      createProgram({ id: "stuttgart-materialwissenschaft", name: "Materialwissenschaft", subjectArea: "Materialwissenschaft", applicationType: "C@MPUS", language: "Deutsch" }),
      createProgram({ id: "stuttgart-medizintechnik", name: "Medizintechnik", subjectArea: "Medizintechnik", applicationType: "C@MPUS", language: "Deutsch" }),
      createProgram({ id: "stuttgart-bauingenieurwesen", name: "Bauingenieurwesen", subjectArea: "Bauingenieurwesen", applicationType: "C@MPUS", language: "Deutsch" }),
      createProgram({ id: "stuttgart-immobilientechnik-immobilienwirtschaft", name: "Immobilientechnik und Immobilienwirtschaft", subjectArea: "Bauingenieurwesen", applicationType: "C@MPUS", language: "Deutsch" }),
      createProgram({ id: "stuttgart-architektur-stadtplanung", name: "Architektur und Stadtplanung", subjectArea: "Architektur", applicationType: "C@MPUS", language: "Deutsch" }),
      createProgram({ id: "stuttgart-mathematik", name: "Mathematik", subjectArea: "Mathematik", applicationType: "C@MPUS", language: "Deutsch" }),
      createProgram({ id: "stuttgart-physik", name: "Physik", subjectArea: "Physik", applicationType: "C@MPUS", language: "Deutsch" }),
      createProgram({ id: "stuttgart-chemie", name: "Chemie", subjectArea: "Chemie", applicationType: "C@MPUS", language: "Deutsch" })
    ]
  }
];

function getUniversityById(universityId) {
  return TU9_UNIVERSITIES.find(
    (university) => university.id === universityId
  );
}

function getProgramById(universityId, programId) {
  const university = getUniversityById(universityId);
  if (!university) return null;

  return university.programs.find(
    (program) => program.id === programId
  );
}

function getAllPrograms() {
  return TU9_UNIVERSITIES.flatMap((university) =>
    university.programs.map((program) => ({
      ...program,
      universityId: university.id,
      universityName: university.name,
      universityShortName: university.shortName,
      city: university.city
    }))
  );
}

function getProgramsBySubjectArea(subjectArea) {
  const normalized = String(subjectArea || "")
    .trim()
    .toLocaleLowerCase("de-DE");

  return getAllPrograms().filter(
    (program) =>
      String(program.subjectArea || "")
        .trim()
        .toLocaleLowerCase("de-DE") === normalized
  );
}

function searchPrograms(searchTerm) {
  const search = String(searchTerm || "")
    .trim()
    .toLocaleLowerCase("de-DE");

  if (!search) return getAllPrograms();

  return getAllPrograms().filter((program) => {
    const searchable = [
      program.name,
      program.plainName,
      program.subjectArea,
      program.language,
      program.universityName,
      program.universityShortName,
      program.city
    ]
      .filter(Boolean)
      .join(" ")
      .toLocaleLowerCase("de-DE");

    return searchable.includes(search);
  });
}
