---
title: CN Unit 2: Network Layer, IP Addressing, Subnetting and Routing
type: notes
description: Network layer services, IPv4 classful and classless addressing, subnetting and VLSM with worked examples, the IPv4 header and fragmentation, IPv6, ARP, ICMP, DHCP, NAT and routing.
---
The network layer delivers packets from the source host to the destination host, possibly across many networks. This unit covers IP addressing and subnetting, which carry the most numerical marks in Computer Networks exams, along with the IP header, IPv6, helper protocols and routing algorithms.

## Network layer services

- **Logical addressing**: every host gets a globally unique IP address.
- **Routing**: choosing the path a packet takes, done by routing protocols that build routing tables.
- **Forwarding**: moving a packet from a router's input port to the right output port using the forwarding table.
- **Packetizing and fragmentation**: wrapping transport data in packets and splitting packets that are too large for a link.

IP is a **connectionless, best-effort** protocol: each datagram is routed independently, and delivery, order and duplicate protection are not guaranteed.

## IPv4 addressing

An IPv4 address is **32 bits** long, written in **dotted-decimal** notation such as 192.168.1.10. There are 2³² (about 4.3 billion) addresses in total. Every address has a **network part (prefix)** and a **host part**.

### Classful addressing

| Class | Leading bits | First octet | Default mask | Usable hosts per network |
|---|---|---|---|---|
| A | 0 | 0 to 127 | 255.0.0.0 (/8) | 2²⁴ - 2 = 16,777,214 |
| B | 10 | 128 to 191 | 255.255.0.0 (/16) | 2¹⁶ - 2 = 65,534 |
| C | 110 | 192 to 223 | 255.255.255.0 (/24) | 2⁸ - 2 = 254 |
| D | 1110 | 224 to 239 | None (multicast) | Not applicable |
| E | 1111 | 240 to 255 | None (reserved) | Not applicable |

In class A, 0.x.x.x is reserved and 127.x.x.x is used for **loopback** (127.0.0.1). Two host addresses per network cannot be given to hosts: the **network address** (all host bits 0) and the **directed broadcast address** (all host bits 1).

**Private addresses** (not routed on the Internet, used with NAT): 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16.

Classful addressing wasted many addresses (a class B block has 65,534 hosts, far too many for most organisations), so it was replaced by classless addressing.

### Classless addressing (CIDR)

In **CIDR** an address is written as a.b.c.d/n, where n is the **prefix length** (number of network bits).

```text
Block size (addresses)   = 2^(32 - n)
Usable hosts             = 2^(32 - n) - 2
Network (first) address  = IP AND mask
Broadcast (last) address = network address with all host bits set to 1
```

**Worked example:** find the network details of 192.168.10.77/26.

```text
/26 mask    = 255.255.255.192       (block size in the last octet = 256 - 192 = 64)
77 falls in the block 64 to 127
Network     = 192.168.10.64
Broadcast   = 192.168.10.127
Hosts       = 192.168.10.65 to 192.168.10.126   (2^6 - 2 = 62 hosts)
```

## Subnetting

**Subnetting** borrows host bits to divide one network into smaller subnetworks. Borrowing s bits creates 2^s subnets, and with h host bits left each subnet has 2^h - 2 usable hosts.

**Example 1:** divide 192.168.1.0/24 into 4 equal subnets. Borrow 2 bits (2² = 4), so the new prefix is /26 (mask 255.255.255.192), with 64 addresses and 62 usable hosts per subnet.

| Subnet | Network address | Usable host range | Broadcast address |
|---|---|---|---|
| 1 | 192.168.1.0/26 | 192.168.1.1 to 192.168.1.62 | 192.168.1.63 |
| 2 | 192.168.1.64/26 | 192.168.1.65 to 192.168.1.126 | 192.168.1.127 |
| 3 | 192.168.1.128/26 | 192.168.1.129 to 192.168.1.190 | 192.168.1.191 |
| 4 | 192.168.1.192/26 | 192.168.1.193 to 192.168.1.254 | 192.168.1.255 |

**Example 2:** each subnet must hold at least 50 hosts. We need 2^h - 2 ≥ 50, so h = 6 (62 hosts) and the prefix is 32 - 6 = /26.

### VLSM (variable-length subnet masking)

VLSM gives each subnet a mask that fits its size. Allocate the largest subnet first.

**Example:** from 192.168.1.0/24, create subnets for LAN A (100 hosts), LAN B (50 hosts) and LAN C (20 hosts).

```text
LAN A: 100 hosts -> 7 host bits (126 hosts) -> 192.168.1.0/25     (.0 to .127)
LAN B:  50 hosts -> 6 host bits (62 hosts)  -> 192.168.1.128/26   (.128 to .191)
LAN C:  20 hosts -> 5 host bits (30 hosts)  -> 192.168.1.192/27   (.192 to .223)
Free:  192.168.1.224/27 (.224 to .255) for future use
```

**Supernetting (route aggregation)** does the opposite: it combines several contiguous blocks into one larger prefix so that routers need fewer table entries.

## The IPv4 datagram

The IPv4 header is **20 to 60 bytes** long. Its main fields are:

- **Version** (4), **header length** (in 4-byte words), **type of service / DSCP** and **total length** (header + data, at most 65,535 bytes).
- **Identification**, **flags** (DF = do not fragment, MF = more fragments) and **fragment offset** (in units of 8 bytes), used for fragmentation.
- **Time to live (TTL)**: decreased by each router; the packet is discarded when it reaches 0, which stops packets from looping forever.
- **Protocol**: the upper-layer protocol (1 = ICMP, 6 = TCP, 17 = UDP).
- **Header checksum**, **source address**, **destination address** and **options**.

**Fragmentation example:** a datagram with a total length of 4000 bytes (20-byte header + 3980 bytes of data) must cross a link with an MTU of 1500 bytes. Each fragment can carry 1500 - 20 = 1480 data bytes (a multiple of 8).

| Fragment | Data bytes | Total length | Offset (data bytes / 8) | MF flag |
|---|---|---|---|---|
| 1 | 1480 | 1500 | 0 | 1 |
| 2 | 1480 | 1500 | 1480 / 8 = 185 | 1 |
| 3 | 1020 | 1040 | 2960 / 8 = 370 | 0 |

Fragments are reassembled only at the final destination.

## IPv6

IPv6 was designed mainly because IPv4 addresses ran out. An IPv6 address is **128 bits**, written as eight groups of four hexadecimal digits. Leading zeros in a group can be dropped, and one run of all-zero groups can be replaced by `::`.

```text
2001:0db8:0000:0000:0000:ff00:0042:8329  ->  2001:db8::ff00:42:8329
```

| IPv4 | IPv6 |
|---|---|
| 32-bit addresses | 128-bit addresses |
| Variable header of 20 to 60 bytes | Fixed 40-byte base header plus extension headers |
| Header checksum | No header checksum |
| Routers and the sender can fragment | Only the sender fragments |
| Broadcast supported | No broadcast; uses multicast and anycast |
| Manual or DHCP configuration | Also supports stateless auto-configuration |

During the transition, networks use **dual stack**, **tunnelling** and **header translation**.

## Supporting protocols

- **ARP (Address Resolution Protocol)**: finds the MAC address for a known IP address on the local network. The request is broadcast; the reply is unicast.
- **ICMP**: reports errors (destination unreachable, time exceeded) and supports queries; `ping` uses ICMP echo request and reply, and `traceroute` relies on time-exceeded messages.
- **DHCP**: automatically gives a host an IP address, subnet mask, default gateway and DNS server.
- **NAT (Network Address Translation)**: lets many hosts with private addresses share one public IP address by rewriting addresses (and ports) at the router.

## Routing

**Static routing** uses routes entered by an administrator; **dynamic routing** uses protocols that adapt to changes. Routing inside one organisation (**intra-domain**) uses RIP or OSPF; routing between autonomous systems (**inter-domain**) uses BGP, a **path-vector** protocol.

### Distance vector routing (RIP)

Each router keeps a table of the best known distance to every destination and **periodically shares it with its neighbours only**. It updates its table with the **Bellman-Ford** equation:

```text
D(x, y) = min over each neighbour v of { cost(x, v) + D(v, y) }
```

**Example:** router A has neighbours B (link cost 2) and C (link cost 5). B reports that its distance to D is 4, and C reports 2.

```text
Via B: 2 + 4 = 6
Via C: 5 + 2 = 7
A's route to D: cost 6, next hop B
```

RIP uses **hop count** as its metric, with 15 as the maximum (16 means unreachable). Distance vector routing suffers from the **count-to-infinity** problem, reduced by **split horizon** and **poison reverse**.

### Link state routing (OSPF)

Each router **floods** link-state packets describing its own links to **all** routers, so every router builds a complete map of the network and runs **Dijkstra's algorithm** to find the shortest paths. OSPF uses a configurable cost metric and divides large networks into **areas**.

| Distance vector | Link state |
|---|---|
| Shares its whole table with neighbours only | Floods information about its own links to all routers |
| Each router sees only distances | Each router knows the full topology |
| Bellman-Ford algorithm | Dijkstra's algorithm |
| Slow convergence, count-to-infinity problem | Fast convergence, but more memory and CPU |
| Example: RIP | Example: OSPF |

## Quick revision

- IPv4 addresses are 32 bits; IPv6 addresses are 128 bits.
- Class A starts with 0, class B with 10, class C with 110.
- A /n block has 2^(32 - n) addresses and 2^(32 - n) - 2 usable hosts.
- Network address = IP AND mask; broadcast address = all host bits set to 1.
- Fragment offset is measured in units of 8 bytes.
- ARP maps IP addresses to MAC addresses; DHCP assigns IP addresses automatically.
- RIP is distance vector (max 15 hops); OSPF is link state (Dijkstra).

## Important exam questions

1. Explain classful IPv4 addressing. What are its limitations, and how does CIDR solve them?
2. Find the network address, broadcast address and usable host range of 172.16.45.14/20.
3. Divide 200.10.20.0/24 into 8 equal subnets and list the network and broadcast address of each.
4. Using VLSM, allocate subnets from 192.168.5.0/24 for LANs of 120, 60, 25 and 10 hosts.
5. Draw and explain the IPv4 header format.
6. Explain fragmentation with an example. Why is the offset counted in 8-byte units?
7. Compare IPv4 and IPv6.
8. Compare distance vector and link state routing. What is the count-to-infinity problem?
