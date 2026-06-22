import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/db";

type ModuleSeed = {
  title: string;
  description: string;
  content: string;
  tasks: {
    title: string;
    description: string;
    deliverables: string;
    rubric: string;
    isMajorProject?: boolean;
    isCapstone?: boolean;
  }[];
};

type DomainSeed = {
  slug: string;
  name: string;
  description: string;
  durationWeeks: number;
  prerequisites: string;
  skills: string[];
  modules: ModuleSeed[];
};

const domains: DomainSeed[] = [
  {
    slug: "web-development",
    name: "Web Development",
    description:
      "Build production-ready web applications from HTML/CSS fundamentals through React and full-stack APIs.",
    durationWeeks: 8,
    prerequisites: "Basic computer literacy. No prior coding required.",
    skills: ["HTML", "CSS", "JavaScript", "React", "REST APIs", "Git"],
    modules: [
      {
        title: "HTML & CSS Fundamentals",
        description: "Structure and style modern web pages.",
        content: `# HTML & CSS Fundamentals

Learn how the web works and build your first responsive pages.

## Topics
- Semantic HTML5 elements
- CSS Flexbox and Grid
- Responsive design with media queries
- Accessibility basics

## Resources
- MDN Web Docs: HTML & CSS guides
- Practice: Build a personal portfolio landing page`,
        tasks: [
          {
            title: "Responsive Landing Page",
            description: "Create a single-page landing site for a fictional product.",
            deliverables: "GitHub repo link + live demo URL",
            rubric: "Layout (1-5), Responsiveness (1-5), Code quality (1-5), Accessibility (1-5)",
          },
        ],
      },
      {
        title: "JavaScript & DOM",
        description: "Add interactivity to web pages with vanilla JavaScript.",
        content: `# JavaScript & DOM

Master core JavaScript and browser APIs.

## Topics
- Variables, functions, arrays, objects
- DOM manipulation and events
- Fetch API and async/await
- Form validation

## Mini project
Build an interactive task manager with local storage.`,
        tasks: [
          {
            title: "Interactive Form App",
            description: "Build a form with client-side validation and dynamic UI updates.",
            deliverables: "GitHub repo + short README explaining your approach",
            rubric: "Functionality (1-5), Code structure (1-5), UX (1-5)",
          },
        ],
      },
      {
        title: "React & Capstone",
        description: "Build a component-based frontend and complete a full-stack capstone.",
        content: `# React & Full-Stack Capstone

## React topics
- Components, props, state
- Hooks (useState, useEffect)
- Routing and data fetching

## Capstone brief
Build a small e-commerce or blog app with:
- Multiple pages/routes
- API integration or mock backend
- Clean UI and README`,
        tasks: [
          {
            title: "React Todo / Dashboard App",
            description: "Create a React app with at least 3 components and state management.",
            deliverables: "GitHub repo + deployed URL",
            rubric: "Component design (1-5), State management (1-5), UI polish (1-5)",
            isMajorProject: true,
          },
          {
            title: "Full-Stack Capstone Project",
            description: "End-to-end web app demonstrating frontend + backend integration.",
            deliverables: "GitHub monorepo or separate repos + live demo + 1-page project report",
            rubric: "Architecture (1-5), Feature completeness (1-5), Documentation (1-5), Deployment (1-5)",
            isCapstone: true,
            isMajorProject: true,
          },
        ],
      },
    ],
  },
  {
    slug: "data-analytics",
    name: "Data Analytics",
    description: "Analyze real datasets with Excel, SQL, Python, and visualization tools.",
    durationWeeks: 8,
    prerequisites: "High school math. Basic spreadsheet familiarity helps.",
    skills: ["Excel", "SQL", "Python", "Pandas", "Data Visualization", "Storytelling"],
    modules: [
      {
        title: "Data Foundations",
        description: "Clean and explore structured data.",
        content: `# Data Foundations

Learn data types, cleaning techniques, and exploratory analysis.

## Tools
- Excel / Google Sheets
- Basic statistics (mean, median, outliers)`,
        tasks: [
          {
            title: "Sales Data Cleaning",
            description: "Clean a messy CSV and produce summary statistics.",
            deliverables: "Cleaned file + 1-page analysis PDF",
            rubric: "Accuracy (1-5), Documentation (1-5), Insights (1-5)",
          },
        ],
      },
      {
        title: "SQL & Python",
        description: "Query databases and analyze data with Pandas.",
        content: `# SQL & Python

Write queries, joins, aggregations, and pandas transformations.`,
        tasks: [
          {
            title: "SQL Query Pack",
            description: "Complete 8 SQL queries against a sample ecommerce schema.",
            deliverables: "SQL file + results screenshots",
            rubric: "Correctness (1-5), Query efficiency (1-5)",
          },
          {
            title: "EDA with Pandas",
            description: "Perform exploratory data analysis on an open dataset.",
            deliverables: "Jupyter notebook + insights summary",
            rubric: "Analysis depth (1-5), Code quality (1-5), Visualization (1-5)",
            isMajorProject: true,
          },
        ],
      },
      {
        title: "Dashboard Capstone",
        description: "Build an interactive analytics dashboard.",
        content: `# Analytics Dashboard Capstone

Create a dashboard that tells a data story for stakeholders.`,
        tasks: [
          {
            title: "Interactive Analytics Dashboard",
            description: "Build a dashboard with charts, filters, and written recommendations.",
            deliverables: "Notebook or Streamlit app + executive summary",
            rubric: "Business impact (1-5), Visual design (1-5), Technical execution (1-5)",
            isCapstone: true,
            isMajorProject: true,
          },
        ],
      },
    ],
  },
  {
    slug: "ai-machine-learning",
    name: "AI & Machine Learning",
    description: "Train models, evaluate performance, and deploy a small ML project.",
    durationWeeks: 10,
    prerequisites: "Basic Python programming.",
    skills: ["Python", "NumPy", "Scikit-learn", "Model Evaluation", "Feature Engineering"],
    modules: [
      {
        title: "ML Foundations",
        description: "Understand supervised learning workflow.",
        content: `# Machine Learning Foundations

## Topics
- Train/test split
- Regression vs classification
- Overfitting and metrics`,
        tasks: [
          {
            title: "Baseline Classifier",
            description: "Train and evaluate a classifier on a tabular dataset.",
            deliverables: "Jupyter notebook with metrics and confusion matrix",
            rubric: "Methodology (1-5), Evaluation (1-5), Code clarity (1-5)",
          },
        ],
      },
      {
        title: "Feature Engineering",
        description: "Improve models with better features and tuning.",
        content: `# Feature Engineering & Tuning

Work with pipelines, cross-validation, and hyperparameters.`,
        tasks: [
          {
            title: "Model Improvement Lab",
            description: "Improve baseline model performance by at least 5% on primary metric.",
            deliverables: "Notebook + before/after comparison",
            rubric: "Improvement (1-5), Process (1-5), Reproducibility (1-5)",
            isMajorProject: true,
          },
        ],
      },
      {
        title: "Deployment Capstone",
        description: "Package and demo a small ML solution.",
        content: `# ML Deployment Capstone

Build an inference script or simple API and document limitations.`,
        tasks: [
          {
            title: "ML Mini-Product",
            description: "Deploy a model behind a CLI, notebook widget, or API endpoint.",
            deliverables: "Repo + demo video or live endpoint + ethics/limitations note",
            rubric: "Deployment (1-5), Documentation (1-5), Responsible AI (1-5)",
            isCapstone: true,
            isMajorProject: true,
          },
        ],
      },
    ],
  },
  {
    slug: "cybersecurity",
    name: "Cybersecurity",
    description: "Learn security fundamentals, threat modeling, and hands-on defensive labs.",
    durationWeeks: 8,
    prerequisites: "Basic networking knowledge recommended.",
    skills: ["Networking", "Threat Modeling", "Linux", "Vulnerability Assessment", "Security Reporting"],
    modules: [
      {
        title: "Security Essentials",
        description: "Core concepts: CIA triad, auth, common threats.",
        content: `# Cybersecurity Essentials

Study OWASP Top 10, phishing, malware basics, and defense in depth.`,
        tasks: [
          {
            title: "Threat Model Report",
            description: "Create a threat model for a sample web application.",
            deliverables: "PDF report with STRIDE analysis",
            rubric: "Coverage (1-5), Clarity (1-5), Mitigations (1-5)",
          },
        ],
      },
      {
        title: "Hands-On Labs",
        description: "Recon, scanning, and vulnerability assessment basics.",
        content: `# Security Labs (Defensive Focus)

Use industry tools in a legal lab environment only.`,
        tasks: [
          {
            title: "Vulnerability Assessment Lab",
            description: "Document findings from a provided vulnerable VM (authorized lab only).",
            deliverables: "Findings report + remediation recommendations",
            rubric: "Accuracy (1-5), Severity rating (1-5), Remediation quality (1-5)",
            isMajorProject: true,
          },
        ],
      },
      {
        title: "Security Capstone",
        description: "Produce a professional security audit deliverable.",
        content: `# Security Audit Capstone

Combine recon, assessment, and executive summary for stakeholders.`,
        tasks: [
          {
            title: "Security Audit Capstone",
            description: "Full audit-style report on a practice environment with prioritized fixes.",
            deliverables: "Executive summary + technical appendix",
            rubric: "Professionalism (1-5), Technical depth (1-5), Actionability (1-5)",
            isCapstone: true,
            isMajorProject: true,
          },
        ],
      },
    ],
  },
];

async function main() {
  await prisma.review.deleteMany();
  await prisma.submission.deleteMany();
  await prisma.moduleProgress.deleteMany();
  await prisma.certificate.deleteMany();
  await prisma.performanceReport.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.task.deleteMany();
  await prisma.module.deleteMany();
  await prisma.domainMentor.deleteMany();
  await prisma.domain.deleteMany();
  await prisma.user.deleteMany();

  const password = await bcrypt.hash("demo1234", 10);

  const [student, mentor, admin] = await Promise.all([
    prisma.user.create({
      data: { email: "student@demo.com", name: "Alex Rivera", password, role: "STUDENT" },
    }),
    prisma.user.create({
      data: { email: "mentor@demo.com", name: "Dr. Priya Sharma", password, role: "MENTOR" },
    }),
    prisma.user.create({
      data: { email: "admin@demo.com", name: "Platform Admin", password, role: "ADMIN" },
    }),
  ]);

  for (const domain of domains) {
    const createdDomain = await prisma.domain.create({
      data: {
        slug: domain.slug,
        name: domain.name,
        description: domain.description,
        durationWeeks: domain.durationWeeks,
        prerequisites: domain.prerequisites,
        skills: JSON.stringify(domain.skills),
      },
    });

    await prisma.domainMentor.create({
      data: { domainId: createdDomain.id, userId: mentor.id },
    });

    for (const [moduleIndex, module] of domain.modules.entries()) {
      const createdModule = await prisma.module.create({
        data: {
          domainId: createdDomain.id,
          order: moduleIndex + 1,
          title: module.title,
          description: module.description,
          content: module.content,
        },
      });

      for (const [taskIndex, task] of module.tasks.entries()) {
        await prisma.task.create({
          data: {
            moduleId: createdModule.id,
            order: taskIndex + 1,
            title: task.title,
            description: task.description,
            deliverables: task.deliverables,
            rubric: task.rubric,
            isMajorProject: task.isMajorProject ?? false,
            isCapstone: task.isCapstone ?? false,
          },
        });
      }
    }
  }

  console.log("Seed complete.");
  console.log("Demo accounts (password: demo1234):");
  console.log("  Student:", student.email);
  console.log("  Mentor:", mentor.email);
  console.log("  Admin:", admin.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
