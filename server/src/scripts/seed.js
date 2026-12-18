// Creates the admin account and some starter data. Safe to run again: existing data is kept.
//   npm run seed
import 'dotenv/config';
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';
import Subject from '../models/Subject.js';
import Resource from '../models/Resource.js';
import Quiz from '../models/Quiz.js';
import InterviewQuestion from '../models/InterviewQuestion.js';
import BlogPost from '../models/BlogPost.js';
import { INTERVIEW_QUESTIONS, BLOG_POSTS } from './seedContent.js';
import { loadContent } from './contentLoader.js';
import Notice from '../models/Notice.js';
import Plan from '../models/Plan.js';
import { slugify } from '../utils/helpers.js';

const SUBJECTS = [
  { name: 'Data Structures & Algorithms', code: 'DSA', category: 'cs', description: 'Arrays, linked lists, trees, graphs, sorting, searching and complexity analysis.' },
  { name: 'Database Management Systems', code: 'DBMS', category: 'cs', description: 'ER model, relational model, SQL, normalization, transactions and indexing.' },
  { name: 'Operating Systems', code: 'OS', category: 'cs', description: 'Processes, threads, CPU scheduling, deadlocks, memory management and file systems.' },
  { name: 'Computer Networks', code: 'CN', category: 'cs', description: 'OSI and TCP/IP models, routing, TCP/UDP, IP addressing and network security basics.' },
  { name: 'Object Oriented Programming with Java', code: 'OOPJ', category: 'programming', description: 'Classes, objects, inheritance, polymorphism, interfaces, exceptions and collections.' },
  { name: 'Web Development', code: 'WEB', category: 'web', description: 'HTML, CSS, JavaScript, React, Node.js, Express and REST APIs.' },
  { name: 'C Programming', code: 'C', category: 'programming', description: 'Variables, operators, control flow, functions, arrays, pointers, structures and file handling.' },
  { name: 'Python Programming', code: 'PY', category: 'programming', description: 'Syntax, data types, functions, modules, object-oriented Python and file handling.' },
  { name: 'JavaScript', code: 'JS', category: 'web', description: 'Variables, functions, objects, the DOM, events, promises and async/await.' },
  { name: 'React.js', code: 'REACT', category: 'web', description: 'Components, props, state, hooks, routing and building single-page apps.' },
  { name: 'Node.js & Express', code: 'NODE', category: 'web', description: 'Server-side JavaScript, npm, Express routing, middleware and REST APIs.' },
  { name: 'Artificial Intelligence', code: 'AI', category: 'advanced', description: 'Problem solving by search, knowledge representation, reasoning and an introduction to neural networks.' },
  { name: 'Machine Learning', code: 'ML', category: 'advanced', description: 'Supervised and unsupervised learning, regression, classification, clustering and model evaluation.' },
  { name: 'Cloud Computing', code: 'CLOUD', category: 'advanced', description: 'Virtualization, IaaS, PaaS and SaaS, deployment models and the basics of AWS, Azure and GCP.' },
];

const RESOURCES = [
  { subject: 'DBMS', title: 'Database normalization', type: 'tutorial', url: 'https://en.wikipedia.org/wiki/Database_normalization', description: 'Overview of 1NF, 2NF, 3NF and BCNF.' },
  { subject: 'DSA', title: 'Big O notation', type: 'tutorial', url: 'https://en.wikipedia.org/wiki/Big_O_notation', description: 'How to describe the time and space complexity of algorithms.' },
  { subject: 'OS', title: 'CPU scheduling', type: 'tutorial', url: 'https://en.wikipedia.org/wiki/Scheduling_(computing)', description: 'FCFS, SJF, Round Robin and priority scheduling.' },
  { subject: 'CN', title: 'OSI model', type: 'tutorial', url: 'https://en.wikipedia.org/wiki/OSI_model', description: 'The seven layers of the OSI reference model.' },
  { subject: 'C', title: 'C language reference', type: 'tutorial', url: 'https://en.cppreference.com/w/c', description: 'Reference for the C language and its standard library.' },
  { subject: 'PY', title: 'The Python Tutorial', type: 'tutorial', url: 'https://docs.python.org/3/tutorial/', description: 'The official step-by-step introduction to Python.' },
  { subject: 'JS', title: 'JavaScript Guide (MDN)', type: 'tutorial', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide', description: 'Mozilla\'s guide to JavaScript, from the basics to advanced topics.' },
  { subject: 'REACT', title: 'React: Quick Start', type: 'tutorial', url: 'https://react.dev/learn', description: 'The official introduction to components, props, state and hooks.' },
  { subject: 'NODE', title: 'Introduction to Node.js', type: 'tutorial', url: 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs', description: 'The official getting-started guide for Node.js.' },
  { subject: 'AI', title: 'Artificial intelligence: an overview', type: 'tutorial', url: 'https://en.wikipedia.org/wiki/Artificial_intelligence', description: 'Goals, history and main approaches of AI.' },
  { subject: 'ML', title: 'Machine learning: an overview', type: 'tutorial', url: 'https://en.wikipedia.org/wiki/Machine_learning', description: 'Types of learning, common algorithms and how models are evaluated.' },
  { subject: 'CLOUD', title: 'Cloud computing: an overview', type: 'tutorial', url: 'https://en.wikipedia.org/wiki/Cloud_computing', description: 'Service models, deployment models and key characteristics.' },
];

const DBMS_QUIZ = {
  title: 'DBMS Basics',
  description: 'Quick check of normalization, SQL and transactions.',
  difficulty: 'easy',
  durationMinutes: 5,
  questions: [
    {
      question: 'Which normal form removes partial dependencies?',
      options: ['1NF', '3NF', '2NF', 'BCNF'],
      correctAnswer: 2,
      explanation: '2NF requires that no non-prime attribute depends on only part of a candidate key.',
    },
    {
      question: 'Which SQL command removes all rows from a table but keeps the table structure?',
      options: ['TRUNCATE', 'DROP', 'ALTER', 'REMOVE'],
      correctAnswer: 0,
      explanation: 'TRUNCATE deletes all rows; DROP deletes the table itself.',
    },
    {
      question: 'In ACID properties, what does "I" stand for?',
      options: ['Integrity', 'Indexing', 'Inheritance', 'Isolation'],
      correctAnswer: 3,
      explanation: 'Isolation: concurrent transactions do not see each other\'s partial results.',
    },
    {
      question: 'Which key uniquely identifies each row in a table and cannot be NULL?',
      options: ['Foreign key', 'Primary key', 'Secondary key', 'Sort key'],
      correctAnswer: 1,
      explanation: 'A primary key is unique and NOT NULL for every row.',
    },
    {
      question: 'Which clause filters groups created by GROUP BY?',
      options: ['WHERE', 'ORDER BY', 'HAVING', 'LIMIT'],
      correctAnswer: 2,
      explanation: 'WHERE filters rows before grouping; HAVING filters groups after grouping.',
    },
  ],
};

// Study content from scripts/content: written notes, practice papers, quizzes, more questions and posts.
// Unless a file says otherwise, practice papers need Pro and answers to hard interview questions need Premium.
async function seedContent(subjectByCode, admin) {
  const content = loadContent();
  const counts = { notes: 0, papers: 0, quizzes: 0, questions: 0, posts: 0 };
  // Newest first is the default order, so add each subject's units last-to-first (Unit 1 shows on top)
  for (const { code, ...data } of [...content.resources].reverse()) {
    const subject = subjectByCode[code];
    if (!subject) throw new Error(`Unknown subject code in content/resources: ${code}`);
    if (!(await Resource.exists({ subject: subject._id, title: data.title }))) {
      const access = data.access || (data.type === 'paper' ? 'pro' : 'free');
      await Resource.create({ ...data, access, subject: subject._id, uploadedBy: admin._id });
      counts[data.type === 'paper' ? 'papers' : 'notes']++;
    }
  }
  for (const { code, ...quiz } of content.quizzes) {
    const subject = subjectByCode[code];
    if (!subject) throw new Error(`Unknown subject code in content/quizzes: ${code}`);
    if (!(await Quiz.exists({ subject: subject._id, title: quiz.title }))) {
      await Quiz.create({ ...quiz, subject: subject._id, createdBy: admin._id });
      counts.quizzes++;
    }
  }
  for (const q of content.interview) {
    if (!(await InterviewQuestion.exists({ question: q.question }))) {
      await InterviewQuestion.create({ access: q.difficulty === 'hard' ? 'premium' : 'free', ...q, createdBy: admin._id });
      counts.questions++;
    }
  }
  for (const post of content.blog) {
    if (!(await BlogPost.exists({ title: post.title }))) {
      await BlogPost.create({ ...post, author: admin._id });
      counts.posts++;
    }
  }
  console.log(
    `Content added: ${counts.notes} notes, ${counts.papers} practice papers, ${counts.quizzes} quizzes, ${counts.questions} interview questions, ${counts.posts} blog posts`
  );
}

async function seed() {
  await connectDB(process.env.MONGO_URI);

  // 1. Admin account
  const { ADMIN_NAME = 'Admin', ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env');

  let admin = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
  if (!admin) {
    admin = await User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      role: 'admin',
      emailVerified: true,
    });
    console.log(`Admin created: ${admin.email}`);
  } else {
    if (admin.role !== 'admin' || !admin.emailVerified) {
      admin.role = 'admin';
      admin.emailVerified = true;
      await admin.save();
    }
    console.log(`Admin already exists: ${admin.email} (password not changed)`);
  }

  // 2. Subjects
  const subjectByCode = {};
  for (const data of SUBJECTS) {
    const slug = slugify(data.name);
    let subject = await Subject.findOne({ slug });
    if (!subject) subject = await Subject.create(data);
    // Subjects created before categories existed get theirs now
    else await Subject.updateOne({ _id: subject._id, category: { $exists: false } }, { category: data.category });
    subjectByCode[data.code] = subject;
  }
  console.log(`Subjects ready: ${SUBJECTS.length}`);

  // 3. Starter tutorial links
  let createdResources = 0;
  for (const { subject: code, ...data } of RESOURCES) {
    const subject = subjectByCode[code];
    if (!(await Resource.exists({ subject: subject._id, title: data.title }))) {
      await Resource.create({ ...data, subject: subject._id, uploadedBy: admin._id });
      createdResources++;
    }
  }
  console.log(`Resources added: ${createdResources}`);

  // 4. Sample quiz
  const dbms = subjectByCode.DBMS;
  if (!(await Quiz.exists({ subject: dbms._id, title: DBMS_QUIZ.title }))) {
    await Quiz.create({ ...DBMS_QUIZ, subject: dbms._id, createdBy: admin._id });
    console.log('Sample quiz added: DBMS Basics');
  }

  // 5. Interview questions and blog posts
  let createdQuestions = 0;
  for (const q of INTERVIEW_QUESTIONS) {
    if (!(await InterviewQuestion.exists({ question: q.question }))) {
      await InterviewQuestion.create({ ...q, createdBy: admin._id });
      createdQuestions++;
    }
  }
  console.log(`Interview questions added: ${createdQuestions}`);
  let createdPosts = 0;
  for (const post of BLOG_POSTS) {
    if (!(await BlogPost.exists({ title: post.title }))) {
      await BlogPost.create({ ...post, author: admin._id });
      createdPosts++;
    }
  }
  console.log(`Blog posts added: ${createdPosts}`);

  // 6. Study content (skip with SEED_CONTENT=false, e.g. for tests that need an almost empty database)
  if (process.env.SEED_CONTENT === 'false') console.log('Content skipped (SEED_CONTENT=false)');
  else await seedContent(subjectByCode, admin);

  // 7. Pricing plans (Free, Pro, Premium); existing plans are kept as the admin set them
  await Plan.ensureDefaults();
  console.log('Pricing plans ready');

  // 8. Welcome notice
  if (!(await Notice.exists({}))) {
    await Notice.create({
      title: 'Welcome to ITStudyHub!',
      body: `Notes, practice papers, tutorials, quizzes, interview questions and a doubt forum, all in one place.

- Mark resources as **complete** to track your progress
- Take quizzes and climb the **leaderboard**
- Stuck? Ask in **Doubts**, and help others to earn points`,
      pinned: true,
      author: admin._id,
    });
    console.log('Welcome notice added');
  }

  console.log('Seed complete');
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => disconnectDB());
