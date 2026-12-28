// All site content lives here, so updating the portfolio never means touching layout code.

export const profile = {
  name: 'Viraj Binod Kumar',
  shortName: 'Viraj',
  roles: ['Full-Stack Engineer', 'Backend Developer', 'ML / Computer Vision', 'Systems Programmer'],
  location: 'Kolkata, India',
  email: 'virajkumar12345@gmail.com',
  github: 'https://github.com/virajkumar',
  githubUser: 'virajkumar',
  linkedin: 'https://www.linkedin.com/in/virajkumar23/',
  resume: '/Viraj_Binod_Kumar_Resume.pdf',
  tagline:
    'I build full-stack web apps end to end — React front ends, secure FastAPI and Node.js back ends, CI/CD to the cloud — and apply machine learning to real problems like computer vision.',
  about: [
    'I’m a software engineer with a B.Tech in Computer Science from Sister Nivedita University and coursework in Computer Science and Data Science at UC Berkeley.',
    'I like working across the whole stack: designing REST APIs and databases, building secure authentication, shipping React interfaces, and containerising and deploying services. I also enjoy dropping down to C to understand how the operating system and network really behave.',
    'On the machine learning side, I’ve fine-tuned YOLOv8 models for a traffic-violation detection pipeline and used statistics, PCA and clustering for data science at UC Berkeley.',
    'I started programming in my school robotics club, went on to represent Qatar at the World Robotics Olympiad, and I still love problem-solving, attention to detail, and building with a team of diverse minds.',
  ],
};

export const stats = [
  { value: '2', label: 'Engineering internships' },
  { value: '80', label: 'REST endpoints in Meridian' },
  { value: '10', label: 'Algorithms in the Lab' },
  { value: 'WRO', label: 'Represented Qatar, 2015' },
];

export interface Experience {
  role: string;
  company: string;
  url?: string;
  location: string;
  period: string;
  stack: string[];
  points: string[];
}

export const experience: Experience[] = [
  {
    role: 'Full Stack Intern',
    company: 'Metaorange Digital',
    location: 'Kolkata, India',
    period: 'Jan 2025 — Mar 2025',
    stack: ['Node.js', 'React', 'JavaScript', 'PostgreSQL'],
    points: [
      'Built the backend and frontend of a voting web application as part of a cross-functional team.',
      'Implemented RESTful APIs for CRUD operations and optimised PostgreSQL queries for performance and scalability.',
      'Worked with business analysts and HR to turn requirements into new features and refactor existing components.',
    ],
  },
  {
    role: 'Software Engineer Intern',
    company: 'Lazot Technologies',
    url: 'https://lazot.com/',
    location: 'Noida, India',
    period: 'Nov 2021 — Apr 2022',
    stack: ['Node.js', 'React', 'TypeScript', 'Python', 'PostgreSQL', 'Docker'],
    points: [
      'Built a full-stack IoT platform for home-automation networks and devices, owning the backend server architecture.',
      'Containerised services with Docker and load-tested APIs with JMeter and Python scripts; documented the backend stack.',
      'Supported the web and mobile teams with APIs and shipped frontend changes requested by the CTO.',
    ],
  },
];

export const education = [
  {
    school: 'Sister Nivedita University',
    detail: 'B.Tech, Computer Science & Engineering · GPA 7.83',
    period: '2022 — 2024',
    place: 'Kolkata, India',
  },
  {
    school: 'University of California, Berkeley',
    detail: 'Undergraduate coursework, Computer Science & Data Science',
    period: '2017 — 2020',
    place: 'Berkeley, CA',
  },
  {
    school: 'Carnegie Mellon University in Qatar',
    detail: 'Summer College Preview Program · Completed with Distinction',
    period: '2015',
    place: 'Doha, Qatar',
  },
  {
    school: 'Birla Public School',
    detail: 'Class XII 93% · Class X CGPA 10.0 · SAT 2260/2400',
    period: '2013 — 2017',
    place: 'Doha, Qatar',
  },
];

export type ProjectCategory = 'Full-Stack' | 'AI / ML' | 'Systems' | 'Data & Algorithms' | 'Games';

export interface Project {
  slug: string;
  title: string;
  blurb: string;
  category: ProjectCategory;
  stack: string[];
  points: string[];
  repo?: string;
  live?: string;
  period: string;
  featured?: boolean;
  internal?: string; // a route inside this site
}

export const projects: Project[] = [
  {
    slug: 'meridian',
    title: 'Meridian — Secure Job Platform',
    blurb: 'A full-stack job search and networking platform built with security first: 80 REST endpoints, 2FA, encrypted resumes and CI/CD.',
    category: 'Full-Stack',
    stack: ['FastAPI', 'React', 'PostgreSQL', 'Nginx', 'Docker', 'GitHub Actions', 'JWT'],
    points: [
      'Built in a team: 80 REST endpoints across 10 modules (profiles, resumes, jobs, messaging, admin) on FastAPI, React and PostgreSQL behind Nginx.',
      'Argon2id password hashing, TOTP two-factor login and account lockout; JWTs in HttpOnly cookies with refresh-token rotation and reuse detection.',
      'Role-based access control, CSRF protection, resumes encrypted at rest after file validation, and hash-chained audit logs.',
      'GitHub Actions → Docker → GHCR pipeline for linting, builds and image publishing, plus 31 end-to-end API tests.',
    ],
    repo: 'https://github.com/virajkumar/Meridian-Secure-Job-Search-and-Networking-Platform',
    period: '2026',
    featured: true,
  },
  {
    slug: 'helmet-violation',
    title: 'Helmet Violation & Number Plate Recognition',
    blurb: 'A computer-vision pipeline that spots riders without helmets in traffic video and reads their number plates.',
    category: 'AI / ML',
    stack: ['Python', 'PyTorch', 'YOLOv8', 'OpenCV', 'EasyOCR', 'Streamlit'],
    points: [
      'Built in a team: YOLOv8 detects riders without helmets, SORT tracks them across frames, and a second YOLO model with EasyOCR reads their plates.',
      'Fine-tuned YOLO models on 2,862 images: 0.77 mAP@50 for helmets; the plate detector reached 98.8% precision and 96% recall.',
      'Stress-tested plate detection across 18 lighting, contrast and blur conditions to find where the model is least reliable.',
      'Streamlit app to upload a video, run detection and download plate readings as CSV.',
    ],
    repo: 'https://github.com/virajkumar/Helmet-Violation-Detection-and-Number-Plate-Recognition',
    period: '2025',
    featured: true,
  },
  {
    slug: 'blog-platform',
    title: 'Full-Stack Blog Platform',
    blurb: 'A tested Express + MongoDB API and React front end, with GitHub Actions pipelines that build Docker images and deploy to Google Cloud Run.',
    category: 'Full-Stack',
    stack: ['Node.js', 'Express', 'MongoDB', 'React', 'Vite', 'Docker', 'GitHub Actions', 'Cloud Run'],
    points: [
      'Layered REST API (routes → services → Mongoose models) with filtering by author or tag and sorting.',
      '16 Jest tests against an in-memory MongoDB, with ESLint, Prettier and commitlint enforcing quality.',
      'Three GitHub Actions workflows — backend CI, frontend CI and CD — that build Docker images and deploy both services to Cloud Run.',
    ],
    repo: 'https://github.com/virajkumar/backend-projects',
    period: '2024',
    featured: true,
  },
  {
    slug: 'toralizer',
    title: 'Toralizer',
    blurb: 'Turns any Linux command into a Tor client on the fly by hijacking connect() with LD_PRELOAD.',
    category: 'Systems',
    stack: ['C', 'Linux', 'Sockets', 'SOCKS4'],
    points: [
      'Shared library that intercepts libc connect() via LD_PRELOAD and dlsym(RTLD_NEXT).',
      'Hand-written SOCKS4 CONNECT handshake with packed request/response structs in network byte order.',
      'Routes tools like curl through the Tor network with zero code changes.',
    ],
    repo: 'https://github.com/virajkumar/toralizer',
    period: '2025',
    featured: true,
  },
  {
    slug: 'algorithms-lab',
    title: 'Algorithms Lab & Personal Site',
    blurb: 'This website — an interactive lab that animates sorting, stacks, queues, dynamic programming and graph algorithms.',
    category: 'Data & Algorithms',
    stack: ['React', 'TypeScript', 'Vite', 'SVG', 'Canvas'],
    points: [
      'Step-by-step player for 10 algorithms with play, pause, single-step, speed and size controls.',
      'Live counters for comparisons, swaps and visited nodes, plus complexity cards for every algorithm.',
      'Random Delaunay graphs for BFS, DFS, Dijkstra and Kruskal; animated LCS table with traceback.',
    ],
    repo: 'https://github.com/virajkumar/virajkumar.github.io',
    internal: '/lab',
    period: '2024 — 2026',
    featured: true,
  },
  {
    slug: 'e-commerce',
    title: 'E-Commerce Storefront',
    blurb: 'Final-year team project: a multi-page shopping app with accounts, cart and orders.',
    category: 'Full-Stack',
    stack: ['React', 'TypeScript', 'Redux', 'React Router'],
    points: [
      'Built in a team of four with signup/login, account, store, cart and order pages.',
      'Global state in Redux with separate user and product reducers and a typed AppState.',
    ],
    repo: 'https://github.com/virajkumar/e-commerce',
    period: '2023 — 2024',
    featured: true,
  },
  {
    slug: 'regex-nfa',
    title: 'Regex → NFA Engine',
    blurb: 'Compiles regular expressions into ε-NFAs with Thompson’s construction and simulates input strings.',
    category: 'Data & Algorithms',
    stack: ['Python', 'Automata Theory'],
    points: [
      'McNaughton–Yamada–Thompson construction for concatenation, union and Kleene star.',
      'Simulates strings with ε-closure set tracking, avoiding the exponential blow-up of DFA conversion.',
    ],
    repo: 'https://github.com/virajkumar/regex-to-nfa-to-simulation',
    period: '2024',
  },
  {
    slug: 'os-api',
    title: 'Operating System API & File System',
    blurb: 'A minimal OS interface in C with its own file-descriptor table, plus a file-system project.',
    category: 'Systems',
    stack: ['C', 'POSIX', 'Make'],
    points: [
      'Own file-descriptor table mapped onto POSIX descriptors, with typed error codes.',
      'File-system design with inodes, bitmap block allocation, mount/unmount and read/write.',
    ],
    repo: 'https://github.com/virajkumar/operating-system',
    period: '2025',
  },
  {
    slug: 'bash-bs',
    title: 'bash.bs',
    blurb: 'A tiny build-system prototype that scaffolds new C projects from templates.',
    category: 'Systems',
    stack: ['Bash', 'Make'],
    points: ['Interactive template picker; substitutes the project name into file names and contents.'],
    repo: 'https://github.com/virajkumar/bash.bs',
    period: '2025',
  },
  {
    slug: 'student-success',
    title: 'Student Success — Data Science',
    blurb: 'Hypothesis testing, PCA and K-Means on academic, advising and survey data at UC Berkeley.',
    category: 'AI / ML',
    stack: ['Python', 'Pandas', 'Scikit-learn', 'Jupyter'],
    points: [
      'Hypothesis testing and ML techniques to extract actionable insights from institutional data.',
      'PCA for dimensionality reduction and K-Means to segment survey responses; led the survey sub-team.',
    ],
    period: 'UC Berkeley',
  },
  {
    slug: 'pong',
    title: 'Pong',
    blurb: 'Two-player Pong in plain HTML, CSS and JavaScript.',
    category: 'Games',
    stack: ['JavaScript', 'HTML', 'CSS'],
    points: ['SVG paddles for two players sharing one keyboard (A/D and arrow keys), with bounds checking.'],
    repo: 'https://github.com/virajkumar/pong',
    period: '2026',
  },
];

export const achievements = [
  { title: 'National Robotics Olympiad, Qatar — Winner', detail: 'Then represented Qatar at the World Robotics Olympiad 2015, Senior High category.', year: '2015' },
  { title: 'Young Science Talent Search — 1st Rank in Qatar', detail: 'Physics, Chemistry and Mathematics, Sri Chaitanya Institute.', year: '' },
  { title: 'International Informatics Olympiad — 3rd Rank', detail: 'Computer science olympiad across South Asia, SilverZone Foundation.', year: '2013' },
  { title: 'Machine Learning (Stanford / Coursera) — 98%', detail: 'Andrew Ng’s course: regression, neural networks, SVMs, K-Means.', year: '2016' },
  { title: 'CMU Qatar Summer College Preview — Distinction', detail: 'A+ on a 3D maze game in OpenGL / Processing; A in Calculus.', year: '2015' },
  { title: 'SAT — 2260 / 2400', detail: 'Plus a 10.0 CGPA in Class X and 99/100 in Class XII Chemistry.', year: '2016' },
  { title: 'Botball — Best Documentation Award', detail: 'Along with multiple judges’ awards.', year: '2016' },
  { title: 'Qatar Debate — Best Speaker', detail: 'Team qualified for Nationals in 2015 (4th) and 2016 (9th).', year: '2016' },
  { title: 'President, School Robotics Club', detail: 'Taught members C++, calculus and electronics; Head of Media for the MUN club.', year: '' },
];

export const skills: { group: string; items: string[] }[] = [
  { group: 'Languages', items: ['TypeScript', 'JavaScript', 'Python', 'C', 'SQL', 'Bash'] },
  { group: 'Frontend', items: ['React', 'Redux', 'React Router', 'Vite', 'HTML', 'CSS'] },
  { group: 'Backend', items: ['Node.js', 'Express', 'FastAPI', 'Pydantic', 'REST APIs', 'JWT / 2FA auth', 'Jest', 'Pytest'] },
  { group: 'Databases', items: ['PostgreSQL', 'MongoDB', 'Mongoose'] },
  { group: 'AI / ML', items: ['PyTorch', 'YOLOv8', 'OpenCV', 'EasyOCR', 'Scikit-learn', 'Pandas', 'NumPy', 'Jupyter'] },
  { group: 'DevOps & Tools', items: ['Docker', 'GitHub Actions', 'Google Cloud Run', 'Nginx', 'GitHub Pages', 'Linux', 'Git', 'JMeter'] },
  { group: 'Systems', items: ['POSIX', 'Sockets', 'LD_PRELOAD', 'Make'] },
];
