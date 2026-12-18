---
title: Cloud Computing Unit 3: Architecture, Storage, Security and Major Providers
type: notes
description: Cloud architecture, regions and zones, scalability, elasticity and load balancing, storage types, the shared responsibility model, and AWS, Azure and GCP core services compared.
---
Knowing the service models is not enough; you also need to know how real cloud applications are **designed**. This unit covers cloud architecture, regions and availability zones, **scalability and elasticity**, **load balancing**, the three main **storage types**, cloud **security** with the shared responsibility model, and the core services of AWS, Microsoft Azure and Google Cloud.

## Cloud architecture

At a high level, a cloud system has a **front end** (the client: browser, mobile app) and a **back end** (servers, storage, databases, networking and management services), connected through the internet.

### Regions and availability zones

- A **region** is a geographic area (for example, a region in Mumbai) that contains several separate data centres.
- An **availability zone (AZ)** is one or more data centres inside a region with **independent power, cooling and networking**. AZs are close enough for fast connections but far enough apart that one failure does not affect the others.
- **Edge locations** cache content close to users for a content delivery network (CDN).

Deploying across **multiple AZs** protects against a data-centre failure; deploying across **multiple regions** protects against a regional outage and serves users in other parts of the world.

### A typical three-tier web architecture

```text
Users
  |
DNS  ->  CDN (static files)
  |
Load balancer
  |
Web/app servers in an auto scaling group, spread across AZ-1 and AZ-2
  |
Managed database: primary in AZ-1, standby copy in AZ-2
  |
Object storage for uploads, backups and logs
```

- **Presentation tier**: the web front end.
- **Application tier**: business logic on servers or containers.
- **Data tier**: databases and storage.

Cloud-native applications are often built as **microservices** (small independent services communicating through APIs) and may use **serverless** functions for event-driven tasks.

## Scalability and elasticity

- **Scalability**: the ability of a system to handle more load by adding resources.
  - **Vertical scaling (scale up)**: give one machine more CPU or RAM. Simple, but limited by the largest machine and usually needs a restart.
  - **Horizontal scaling (scale out)**: add more machines and share the load. Nearly unlimited and more fault tolerant, but the application must be designed for it (for example, stateless servers).
- **Elasticity**: automatically adding **and removing** resources as demand changes, so capacity follows the load. Elasticity is scalability that happens automatically in both directions.
- **Auto scaling** services (such as Amazon EC2 Auto Scaling, Azure Virtual Machine Scale Sets and Compute Engine managed instance groups) add or remove servers based on rules like "keep average CPU near 60%".

### Worked example: how many servers?

Each server handles 500 requests per second (req/s). To leave headroom, each should run at no more than 70%, so its useful capacity is 500 × 0.7 = 350 req/s.

```text
Peak load  4,000 req/s  →  4,000 / 350 ≈ 11.43  →  12 servers
Night load   700 req/s  →    700 / 350 = 2      →   2 servers
```

An elastic setup runs 2 servers at night and 12 at peak, instead of 12 all the time.

## Load balancing

A **load balancer** spreads incoming requests across several servers so that no single server is overloaded. It also improves availability: **health checks** detect failed servers and stop sending traffic to them.

| Algorithm | How it works |
|---|---|
| Round robin | Requests go to servers in turn: S1, S2, S3, S1, S2, S3 ... |
| Weighted round robin | Stronger servers get more requests (weights 3:1 mean S1 gets 3 of every 4) |
| Least connections | Send to the server with the fewest active connections |
| IP hash | The client's IP address decides the server, so a client keeps reaching the same server |

- **Layer 4** load balancers route by IP address and port (TCP/UDP); **layer 7** load balancers read HTTP details such as the URL path or headers (for example, send `/api` to one group and `/images` to another).
- **Sticky sessions** keep a user on the same server; storing sessions in a shared cache or database is usually better.
- Cloud services: **Elastic Load Balancing** (Application Load Balancer, Network Load Balancer) on AWS; **Azure Load Balancer** and **Azure Application Gateway**; **Cloud Load Balancing** on Google Cloud.

### High availability

Availability is the percentage of time a service works. In a 30-day month (43,200 minutes), 99.9% availability allows 43.2 minutes of downtime, and 99.99% allows about 4.3 minutes.

- **In series**, availabilities multiply: two components each 99.9% give 0.999 × 0.999 ≈ 99.8%.
- **In parallel** (redundant copies), the system fails only if all copies fail: two servers each 99% give 1 − (0.01 × 0.01) = 99.99%.

This is why redundancy across AZs matters.

## Cloud storage types

| | Object storage | Block storage | File storage |
|---|---|---|---|
| Stores data as | Objects (data + metadata + unique key) in buckets or containers | Fixed-size blocks, seen as a raw disk volume | Files in a folder hierarchy |
| Accessed through | HTTP(S) REST APIs | Attached to a VM and formatted with a file system | Network file protocols (NFS, SMB), shared by many machines |
| Typical use | Backups, images, videos, static websites, data lakes | OS boot disks, databases, low-latency workloads | Shared folders, content management, lifting existing apps |
| AWS | Amazon S3 | Amazon EBS | Amazon EFS |
| Azure | Blob Storage | Azure Managed Disks | Azure Files |
| Google Cloud | Cloud Storage | Persistent Disk | Filestore |

Object storage offers **storage classes or tiers**: frequently accessed (hot) data costs more to store but less to read, while archive tiers (such as S3 Glacier, the Blob Storage archive tier and the Cloud Storage Archive class) are meant for data that is rarely read. Managed **databases** are another storage option: relational (Amazon RDS, Azure SQL Database, Cloud SQL) and NoSQL (Amazon DynamoDB, Azure Cosmos DB, Firestore).

## Cloud security and the shared responsibility model

Security in the cloud is **shared** between the provider and the customer:

- The provider is responsible for security **of** the cloud: physical data centres, hardware, the global network and the virtualization layer.
- The customer is responsible for security **in** the cloud: their data, user accounts and permissions, application code and configuration.

| Responsibility | IaaS | PaaS | SaaS |
|---|---|---|---|
| Data, user accounts and access | Customer | Customer | Customer |
| Application code and settings | Customer | Customer | Provider (customer manages its own settings) |
| OS patching, firewall rules, runtime | Customer | Provider | Provider |
| Virtualization, servers, physical security | Provider | Provider | Provider |

### Key security practices

- **Identity and access management (IAM)**: users, groups, roles and policies. Follow **least privilege** (give only the permissions needed), turn on **multi-factor authentication (MFA)**, and prefer roles over long-lived access keys.
- **Encryption** in transit (TLS/HTTPS) and at rest, with keys in a key management service (AWS KMS, Azure Key Vault, Cloud KMS).
- **Network security**: virtual private networks (VPC / VNet), private subnets, security groups and firewalls.
- **Logging and monitoring**: AWS CloudTrail and CloudWatch, Azure Monitor, Google Cloud Logging and Cloud Monitoring.
- **Backups and disaster recovery** across zones or regions.

Common threats: **misconfiguration** (for example, a storage bucket left public), stolen credentials, insecure APIs, DDoS attacks, insider threats and data loss. Many cloud data leaks come from customer misconfiguration, not from the provider being hacked.

## Major cloud providers and equivalent services

**Amazon Web Services (AWS)** offers a very broad range of services, with EC2 for compute, S3 for object storage and Lambda for serverless. **Microsoft Azure** integrates closely with Microsoft products such as Windows Server, Active Directory and Microsoft 365, and is popular for hybrid setups. **Google Cloud (GCP)** is known for data analytics (BigQuery), Kubernetes (GKE, as Kubernetes began at Google) and machine learning tools.

| Category | AWS | Azure | Google Cloud |
|---|---|---|---|
| Virtual machines | EC2 | Azure Virtual Machines | Compute Engine |
| Serverless functions | Lambda | Azure Functions | Cloud Run functions |
| PaaS app hosting | Elastic Beanstalk | Azure App Service | App Engine |
| Managed Kubernetes | EKS | AKS | GKE |
| Object storage | S3 | Blob Storage | Cloud Storage |
| Block storage | EBS | Managed Disks | Persistent Disk |
| File storage | EFS | Azure Files | Filestore |
| Relational database | RDS, Aurora | Azure SQL Database | Cloud SQL |
| NoSQL database | DynamoDB | Cosmos DB | Firestore, Bigtable |
| Virtual network | VPC | Virtual Network (VNet) | VPC |
| Load balancing | Elastic Load Balancing | Load Balancer, Application Gateway | Cloud Load Balancing |
| DNS | Route 53 | Azure DNS | Cloud DNS |
| CDN | CloudFront | Azure Front Door | Cloud CDN |
| Identity and access | IAM | Microsoft Entra ID, Azure RBAC | Cloud IAM |
| Monitoring | CloudWatch | Azure Monitor | Cloud Monitoring |
| Data warehouse | Redshift | Azure Synapse Analytics | BigQuery |

## Quick revision

- A region contains multiple availability zones with independent power, cooling and networking.
- Vertical scaling adds power to one machine; horizontal scaling adds more machines.
- Elasticity = automatic scaling out and in with demand.
- Load balancers use round robin, weighted round robin, least connections or IP hash, plus health checks.
- Object storage (S3, Blob, Cloud Storage), block storage (EBS, Managed Disks, Persistent Disk), file storage (EFS, Azure Files, Filestore).
- Shared responsibility: provider secures the cloud itself; customer secures data, access and configuration in it.
- Least privilege, MFA, encryption and logging are core cloud security practices.
- EC2 ↔ Azure VMs ↔ Compute Engine; S3 ↔ Blob Storage ↔ Cloud Storage; Lambda ↔ Azure Functions ↔ Cloud Run functions.

## Important exam questions

1. Explain regions and availability zones. How do they help build highly available applications?
2. Differentiate between scalability and elasticity. Compare vertical and horizontal scaling.
3. What is load balancing? Explain any three load-balancing algorithms.
4. Compare object, block and file storage with examples from any cloud provider.
5. Explain the shared responsibility model for IaaS, PaaS and SaaS.
6. Discuss the major security threats in cloud computing and how to reduce them.
7. Draw and explain a three-tier web application architecture in the cloud.
8. Compare the core compute, storage and database services of AWS, Azure and Google Cloud.
