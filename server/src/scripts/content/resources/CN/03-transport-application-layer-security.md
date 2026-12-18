---
title: CN Unit 3: Transport Layer, Application Layer and Network Security
type: notes
description: Ports and sockets, UDP, TCP connection management, flow and congestion control, DNS, HTTP, email and FTP, and network security basics including RSA and firewalls.
---
The network layer delivers packets between hosts; the transport layer delivers data between **processes** running on those hosts. On top of it, application-layer protocols such as DNS, HTTP and SMTP provide the services users actually see. This unit ends with the basics of keeping that communication secure.

## Transport layer basics

- A **port number** (16 bits, 0 to 65535) identifies a process on a host. **Well-known ports** are 0 to 1023, **registered ports** 1024 to 49151, and **dynamic (ephemeral) ports** 49152 to 65535.
- A **socket address** is the combination of an IP address and a port number.
- **Multiplexing** at the sender combines data from many processes into one stream for the network layer; **demultiplexing** at the receiver hands each segment to the correct process using the port number.

## UDP (User Datagram Protocol)

UDP is **connectionless** and **unreliable**: there is no handshake, no acknowledgement, no retransmission, and no flow or congestion control. Its header is only **8 bytes**: source port, destination port, length and checksum.

Because it is simple and fast, UDP is used for **DNS** queries, **DHCP**, **SNMP**, **TFTP**, online games, voice-over-IP and live video streaming, where a late packet is useless anyway.

## TCP (Transmission Control Protocol)

TCP is **connection-oriented**, **reliable**, **full-duplex** and **byte-stream oriented**. It guarantees that data arrives complete, in order and without duplicates.

The TCP header is **20 to 60 bytes**. Its main fields are source and destination ports, **sequence number** (number of the first byte in the segment), **acknowledgement number** (next byte expected), header length, **flags** (URG, ACK, PSH, RST, SYN, FIN), **window size**, checksum and urgent pointer.

### Connection establishment: three-way handshake

```text
Client                                         Server
  | ---- SYN, seq = x --------------------------> |
  | <--- SYN + ACK, seq = y, ack = x + 1 -------- |
  | ---- ACK, seq = x + 1, ack = y + 1 ---------> |
           connection established
```

A SYN segment consumes one sequence number even though it carries no data. **Connection termination** uses FIN segments: each side sends a FIN and receives an ACK, which takes four segments (or three if the server combines its FIN with its ACK). The side that closes first waits in the **TIME_WAIT** state for twice the maximum segment lifetime before the connection is fully closed.

### Flow control

TCP uses a **sliding window**. The receiver advertises a **receive window (rwnd)**, the free space in its buffer, and the sender never has more unacknowledged bytes outstanding than this window allows, so a fast sender cannot overflow a slow receiver.

### Error control

Every segment carries a checksum. Lost or damaged segments are detected by a **retransmission timeout** or by **three duplicate ACKs**, which trigger **fast retransmit** of the missing segment without waiting for the timer.

### Congestion control

The sender also keeps a **congestion window (cwnd)**. The amount it may send is **min(rwnd, cwnd)**.

1. **Slow start**: cwnd starts at 1 MSS (maximum segment size) and **doubles every round-trip time** (exponential growth) until it reaches the threshold **ssthresh**.
2. **Congestion avoidance**: after reaching ssthresh, cwnd grows by **1 MSS per RTT** (additive increase).
3. **On a timeout**: ssthresh = cwnd / 2, and cwnd is reset to 1 MSS (slow start begins again).
4. **On three duplicate ACKs** (TCP Reno): ssthresh = cwnd / 2, and cwnd is cut to about this new threshold (**fast recovery**) instead of dropping to 1.

**Example:** ssthresh = 16 MSS. cwnd grows 1, 2, 4, 8, 16 (slow start), then 17, 18, 19, 20 (congestion avoidance). If a timeout happens at cwnd = 20, the new ssthresh is 10 and cwnd restarts from 1.

| TCP | UDP |
|---|---|
| Connection-oriented (three-way handshake) | Connectionless |
| Reliable, ordered delivery with ACKs and retransmission | No delivery or order guarantee |
| Flow and congestion control | Neither |
| Header of 20 to 60 bytes | Header of 8 bytes |
| HTTP, HTTPS, SMTP, FTP, SSH | DNS, DHCP, SNMP, streaming, VoIP |

## Application layer

Applications follow either the **client-server** model (a server always runs and clients request services) or the **peer-to-peer (P2P)** model (every peer can act as both client and server, as in BitTorrent).

| Protocol | Purpose | Transport | Port |
|---|---|---|---|
| HTTP | Web pages | TCP | 80 |
| HTTPS | Secure web (HTTP over TLS) | TCP | 443 |
| FTP | File transfer | TCP | 20 (data), 21 (control) |
| SSH | Secure remote login | TCP | 22 |
| Telnet | Remote login (insecure) | TCP | 23 |
| SMTP | Sending email | TCP | 25 |
| DNS | Name resolution | UDP (TCP for zone transfers and large replies) | 53 |
| DHCP | Automatic IP configuration | UDP | 67 (server), 68 (client) |
| POP3 | Downloading email | TCP | 110 |
| IMAP | Accessing email kept on the server | TCP | 143 |
| SNMP | Network management | UDP | 161 (162 for traps) |

### DNS (Domain Name System)

DNS maps human-readable names to IP addresses using a **hierarchical, distributed database**: **root servers**, **top-level domain (TLD) servers** (such as com, org and in) and **authoritative servers** for each domain.

- In **recursive resolution**, the local DNS server does all the work and returns the final answer to the client.
- In **iterative resolution**, each server replies with the address of the next server to ask.
- Answers are **cached** to speed up later lookups.
- Common record types: **A** (IPv4 address), **AAAA** (IPv6 address), **CNAME** (alias), **MX** (mail server), **NS** (name server) and **PTR** (reverse lookup).

### HTTP

HTTP is a **stateless request-response** protocol. A request contains a method, path, version and headers:

```text
GET /index.html HTTP/1.1
Host: example.com
```

- **Methods**: GET (read), POST (submit data), PUT (replace), PATCH (modify part), DELETE (remove), HEAD (headers only).
- **Status codes**: 1xx informational, 2xx success (200 OK, 201 Created), 3xx redirection (301 Moved Permanently), 4xx client error (403 Forbidden, 404 Not Found), 5xx server error (500 Internal Server Error).
- **Non-persistent** connections open a new TCP connection for every object (HTTP/1.0 default); **persistent** connections reuse one connection (HTTP/1.1 default).
- Because HTTP is stateless, **cookies** are used to remember users between requests.

### Email and file transfer

- **SMTP** pushes mail from the sender's client to its mail server and between mail servers.
- **POP3** downloads mail to one device and usually deletes it from the server; **IMAP** keeps mail on the server and keeps folders in sync across devices.
- **MIME** lets email carry non-ASCII text and attachments such as images.
- **FTP** uses two connections: a **control connection** (port 21) that stays open for commands, and a **data connection** (port 20 in active mode) for each file. Sending control information separately like this is called **out-of-band** control.

## Network security basics

The main security goals are **confidentiality**, **integrity** and **availability** (the CIA triad), together with **authentication** and **non-repudiation**.

- **Passive attacks** only observe traffic (eavesdropping, traffic analysis) and are hard to detect.
- **Active attacks** change or disrupt traffic: masquerade, replay, message modification and **denial of service (DoS)**.

### Cryptography

| Symmetric key | Asymmetric (public) key |
|---|---|
| The same secret key encrypts and decrypts | A public key encrypts and a private key decrypts |
| Fast; suited to bulk data | Slower; used for key exchange and digital signatures |
| Key distribution is the main problem | The public key can be shared openly |
| Examples: DES, 3DES, AES | Examples: RSA, Diffie-Hellman (key exchange), ECC |
| n users need n(n - 1) / 2 keys | n users need 2n keys (one pair each) |

For 10 users, symmetric encryption needs 10 × 9 / 2 = 45 keys, while public-key encryption needs 20.

**Caesar cipher (substitution):** shifting each letter by 3, HELLO becomes KHOOR.

**RSA example:**

```text
Choose primes p = 3, q = 11
n = p × q = 33,   φ(n) = (p - 1)(q - 1) = 2 × 10 = 20
Choose e = 3 (gcd(3, 20) = 1)
Find d with e × d mod 20 = 1  ->  d = 7   (3 × 7 = 21, and 21 mod 20 = 1)
Public key (e, n) = (3, 33)     Private key (d, n) = (7, 33)

Encrypt M = 4:  C = 4³ mod 33 = 64 mod 33 = 31
Decrypt C = 31: M = 31⁷ mod 33 = 4
```

### Other security tools

- A **hash function** (such as SHA-256) produces a fixed-size digest; any change in the message changes the digest, which protects integrity.
- A **digital signature** is created with the sender's **private key** and verified with the sender's **public key**, giving authentication, integrity and non-repudiation.
- **Digital certificates** issued by a **certificate authority (CA)** bind a public key to an identity.
- **SSL/TLS** secures web traffic (HTTPS) using certificates, key exchange and symmetric encryption.
- A **firewall** filters traffic between a trusted network and the Internet. **Packet-filter** firewalls check headers (IP addresses, ports), **stateful** firewalls also track connections, and **application-level gateways (proxies)** inspect application data.
- A **VPN** creates an encrypted tunnel over a public network; an **IDS** monitors traffic for signs of attack.

## Quick revision

- Port numbers are 16 bits; well-known ports are 0 to 1023.
- UDP has an 8-byte header; TCP's header is 20 to 60 bytes.
- The TCP handshake is SYN, SYN + ACK, ACK.
- Slow start doubles cwnd every RTT up to ssthresh; after that cwnd grows by 1 MSS per RTT.
- DNS uses port 53, mostly over UDP; HTTP uses 80 and HTTPS 443.
- SMTP sends mail; POP3 and IMAP retrieve it.
- Encrypt with the receiver's public key for secrecy; sign with the sender's private key for authenticity.

## Important exam questions

1. Explain the TCP header format with a neat diagram.
2. Explain TCP connection establishment and termination with diagrams.
3. Explain TCP congestion control: slow start, congestion avoidance, fast retransmit and fast recovery.
4. Compare TCP and UDP, and give two applications of each.
5. Explain how DNS resolves a name, with recursive and iterative queries.
6. Explain HTTP request and response messages. Compare persistent and non-persistent connections.
7. Explain the RSA algorithm. With p = 5, q = 11 and e = 3, find d and encrypt M = 9.
8. What is a firewall? Explain its types.
