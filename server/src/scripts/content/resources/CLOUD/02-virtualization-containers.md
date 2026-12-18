---
title: Cloud Computing Unit 2: Virtualization, Hypervisors and Containers
type: notes
description: Virtualization concepts and types, full, para and hardware-assisted virtualization, type 1 and type 2 hypervisors, containers vs VMs, Docker basics and a first look at Kubernetes.
---
Virtualization is the technology that makes cloud computing possible: it lets one physical machine behave like many separate machines. This unit explains virtualization and its types, how **hypervisors** work, the difference between **virtual machines and containers**, and the Docker basics every cloud student should know.

## What is virtualization?

**Virtualization** creates a software-based (virtual) version of a resource such as a server, storage device, network or operating system. A **virtual machine (VM)** is a software computer with its own virtual CPU, memory, disk and network card, running its own operating system.

- **Host**: the physical machine (and, for type 2 hypervisors, its operating system).
- **Guest**: the virtual machine and the operating system inside it.
- **Hypervisor** or **Virtual Machine Monitor (VMM)**: the software layer that creates and runs VMs and shares the physical hardware between them.

### Why virtualize?

- **Server consolidation**: many lightly used servers become VMs on fewer physical machines, saving hardware, power and space.
- **Better utilisation**: physical servers that would sit mostly idle are kept busier.
- **Isolation**: a crash or attack in one VM does not directly affect the others.
- **Fast provisioning**: create a new VM from a template in minutes.
- **Snapshots and cloning**: save a VM's state and roll back if something breaks.
- **Live migration**: move a running VM to another host with almost no downtime, for maintenance or load balancing.
- **Run different operating systems** on the same hardware, for example Linux and Windows side by side.

### Worked example: server consolidation

A company has 12 old physical servers. Each uses on average 15% of the CPU of a modern host. Total load = 12 × 15% = 180% of one host. If each new host should run at no more than 70% to leave room for peaks:

`hosts needed = 180 / 70 ≈ 2.57`, rounded up to **3 hosts** instead of 12.

## Types of virtualization

| Type | What is virtualized | Example |
|---|---|---|
| Server (hardware) virtualization | A physical server is split into many VMs | VMware ESXi, Hyper-V, KVM |
| Storage virtualization | Many physical disks appear as one storage pool | SAN, cloud block storage |
| Network virtualization | Virtual networks, switches and firewalls in software | VLANs, software-defined networking (SDN), cloud VPCs |
| Desktop virtualization (VDI) | Users' desktops run on central servers | Accessing a work desktop from any device |
| Application virtualization | An app runs in an isolated environment without full installation | Streamed or sandboxed applications |
| OS-level virtualization | Many isolated user spaces share one OS kernel | Containers (Docker) |

## Approaches to server virtualization

The x86 CPU has privilege levels. The guest OS expects to run in the most privileged mode, but the hypervisor must stay in control. There are three ways to handle this:

1. **Full virtualization**: the guest OS runs **unmodified** and does not know it is virtualized. Sensitive instructions are trapped or translated by the hypervisor (for example by **binary translation**). Good compatibility, some overhead.
2. **Para-virtualization**: the guest OS is **modified** to know it is virtualized and calls the hypervisor directly through **hypercalls**. Lower overhead, but needs a modified OS. Xen made this approach well known.
3. **Hardware-assisted virtualization**: CPU extensions such as **Intel VT-x** and **AMD-V** let the processor handle virtualization directly, so unmodified guests run efficiently. Most modern hypervisors use this.

| | Full virtualization | Para-virtualization | Hardware-assisted |
|---|---|---|---|
| Guest OS modified? | No | Yes | No |
| Technique | Trap and emulate, binary translation | Hypercalls to the hypervisor | CPU virtualization extensions |
| Performance | Moderate | Good | Good |

## Hypervisors: type 1 and type 2

### Type 1 (bare-metal) hypervisor

Runs **directly on the hardware**, with no host OS underneath. VMs sit on top of the hypervisor.
- Examples: **VMware ESXi**, **Microsoft Hyper-V**, **Xen**, **KVM** (built into the Linux kernel).
- Used in data centres and by cloud providers.

### Type 2 (hosted) hypervisor

Runs **as an application on a normal host operating system** such as Windows, macOS or Linux.
- Examples: **Oracle VirtualBox**, **VMware Workstation**, **Parallels Desktop**.
- Used by students and developers for testing and learning.

```text
   Type 1 (bare-metal)            Type 2 (hosted)
 +------+------+------+       +------+------+
 | VM 1 | VM 2 | VM 3 |       | VM 1 | VM 2 |  other apps
 +------+------+------+       +------+------+------------+
 |     Hypervisor     |       |  Hypervisor (an app)     |
 +--------------------+       +--------------------------+
 |      Hardware      |       |   Host operating system  |
 +--------------------+       +--------------------------+
                              |         Hardware         |
                              +--------------------------+
```

| | Type 1 | Type 2 |
|---|---|---|
| Runs on | Hardware directly | A host operating system |
| Performance | Higher (no host OS layer) | Lower (extra layer) |
| Security and isolation | Stronger, smaller attack surface | Depends on the host OS |
| Typical use | Servers, data centres, cloud | Desktops, labs, testing |
| Examples | ESXi, Hyper-V, Xen, KVM | VirtualBox, VMware Workstation |

## Containers

A **container** packages an application with its libraries and dependencies, and runs it as an **isolated process on the host OS kernel**. Unlike a VM, a container has **no separate guest OS**. On Linux, isolation comes from kernel features:

- **Namespaces**: give each container its own view of processes, network, file system mounts and users.
- **Control groups (cgroups)**: limit how much CPU, memory and I/O a container can use.

Because containers share the host kernel, they start in seconds or less and use much less memory than VMs. "It works on my machine" problems are reduced, since the same image runs the same way everywhere.

### Containers vs virtual machines

| | Virtual machine | Container |
|---|---|---|
| Virtualizes | Hardware | Operating system |
| Guest OS | Full OS in each VM | None; shares the host kernel |
| Size | Gigabytes | Usually megabytes |
| Start-up time | Minutes | Seconds or less |
| Isolation | Strong (separate kernels) | Weaker (shared kernel) |
| Density | Fewer per host | Many more per host |
| Best for | Different OSs, strong isolation, legacy apps | Microservices, CI/CD, portable apps |

VMs and containers are often used **together**: cloud providers commonly run containers inside VMs.

## Docker basics

**Docker** is the most widely used tool for building and running containers.

- **Image**: a read-only template with the app and everything it needs, built in **layers**.
- **Container**: a running instance of an image. Many containers can run from one image.
- **Dockerfile**: a text file of instructions to build an image.
- **Registry**: a store of images, such as Docker Hub or a cloud registry (Amazon ECR, Azure Container Registry, Google Artifact Registry).
- **Docker architecture**: the **Docker client** (the `docker` command) sends requests to the **Docker daemon** (`dockerd`), which builds images and runs containers.

### Example Dockerfile for a Python web app

```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 5000
CMD ["python", "app.py"]
```

Each instruction creates a layer. Copying `requirements.txt` and installing packages before copying the rest of the code lets Docker **reuse cached layers** when only the code changes.

### Common Docker commands

```bash
docker pull nginx                          # download an image from a registry
docker build -t myapp:1.0 .                # build an image from the Dockerfile in this folder
docker run -d -p 8080:5000 --name web myapp:1.0   # run in background; host port 8080 -> container port 5000
docker ps                                  # list running containers (add -a for all)
docker images                              # list local images
docker logs web                            # show a container's output
docker exec -it web sh                     # open a shell inside the running container
docker stop web                            # stop the container
docker rm web                              # remove the stopped container
```

If no tag is given (as in `docker pull nginx`), Docker uses the tag named `latest`. Data written inside a container is lost when it is removed, so use **volumes** for data that must persist. **Docker Compose** defines multi-container apps (for example web app + database) in a YAML file and starts them with `docker compose up`.

## Container orchestration: Kubernetes

Running hundreds of containers across many machines needs an **orchestrator**. **Kubernetes (K8s)** is the standard open-source choice. It schedules containers on machines, restarts failed ones, scales them up and down, and balances traffic.

- **Cluster**: a control plane plus worker **nodes**.
- **Pod**: the smallest deployable unit; one or more containers that share network and storage.
- **Deployment**: keeps a desired number of pod replicas running and handles rolling updates.
- **Service**: a stable network address that load-balances across pods.

Managed Kubernetes services: **Amazon EKS**, **Azure Kubernetes Service (AKS)** and **Google Kubernetes Engine (GKE)**.

## Quick revision

- Virtualization creates virtual versions of hardware; the hypervisor (VMM) runs and isolates VMs.
- Benefits: consolidation, utilisation, isolation, snapshots, live migration.
- Full virtualization runs unmodified guests; para-virtualization modifies the guest and uses hypercalls; hardware-assisted uses Intel VT-x or AMD-V.
- Type 1 hypervisors run on bare metal (ESXi, Hyper-V, Xen, KVM); type 2 run on a host OS (VirtualBox, VMware Workstation).
- Containers share the host kernel and use namespaces and cgroups for isolation.
- VMs virtualize hardware; containers virtualize the OS and are lighter and faster to start.
- Docker: Dockerfile builds an image; an image runs as a container; images live in registries.
- Kubernetes orchestrates containers using pods, deployments and services.

## Important exam questions

1. What is virtualization? Explain its benefits in cloud computing.
2. Explain the different types of virtualization with examples.
3. Differentiate between full virtualization, para-virtualization and hardware-assisted virtualization.
4. Compare type 1 and type 2 hypervisors with a neat diagram and examples.
5. Compare virtual machines and containers.
6. Explain Docker architecture: client, daemon, images, containers and registries.
7. Write a Dockerfile for a simple web application and explain each instruction.
8. What is container orchestration? Explain pods, deployments and services in Kubernetes.
