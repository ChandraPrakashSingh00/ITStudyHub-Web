---
title: Cloud Computing model question paper (practice)
type: paper
description: Practice paper in the usual semester exam pattern, with answer hints for Section A.
---
> Practice paper written by ITStudyHub in the usual semester exam pattern. It is not an official university paper.

**Time:** 3 hours · **Maximum marks:** 70

## Section A (10 × 2 = 20 marks)

Attempt **all** questions. Each question carries 2 marks.

1. Define cloud computing as per NIST.
2. What is rapid elasticity?
3. Differentiate between IaaS and PaaS with one example each.
4. What is a hybrid cloud?
5. What is a hypervisor? Name its two types.
6. Give any two differences between a container and a virtual machine.
7. What is a Dockerfile?
8. What is an availability zone?
9. Differentiate between vertical scaling and horizontal scaling.
10. What is the shared responsibility model?

## Section B (4 × 5 = 20 marks)

Attempt **any four** questions. Each question carries 5 marks.

1. Explain the five essential characteristics of cloud computing with examples.
2. Compare public, private, community and hybrid clouds.
3. Differentiate between full virtualization, para-virtualization and hardware-assisted virtualization.
4. Explain the Docker architecture: client, daemon, images, containers and registries.
5. What is load balancing? Explain any three load-balancing algorithms with examples.
6. Compare object storage, block storage and file storage, giving one cloud service for each.

## Section C (3 × 10 = 30 marks)

Attempt **any three** questions. Each question carries 10 marks.

1. (a) Explain IaaS, PaaS and SaaS. Show in a table which layers are managed by the provider and which by the customer in each model. **(6)**

   (b) What is serverless computing (Function as a Service)? Give its advantages and limitations. **(4)**

2. (a) Compare type 1 and type 2 hypervisors with a neat diagram and examples. **(5)**

   (b) A company runs 20 physical servers. Each uses, on average, 12% of the CPU capacity of a new virtualization host. If no new host may run above 75% utilisation, how many hosts are needed after consolidation? List three other benefits of server consolidation. **(5)**

3. (a) Differentiate between scalability and elasticity. Explain how auto scaling works. **(5)**

   (b) Each web server can handle 400 requests per second and should not run above 80% of that capacity. The peak load is 6,000 requests per second and the night load is 900 requests per second. How many servers are needed at peak and at night? Also calculate the maximum downtime allowed in a 30-day month for 99.95% availability. **(5)**

4. (a) Explain the shared responsibility model for IaaS, PaaS and SaaS with a table. **(5)**

   (b) Discuss the major security threats in cloud computing and the best practices used to reduce them. **(5)**

5. (a) Draw and explain a three-tier web application architecture deployed across two availability zones. **(5)**

   (b) Give the equivalent AWS, Microsoft Azure and Google Cloud services for: virtual machines, object storage, serverless functions, managed Kubernetes and managed relational databases. **(5)**

## Answer hints for Section A

1. A model for convenient, on-demand network access to a shared pool of configurable computing resources that can be rapidly provisioned and released with minimal management effort or provider interaction.
2. The ability to add and remove resources quickly, often automatically, as demand changes, so capacity appears unlimited to the user.
3. IaaS gives virtual machines, storage and networks and the user manages the OS upwards (Amazon EC2); PaaS also manages the OS and runtime so the user only deploys code (Google App Engine).
4. A combination of a private (or community) cloud and a public cloud connected together, e.g. sensitive data in the private cloud and extra capacity from the public cloud (cloud bursting).
5. Software that creates and runs virtual machines and shares the hardware among them; type 1 is bare-metal (VMware ESXi, Hyper-V), type 2 is hosted (VirtualBox).
6. A VM has its own guest OS, is usually gigabytes in size and takes minutes to boot; a container shares the host kernel, is usually megabytes and starts in seconds.
7. A text file of instructions (FROM, WORKDIR, COPY, RUN, CMD) that `docker build` uses to create an image layer by layer.
8. One or more data centres inside a region with independent power, cooling and networking, used to keep applications running if one location fails.
9. Vertical scaling makes one machine bigger (more CPU or RAM); horizontal scaling adds more machines and spreads the load across them.
10. The provider secures the cloud itself (data centres, hardware, virtualization), while the customer secures what they put in it (data, access, configuration); the split depends on IaaS, PaaS or SaaS.
