---
title: Cloud computing for beginners: where to start
tags: cloud, career
---
Almost every modern application runs on the cloud, and companies need people who understand it. But when you open a cloud provider's console for the first time, you see hundreds of services with unfamiliar names, and it is hard to know where to begin. This guide gives you a clear starting path: understand the concepts, build the foundations, pick one provider, practise safely, and prove your skills with small projects.

## Start with concepts, not the console

Before clicking around, make sure you can explain these ideas in your own words:

- **What cloud computing is**: renting computing resources over the internet, on demand, and paying for what you use.
- **Service models**: IaaS (virtual machines and networks), PaaS (a platform where you just deploy code) and SaaS (ready-made software such as email).
- **Deployment models**: public, private, community and hybrid clouds.
- **Regions and availability zones**: why applications are spread across separate data centres.
- **Scalability and elasticity**: scaling up versus scaling out, and adding or removing resources automatically.
- **Shared responsibility**: the provider secures the infrastructure, but you are responsible for your data, access settings and configuration.

These concepts are the same on every provider. Once you understand them, each new service is just another way of applying them.

## Build the foundations the cloud depends on

Cloud skills sit on top of older skills. Students who skip these usually get stuck later.

- **Linux command line**: navigating files, permissions, processes, installing packages, connecting to a server with SSH. Most cloud servers run Linux.
- **Networking basics**: IP addresses, subnets and CIDR notation, DNS, HTTP and HTTPS, ports, firewalls and load balancers. Many cloud problems turn out to be networking problems.
- **One scripting language**: Python or Bash is enough to automate small tasks.
- **Git and GitHub**: for your code and your project documentation.
- **Virtualization and containers**: what a virtual machine is, how containers differ, and how to build and run a Docker image.

If your college has an operating systems or computer networks course, take it seriously. It is directly useful here.

## Pick one provider and stay with it for now

The three big providers are **Amazon Web Services (AWS)**, **Microsoft Azure** and **Google Cloud**. They offer similar core services under different names:

| What you need | AWS | Azure | Google Cloud |
|---|---|---|---|
| Virtual machines | EC2 | Azure Virtual Machines | Compute Engine |
| Object storage | S3 | Blob Storage | Cloud Storage |
| Serverless functions | Lambda | Azure Functions | Cloud Run functions |
| Managed relational database | RDS | Azure SQL Database | Cloud SQL |

It does not matter much which one you start with. Choose the one your college lab uses, the one that appears most often in job posts you are interested in, or simply the one whose learning material you find easiest to follow. What matters is going deep enough in one provider to build real things. Learning a second provider later is much faster, because the concepts carry over.

## Use free tiers, but carefully

All three providers offer free tiers or trial credits for new accounts. The details differ by service and change over time, so always read the current terms on the provider's official website before you start.

Protect yourself from surprise bills:

- **Set up a budget alert first**, before creating any resource.
- Use the smallest instance sizes while learning.
- **Delete resources** (virtual machines, databases, load balancers, storage) as soon as you finish practising.
- Turn on **multi-factor authentication** for your account.
- **Never put access keys in your code** or push them to GitHub. Leaked keys are a common way beginners get into trouble.

## Entry-level certifications

Each provider has a beginner-level certification that tests cloud concepts and core services:

- **AWS Certified Cloud Practitioner**
- **Microsoft Azure Fundamentals (AZ-900)**
- **Google Cloud Digital Leader**

These are useful because they give you a structured syllabus and a deadline. But be honest about what they prove: they show you understand concepts, not that you can build and run systems. After a fundamentals exam and some hands-on practice, the usual next step is an associate-level certification, such as AWS Certified Solutions Architect – Associate, Microsoft Azure Administrator (AZ-104) or Google Cloud Associate Cloud Engineer. Check the official exam guide for the current syllabus before preparing.

## Hands-on project ideas

Projects are what turn knowledge into skill. Try these in order:

1. **Static portfolio website** hosted on object storage (S3, Blob Storage or Cloud Storage), with a CDN in front.
2. **Linux web server**: launch a virtual machine, install Nginx, deploy a small app and open only the ports you need.
3. **Containerised app**: package a small Flask or Node.js app with Docker and deploy it to a managed container or PaaS service.
4. **Serverless image resizer**: uploading an image to a storage bucket triggers a function that creates a thumbnail.
5. **Three-tier app**: a web app behind a load balancer, with auto scaling across two availability zones and a managed database.
6. **Monitoring and alerts**: set alarms for high CPU usage and for your budget.
7. **Infrastructure as code**: rebuild one of the projects above using Terraform, so you can create and destroy it with a single command.

For each project, draw a simple architecture diagram, write a README explaining what you built and why, and list what you would improve. Then delete the resources.

## A simple three-month start

- **Month 1**: Linux, networking basics and cloud concepts.
- **Month 2**: Core services of one provider (compute, storage, networking, identity and access management), plus preparation for its fundamentals certification.
- **Month 3**: Docker basics and two or three of the projects above, documented on GitHub.

## Honest advice for freshers

Common entry points into cloud careers include cloud support, system administration, operations and junior DevOps roles. Interviewers for these roles usually test Linux, networking and troubleshooting more than the names of services. Certifications can help your resume get noticed, but projects you can explain confidently, and fundamentals you truly understand, are what get you through the interview. Start small, practise regularly, and keep an eye on your billing dashboard.
