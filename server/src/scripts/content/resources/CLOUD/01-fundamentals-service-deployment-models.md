---
title: Cloud Computing Unit 1: Fundamentals, Service Models and Deployment Models
type: notes
description: The NIST definition and five essential characteristics, benefits and challenges, IaaS, PaaS, SaaS and serverless, deployment models and the NIST cloud actors.
---
Cloud computing means using computing resources such as servers, storage, databases and software **over the internet, on demand**, instead of buying and running your own hardware. This unit covers the standard definition, the five essential characteristics, the benefits and challenges of the cloud, the three **service models** (IaaS, PaaS, SaaS) and the four **deployment models** (public, private, community, hybrid).

## What is cloud computing?

The US National Institute of Standards and Technology (**NIST**) defines cloud computing as a model for enabling convenient, on-demand network access to a **shared pool of configurable computing resources** (networks, servers, storage, applications and services) that can be **rapidly provisioned and released** with minimal management effort or service provider interaction.

The NIST model has **5 essential characteristics, 3 service models and 4 deployment models**. This "5-3-4" structure is a favourite exam question.

### How we got here

Cloud computing grew out of several older ideas:
- **Mainframe time-sharing**: many users shared one large computer through terminals.
- **Cluster and grid computing**: many computers worked together on large tasks.
- **Utility computing**: paying for computing like electricity, based on use.
- **Virtualization**: running many virtual machines on one physical server, which made resource pooling practical.

## Five essential characteristics (NIST)

| Characteristic | Meaning | Example |
|---|---|---|
| On-demand self-service | Users get resources themselves, without asking a human at the provider | Launching a virtual machine from a web console in minutes |
| Broad network access | Services are reachable over the network from many kinds of devices | Opening the same cloud drive from a phone, laptop or tablet |
| Resource pooling | The provider's resources serve many customers (multi-tenancy), assigned dynamically; the customer usually does not know the exact physical location | Many companies' VMs running on the same data centre hardware |
| Rapid elasticity | Resources can scale out and in quickly, often automatically; to the user they seem unlimited | Adding servers during an online sale and removing them after |
| Measured service | Usage is metered, monitored and reported, so you pay for what you use | Billing per hour of compute or per GB of storage |

## Benefits and challenges

### Benefits

- **CapEx to OpEx**: no big upfront hardware purchase (capital expenditure); you pay as you go (operational expenditure).
- **Scalability and elasticity**: grow or shrink capacity with demand.
- **Speed and agility**: new resources in minutes instead of weeks.
- **Global reach**: deploy applications in regions around the world.
- **Reliability**: built-in redundancy, backups and disaster recovery options.
- **Less maintenance**: the provider manages hardware, power, cooling and physical security.

### Challenges

- **Security and privacy**: data is stored on someone else's infrastructure.
- **Vendor lock-in**: moving from one provider to another can be hard because services differ.
- **Network dependence**: no internet connection means no access; latency can matter.
- **Compliance and data location**: some laws require data to stay in a particular country.
- **Cost management**: resources left running by mistake keep adding to the bill.
- **Less control** over the underlying infrastructure.

### Cloud vs traditional on-premises IT

| | On-premises | Cloud |
|---|---|---|
| Hardware | Bought and owned by the company | Owned by the provider |
| Cost model | Large upfront cost (CapEx) | Pay per use (OpEx) |
| Scaling | Slow: buy and install new servers | Fast: provision in minutes |
| Maintenance | Company's own IT team | Mostly the provider |
| Capacity planning | Must plan for peak load in advance | Scale with actual demand |

## Service models

Service models describe **how much the provider manages** and how much is left to you.

### Infrastructure as a Service (IaaS)

The provider gives virtual machines, storage and networks. You manage the operating system, runtime, middleware, applications and data.
- **Examples**: Amazon EC2, Azure Virtual Machines, Google Compute Engine.
- **Use when**: you need full control, for example to run custom software or migrate existing servers ("lift and shift").

### Platform as a Service (PaaS)

The provider also manages the OS and runtime. You only deploy your code and manage your data and application settings.
- **Examples**: AWS Elastic Beanstalk, Azure App Service, Google App Engine, Heroku.
- **Use when**: developers want to focus on code, not servers.

### Software as a Service (SaaS)

A complete application delivered over the internet, usually through a browser. You only use it and manage your own data and user settings.
- **Examples**: Gmail, Google Workspace, Microsoft 365, Salesforce, Zoom.
- **Use when**: you need a ready-made application.

### Who manages what?

| Layer | On-premises | IaaS | PaaS | SaaS |
|---|---|---|---|---|
| Applications | You | You | You | Provider |
| Data | You | You | You | You |
| Runtime and middleware | You | You | Provider | Provider |
| Operating system | You | You | Provider | Provider |
| Virtualization | You | Provider | Provider | Provider |
| Servers, storage, networking | You | Provider | Provider | Provider |

(In SaaS you still own your data and control who can access it.)

**Analogy**: on-premises is like owning a car, IaaS is like renting a car (you drive and refuel), PaaS is like hiring a car with a driver (you only choose the destination), and SaaS is like taking a bus (you just buy a ticket and ride).

### Other "as a Service" models

- **Function as a Service (FaaS) / serverless**: you upload small functions that run in response to events, and pay only while they run. The provider handles all servers and scaling. Examples: AWS Lambda, Azure Functions, Google Cloud Run functions (formerly Cloud Functions).
- **Containers as a Service (CaaS)**: managed container platforms such as Amazon ECS, Amazon EKS, Azure Kubernetes Service and Google Kubernetes Engine.
- **Database as a Service (DBaaS)**: managed databases such as Amazon RDS, Azure SQL Database and Cloud SQL.

"Serverless" does not mean there are no servers; it means you do not see or manage them.

## Deployment models

Deployment models describe **who owns and uses** the cloud infrastructure.

| Model | Used by | Advantages | Disadvantages | Example |
|---|---|---|---|---|
| Public cloud | Anyone, over the internet; owned by a provider | No upfront cost, huge scale, pay per use | Less control, shared infrastructure | AWS, Microsoft Azure, Google Cloud |
| Private cloud | One organisation only; on-premises or hosted | More control, security and customisation | Costly; the organisation must run it | A bank's own cloud built with OpenStack or VMware |
| Community cloud | Several organisations with shared concerns (security, compliance) | Costs and control shared among members | Limited to the community; shared governance | A cloud shared by government departments or hospitals |
| Hybrid cloud | Combination of two or more of the above, connected | Keep sensitive data private, use public cloud for extra capacity | More complex to manage and secure | Patient records in a private cloud, website in a public cloud |

- **Cloud bursting**: an application normally runs in the private cloud and "bursts" into the public cloud when demand spikes. This is a common hybrid use case.
- **Multi-cloud**: using services from more than one public provider, for example to avoid lock-in or use each provider's strengths.

## NIST cloud actors

The NIST cloud computing reference architecture names five actors:

1. **Cloud consumer**: the person or organisation that uses cloud services.
2. **Cloud provider**: makes the services available.
3. **Cloud auditor**: independently checks security, privacy and performance.
4. **Cloud broker**: manages the use, performance and delivery of services and negotiates between consumers and providers.
5. **Cloud carrier**: provides the network connectivity between consumers and providers.

## Worked example: choosing a service model

A college team builds a placement portal in Node.js.

- **Option 1, IaaS**: launch a VM on EC2, install Linux updates, Node.js and a database, configure the firewall, and patch everything yourself. Full control, most work.
- **Option 2, PaaS**: push the code to Azure App Service or Elastic Beanstalk and use a managed database. The platform handles the OS, runtime and scaling. Less control, much less work.
- **Option 3, SaaS**: if a ready-made placement or form tool already meets the need, simply subscribe to it.

For a small team with no system administrator, **PaaS** is usually the best balance.

## Quick revision

- NIST model: 5 essential characteristics, 3 service models, 4 deployment models.
- Characteristics: on-demand self-service, broad network access, resource pooling, rapid elasticity, measured service.
- IaaS gives infrastructure (EC2), PaaS gives a platform (App Engine), SaaS gives finished software (Gmail).
- The higher the service model, the less you manage; you always own your data.
- Serverless (FaaS) runs functions on events and bills only while code runs.
- Deployment models: public, private, community, hybrid; cloud bursting is a hybrid pattern.
- NIST actors: consumer, provider, auditor, broker, carrier.

## Important exam questions

1. Define cloud computing according to NIST. Explain its five essential characteristics.
2. Explain IaaS, PaaS and SaaS with examples and a diagram of who manages each layer.
3. Compare public, private, community and hybrid clouds.
4. What are the benefits and challenges of cloud computing?
5. Differentiate between cloud computing and traditional on-premises computing.
6. What is serverless computing? How is it different from PaaS?
7. Explain the NIST cloud reference architecture and its five actors.
8. What is cloud bursting? Explain with an example.
