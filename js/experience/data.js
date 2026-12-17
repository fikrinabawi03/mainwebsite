(() => {
  const app = (window.ExperienceApp = window.ExperienceApp || {});

  /**
   * Experience dataset powering the "Selected Experiences" carousel and detail panel.
   *
   * COVER IMAGES:
   * - Replace `image: null` with a relative path (e.g., "assets/bloghealth.jpg") or URL.
   * - Recommended aspect ratio: 16:10 landscape (e.g., 1280x800 or 1600x1000).
   * - When `image` is null, the card renders an editorial category-tinted placeholder.
   */
  app.EXPERIENCES = [
    {
      id: 1,
      index: "01",
      category: "biotech",
      categoryLabel: "Biotechnology",
      badgeClass: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
      shortTitle: "BlogHealth",
      image: null,
      period: "2023 — Present",
      periodStart: "2023",
      periodEnd: "Present",
      role: "Blogger of Biotecnology",
      organization: "BlogHealth",
      sector: "Independent Scientific Platform",
      displayOrg: "BlogHealth",
      externalUrl: "https://bloghealthd.netlify.app/",
      externalLabel: "Visit Blog ↗",
      summary:
        "Founded and developed <strong>BlogHealth</strong>, an educational biotechnology and health platform dedicated to dissecting modern medical breakthroughs, personalized pharmacogenomics, and cellular biology innovations.",
      contributions: [
        "Creating a Blogs platform, with an emphasis on subjects such as molecular biology and bioinformatics",
      ],
      skills: [
        "Molecular Biology",
        "Biotechnology Medicine",
        "Scientific Writing",
        "Bioinformatics",
        "Blog Health",
      ],
      keywords:
        "biotechnology health genomics articles research blog writing bioinformatics bloghealth",
    },
    {
      id: 2,
      index: "02",
      category: "biotech",
      categoryLabel: "Bioinformatics Research",
      badgeClass: "border-sky-500/30 bg-sky-500/10 text-sky-300",
      shortTitle: "ChemRxiv",
      image: null,
      period: "2025 — 2026",
      periodStart: "2025",
      periodEnd: "2026",
      role: "Bioinformatics researcher",
      organization: "",
      sector: "",
      displayOrg: "ChemRxiv Preprint",
      externalUrl:
        "https://chemrxiv.org/doi/full/10.26434/chemrxiv.15013186/v1",
      externalLabel: "Visit Preprints ↗",
      summary:
        "Conducting bioinformatics research that is concentrated on the development of vaccines and is analyzed at the molecular level using computational methods.",
      contributions: [
        "Identifying antigenicity using the Vaxijen tool.",
        "Identifying antigenic epitopes for HLA class II using the IEDB tool.",
        "Reconstructing molecular structures using the PEP-FOLD and AlphaFold tools.",
        "Performing molecular docking simulations using the ClusPro tool, and identifying molecular interactions using the LigPlot and PDBSum tools",
      ],
      skills: [
        "Bioinformatics",
        "Researcher",
        "Molecular Biology",
        "Computational Biology",
        "Structure-Based Drug Design",
        "Vaccine Development",
      ],
      keywords:
        "Bioinformatics Researcher Molecular Biology Computational Biology Structure-Based Drug Design Vaccine Development",
    },
    {
      id: 3,
      index: "03",
      category: "tech",
      categoryLabel: "Technology & Artificial Intelligence",
      badgeClass: "border-purple-500/30 bg-purple-500/10 text-purple-300",
      shortTitle: "AI × Biology",
      image: null,
      period: "Present",
      periodStart: "Present",
      periodEnd: "",
      role: "Artificial Intelligence for Biologist",
      organization: "",
      sector: "Self-Directed & Applied Projects",
      displayOrg: "Self-Directed",
      externalUrl: null,
      externalLabel: null,
      summary:
        "Actively engaging in training to improve one's skills and knowledge in Deep Learning, Machine Learning, and Artificial Intelligence, with the objective of creating models for bioinformatics-related tools.",
      contributions: [
        "Understanding the Python programming language as a foundation for building Machine Learning models.",
        "Understanding the Deep Learning and Neural Network concepts.",
        "Understand the basics of Machine Learning models.",
      ],
      skills: [
        "Python",
        "Deep Learning",
        "Machine Learning",
        "Artificial Intelligence",
        "Data Science",
        "Data Analysis",
        "Bioinformatics",
      ],
      keywords:
        "Deep Learning Machine Learning Artificial Intelligence Data Science Data Analysis Bioinformatics",
    },
    {
      id: 4,
      index: "04",
      category: "pharmacy",
      categoryLabel: "Technology of Pharmacy",
      badgeClass: "border-sky-500/30 bg-sky-500/10 text-sky-300",
      shortTitle: "Pharma Lab",
      image: null,
      period: "2021 — 2026",
      periodStart: "2021",
      periodEnd: "2026",
      role: "Pharmaceutical & Laboratory Research",
      organization: "Pharmaceutical Laboratory",
      sector: "",
      displayOrg: "Pharmaceutical Lab",
      externalUrl: null,
      externalLabel: null,
      summary:
        "Executed rigorous laboratory assays and pharmaceutical compounding, testing the chemical integrity, dissolution rates, and stability of active pharmaceutical ingredients (APIs).",
      contributions: [
        "Performed quantitative and qualitative pharmaceutical assays using UV-Vis spectrophotometry, chromatography, and titration methods.",
        "Formulated liquid, semi-solid, and solid dosage forms adhering strictly to Pharmacopeia quality standards and sterile laboratory protocols.",
        "Documented rigorous laboratory reports with comprehensive statistical analysis and standard operating procedures (SOP).",
      ],
      skills: [
        "Lab Assays",
        "Drug Formulation",
        "Quality Control",
        "Pharmacopeia Standards",
      ],
      keywords:
        "laboratory pharmaceutical formulation analysis chemistry spectrophotometry quality control assays",
    },
  ];
})();
