import { z } from "zod";
import raw from "./activity.json";
const str = z.string().min(1),
  strings = z.array(str);
export const profile = z
  .object({
    name: str,
    about: str,
    education: str,
    experience: str,
    research: str,
    publications: strings,
    links: z.record(str, z.url()),
    resumes: z.record(str, str),
    awards: strings,
    skills: z.record(str, str),
    activity: z.array(z.object({ url: z.url(), title: str, status: str })),
  })
  .parse({
    name: "Varun U S",
    about:
      "I explore data, artificial intelligence and software engineering to build intelligent systems, solve complex problems and turn ideas into working products.",
    education:
      "Coimbatore Institute of Technology · 2024–2029\nIntegrated M.Sc. Artificial Intelligence and Machine Learning\nCGPA 8.02/10 · Semester V\nMachine Learning, Artificial Neural Networks, Statistics, Algorithms and Data Structures, Database Management Systems.",
    experience:
      "Finance Associate · Entrepreneurship Development Cell, Coimbatore Institute of Technology\nI work with the team to organize entrepreneurship events, coordinate startup initiatives and encourage student participation.",
    research:
      "Research interests include agentic AI, large language models, trustworthy AI, machine learning, deep learning, model optimization and experimental design.",
    publications: [],
    links: {
      GitHub: "https://github.com/var12958",
      LinkedIn: "https://www.linkedin.com/in/varun-umashankar-266221320/",
      Email: "mailto:vrun2805@gmail.com",
    },
    resumes: { "AI & Machine Learning": "/AI-ML.pdf" },
    awards: [
      "Smart India Hackathon 2026|Won the internal selection round at Coimbatore Institute of Technology.",
      "INNOVISION 2.0|Second place at Datalytics CIT for LICENSEIT, a dataset licensing platform.",
      "Sentient Arena AI Competition|Global Top 70.",
      "GDG Techsprint 2025|Top 20 finalist at Coimbatore Institute of Technology.",
      "TECHNOMIND2K26|Shortlisted for the national technical project exhibition at Karpagam Institute of Technology.",
      "Responsible disclosure|Reported an Android information-disclosure vulnerability to Bybit.",
      "0G Zero Cup Hackathon|Participated and built a cross-chain project on 0G.",
    ],
    skills: {
      Programming: "Python, SQL, Go",
      Libraries:
        "NumPy, pandas, scikit-learn, PyTorch, TensorFlow, Keras, Matplotlib",
      "AI & Machine Learning":
        "Supervised and unsupervised learning, classification, regression, ensembles, Random Forest, SVM, LightGBM, deep learning",
      "Generative AI":
        "Agent orchestration, tool calling, prompt engineering, LLM inference, context retrieval, Ollama",
      "Data Science":
        "Power BI, preprocessing, exploratory analysis, feature engineering, statistics, model evaluation, cross-validation, hyperparameter optimization",
      "Software Engineering":
        "Git, GitHub, Docker, FastAPI, Flask, Streamlit, REST APIs, Pytest, Jupyter Notebook",
      Databases: "PostgreSQL, MySQL, MongoDB, Firebase, SQLite",
    },
    activity: raw,
  });
const project = z.object({
  name: str,
  repo: str,
  tags: strings,
  summary: str,
  method: str,
  stack: str,
  status: str,
  metrics: strings,
  images: strings.optional(),
  demo: z.url().optional(),
  ownership: str.optional(),
  limitations: str.optional(),
  dataset: str.optional(),
  challenge: str.optional(),
  architecture: str.optional(),
});
export type Project = z.infer<typeof project>;
const ai = "AI & Machine Learning",
  ds = "Data Science",
  sw = "Software Engineering",
  bc = "Blockchain",
  da = "Data Analytics",
  de = "Data Engineering";
const collection = project.array().parse([
  {
    name: "QUANTRESEARCH",
    repo: "quantresearch",
    summary:
      "Machine Learning-Based Financial Market Prediction and Quantitative Research",
    tags: ["Quantitative Research", "Machine Learning", sw, "Research"],
    stack:
      "Logistic Regression, walk-forward validation, probability calibration, backtesting",
    status: "Research study",
    dataset:
      "Five stocks × three forecast horizons (1, 5 and 10 days) · 15 combinations",
    method:
      "Seven model families were evaluated with purged walk-forward splits. A separate holdout calibrated probabilities. The long-only backtest accounted for delayed execution, transaction costs and slippage, with buy-and-hold as the benchmark.",
    metrics: [
      "39 passing automated tests",
      "Logistic Regression improved Brier score in 4 of 15 combinations.",
      "Net strategy returns exceeded buy-and-hold in 1 of 15 combinations.",
    ],
    limitations:
      "No result remained statistically significant after Holm correction. The study does not establish a profitable strategy.",
  },
  {
    name: "BEAST",
    repo: "BEAST",
    tags: [ai, sw],
    summary: "Agentic AI development platform",
    method:
      "BEAST coordinates development tasks from repository analysis through validation. It retrieves relevant context and orders work by dependency. Local and cloud inference share a tool interface with human approval for sensitive steps.",
    stack: "Python, Ollama, Textual, Pydantic, HTTPX, Pytest",
    status: "Development platform",
    metrics: [
      "551 passing tests",
      "91% coverage",
      "7 native tools",
      "7 slash commands",
      "20+ dependency manifest formats",
    ],
  },
  {
    name: "MOBILESHIELD",
    repo: "mobileshield",
    tags: ["Cybersecurity", ds, ai, "Research"],
    summary: "Android malware traffic classification",
    method:
      "To test generalization beyond familiar malware, the pipeline groups related flows before splitting and holds out unseen families. After preprocessing and feature engineering, it compares Logistic Regression, Random Forest, Extra Trees and LightGBM.",
    dataset: "CICAndMal2017 · 2.6 million network flows · 65 features",
    stack: "Python, scikit-learn, LightGBM, FastAPI, Streamlit",
    status: "Phase 1 evaluation",
    metrics: ["77.10% binary accuracy", "50.35% multiclass accuracy"],
    limitations:
      "Random Forest held-out results show a substantial drop when identifying multiple classes.",
  },
  {
    name: "MEDICARE",
    repo: "medicare",
    tags: [ai, sw, ds],
    summary: "Hospital triage prototype",
    method:
      "A logistic regression classifier maps recorded symptoms to a predicted class. Flask coordinates urgency-based queues and role-based dashboards with live updates via Server-Sent Events.",
    dataset: "246,945 records · 377 symptom features · 773 disease classes",
    stack: "Python, scikit-learn, Flask, SQLite, Joblib",
    status: "Prototype",
    metrics: ["86.72% held-out Top-1 accuracy"],
    limitations: "This prototype has no clinical validation.",
  },
  ...(
    [
      [
        "LICENSEIT",
        "LICENSEIT",
        [bc, de],
        "Dataset licensing and access tracking",
        "Stores licensed training data on Shelby and logs delivery receipts on Aptos.",
        "TypeScript, Shelby, Aptos",
      ],
      [
        "Statistella",
        "statistella",
        [ds, da],
        "NBA analytics dashboard",
        "Loads game, player, team and ranking tables from CSV files to compare seasons, teams and players.",
        "Python, Streamlit, pandas, Plotly",
      ],
      [
        "MatchPulse",
        "MATCH_PULSE",
        [da, de, ai],
        "Live match intelligence",
        "Ingests and normalizes live scores and odds from TxLINE for match analysis.",
        "TypeScript, TxLINE",
      ],
      [
        "BTC Prediction",
        "BTC_PREDICTION",
        ["Quantitative Research", ds, da, ai],
        "Bitcoin price prediction experiment",
        "Combines nearest-neighbor modeling and sentiment analysis in a Streamlit app.",
        "Python, KNN, Streamlit",
      ],
      [
        "Eat-O-Meter",
        "Eat-O-Meter",
        [ai, sw],
        "Food recognition and nutrition analysis",
        "Connects a FastAPI backend to a machine learning pipeline.",
        "Python, FastAPI",
      ],
      [
        "Certi-Chain",
        "Certi-Chain",
        [bc, sw],
        "Academic credential verification",
        "College MVP for decentralized issuance and verification of university credentials.",
        "TypeScript",
      ],
      [
        "Cross Chain",
        "oglabs",
        [bc],
        "Web3 wallet dashboard",
        "Combines wallet monitoring, token risk indicators and cross-chain swaps.",
        "JavaScript",
      ],
      [
        "Carrom Empire",
        "CARROM_EMPIRE",
        ["Game Development"],
        "Carrom game development",
        "The game design pairs multiplayer carrom with property trading. Pocketing coins funds purchases and upgrades.",
        "TypeScript",
      ],
    ] as [string, string, string[], string, string, string][]
  ).map(([name, repo, tags, summary, method, stack]) => ({
    name,
    repo,
    tags,
    summary,
    method,
    stack,
    status: "Public repository",
    metrics: [],
  })),
]);
const published = new Set([
  "QUANTRESEARCH",
  "BEAST",
  "MOBILESHIELD",
  "MEDICARE",
  "LICENSEIT",
  "Statistella",
  "MatchPulse",
  "BTC Prediction",
  "Eat-O-Meter",
  "Certi-Chain",
  "Cross Chain",
  "Carrom Empire",
]);
export const order = [
  "BEAST",
  "MOBILESHIELD",
  "MEDICARE",
  "QUANTRESEARCH",
  "Statistella",
  "MatchPulse",
  "BTC Prediction",
  "LICENSEIT",
  "Carrom Empire",
];
export const projects = collection
  .filter((p) => published.has(p.name))
  .map((p) => ({
    ...p,
    primary: order.includes(p.name),
    tags: [
      ...new Set([
        ...p.tags.filter((t) => t !== ai),
        ...(p.tags.includes(ai)
          ? [
              "Artificial Intelligence",
              ...(p.name === "BEAST" ? [] : ["Machine Learning"]),
            ]
          : []),
        ...(["Carrom Empire", "MatchPulse"].includes(p.name) ? [sw] : []),
      ]),
    ],
  }));
export const primary = order.map((n) => projects.find((p) => p.name === n)!);
export const domains = ["All", ...new Set(primary.flatMap((p) => p.tags))];
export const paths: Record<string, string[]> = {
  "Artificial Intelligence and Machine Learning": order.slice(0, 3),
  "Software Engineering": [
    "BEAST",
    "QUANTRESEARCH",
    "MatchPulse",
    "Carrom Empire",
  ],
  "Data Science and Analytics": ["Statistella", "MEDICARE", "MatchPulse"],
  "Quantitative Research": ["QUANTRESEARCH", "BTC Prediction", "MOBILESHIELD"],
};
export const researchRepository: string | null = null;
export const repository = (i: Project) =>
  i.name === "QUANTRESEARCH"
    ? researchRepository
    : profile.links.GitHub + "/" + i.repo;
export const zones = [
  "Skills & Expertise",
  "Achievement Wall",
  "Personal Workstation",
  "Project Station",
  "Professional Corner",
];
export const apps = [
  "About Me",
  "Projects",
  "Skills",
  "Education",
  "Experience",
  "Achievements",
  "Research",
  "GitHub",
  "Resume",
  "Contact",
  "Terminal",
  "Settings",
];
export const url = (p: Project) => "/projects/" + p.repo.toLowerCase() + "/";
