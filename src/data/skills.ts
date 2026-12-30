export type SkillCategory = {
  category: string;
  items: string[];
};

export const skillCategories: SkillCategory[] = [
  {
    category: "Languages",
    items: ["Python", "TypeScript", "JavaScript", "Swift", "Java", "Scala", "C++", "R", "SQL"],
  },
  {
    category: "Frameworks & Libraries",
    items: ["React", "Next.js", "FastAPI", "Node.js", "Pydantic", "PyTorch", "TensorFlow", "Pandas", "NumPy"],
  },
  {
    category: "AI & Machine Learning",
    items: ["Anthropic Claude API", "LangGraph", "ElevenLabs STT/TTS", "Prompt Engineering", "LLMs", "Random Forest", "LSTM", "Conversational AI"],
  },
  {
    category: "Data & Storage",
    items: ["Apache Spark", "Hadoop", "SQLite", "PostgreSQL", "ETL", "MapReduce", "TPC-H"],
  },
  {
    category: "DevOps & Cloud",
    items: ["Git", "Docker", "Google Cloud", "Microsoft Azure", "CI/CD"],
  },
  {
    category: "Mobile",
    items: ["SwiftUI", "Objective-C", "Core ML", "Create ML", "XCTest", "XCUITest", "Android (Jetpack Compose)"],
  },
  {
    category: "Tools & Platforms",
    items: ["GitHub", "Confluence", "REST APIs", "Socket.io", "JWT", "Vercel", "Prisma"],
  },
  {
    category: "Concepts",
    items: ["Software Design & Architecture", "MVVM", "Object-Oriented Design", "Distributed Systems", "Data-Intensive Computing", "Federated Data", "Financial Modelling", "Risk & Insurance", "Agile / Stakeholder Collaboration", "Business Analytics"],
  },
];
/** One line on where each skill was used, shown in a popover on click. A skill without a note stays plain text. */
export const skillNotes: Record<string, string> = {
  "Python": "Wrote the Option Portfolio Optimization replication and the RRPS game-playing agent in it.",
  "TypeScript": "Types this site, Scriptura, Open Line and Sketch Refiner.",
  "Swift": "The language of my CIBC iOS work, and of Sigilstone, Expense Tracker, NewsEdge's iOS app and the NetworkMockSDK package.",
  "Java": "Java 21 and Spring Boot for the HTAP Router, which splits transactional and analytical queries.",
  "C++": "C++20 for the lock-free gRPC streaming proxy, about 3x lower average latency than a unary baseline in local tests.",
  "SQL": "Queries across PostgreSQL and DuckDB in the HTAP Router.",
  "React": "The NewsEdge web app and the AutoReview front end.",
  "Node.js": "The backend of Fit4Me, alongside PostgreSQL.",
  "Anthropic Claude API": "Claude is the model in Financial CRAG, the three AutoReview agents, Safe Speak and Scriptura's author personas.",
  "LangGraph": "Routes Financial CRAG queries, and drives AutoReview's loop that finds, patches and re-tests PR fixes.",
  "LLMs": "Used in Financial CRAG and in CityMind's plain-language questions over city data.",
  "Random Forest": "One of the models in the crop yield prediction project.",
  "LSTM": "The sequence model in the crop yield project, next to Random Forest and Lasso.",
  "Conversational AI": "Behind OpenLine's six simulated phone calls, built in five hours at a hackathon.",
  "PostgreSQL": "The transactional store in the HTAP Router and the Fit4Me backend.",
  "Core ML": "Runs FinBERT on device in NewsEdge, and powered the recommendation system at CIBC.",
  "Create ML": "Trained the models behind the tailored recommendations at CIBC.",
  "Objective-C": "Worked with CIBC's legacy Objective-C code alongside new SwiftUI.",
  "SwiftUI": "The credit card tracker prototype at CIBC, plus Sigilstone and Expense Tracker.",
  "Android (Jetpack Compose)": "The interface of Fit4Me.",
  "MVVM": "The architecture of the CIBC statement tracker, chosen to keep it modular.",
  "Confluence": "Migrated a large CIBC Confluence database into a cleaner structure.",
  "REST APIs": "Built API workers at CIBC that fetched user data for the recommendation system.",
  "Software Design & Architecture": "MVVM at CIBC, and outbox and event-driven design in the order system.",
  "Object-Oriented Design": "Split the Chess Engine into piece, move generation, validation and board components.",
  "Distributed Systems": "A lock-free gRPC proxy, and an order system on RabbitMQ with a transactional outbox.",
  "Financial Modelling": "Built forecast models at CIBC and presented growth recommendations to leadership.",
  "Agile / Stakeholder Collaboration": "Worked with cross-functional teams at CIBC and presented findings to leadership.",
  "Docker": "AutoReview tests patches in a Docker sandbox; Compose runs Postgres and RabbitMQ for the order system and Kafka for stream-cart.",
  "Git": "Every project on this site lives in Git, including Fit4Me, which a team built together on GitHub.",
  "Apache Spark": "Bronze, silver and gold Spark jobs in stream-cart, and Waterloo's Data-Intensive Distributed Computing course.",
  "Hadoop": "Used in Waterloo's Data-Intensive Distributed Computing course.",
  "JavaScript": "NewsEdge's proxy function and the Quant Scope full-stack app.",
  "Next.js": "Scriptura, an AI Bible reader built on Next.js 16 with ElevenLabs narration.",
  "FastAPI": "The backend of AutoReview, Safe Speak, Open Line and Sketch Refiner.",
  "Pydantic": "Validates requests and settings in AutoReview, Safe Speak and Open Line.",
  "PyTorch": "Runs the Efficient Tokenizer experiments.",
  "Pandas": "Data wrangling in WorldMarket and the option portfolio replication.",
  "NumPy": "Numerics in WorldMarket, the option portfolio replication and Sketch Refiner.",
  "ElevenLabs STT/TTS": "Speech in and out for Safe Speak and Open Line, and narration in Scriptura.",
  "Prompt Engineering": "Scriptura's nine author personas and the call-scenario prompts in Safe Speak.",
  "ETL": "A bronze, silver and gold pipeline in stream-cart that turns Kafka clickstream events into funnel tables.",
  "CI/CD": "GitHub Actions on Sigilstone (macOS build and test) and Arctic-Go (gofmt, vet, race-detector tests, fuzzing).",
  "XCTest": "Unit tests in Sigilstone, BlitzMath and NetworkMockSDK.",
  "Vercel": "Hosts the NewsEdge web app, with one allow-listed proxy function, and this site.",
  "GitHub": "AutoReview reads PR diffs and posts inline review comments through the GitHub API.",
};
