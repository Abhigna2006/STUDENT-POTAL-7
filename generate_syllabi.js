/**
 * Generates authentic, valid PDF syllabus documents for Apex University courses
 * Stores them in public/docs/ for direct student viewing and download
 */
const fs = require('fs');
const path = require('path');

const docsDir = path.join(__dirname, '../public/docs');
if (!fs.existsSync(docsDir)) {
  fs.mkdirSync(docsDir, { recursive: true });
}

function createPdfContent(courseCode, title, instructor, credits, schedule, room, topics, grading) {
  // Construct text stream for PDF
  const lines = [
    `BT`,
    `/F1 20 Tf 50 740 Td (APEX UNIVERSITY OF TECHNOLOGY) Tj`,
    `/F2 10 Tf 0 -16 Td (Department of Computer Science & Engineering | Fall Semester 2026) Tj`,
    `/F1 15 Tf 0 -30 Td (${courseCode}: ${title}) Tj`,
    `/F2 11 Tf 0 -22 Td (Instructor: ${instructor} | Credits: ${credits} Units | Room: ${room}) Tj`,
    `/F2 10 Tf 0 -16 Td (Lecture Schedule: ${schedule}) Tj`,
    `/F1 12 Tf 0 -28 Td (COURSE OVERVIEW & LEARNING OBJECTIVES) Tj`,
    `/F2 10 Tf 0 -16 Td (This course provides rigorous theoretical foundation and hands-on system engineering.) Tj`,
    `/F2 10 Tf 0 -14 Td (Students will implement core algorithms, benchmark performance, and conduct peer code reviews.) Tj`,
    `/F1 12 Tf 0 -24 Td (CORE TOPICS & WEEKLY MODULES) Tj`,
  ];

  let currentYOffset = -16;
  topics.forEach((topic, idx) => {
    lines.push(`/F2 10 Tf 0 ${currentYOffset} Td (Week ${idx + 1}: ${topic}) Tj`);
    currentYOffset = -14;
  });

  lines.push(`/F1 12 Tf 0 -24 Td (GRADING POLICY & EVALUATION BREAKDOWN) Tj`);
  grading.forEach((g) => {
    lines.push(`/F2 10 Tf 0 -14 Td (- ${g.item}: ${g.weight}%) Tj`);
  });

  lines.push(`/F1 12 Tf 0 -24 Td (OFFICIAL UNIVERSITY POLICY) Tj`);
  lines.push(`/F2 9 Tf 0 -14 Td (Attendance requirement: minimum 75% for examination hall ticket issuance.) Tj`);
  lines.push(`/F2 9 Tf 0 -12 Td (Academic Integrity: Plagiarism is strictly prohibited. Generated on Sep 29, 2026.) Tj`);
  lines.push(`ET`);

  const streamContent = lines.join('\n');
  const streamLength = Buffer.byteLength(streamContent, 'utf-8');

  // Build standard PDF 1.4 objects
  let pdf = `%PDF-1.4\n`;
  const offsets = [];

  function addObj(content) {
    offsets.push(Buffer.byteLength(pdf, 'utf-8'));
    pdf += content + '\n';
  }

  // 1: Catalog
  addObj(`1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj`);

  // 2: Pages
  addObj(`2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj`);

  // 3: Page
  addObj(`3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj`);

  // 4: Bold Font
  addObj(`4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj`);

  // 5: Regular Font
  addObj(`5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj`);

  // 6: Stream Contents
  addObj(`6 0 obj\n<< /Length ${streamLength} >>\nstream\n${streamContent}\nendstream\nendobj`);

  const xrefOffset = Buffer.byteLength(pdf, 'utf-8');
  pdf += `xref\n0 7\n0000000000 65535 f \n`;
  offsets.forEach((off) => {
    pdf += String(off).padStart(10, '0') + ` 00000 n \n`;
  });

  pdf += `trailer\n<< /Root 1 0 R /Size 7 >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf-8');
}

const coursesData = [
  {
    fileName: 'syllabus-cs401.pdf',
    code: 'CS-401',
    title: 'Advanced Distributed Systems',
    instructor: 'Dr. Robert Vance',
    credits: 4,
    schedule: 'Mon, Wed, Fri - 10:00 AM to 11:30 AM',
    room: 'Turing Hall 302',
    topics: [
      'Logical Clocks, Vector Clocks, and Causal Consistency',
      'Consensus Algorithms: Multi-Paxos and Raft Protocol',
      'Byzantine Fault Tolerance and PBFT State Machines',
      'Distributed Key-Value Stores and DynamoDB Architecture',
      'CAP Theorem, PACELC, and Eventual Consistency Models',
      'Google Spanner: TrueTime and Distributed Transactions',
    ],
    grading: [
      { item: 'Lab Projects (Raft Implementation & RPC)', weight: 35 },
      { item: 'Midterm Examination', weight: 25 },
      { item: 'Endterm Capstone Distributed System', weight: 30 },
      { item: 'Class Participation & Research Discussion', weight: 10 },
    ],
  },
  {
    fileName: 'syllabus-cs432.pdf',
    code: 'CS-432',
    title: 'Artificial Intelligence & Deep Learning',
    instructor: 'Prof. Elena Lin',
    credits: 4,
    schedule: 'Tue, Thu - 01:00 PM to 02:30 PM',
    room: 'Von Neumann Center Hall A',
    topics: [
      'Deep Feedforward Networks & Backpropagation Calculus',
      'Convolutional Neural Networks & ResNet Architectures',
      'Recurrent Networks, LSTM, and Sequence-to-Sequence',
      'Self-Attention Mechanism and Transformer Foundations',
      'Pretrained Language Models: BERT, GPT, and Modern LLMs',
      'Generative Adversarial Networks and Diffusion Models',
    ],
    grading: [
      { item: 'PyTorch Coding Assignments & GPU Labs', weight: 35 },
      { item: 'Midterm Theoretical Assessment', weight: 25 },
      { item: 'Final Deep Learning Project & Benchmark Paper', weight: 30 },
      { item: 'Quizzes and Seminar Discussions', weight: 10 },
    ],
  },
  {
    fileName: 'syllabus-cs380.pdf',
    code: 'CS-380',
    title: 'Database Internals & Storage Engines',
    instructor: 'Dr. Rajesh Gupta',
    credits: 3,
    schedule: 'Mon, Wed - 02:00 PM to 03:30 PM',
    room: 'Ada Lovelace Hall 205',
    topics: [
      'Disk-Based Storage Systems, Buffer Pools, and Slotted Pages',
      'Tree Indexing: B+ Tree Concurrency and Latching',
      'LSM Trees, MemTables, and SSTable Compaction in RocksDB',
      'Concurrency Control: 2PL, MVCC, and Snapshot Isolation',
      'Crash Recovery: Write-Ahead Logging (WAL) and ARIES Algorithm',
      'Query Execution Engines, Volcano Iterator, and Vectorization',
    ],
    grading: [
      { item: 'Storage Engine Implementation Projects', weight: 40 },
      { item: 'Midterm Examination', weight: 25 },
      { item: 'Final Examination', weight: 25 },
      { item: 'Homework Exercises', weight: 10 },
    ],
  },
  {
    fileName: 'syllabus-swe415.pdf',
    code: 'SWE-415',
    title: 'Cloud Computing & Microservices Architecture',
    instructor: 'Prof. David Miller',
    credits: 3,
    schedule: 'Friday - 09:00 AM to 12:00 PM',
    room: 'Cloud Engineering Lab B',
    topics: [
      'Cloud Virtualization, Hypervisors, and Containerization',
      'Microservices Design Patterns and API Gateways',
      'gRPC, Protocol Buffers, and Asynchronous Event-Driven Messaging',
      'Kubernetes Cluster Orchestration, Ingress, and Deployments',
      'Observability: Prometheus Metrics, Grafana, and OpenTelemetry',
      'Serverless Cloud Architecture and Multi-Region High Availability',
    ],
    grading: [
      { item: 'Microservices Cloud Deployments & Kubernetes Labs', weight: 45 },
      { item: 'Cloud Architecture Midterm Exam', weight: 25 },
      { item: 'Final Production Deployment Project', weight: 20 },
      { item: 'Weekly Lab Milestones', weight: 10 },
    ],
  },
  {
    fileName: 'syllabus-math310.pdf',
    code: 'MATH-310',
    title: 'Applied Linear Algebra & Matrix Analysis',
    instructor: 'Dr. Sarah Kovacs',
    credits: 3,
    schedule: 'Tue, Thu - 10:00 AM to 11:30 AM',
    room: 'Euler Hall 101',
    topics: [
      'Vector Spaces, Linear Transformations, and Inner Products',
      'Orthogonality, Gram-Schmidt Process, and QR Factorization',
      'Eigenvalues, Eigenvectors, and Diagonalization Theorem',
      'Singular Value Decomposition (SVD) and Low-Rank Approximations',
      'Principal Component Analysis (PCA) and Dimensionality Reduction',
      'Positive Definite Matrices, Cholesky, and Optimization Basics',
    ],
    grading: [
      { item: 'Weekly Problem Sets & Proofs', weight: 30 },
      { item: 'Midterm Examination I & II', weight: 35 },
      { item: 'Final Comprehensive Exam', weight: 30 },
      { item: 'Mathematical Software Lab (NumPy/MATLAB)', weight: 5 },
    ],
  },
];

console.log('Generating syllabus PDF files in public/docs/...');

coursesData.forEach((c) => {
  const filePath = path.join(docsDir, c.fileName);
  const pdfBuffer = createPdfContent(
    c.code,
    c.title,
    c.instructor,
    c.credits,
    c.schedule,
    c.room,
    c.topics,
    c.grading
  );
  fs.writeFileSync(filePath, pdfBuffer);
  console.log(` Created ${c.fileName} (${pdfBuffer.length} bytes)`);
});

console.log('All syllabus PDFs generated successfully!');
