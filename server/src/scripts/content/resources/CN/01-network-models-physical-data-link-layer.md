---
title: CN Unit 1: Network Models, Physical Layer and Data Link Layer
type: notes
description: Network basics and topologies, the OSI and TCP/IP models, transmission media and channel capacity, framing, error detection with CRC, flow control and MAC protocols.
---
A **computer network** is a set of devices (nodes) connected by communication links so they can share data and resources. This unit introduces the basic ideas and the layered models used to design networks, then studies the two lowest layers: the physical layer, which moves bits, and the data link layer, which moves frames between neighbouring nodes.

## Network basics

The five components of data communication are the **message**, **sender**, **receiver**, **transmission medium** and **protocol** (the set of rules both sides follow).

**Data flow** can be:

- **Simplex**: one direction only (keyboard to computer).
- **Half-duplex**: both directions, but one at a time (walkie-talkie).
- **Full-duplex**: both directions at the same time (telephone call).

### Topologies

| Topology | Description | Main point |
|---|---|---|
| Bus | All devices share one backbone cable | Cheap, but a cable fault stops the whole network |
| Star | Every device connects to a central hub or switch | Easy to manage; the hub is a single point of failure |
| Ring | Each device connects to two neighbours in a loop | One broken link can disrupt the ring |
| Mesh | Every device has a dedicated link to every other | Very reliable but expensive |
| Hybrid | A mix of the above | Used in large networks |

A full mesh of n devices needs **n(n - 1) / 2** links; for 6 devices that is 6 × 5 / 2 = 15 links.

By size, networks are **PAN** (personal area), **LAN** (a building or campus), **MAN** (a city) and **WAN** (a country or the world).

## The OSI reference model

The **OSI model** (Open Systems Interconnection, by ISO) divides networking into seven layers. Each layer offers services to the layer above it.

| No. | Layer | Main responsibilities | Data unit | Example devices or protocols |
|---|---|---|---|---|
| 7 | Application | Services for the user: web, email, file transfer | Message | HTTP, FTP, SMTP |
| 6 | Presentation | Translation, encryption, compression | Message | JPEG, MPEG, ASCII translation |
| 5 | Session | Dialog control, synchronisation with checkpoints | Message | RPC |
| 4 | Transport | Process-to-process delivery, ports, segmentation, flow and error control | Segment | TCP, UDP |
| 3 | Network | Logical (IP) addressing and routing from source to destination | Packet | IP, router |
| 2 | Data link | Framing, physical (MAC) addressing, error and flow control, access control | Frame | Ethernet, switch, bridge |
| 1 | Physical | Sending raw bits as signals over the medium | Bit | Cables, hub, repeater |

A common memory aid from layer 1 to 7 is "**P**lease **D**o **N**ot **T**hrow **S**ausage **P**izza **A**way".

## The TCP/IP model

The TCP/IP protocol suite is what the Internet actually uses. It is usually described with five layers (Forouzan) or four layers.

| OSI layers | TCP/IP layer | Examples |
|---|---|---|
| Application, Presentation, Session | Application | HTTP, DNS, SMTP, FTP |
| Transport | Transport | TCP, UDP |
| Network | Network (Internet) | IP, ICMP, ARP |
| Data link, Physical | Network access (link) | Ethernet, Wi-Fi |

| OSI | TCP/IP |
|---|---|
| A reference model designed before the protocols | Built around protocols that already existed |
| 7 layers | 4 or 5 layers |
| Clear separation of services, interfaces and protocols | Less clear separation |
| Network layer supports connectionless and connection-oriented service; transport is connection-oriented only | Network layer (IP) is connectionless only; transport offers both TCP and UDP |

Four levels of addresses are used: **physical (MAC)** addresses of 48 bits, **logical (IP)** addresses, **port** numbers that identify processes, and **application-specific** addresses such as email addresses and URLs.

## Physical layer

### Transmission media

- **Guided (wired)**: **twisted pair** (UTP and STP, used in Ethernet LANs), **coaxial cable** (cable TV) and **optical fibre** (light signals; very high bandwidth, immune to electromagnetic interference).
- **Unguided (wireless)**: **radio waves** (omnidirectional, AM/FM, Wi-Fi), **microwaves** (line-of-sight, unidirectional, satellite and cellular links) and **infrared** (short range, remote controls).

### Switching

- **Circuit switching**: a dedicated path is reserved for the whole call (classic telephone network).
- **Packet switching**: data is split into packets that share links. In the **datagram** approach every packet is routed independently; in the **virtual-circuit** approach a path is set up first and all packets follow it.
- **Message switching**: the whole message is stored and forwarded at each node.

### Channel capacity

```text
Nyquist (noiseless channel):  Bit rate = 2 × B × log₂ L
Shannon (noisy channel):      C = B × log₂ (1 + SNR)

B = bandwidth in Hz, L = number of signal levels, SNR = signal-to-noise ratio (not in dB)
```

**Examples:**

- A noiseless channel with B = 3000 Hz and L = 2 levels: 2 × 3000 × log₂ 2 = **6000 bps**.
- A channel with B = 1 MHz and SNR = 63: C = 10⁶ × log₂ 64 = 10⁶ × 6 = **6 Mbps**.

## Data link layer

The data link layer has two sublayers: **LLC** (logical link control: flow and error control) and **MAC** (media access control: who may use a shared medium).

### Framing

The stream of bits is divided into **frames**. Frame boundaries are marked by:

- **Character (byte) count**: a header field gives the frame length.
- **Byte stuffing**: a flag byte marks each end, and an escape byte is inserted before any flag or escape byte inside the data.
- **Bit stuffing**: the flag is 01111110; inside the data, a 0 is inserted after every five consecutive 1s so the flag pattern never appears.

**Bit stuffing example:** data 011111110 (seven 1s) is sent as 0111110110: a 0 is stuffed after the first five 1s. The receiver removes any 0 that follows five 1s.

### Error detection and correction

- **Parity check**: one extra bit makes the number of 1s even (or odd). It detects all single-bit errors but not two-bit errors.
- **Checksum**: data is added as 16-bit words using ones' complement arithmetic, and the complement of the sum is sent; used by IP, TCP and UDP.
- **CRC (cyclic redundancy check)**: the data is divided by a generator polynomial using modulo-2 (XOR) division, and the remainder is appended.

**CRC example:** data = 100100, generator = 1101 (x³ + x² + 1). The generator has 4 bits, so append 3 zeros: 100100000.

```text
             1 1 1 1 0 1     <- quotient
      ___________________
1101 | 1 0 0 1 0 0 0 0 0
       1 1 0 1
       -------
         1 0 0 0
         1 1 0 1
         -------
           1 0 1 0
           1 1 0 1
           -------
             1 1 1 0
             1 1 0 1
             -------
               0 1 1 0
               0 0 0 0
               -------
                 1 1 0 0
                 1 1 0 1
                 -------
                   0 0 1     <- remainder (CRC)
```

The transmitted codeword is **100100001**. The receiver divides it by 1101; a remainder of zero means no error was detected.

**Hamming distance:** if the minimum distance between valid codewords is d_min, the code detects up to d_min - 1 errors and corrects up to ⌊(d_min - 1) / 2⌋ errors. A **Hamming code** for m data bits needs r check bits such that 2^r ≥ m + r + 1; for m = 7, r = 4.

### Flow and error control

- **Stop-and-wait ARQ**: send one frame and wait for its acknowledgement; retransmit on timeout. Sequence numbers 0 and 1 are enough. Efficiency = 1 / (1 + 2a), where a = propagation time / transmission time. If transmission takes 1 ms and propagation 2 ms, a = 2 and efficiency = 1 / 5 = 20%.
- **Go-Back-N ARQ**: the sender can send up to N frames before an ACK; after a lost frame, it resends that frame and all frames after it. With m-bit sequence numbers, the sender window is at most 2^m - 1.
- **Selective Repeat ARQ**: only the damaged or lost frames are resent, and the receiver buffers out-of-order frames. Both windows are at most 2^(m-1).

### Multiple access protocols

| Protocol | Idea | Notes |
|---|---|---|
| Pure ALOHA | Send whenever there is data; resend after a random wait on collision | Maximum throughput 18.4% (1/2e) |
| Slotted ALOHA | Send only at the start of a time slot | Maximum throughput 36.8% (1/e) |
| CSMA | Listen before sending (carrier sense) | Collisions still possible due to propagation delay |
| CSMA/CD | Listen, and stop as soon as a collision is detected, then back off | Classic Ethernet (IEEE 802.3); a frame must last at least twice the propagation delay |
| CSMA/CA | Avoid collisions using waiting times (IFS), random backoff and acknowledgements | Wireless LANs (IEEE 802.11) |

Controlled-access methods include **polling** and **token passing**.

### Devices by layer

**Hubs** and **repeaters** work at layer 1 and simply regenerate bits. **Bridges** and **switches** work at layer 2 and forward frames using MAC addresses; each switch port is a separate collision domain. **Routers** work at layer 3 and forward packets using IP addresses. A **gateway** connects networks that use different protocols.

## Quick revision

- Full-duplex sends both ways at once; half-duplex one way at a time.
- A full mesh of n devices needs n(n - 1) / 2 links.
- OSI layers from 1 to 7: physical, data link, network, transport, session, presentation, application.
- Shannon capacity C = B × log₂ (1 + SNR).
- Bit stuffing inserts a 0 after five consecutive 1s.
- For CRC with an r-degree generator, append r zeros and divide using XOR.
- Pure ALOHA peaks at 18.4% throughput, slotted ALOHA at 36.8%.

## Important exam questions

1. Explain the functions of each layer of the OSI model.
2. Compare the OSI and TCP/IP models.
3. Explain the different network topologies with their advantages and disadvantages.
4. Compare guided and unguided transmission media.
5. Find the CRC for the data 1101011111 using the generator 10011.
6. Explain Go-Back-N and Selective Repeat ARQ with diagrams.
7. Explain CSMA/CD. Why is it not used in wireless LANs?
8. Compare pure ALOHA and slotted ALOHA.
