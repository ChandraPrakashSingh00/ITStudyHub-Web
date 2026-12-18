---
title: Computer Networks model question paper (practice)
type: paper
description: Practice paper in the usual semester exam pattern, with answer hints for Section A.
---
> Practice paper written by ITStudyHub in the usual semester exam pattern. It is not an official university paper.

**Time:** 3 hours · **Maximum marks:** 70

## Section A (10 × 2 = 20 marks)

Attempt all questions.

1. Differentiate between half-duplex and full-duplex transmission.
2. How many links are needed to connect 8 devices in a full mesh topology?
3. Name the layers of the TCP/IP model.
4. What is bit stuffing?
5. State the maximum throughput of pure ALOHA and slotted ALOHA.
6. Find the class and default subnet mask of the IP address 172.20.15.4.
7. How many usable host addresses does a /28 network have?
8. What is the purpose of ARP?
9. Why is UDP preferred over TCP for DNS queries and live video?
10. Differentiate between symmetric and asymmetric key cryptography.

## Section B (4 × 5 = 20 marks)

Attempt any four questions.

1. Compare the OSI and TCP/IP reference models with a diagram.
2. Find the CRC for the data 1101011111 using the generator polynomial x⁴ + x + 1 (10011). Show the transmitted frame.
3. Explain Go-Back-N and Selective Repeat ARQ. What is the maximum window size for each with 3-bit sequence numbers?
4. Explain CSMA/CD with a flow chart. Why is a minimum frame size needed?
5. Compare distance vector and link state routing. Explain the count-to-infinity problem.
6. Explain the TCP three-way handshake and connection termination with diagrams.

## Section C (3 × 10 = 30 marks)

Attempt any three questions.

1. (a) An organisation has the block 200.10.20.0/24 and needs 8 equal subnets. Find the subnet mask, the number of usable hosts per subnet, and the network address, broadcast address and host range of the first two and the last subnet. (6)

   (b) Draw and explain the IPv4 header format. (4)
2. (a) Using VLSM, allocate addresses from 192.168.5.0/24 to four LANs that need 120, 60, 25 and 10 hosts. Give the network address, prefix, host range and broadcast address of each. (6)

   (b) Compare IPv4 and IPv6. (4)
3. (a) Explain TCP congestion control (slow start, congestion avoidance, fast retransmit and fast recovery) with a graph of cwnd against time. (6)

   (b) Compare the TCP and UDP headers. (4)
4. (a) Explain DNS: the name hierarchy, recursive and iterative resolution, and common resource records. (5)

   (b) Explain the working of email using SMTP, POP3 and IMAP. (5)
5. (a) Explain the RSA algorithm. Given p = 5, q = 11 and e = 3, find d, then encrypt M = 9 and decrypt the result. (6)

   (b) What is a firewall? Explain packet-filter and proxy firewalls. (4)

## Answer hints for Section A

1. Half-duplex allows communication in both directions but only one direction at a time (walkie-talkie); full-duplex allows both directions simultaneously (telephone).
2. n(n - 1) / 2 = 8 × 7 / 2 = 28 links.
3. Application, transport, network (internet) and network access (link). The five-layer version splits the last into data link and physical.
4. Inserting a 0 after every five consecutive 1s in the data so the flag pattern 01111110 never appears inside a frame; the receiver removes it.
5. Pure ALOHA: 18.4% (1/2e). Slotted ALOHA: 36.8% (1/e).
6. The first octet is 172, which lies in 128 to 191, so it is class B with default mask 255.255.0.0 (/16).
7. 2^(32 - 28) - 2 = 16 - 2 = 14 usable hosts.
8. ARP finds the MAC (physical) address of a host on the local network when its IP address is known.
9. UDP has no connection setup and no retransmission delay, so small queries and real-time media are faster; a late video packet is useless anyway.
10. Symmetric cryptography uses one shared secret key for encryption and decryption (AES); asymmetric uses a public and private key pair (RSA).
