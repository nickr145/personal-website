// One short paragraph per project for the home page cards. The full write-up stays in projectStrings.
// Keyed by the part of the title before " - "; a project without an entry falls back to its first sentence.
const summaries: Record<string, string> = {
  'NewsEdge': 'Turns headlines for a stock watchlist into recency-weighted sentiment, risk metrics and a rise, stable or fall signal. Ships as a React web app and a native SwiftUI iOS app, scoring news on device with FinBERT in Core ML.',
  'Sigilstone (SwiftUI)': 'A native SwiftUI game where tiles capture their neighbours. Each of its six AI levels is a different algorithm, up to a depth-1 minimax, and the project has no external dependencies.',
  'HTAP Router': 'A Java 21 and Spring Boot service that sends transactional work to PostgreSQL and analytics to an embedded DuckDB. An incremental watermark sync cut a repeat sync with no new rows from about 7.2 s to 47 ms.',
  'WorldMarket': 'Shows how listed companies in about 30 countries performed across four industries, using only free data. Downside volatility was the strongest signal; boosted models added no detectable value over simple baselines.',
  'Distributed Event-Driven Order System': 'Microservices on RabbitMQ and MassTransit that use a transactional outbox, so an order and its event can never fall out of sync.',
  'Async Multiplexed gRPC Streaming Proxy': 'A C++20 gRPC proxy built on a lock-free multiplexed streaming design. Benchmarked locally, it had roughly 3x lower average latency than a synchronous unary baseline (about 53 us against 157 us).',
  'Financial CRAG': 'Corrective retrieval-augmented generation for questions about SEC filings, built with LangGraph and Claude. It scores retrieval quality and routes each query through one of three correction paths.',
  'Option Portfolio Optimization': 'A Python replication of Sung and Pirvu (2026): optimizing option portfolios when returns follow a skew-elliptical t-distribution instead of a normal, using closed-form results for the optimal weights.',
  'Efficient Tokenizer': 'A tokenizer that picks merges by entropy weight instead of raw frequency. It improved compression by 7% over standard BPE, and perplexity by 6% against character-level encoding.',
  'CityMind': 'From the FCI x LangChain Future Cities Hackathon: a web app that makes real municipal datasets, such as building permits and water mains, queryable in plain language across departments.',
  'OpenLine': 'Built in five hours at a Waterloo AI & Data Science for Good hackathon: a web app that helps newcomers build confidence in everyday phone calls through six simulated scenarios.',
  'RRPS': "A Python agent that combines pattern recognition and statistical analysis to predict an opponent's moves and adapt its strategy over repeated rounds.",
  'Fit4Me': 'A team-built Android app with personalized workouts, real-time chat, session tracking and partner matching, on Jetpack Compose, Kotlin and a Node.js and PostgreSQL backend.',
  'Crop Yield Prediction & Risk Mitigation using Deep Learning': 'A group project that predicts crop yields and assesses agricultural risk with Random Forest, Lasso Regression and LSTM models, plus a dynamic risk scoring system.',
  'Expense Tracker': 'A SwiftUI app for logging and categorizing expenses, viewing reports and setting budgets with spending limits.',
  'Chess Engine': 'A chess engine with separate components for piece behaviour, move generation, validation and board state.',
};

/** Splits "Name - Subtitle" into its two parts. */
export function splitTitle(title: string): { name: string; subtitle: string } {
  const i = title.indexOf(' - ');
  return i < 0 ? { name: title, subtitle: '' } : { name: title.slice(0, i).trim(), subtitle: title.slice(i + 3).trim() };
}

export function summaryFor(title: string, description = ''): string {
  const { name } = splitTitle(title);
  return summaries[name] ?? summaries[title] ?? description.trim().split(/(?<=\.)\s/)[0] ?? '';
}
