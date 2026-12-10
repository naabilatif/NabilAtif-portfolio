export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  category: string;
  summary: string;
  bullets: string[];
  tech: string[];
  codeLang: string;
  codeTitle: string;
  codeSnippet: string;
  liveNotes: string;
}

export interface StackItem {
  name: string;
  category: 'Systems & Core' | 'Frontend & UI' | 'Backend & Data';
  role: string;
}

export interface RecordEntry {
  id: string;
  phase: string;
  type: 'Experience' | 'Hackathon' | 'Education';
  title: string;
  subtitle: string;
  description: string;
  tech: string[];
}

export interface PrincipleItem {
  number: string;
  title: string;
  description: string;
}

export const PROFILE = {
  name: 'Nabil Atif',
  firstName: 'Nabil',
  lastName: 'Atif',
  role: 'Full-Stack Software Developer',
  city: 'Morocco',
  email: 'naabil.atif@gmail.com',
  headshot: '/assets/headshot-cutout.png',
  bioLine1:
    'Software developer bridging low-level systems in C, C++, and Java with modern full-stack products.',
  bioLine2:
    'Building clean APIs, relational SQL architectures, and responsive React & Next.js interfaces.',
  githubUrl: 'https://github.com',
  linkedinUrl: 'https://linkedin.com',
};

export const HERO_STATS = [
  {
    value: '12',
    label: 'Core Technologies',
    detail: 'C, C++, Java, Python, PHP, SQL, JS, React, Node.js, Next.js, HTML, CSS',
  },
  {
    value: '04',
    label: 'Engineering Layers',
    detail: 'Systems Memory, Backend Services, Relational Data, Interactive UI',
  },
  {
    value: 'E2E',
    label: 'Full-Stack Delivery',
    detail: 'From schema & server logic to accessible production interfaces',
  },
];

export const WORK_STATS = [
  {
    value: '04',
    label: 'Featured Architectures',
  },
  {
    value: '12',
    label: 'Mastered Languages & Tools',
  },
  {
    value: '03',
    label: 'Paradigms: Systems · OOP · Web',
  },
];

export const STACK_TOOLS: StackItem[] = [
  {
    name: 'JavaScript',
    category: 'Frontend & UI',
    role: 'Interactive client state, async APIs & DOM engineering',
  },
  {
    name: 'Java',
    category: 'Systems & Core',
    role: 'Object-oriented architecture, concurrency & backend services',
  },
  {
    name: 'C',
    category: 'Systems & Core',
    role: 'Manual memory management, pointers & low-level algorithms',
  },
  {
    name: 'C++',
    category: 'Systems & Core',
    role: 'High-performance data structures, STL & systems tooling',
  },
  {
    name: 'SQL',
    category: 'Backend & Data',
    role: 'Relational schema design, joins, indexing & query optimization',
  },
  {
    name: 'PHP',
    category: 'Backend & Data',
    role: 'Server-side web applications, routing & database integration',
  },
  {
    name: 'Python',
    category: 'Systems & Core',
    role: 'Automation scripts, backend logic & algorithmic problem solving',
  },
  {
    name: 'React',
    category: 'Frontend & UI',
    role: 'Component architecture, hooks & predictable UI state',
  },
  {
    name: 'Node.js',
    category: 'Backend & Data',
    role: 'RESTful services, event-driven I/O & server runtimes',
  },
  {
    name: 'Next.js',
    category: 'Frontend & UI',
    role: 'App Router, server rendering & full-stack web delivery',
  },
  {
    name: 'HTML',
    category: 'Frontend & UI',
    role: 'Semantic document structure & accessible landmarks',
  },
  {
    name: 'CSS',
    category: 'Frontend & UI',
    role: 'Responsive layouts, Grid/Flexbox & motion choreography',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'fullstack-workspace',
    index: '01',
    title: 'Full-Stack Web Platform & API Gateway',
    category: 'Web Architecture · Frontend & Server',
    summary:
      'End-to-end web application pairing App Router UI views with an Express/Node.js API layer and structured relational persistence.',
    bullets: [
      'Architected modular React and Next.js components with responsive HTML/CSS grid layouts across desktop and mobile viewports.',
      'Built Node.js REST endpoints handling validation, structured error responses, and SQL-backed resource persistence.',
      'Engineered client-side state transitions in JavaScript with zero layout shift and accessible keyboard navigation.',
      'Structured clean separation between presentation components, data models, and API handlers.',
    ],
    tech: ['Next.js', 'React', 'Node.js', 'JavaScript', 'SQL', 'HTML', 'CSS'],
    codeLang: 'TypeScript / Next.js',
    codeTitle: 'app/api/records/route.ts',
    liveNotes:
      'Demonstrates full-stack request lifecycle: validated payload ingestion, parameterized SQL persistence, and React client hydration.',
    codeSnippet: `export async function POST(request: Request) {
  const body = await request.json();
  if (!body?.title || typeof body.title !== 'string') {
    return Response.json({ error: 'Invalid title' }, { status: 400 });
  }

  const record = await db.execute(
    'INSERT INTO workspace_items (title, owner_email) VALUES (?, ?)',
    [body.title.trim(), 'naabil.atif@gmail.com']
  );

  return Response.json({ id: record.insertId, status: 'created' }, { status: 201 });
}`,
  },
  {
    id: 'systems-allocator',
    index: '02',
    title: 'Systems Memory Pool & Task Dispatcher',
    category: 'Systems Programming · Low-Level Core',
    summary:
      'Deterministic memory arena and priority task scheduler engineered in C and C++ with Python diagnostic verification.',
    bullets: [
      'Implemented custom block allocation and pointer alignment routines in C to avoid fragmentation under tight loops.',
      'Designed C++ task queues using RAII resource guards and deterministic cleanup semantics.',
      'Built Python test harnesses to benchmark throughput and verify zero memory leaks across stress runs.',
      'Documented strict invariants for buffer boundaries, pointer arithmetic, and thread-safe state transitions.',
    ],
    tech: ['C', 'C++', 'Python'],
    codeLang: 'C++ / C',
    codeTitle: 'arena_allocator.cpp',
    liveNotes:
      'Focuses on predictable O(1) pool allocation, explicit alignment, and safe lifetime scoping without garbage-collection pauses.',
    codeSnippet: `struct ArenaBlock {
  std::uint8_t* buffer;
  std::size_t capacity;
  std::size_t offset = 0;

  void* allocate(std::size_t size, std::size_t align = alignof(std::max_align_t)) {
    std::size_t aligned = (offset + (align - 1)) & ~(align - 1);
    if (aligned + size > capacity) return nullptr;
    void* ptr = buffer + aligned;
    offset = aligned + size;
    return ptr;
  }
};`,
  },
  {
    id: 'java-sql-core',
    index: '03',
    title: 'Object-Oriented Service & SQL Ledger',
    category: 'Backend Engineering · Relational Data',
    summary:
      'Transactional backend engine in Java backed by normalized SQL schemas, prepared statements, and strict domain modeling.',
    bullets: [
      'Modeled normalized relational tables in SQL with foreign keys, composite indexes, and transactional integrity.',
      'Wrote clean Java service classes enforcing encapsulation, interface contracts, and predictable exception handling.',
      'Eliminated N+1 query bottlenecks through explicit JOIN strategies and parameterized prepared statements.',
      'Paired backend services with automated Python validation scripts for schema migration checks.',
    ],
    tech: ['Java', 'SQL', 'Python'],
    codeLang: 'Java + SQL',
    codeTitle: 'LedgerRepository.java',
    liveNotes:
      'Showcases parameterized JDBC transactions, rollback safety on failure, and clean domain repository boundaries.',
    codeSnippet: `public void transferRecord(Connection conn, long fromId, long toId, double amount) throws SQLException {
  conn.setAutoCommit(false);
  try (PreparedStatement debit = conn.prepareStatement(
         "UPDATE accounts SET balance = balance - ? WHERE id = ? AND balance >= ?")) {
    debit.setDouble(1, amount);
    debit.setLong(2, fromId);
    debit.setDouble(3, amount);
    if (debit.executeUpdate() != 1) throw new IllegalStateException("Insufficient funds");
    conn.commit();
  } catch (SQLException | RuntimeException ex) {
    conn.rollback();
    throw ex;
  }
}`,
  },
  {
    id: 'php-portal',
    index: '04',
    title: 'Relational Management Portal in PHP & SQL',
    category: 'Server-Rendered Web · CRUD & Auth',
    summary:
      'Server-driven web management system built with PHP, SQL, JavaScript, HTML, and CSS for structured record workflows.',
    bullets: [
      'Built server-side controllers in PHP with PDO prepared queries to protect every endpoint against SQL injection.',
      'Structured clean SQL relational views for filtering, pagination, and audit trails.',
      'Enhanced forms and dynamic tables with vanilla JavaScript validation and responsive CSS grids.',
      'Delivered accessible semantic HTML markup ensuring crisp readability across mobile and desktop screens.',
    ],
    tech: ['PHP', 'SQL', 'JavaScript', 'HTML', 'CSS'],
    codeLang: 'PHP + PDO',
    codeTitle: 'controllers/InventoryController.php',
    liveNotes:
      'Demonstrates clean PDO database access, strict input sanitization, and progressive enhancement with vanilla JavaScript.',
    codeSnippet: `$stmt = $pdo->prepare(
  'SELECT id, sku, label, stock_qty FROM inventory_items WHERE category = :cat ORDER BY updated_at DESC LIMIT :lim'
);
$stmt->bindValue(':cat', $category, PDO::PARAM_STR);
$stmt->bindValue(':lim', $limit, PDO::PARAM_INT);
$stmt->execute();
$items = $stmt->fetchAll(PDO::FETCH_ASSOC);`,
  },
];

export const RECORD_ITEMS: RecordEntry[] = [
  {
    id: 'rec-fullstack',
    phase: 'Experience · Current Focus',
    type: 'Experience',
    title: 'Full-Stack Web & Application Engineering',
    subtitle: 'Independent & Collaborative Builds',
    description:
      'Designing and shipping complete web applications using React, Next.js, Node.js, JavaScript, HTML, and CSS paired with relational SQL and PHP backends.',
    tech: ['Next.js', 'React', 'Node.js', 'JavaScript', 'SQL', 'PHP', 'HTML', 'CSS'],
  },
  {
    id: 'rec-hackathons',
    phase: 'Hackathons & Sprints',
    type: 'Hackathon',
    title: 'Rapid Prototyping & Team Engineering Sprints',
    subtitle: 'End-to-End Product Delivery Under Time Constraints',
    description:
      'Collaborating in fast-paced build sprints—taking ideas from database schema and backend APIs to functional React/Next.js interfaces and live demos.',
    tech: ['React', 'Next.js', 'Node.js', 'Python', 'SQL'],
  },
  {
    id: 'rec-systems',
    phase: 'Core Systems Engineering',
    type: 'Experience',
    title: 'Algorithms, Data Structures & Backend Foundations',
    subtitle: 'Low-Level & Object-Oriented Practice',
    description:
      'Building strong fundamentals in memory management, pointer arithmetic, object-oriented design patterns, and relational database normalization.',
    tech: ['C', 'C++', 'Java', 'Python', 'SQL'],
  },
  {
    id: 'rec-education',
    phase: 'Education',
    type: 'Education',
    title: 'Computer Science & Software Engineering Track',
    subtitle: 'Morocco',
    description:
      'Structured training spanning systems programming (C, C++), object-oriented software design (Java), scripting (Python), relational databases (SQL), and full-stack web engineering (PHP, JavaScript, React, Node.js, Next.js, HTML, CSS).',
    tech: ['C', 'C++', 'Java', 'Python', 'PHP', 'SQL', 'JavaScript'],
  },
];

export const PRINCIPLES: PrincipleItem[] = [
  {
    number: '01',
    title: 'Understand the Layer Below',
    description:
      'Writing C and C++ builds respect for memory, latency, and data layout—habits that make every React render and SQL query sharper.',
  },
  {
    number: '02',
    title: 'Clean Contracts First',
    description:
      'Clear SQL schemas, typed API payloads, and predictable state models prevent bugs before the first line of UI code is written.',
  },
  {
    number: '03',
    title: 'Clarity Over Cleverness',
    description:
      'Maintainable code in Java, PHP, Python, or JavaScript beats over-engineered abstractions that slow teams down.',
  },
  {
    number: '04',
    title: 'Ship Complete Experiences',
    description:
      'Every interaction—hover, focus, keyboard navigation, and mobile layout—is part of the engineering deliverable, not an afterthought.',
  },
];

export const CLOSING_QUOTE = {
  en: "Don't rush to reach your destination. Great things take time, and big dreams need people who believe in them, even during the hardest moments. Never compare your beginning to someone else's ending, and never let the slow pace of your progress make you doubt your ability to succeed.",
  ar: 'لا تستعجل الوصول، فالأشياء العظيمة تحتاج إلى وقت، والأحلام الكبيرة تحتاج إلى أشخاص يؤمنون بها حتى في أصعب اللحظات. لا تقارن بدايتك بنهاية الآخرين، ولا تسمح لبطء خطواتك أن يجعلك تشك في قدرتك على الوصول.',
};

