import { centralQuestion, objectives } from './icaia2027-content'
import { h2, h3, ol, p, quote, richTextDocument, ul } from './rich-text'

/**
 * Full conference description ("Descriptif du colloque"), in both languages.
 * Source: "Présentation", "Contexte scientifique et justification" and the pages that
 * follow in the official ICAIA'27 call for papers (Sciencesconf, read 23 December 2026).
 * Deadlines are left to the dates page so that they are edited in one place only.
 */
export const conferenceDescription = {
  fr: richTextDocument([
    p('L’École des Hautes Études Économiques, Commerciales et d’Ingénierie (**HEEC Marrakech**), en collaboration avec l’**Université Cadi Ayyad**, l’**ENSA Kénitra** et l’**EST Kénitra**, organise la troisième édition du Colloque Scientifique International « L’Intelligence Artificielle et ses Applications » (ICAIA’27), les **20 et 21 mai 2027** à Marrakech.'),
    p('Les deux premières éditions ont réuni des chercheurs, des doctorants, des praticiens et des décideurs autour des applications de l’intelligence artificielle. Cette troisième édition veut franchir une nouvelle étape : passer de l’expérimentation de technologies isolées à la construction d’un écosystème numérique augmenté, cohérent, sécurisé et durable. Son sous-thème, « L’harmonisation des technologies intelligentes dans un monde convergent », en donne le fil conducteur.'),
    h2('Pourquoi ce colloque ?'),
    p('L’intelligence artificielle n’est plus une technologie parmi d’autres : elle est devenue une infrastructure fondamentale de la prise de décision. Des modèles génératifs aux systèmes prédictifs embarqués, elle s’intègre aux processus de production, aux services publics, aux parcours éducatifs, aux chaînes d’approvisionnement et aux pratiques de recherche.'),
    p('Cette généralisation repose sur une convergence : les données des objets connectés, le calcul distribué, les réseaux à très haut débit et l’industrialisation des modèles d’apprentissage automatique. Des technologies longtemps développées séparément se renforcent désormais les unes les autres. Encore faut-il les harmoniser sur les plans technique, réglementaire, organisationnel et culturel.'),
    h2('Trois enjeux : innover, protéger, transformer'),
    h3('Innover'),
    p('Transformer les capacités algorithmiques en valeur durable, promouvoir l’innovation technologique, développer de nouveaux modèles économiques et renforcer les compétences et les architectures liées aux données.'),
    h3('Protéger'),
    p('Construire la confiance dans les systèmes intelligents grâce à l’éthique, à l’explicabilité, à la cybersécurité, à la protection des données personnelles, à la réduction des biais algorithmiques et à une gouvernance adaptative.'),
    h3('Transformer'),
    p('Accompagner l’évolution des métiers et des compétences, favoriser l’inclusion numérique, réduire les fractures technologiques et développer des solutions d’intelligence artificielle durables, adaptées aux besoins de la société.'),
    h2('La question centrale'),
    quote(centralQuestion.fr),
    h2('Les objectifs du colloque'),
    ul(objectives.map(({ fr }) => fr)),
    h2('Un enjeu majeur pour le Maroc et l’Afrique'),
    p('Stratégies nationales de transformation numérique, infrastructures de données, villes intelligentes, modernisation des services publics : pour le Maroc et le continent africain, les opportunités sont considérables.'),
    p('Les défis scientifiques et technologiques le sont tout autant : souveraineté des données, adaptation des modèles d’IA aux langues et aux contextes locaux, notamment l’arabe et l’amazighe, et développement de compétences spécialisées.'),
    h2('Six axes thématiques'),
    ol([
      'IA et transformation numérique responsable',
      'Confiance, éthique et sécurité des systèmes intelligents',
      'IA et développement durable : innover pour un avenir résilient',
      'Société numérique et inclusion : compétences, accessibilité et impact social',
      'Gouvernance, réglementation et modèles économiques de l’IA',
      'IA et technologies émergentes en génie civil et infrastructures durables',
    ]),
    p('Les contributions interdisciplinaires et transversales sont particulièrement encouragées. Le détail de chaque axe figure dans l’[appel à communications](/fr/call-for-papers).'),
    h2('À qui s’adresse ICAIA’27 ?'),
    p('ICAIA’27 est un espace scientifique et professionnel pluridisciplinaire, à l’intersection de l’informatique, des sciences de l’ingénieur, des mathématiques appliquées, de la science des données, de la cybersécurité, du Cloud Computing, de l’Internet des objets et des réseaux de nouvelle génération. Il s’adresse, au Maroc, en Afrique et dans le monde entier :'),
    ul([
      'aux enseignants-chercheurs, chercheurs et doctorants ;',
      'aux ingénieurs et experts ;',
      'aux responsables d’organisations publiques et privées ;',
      'aux acteurs de l’innovation technologique et de l’entrepreneuriat.',
    ]),
    h2('Participer'),
    p('Les propositions peuvent prendre la forme d’articles de recherche, d’études de cas et retours d’expérience, de revues systématiques, de communications doctorales ou de posters. Chaque contribution est évaluée en double aveugle.'),
    p('Consultez les [dates importantes](/fr/dates), [soumettez votre résumé étendu](/fr/submission) ou [inscrivez-vous au colloque](/fr/registration).'),
  ]),
  en: richTextDocument([
    p('The School of Higher Economic, Commercial and Engineering Studies (**HEEC Marrakech**), in collaboration with **Cadi Ayyad University**, **ENSA Kenitra** and **EST Kenitra**, is organizing the third edition of the International Scientific Conference “Artificial Intelligence and Its Applications” (ICAIA’27) on **20–21 May 2027** in Marrakech, Morocco.'),
    p('The first two editions brought together researchers, doctoral students, practitioners and decision-makers around the applications of artificial intelligence. This third edition aims to go a step further: from experimenting with isolated technologies to building an augmented digital ecosystem that is coherent, secure and sustainable. Its sub-theme, “The Harmonization of Intelligent Technologies in a Converging World”, is the common thread.'),
    h2('Why this conference?'),
    p('Artificial intelligence is no longer one technology among many: it has become a fundamental infrastructure for decision-making. From generative models to embedded predictive systems, it is part of production processes, public services, educational pathways, supply chains and research practices.'),
    p('This widespread adoption rests on a convergence of data from connected objects, distributed computing, ultra-high-speed networks and the industrialization of machine learning models. Technologies long developed separately now strengthen one another. They still have to be harmonized at the technical, regulatory, organizational and cultural levels.'),
    h2('Three challenges: innovate, protect, transform'),
    h3('Innovate'),
    p('Turn algorithmic capabilities into sustainable value, promote technological innovation, develop new business models, and strengthen data skills and architectures.'),
    h3('Protect'),
    p('Build trust in intelligent systems through ethics, explainability, cybersecurity, personal data protection, the mitigation of algorithmic bias and adaptive governance.'),
    h3('Transform'),
    p('Support the evolution of professions and skills, promote digital inclusion, reduce technological divides and develop sustainable artificial intelligence solutions adapted to societal needs.'),
    h2('The central question'),
    quote(centralQuestion.en),
    h2('Conference objectives'),
    ul(objectives.map(({ en }) => en)),
    h2('A major issue for Morocco and Africa'),
    p('National digital transformation strategies, data infrastructures, smart cities, the modernization of public services: for Morocco and the African continent, the opportunities are considerable.'),
    p('So are the scientific and technological challenges: data sovereignty, the adaptation of AI models to local languages and contexts, particularly Arabic and Amazigh, and the development of specialized skills.'),
    h2('Six thematic tracks'),
    ol([
      'AI and Responsible Digital Transformation',
      'Trust, Ethics, and Security of Intelligent Systems',
      'AI and Sustainable Development: Innovation for a Resilient Future',
      'Digital Society and Inclusion: Skills, Accessibility, and Social Impact',
      'Governance, Regulation, and Economic Models for AI',
      'AI and Emerging Technologies in Civil Engineering and Sustainable Infrastructure',
    ]),
    p('Interdisciplinary and cross-cutting contributions are particularly encouraged. Each track is detailed in the [call for papers](/en/call-for-papers).'),
    h2('Who is ICAIA’27 for?'),
    p('ICAIA’27 is a multidisciplinary scientific and professional forum at the intersection of computer science, engineering sciences, applied mathematics, data science, cybersecurity, cloud computing, the Internet of Things and next-generation networks. From Morocco, Africa and around the world, it welcomes:'),
    ul([
      'academics, researchers and doctoral students;',
      'engineers and experts;',
      'managers from public and private organizations;',
      'people working in technological innovation and entrepreneurship.',
    ]),
    h2('Take part'),
    p('Proposals may be research papers, case studies and experience reports, review papers, doctoral research contributions or scientific posters. Every contribution goes through double-blind peer review.'),
    p('See the [important dates](/en/dates), [submit your extended abstract](/en/submission) or [register for the conference](/en/registration).'),
  ]),
}

/** The one-paragraph text imported on 15 December 2026, before the full description. */
export const previousDescription = {
  fr: 'La troisième édition d’ICAIA, organisée par HEEC Marrakech en collaboration avec l’Université Cadi Ayyad, l’ENSA Kénitra et l’EST Kénitra, est consacrée à la construction d’un écosystème numérique augmenté, innovant, sûr et durable. Son sous-thème porte sur l’harmonisation des technologies intelligentes dans un monde convergent.',
  en: 'HEEC Marrakech, in collaboration with Cadi Ayyad University, ENSA Kenitra and EST Kenitra, is organizing the third edition of ICAIA. The conference explores how intelligent technologies can work together in a secure, inclusive and sustainable digital ecosystem.',
}
