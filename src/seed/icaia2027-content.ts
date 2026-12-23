/**
 * ICAIA'27 public content mirrored from the official Sciencesconf site
 * (https://icaia27.sciencesconf.org), read on 13 December 2026.
 *
 * Sources per block:
 * - links and instructions: "Soumission" and "Inscription" pages
 * - central question, objectives, track topics: "Appel à communication" (FR and EN)
 * - committees: "Comités" pages (honorary, steering, organizing, scientific)
 * - partners: "Organisateurs" and "Partenaires" pages
 *
 * Where Sciencesconf and the original argumentaire differ, Sciencesconf wins
 * because it is the newer published source. Two obvious typos were corrected
 * from the argumentaire: "FKJES" → "FSJES" (Kelaâ des Sraghna).
 */

/**
 * ICAIA'27 runs its own intake on this site (organizer decision, 15 Dec 2026):
 * accounts, two-stage submission and registration all live in our database.
 * Sciencesconf stays only as a backup, so no public page links out to it.
 */
export const onSiteIntake = {
  // Deadlines are end of day in Marrakech (UTC+1).
  abstractDeadline: '2027-02-01T22:59:00.000Z',
  fullPaperDeadline: '2027-03-15T22:59:00.000Z',
  submissionInstructions: {
    fr: 'Les contributions se déposent directement sur ce site, en deux étapes : un résumé étendu (date limite le 1er février 2027), puis, après acceptation, l’article complet (date limite le 15 mars 2027). Créez votre espace auteur avec votre adresse e-mail pour déposer et suivre vos soumissions. Pour toute question : icaia@eheec.ac.ma.',
    en: 'Contributions are submitted directly on this site in two stages: an extended abstract (deadline 1 February 2027), then, once accepted, the full paper (deadline 15 March 2027). Create your author space with your email address to submit and track your papers. Questions: icaia@eheec.ac.ma.',
  },
  registrationInstructions: {
    fr: 'Les inscriptions se font sur ce site. Remplissez le formulaire ci-dessous ; l’équipe d’organisation confirme chaque inscription par e-mail.',
    en: 'Registration takes place on this site. Complete the form below; the organizing team confirms each registration by email.',
  },
}

export const centralQuestion = {
  fr: 'À quelles conditions techniques, organisationnelles, éthiques et réglementaires la convergence des technologies intelligentes peut-elle créer un écosystème numérique augmenté, innovant, sécurisé, inclusif et durable ?',
  en: 'Under what technical, organizational, ethical and regulatory conditions can the convergence of intelligent technologies create an augmented digital ecosystem that is innovative, secure, inclusive and sustainable?',
}

export const objectives: { fr: string; en: string }[] = [
  {
    fr: 'Examiner les avancées récentes de l’intelligence artificielle au regard des réalités organisationnelles, économiques et sociales des différents territoires.',
    en: 'Examine recent advances in artificial intelligence in light of the organizational, economic and social realities of different territories.',
  },
  {
    fr: 'Analyser les conditions de convergence entre l’IA et les technologies émergentes, notamment l’IoT, la Blockchain, la 5G/6G, le Cloud et l’Edge Computing.',
    en: 'Analyze the conditions for convergence between AI and emerging technologies, including IoT, Blockchain, 5G/6G, Cloud and Edge Computing.',
  },
  {
    fr: 'Explorer les fondements de la confiance dans les systèmes intelligents : éthique, explicabilité, sécurité, protection des données et réglementation.',
    en: 'Explore the foundations of trust in intelligent systems: ethics, explainability, security, data protection and regulation.',
  },
  {
    fr: 'Étudier la contribution de l’IA au développement durable et à la résilience des systèmes sociotechniques.',
    en: 'Study the contribution of AI to sustainable development and the resilience of socio-technical systems.',
  },
  {
    fr: 'Promouvoir l’inclusion numérique, le développement des compétences et la réduction des fractures technologiques.',
    en: 'Promote digital inclusion, skills development and the reduction of technological divides.',
  },
  {
    fr: 'Renforcer la coopération scientifique Nord-Sud et Sud-Sud et encourager les publications scientifiques conjointes.',
    en: 'Strengthen North-South and South-South scientific cooperation and encourage joint scientific publications.',
  },
]

/** Topics per track, in the same order as the six tracks (AXE-01 … AXE-06). */
export const trackTopics: { fr: string; en: string }[][] = [
  [
    { fr: 'Transformation numérique des organisations publiques et privées.', en: 'Digital transformation of public and private organizations.' },
    { fr: 'Développement logiciel assisté par l’IA et architectures intelligentes.', en: 'AI-assisted software development and intelligent architectures.' },
    { fr: 'IA générative, modèles de fondation et agents autonomes.', en: 'Generative AI, foundation models and autonomous agents.' },
    { fr: 'Applications intelligentes et systèmes adaptatifs.', en: 'Intelligent applications and adaptive systems.' },
    { fr: 'Science des données, ingénierie des données et gestion des connaissances.', en: 'Data Science, Data Engineering and knowledge management.' },
    { fr: 'Génie logiciel et développement de systèmes intelligents.', en: 'Software engineering and intelligent system development.' },
    { fr: 'Innovation technologique, transfert de connaissances et entrepreneuriat numérique.', en: 'Technological innovation, knowledge transfer and digital entrepreneurship.' },
  ],
  [
    { fr: 'Cybersécurité et sécurité des systèmes intelligents.', en: 'Cybersecurity and security of intelligent systems.' },
    { fr: 'Biais algorithmiques, équité, robustesse et fiabilité.', en: 'Algorithmic bias, fairness, robustness and reliability.' },
    { fr: 'IA éthique, transparence et explicabilité.', en: 'Ethical AI, transparency and explainability.' },
    { fr: 'Protection de la vie privée et sécurité des données personnelles.', en: 'Privacy protection and personal data security.' },
    { fr: 'Intelligence artificielle explicable (XAI) et interprétabilité des modèles.', en: 'Explainable AI (XAI) and model interpretability.' },
    { fr: 'Traçabilité des décisions, auditabilité et IA responsable.', en: 'Decision traceability, auditability and responsible AI.' },
  ],
  [
    { fr: 'IA verte et intelligence artificielle économe en énergie.', en: 'Green AI and energy-efficient artificial intelligence.' },
    { fr: 'IA frugale et optimisation des ressources de calcul.', en: 'Frugal AI and optimization of computational resources.' },
    { fr: 'Gestion intelligente de l’eau et des ressources naturelles.', en: 'Smart management of water and natural resources.' },
    { fr: 'Agriculture intelligente et technologies durables.', en: 'Smart agriculture and sustainable technologies.' },
    { fr: 'Villes intelligentes, mobilité intelligente et territoires connectés.', en: 'Smart cities, intelligent mobility and connected territories.' },
    { fr: 'Infrastructures résilientes et développement durable.', en: 'Resilient infrastructures and sustainable development.' },
    { fr: 'Gestion intelligente de l’énergie et surveillance environnementale.', en: 'Intelligent energy management and environmental monitoring.' },
  ],
  [
    { fr: 'Inclusion numérique et réduction de la fracture numérique.', en: 'Digital inclusion and reduction of the digital divide.' },
    { fr: 'Accessibilité et technologies numériques inclusives.', en: 'Accessibility and inclusive digital technologies.' },
    { fr: 'Développement des compétences numériques et transformation des métiers.', en: 'Digital skills development and transformation of professions.' },
    { fr: 'Impact social de l’intelligence artificielle.', en: 'Social impact of artificial intelligence.' },
    { fr: 'Applications de l’IA pour les langues arabe et amazighe.', en: 'AI applications for Arabic and Amazigh languages.' },
    { fr: 'Traitement automatique du langage naturel (TALN) et patrimoine culturel numérique.', en: 'Natural Language Processing (NLP) and digital cultural heritage.' },
    { fr: 'Solutions intelligentes adaptées aux contextes locaux et africains.', en: 'Intelligent solutions adapted to local and African contexts.' },
  ],
  [
    { fr: 'Gouvernance des systèmes d’intelligence artificielle.', en: 'Governance of artificial intelligence systems.' },
    { fr: 'Réglementation de l’IA, conformité et responsabilité.', en: 'AI regulation, compliance and accountability.' },
    { fr: 'Audit algorithmique et gouvernance responsable de l’IA.', en: 'Algorithmic auditing and responsible AI governance.' },
    { fr: 'Souveraineté numérique et gouvernance des données.', en: 'Digital sovereignty and data governance.' },
    { fr: 'Modèles économiques et organisationnels pour l’adoption de l’IA.', en: 'Economic and organizational models for AI adoption.' },
    { fr: 'Transformation des modèles d’affaires par l’intelligence artificielle.', en: 'AI-driven transformation of business models.' },
    { fr: 'FinTech, InsurTech, gestion des risques et services financiers intelligents.', en: 'FinTech, InsurTech, risk management and intelligent financial services.' },
  ],
  [
    { fr: 'Applications de l’IA en génie civil et dans le secteur de la construction.', en: 'AI applications in civil engineering and construction.' },
    { fr: 'Conception intelligente et optimisation des infrastructures.', en: 'Intelligent design and optimization of infrastructure.' },
    { fr: 'Bâtiments intelligents et infrastructures connectées.', en: 'Smart buildings and connected infrastructure.' },
    { fr: 'Maintenance prédictive et surveillance des infrastructures.', en: 'Predictive maintenance and infrastructure monitoring.' },
    { fr: 'Gestion des projets de construction et des ressources fondée sur l’IA.', en: 'AI-based management of construction projects and resources.' },
    { fr: 'Construction durable et infrastructures résilientes.', en: 'Sustainable construction and resilient infrastructure.' },
    { fr: 'Intégration de l’IoT, des capteurs et des systèmes intelligents en génie civil.', en: 'Integration of IoT, sensors and intelligent systems in civil engineering.' },
  ],
]

type Member = { name: string; affiliation: string; role?: { fr: string; en: string } }

const HEEC = 'HEEC Marrakech, Maroc'
const ENSAM = 'ENSA Marrakech, Université Cadi Ayyad, Maroc'
const ENCGM = 'ENCG Marrakech, Université Cadi Ayyad, Maroc'
const FSJESM = 'FSJES Mohammedia, Université Hassan II, Maroc'
const FSJESUCA = 'FSJES, Université Cadi Ayyad, Maroc'
const ESTC = 'ESTC, Université Hassan II, Maroc'
const FSEGT = 'FSEGT, Université Tunis El Manar, Tunisie'
const ENCGS = 'ENCG Settat, Université Hassan Ier, Maroc'

export const committees: { type: 'honorary' | 'steering' | 'organization' | 'scientific'; members: Member[] }[] = [
  {
    type: 'honorary',
    // Sciencesconf lists two further members as "to be confirmed"; they are omitted until named.
    members: [
      {
        name: 'Pr. Blaïd BOUGADIR',
        affiliation: 'Université Cadi Ayyad',
        role: { fr: 'Président de l’Université Cadi Ayyad', en: 'President of Cadi Ayyad University' },
      },
      {
        name: 'Pr. LAMRANI My Ahmed',
        affiliation: 'Groupe HEEC',
        role: { fr: 'Président du Groupe HEEC', en: 'President of HEEC Group' },
      },
    ],
  },
  {
    type: 'steering',
    members: [
      { name: 'Pr. LAMRANI Moulay Youssef', affiliation: HEEC },
      { name: 'Pr. AMZIL Aimad', affiliation: HEEC },
      { name: 'Pr. BENBOUNA Abderrahim', affiliation: HEEC },
      { name: 'Pr. EL MOKHI Chakib', affiliation: 'EST, Université Ibn Tofail, Maroc' },
      { name: 'Pr. HACHIMI Hanaa', affiliation: 'ENSA, Université Ibn Tofail, Maroc' },
      { name: 'Pr. LATIF Adnane', affiliation: ENSAM },
      { name: 'Pr. OUHADI Said', affiliation: ENCGM },
      { name: 'Pr. OUQOUR Ahmed', affiliation: HEEC },
    ],
  },
  {
    type: 'organization',
    members: [
      { name: 'ABOULMAJED Mohamed', affiliation: HEEC },
      { name: 'ACHBAROU Omar', affiliation: ENSAM },
      { name: 'AMEKSA Mohammed', affiliation: 'FSS Marrakech, Université Cadi Ayyad, Maroc' },
      { name: 'AMZIL Aimad', affiliation: HEEC },
      { name: 'ARAQ Abdelfettah', affiliation: HEEC },
      { name: 'ATLAS Abdelghafour', affiliation: ENSAM },
      { name: 'AZOUGAGHE Ali', affiliation: ENSAM },
      { name: 'BAHIRI Mohamed Nabil', affiliation: HEEC },
      { name: 'BEKKARI Aissam', affiliation: ENSAM },
      { name: 'BENATIYA ANDALOUSSI', affiliation: 'FPSB, Université Chouaib Doukkali, Maroc' },
      { name: 'BENBOUNA Abderrahim', affiliation: HEEC },
      { name: 'BENDANOUNE Kenza', affiliation: HEEC },
      { name: 'BERRADA Abdelilah', affiliation: ENCGM },
      { name: 'BOUANANI EL IDRISSI Jalila', affiliation: ENCGS },
      { name: 'BOUARIFI Walid', affiliation: ENSAM },
      { name: 'CHOUKAIRI DINI Fatima Ezzahra', affiliation: HEEC },
      { name: 'EL BAYED Zineb', affiliation: HEEC },
      { name: 'EL KABTANE Hamada', affiliation: ENSAM },
      { name: 'EL MAZOUDI Jaouad', affiliation: 'EST Kelaâ des Sraghna, Université Cadi Ayyad, Maroc' },
      { name: 'EL MOKHI Chakib', affiliation: 'ENSA Kénitra, Maroc' },
      { name: 'HAMADI Chakib', affiliation: ENCGM },
      { name: 'HACHIMI Hanaa', affiliation: 'ENSA Kénitra, Maroc' },
      { name: 'INQAOUI Basma', affiliation: HEEC },
      { name: 'KHALESS Kaoutar', affiliation: HEEC },
      { name: 'LAMRANI Kanza', affiliation: HEEC },
      { name: 'LAMRANI Moulay Youssef', affiliation: HEEC },
      { name: 'LATIF Adnane', affiliation: ENSAM },
      { name: 'MARGOUM Mohamed Amine', affiliation: FSJESUCA },
      { name: 'MASMOUDI Laid', affiliation: HEEC },
      { name: 'MOUMEN Aniss', affiliation: ENSAM },
      { name: 'NAOUI Fouad', affiliation: FSJESUCA },
      { name: 'NOUIB Abdellah', affiliation: 'FSJES Kelaâ des Sraghna, Université Cadi Ayyad, Maroc' },
      { name: 'OUBLAL Otmane', affiliation: HEEC },
      { name: 'OUHADI Said', affiliation: ENCGM },
      { name: 'OUQOUR Ahmed', affiliation: HEEC },
      { name: 'SABIR Nabila', affiliation: HEEC },
      { name: 'SLIMANI Hajar', affiliation: 'ENCG Meknès, Université Moulay Ismaïl, Maroc' },
      { name: 'TOUGHRAI Adnane', affiliation: HEEC },
      { name: 'ZAHRANE Tarik', affiliation: ENCGM },
    ],
  },
  {
    type: 'scientific',
    members: [
      { name: 'ACHBAROU Omar', affiliation: ENSAM },
      { name: 'ADRAOUI Mohamed', affiliation: FSJESM },
      { name: 'AGZIT Fatima Zahra', affiliation: ESTC },
      { name: 'ALEXANDRE Laurice', affiliation: 'Université Paris Cité, France' },
      { name: 'AMEKSA Mohammed', affiliation: 'FSS Marrakech, Université Cadi Ayyad, Maroc' },
      { name: 'AMZIL Aimad', affiliation: HEEC },
      { name: 'ARAQ Abdelfettah', affiliation: HEEC },
      { name: 'ATLAS Abdelghafour', affiliation: ENSAM },
      { name: 'AZOUGAGHE Ali', affiliation: ENSAM },
      { name: 'BAHIRI Mohamed Nabil', affiliation: HEEC },
      { name: 'BARIBI Soufiane', affiliation: 'CRMEF Marrakech-Safi, Maroc' },
      { name: 'BAZI Mohamed', affiliation: FSJESM },
      { name: 'BEKKARI Aissam', affiliation: ENSAM },
      { name: 'BENATIYA ANDALOUSSI', affiliation: 'FPSB, Université Chouaib Doukkali, Maroc' },
      { name: 'BENBOUNA Abderrahim', affiliation: HEEC },
      { name: 'BENCHRIFA Hanaa', affiliation: FSJESM },
      { name: 'BEN AMMAR Rania', affiliation: 'Université de Sfax, Tunisie' },
      { name: 'BEN LAHOUEL Béchir', affiliation: 'EMLV Business School Paris, France' },
      { name: 'BEN MRAD Wyeme', affiliation: FSEGT },
      { name: 'BERRAZZOUK Adil', affiliation: HEEC },
      { name: 'BERRADA Abdelilah', affiliation: ENCGM },
      { name: 'BOUANANI EL IDRISSI Jalila', affiliation: ENCGS },
      { name: 'BOUARIFI Walid', affiliation: ENSAM },
      { name: 'BOULOUIRD Mohamed', affiliation: ENSAM },
      { name: 'CHOUKAIRI DINI Fatima Ezzahra', affiliation: HEEC },
      { name: 'CHROQUI Razane', affiliation: 'ENSA Berrechid, Université Hassan Ier, Maroc' },
      { name: 'CHTEOUI Souad', affiliation: ESTC },
      { name: 'DHIBA Youssef', affiliation: FSJESM },
      { name: 'DIALLO Issakha', affiliation: 'Université Amadou Hampâté BA, Dakar, Sénégal' },
      { name: 'DOULKAID Amal', affiliation: ENCGS },
      { name: 'DUCROCQ Charles', affiliation: 'Université Paris Cité, France' },
      { name: 'EL BAYED Zineb', affiliation: HEEC },
      { name: 'EL FEZAI Said', affiliation: 'EST Safi, Université Cadi Ayyad, Maroc' },
      { name: 'EL KABTANE Hamada', affiliation: ENSAM },
      { name: 'EL KHATTAB Younes', affiliation: FSJESM },
      { name: 'EL MAZOUDI Jaouad', affiliation: 'EST Kelaâ des Sraghna, Université Cadi Ayyad, Maroc' },
      { name: 'EL MOKHI Chakib', affiliation: 'EST Kenitra, Université Ibn Tofail, Maroc' },
      { name: 'EL YAMANI Rachida', affiliation: FSJESM },
      { name: 'ELLIOUA Hanane', affiliation: 'ENSA Berrechid, Université Hassan Ier, Maroc' },
      { name: 'ES-SOUNBOULA Hind', affiliation: FSJESM },
      { name: 'EZ-ZARZARI Zakaria', affiliation: 'FEG Kenitra, Université Ibn Tofail, Maroc' },
      { name: 'FARAH Asmae', affiliation: 'ENCG Beni Mellal, Université Sultan Moulay Slimane, Maroc' },
      { name: 'HACHIMI Hanaa', affiliation: 'ENSA Kenitra, Université Ibn Tofail, Maroc' },
      { name: 'HAMADI Chakib', affiliation: ENCGM },
      { name: 'HAMED Mounira', affiliation: FSEGT },
      { name: 'HAOUAM Zohra', affiliation: ENCGS },
      { name: 'HEFNAOUI Ahmed', affiliation: FSJESM },
      { name: 'IQDOUR Radouane', affiliation: 'CRMEF Marrakech-Safi, Maroc' },
      { name: 'KHARBOUCH Omar', affiliation: 'FEG Kenitra, Université Ibn Tofail, Maroc' },
      { name: 'LADRAA Salwa', affiliation: 'FSJES Ain Sbaâ, Université Hassan II, Maroc' },
      { name: 'LAMRANI Moulay Youssef', affiliation: HEEC },
      { name: 'LATIF Adnane', affiliation: ENSAM },
      { name: 'LEMTAOUI Morad', affiliation: ENCGS },
      { name: 'LIMAMY Khalid', affiliation: 'FSE Rabat, Université Mohammed V, Maroc' },
      { name: 'LOUKIL Nadia', affiliation: FSEGT },
      { name: 'MARGOUM Mohamed Amine', affiliation: FSJESUCA },
      { name: 'MARHOUI Sanae', affiliation: FSJESUCA },
      { name: 'MASMOUDI Laid', affiliation: HEEC },
      { name: 'MDARBI Said', affiliation: 'EST Casablanca, Université Hassan II, Maroc' },
      { name: 'MECHNAOUI Ines', affiliation: FSEGT },
      { name: 'MELLOUKI Anas', affiliation: 'ENCG Dakhla, Université Ibn Zohr, Maroc' },
      { name: 'MOUBARIK Redouane', affiliation: ENCGM },
      { name: 'MOUMEN Aniss', affiliation: ENSAM },
      { name: 'MOUTIMHI Mohamed', affiliation: FSJESM },
      { name: 'MRABET Youssef', affiliation: ESTC },
      { name: 'NAIT LACHGAR Taib', affiliation: ENCGM },
      { name: 'NAOUI Fouad', affiliation: FSJESUCA },
      { name: 'NAUDIN Mathias', affiliation: 'Université Paris Cité, France' },
      { name: 'NOUIB Abdellah', affiliation: 'FSJES Kelaâ des Sraghna, Université Cadi Ayyad, Maroc' },
      { name: 'NOUIB Abdelouahid', affiliation: 'FSJES Ain Chok, Université Hassan II Casablanca, Maroc' },
      { name: 'OUHADI Said', affiliation: ENCGM },
      { name: 'OULFARSI Salah', affiliation: 'ENCG El Jadida, Université Chouaib Doukkali, Maroc' },
      { name: 'OUQOUR Ahmed', affiliation: HEEC },
      { name: 'RIGAR Sidi Mohamed', affiliation: FSJESUCA },
      { name: 'SABIR Nabila', affiliation: HEEC },
      { name: 'SIMOUR Lhoussain', affiliation: ESTC },
      { name: 'SLIMANI Hajar', affiliation: 'ENCG Meknès, Université Moulay Ismaïl, Maroc' },
      { name: 'ZAHRANE Tarik', affiliation: ENCGM },
    ],
  },
]

export type Partner = {
  name: string
  /** Name used by the first import (15 Dec 2026), when the official logo spells it differently. */
  previousName?: string
  partnerType: 'organization' | 'research-unit' | 'laboratory'
  description: { fr: string; en: string }
  /** File in src/seed/assets/partners, as published on the Sciencesconf "Partenaires" page. */
  logo: string
  website?: string
}

/**
 * Names follow the official logos. Labs were matched to their institutions on 23 Dec 2026:
 * - ASE Lab: logo reads "Ibn Tofail University – Ensak"; "Ingénierie des Systèmes Avancés" at cars.uit.ac.ma
 * - LaRTID: ensa-marrakech.uca.ma/lartid
 * - PSSIILab: the EST Safi lab "Process, Signaux, Systèmes Industriels, Informatique" (ests.uca.ma)
 */
export const partners: Partner[] = [
  {
    name: 'AI2S – UCA-HEEC',
    partnerType: 'research-unit',
    description: { fr: 'Intelligence Artificielle et Systèmes Intelligents', en: 'Artificial Intelligence and Intelligent Systems' },
    logo: 'ai2s.png',
  },
  {
    name: 'UMDIO – UCA-HEEC',
    partnerType: 'research-unit',
    description: { fr: 'Unité Mixte Digitalisation et Innovations Organisationnelles', en: 'Joint Unit for Digitalization and Organizational Innovation' },
    logo: 'umdio.png',
  },
  {
    name: 'LABTIN',
    partnerType: 'laboratory',
    description: { fr: 'Laboratoire Technologies et Innovations Numériques – HEEC Marrakech', en: 'Digital Technologies and Innovation Laboratory – HEEC Marrakech' },
    logo: 'labtin.png',
  },
  {
    name: 'PSSIILab',
    previousName: 'PSSILab',
    partnerType: 'laboratory',
    description: {
      fr: 'Laboratoire des Processus, Signaux, Systèmes Industriels, Informatique – EST Safi, Université Cadi Ayyad',
      en: 'Processes, Signals, Industrial Systems and Computer Science Laboratory – EST Safi, Cadi Ayyad University',
    },
    logo: 'pssiilab.png',
    website: 'https://www.ests.uca.ma/?page_id=3387',
  },
  {
    name: 'ASE Lab – ENSA Kénitra',
    partnerType: 'laboratory',
    description: {
      fr: 'Laboratoire d’Ingénierie des Systèmes Avancés – Université Ibn Tofaïl',
      en: 'Advanced Systems Engineering Laboratory – Ibn Tofail University',
    },
    logo: 'aselab.png',
  },
  {
    name: 'LABSIM',
    previousName: 'LAB SIM',
    partnerType: 'laboratory',
    description: { fr: 'Laboratoire Stratégies et Innovations Managériales – HEEC Marrakech', en: 'Managerial Strategies and Innovations Laboratory – HEEC Marrakech' },
    logo: 'labsim.png',
  },
  {
    name: 'LaRTID',
    previousName: 'LARTID',
    partnerType: 'laboratory',
    description: {
      fr: 'Laboratoire de Recherche en Technologies Intelligentes et Durables – ENSA Marrakech',
      en: 'Research Laboratory in Intelligent and Sustainable Technologies – ENSA Marrakech',
    },
    logo: 'lartid.png',
    website: 'https://ensa-marrakech.uca.ma/lartid/',
  },
  {
    name: 'DRSC',
    partnerType: 'organization',
    description: { fr: 'Direction de la Recherche Scientifique et de la Coopération', en: 'Directorate of Scientific Research and Cooperation' },
    logo: 'drsc.png',
  },
  {
    name: 'ENSA Marrakech',
    partnerType: 'organization',
    description: { fr: 'École Nationale des Sciences Appliquées – Université Cadi Ayyad', en: 'National School of Applied Sciences – Cadi Ayyad University' },
    logo: 'ensa-marrakech.png',
    website: 'https://ensa-marrakech.uca.ma/',
  },
  {
    name: 'Faculté des Sciences Semlalia – Marrakech',
    partnerType: 'organization',
    description: { fr: 'Université Cadi Ayyad', en: 'Cadi Ayyad University' },
    logo: 'fssm.png',
    website: 'https://www.uca.ma/fssm',
  },
]
