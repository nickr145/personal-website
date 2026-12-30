import bipTestContent from '../writings/bip-test.md?raw';
import efficientTokenizerContent from '../writings/efficient-tokenizer.md?raw';
import collatzContent from '../writings/collatz-conjecture-computational-analysis.md?raw';
import nieuwlandContent from '../writings/nieuwland-numbers-polar-duality.md?raw';
import asyncMultiplexContent from '../writings/async-multiplexed-grpc-proxy.md?raw';

export interface Writing {
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
  featured?: boolean;
}

// Entries are listed oldest to newest below; the site shows newest first (same as Projects).
const entries: Writing[] = [
  {
    slug: 'efficient-tokenizer',
    tags: ["Tokenization", "Byte-Pair Encoding", "Information Theory", "NLP", "Transformers", "PyTorch", "Benchmarking"],
    title: 'Beyond Frequency: An Information-Theoretic Approach to Byte-Pair Encoding',
    date: 'May 2026',
    summary:
      'Standard byte-pair encoding (BPE) merges tokens blindly by frequency. What if tokenization were designed using information theory instead? I built significance-aware BPE and measured the impact: 7% better compression, 68% shorter sequences, and 6% lower perplexity on the same model. Here\'s what I learned.',
    featured: true,
  },
  {
    slug: 'bip-test',
    tags: ["Property Testing", "Graph Algorithms", "Bipartiteness", "Semidefinite Programming", "Random Walks", "Sublinear Algorithms", "Python"],
    title: 'Testing Bipartiteness in Logarithmic Rounds: A Practical Implementation',
    date: 'June 2026',
    summary:
      'A deep dive into how modern algorithm analysis can dramatically improve real-world performance. I explore the Fei & Rubinfeld (2026) breakthrough that cuts random walk complexity from O(log⁶ n) to O(log n) using semidefinite programming, walk through the elegant parity-based detection of odd cycles, and implement a fully working tester that achieves 100% accuracy while running ~10,000× faster than theory predicts.',
    featured: true,
  },
  {
    slug: 'collatz-conjecture-computational-analysis',
    tags: ["Collatz Conjecture", "Number Theory", "Computational Mathematics", "Python"],
    title: 'I Analyzed 8 Billion Numbers to Understand the Collatz Conjecture',
    date: 'July 2026',
    summary:
      'An exploration of the famous unsolved problem in mathematics. I analyze the behavior of the Collatz sequence using computational methods, identify patterns, and discuss the implications for number theory and algorithm design.',
    featured: true,
  },
  {
    slug: 'nieuwland-numbers-polar-duality',
    tags: ["Convex Geometry", "Polar Duality", "Nieuwland Numbers", "Polytopes", "Prince Rupert's Cube"],
    title: "Passing a Cube Through Itself: On Nieuwland Numbers and Polar Duality",
    date: 'August 2026',
    summary:
      "Prince Rupert bet a cube could pass through a hole bored into an identical cube. Pieter Nieuwland found the largest scale factor for which that works in 1816, and it's stood as an isolated fact ever since. A new paper (arXiv:2608.14912) proves the cube and octahedron share that same number, using polar duality, and shows the general problem can be solved in polynomial time. I built an interactive 3D widget to explore the passage, plus a numerical companion to check the paper's claims from scratch.",
    featured: true,
  },
  {
    slug: 'async-multiplexed-grpc-proxy',
    tags: ["gRPC", "Lock-Free Programming", "C++20", "HTTP/2", "Systems Programming", "Concurrency", "Latency"],
    title: 'Thousands of Requests, One Stream: Building a Lock-Free Multiplexed gRPC Proxy',
    date: 'September 2026',
    summary:
      'Standard unary gRPC pays HTTP/2 stream and context setup costs on every single call. I built a proxy that replaces that with one persistent bidirectional stream, a lock-free SPSC pipeline on the way in, and zero-allocation slot-ring correlation on the way back, then measured it against the unary baseline: roughly a 3x drop in average per-request latency.',
    featured: true,
  },
];

export const writings: Writing[] = [...entries].reverse();

export const writingContent: Record<string, string> = {
  'efficient-tokenizer': efficientTokenizerContent,
  'bip-test': bipTestContent,
  'collatz-conjecture-computational-analysis': collatzContent,
  'nieuwland-numbers-polar-duality': nieuwlandContent,
  'async-multiplexed-grpc-proxy': asyncMultiplexContent,
};
