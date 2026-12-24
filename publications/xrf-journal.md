---
paper: xrf-journal
description: "The longer version of XRF, which decides what third-party apps in an Open RAN network may do, with its own services isolated in SGX enclaves. IEEE TDSC 2025."
in: "IEEE Transactions on Dependable and Secure Computing"
related: [xrf, futureg, 5g-stream]
---
An open radio network can run apps from other companies. [XRF](/publications/xrf/) checks who these apps are and what they may do. This article is the longer version of that work, and it asks how XRF itself can be protected. Whoever has its keys can let in any app.

We isolated its services for login, tokens and discovery in four ways: in containers, virtual machines, Intel SGX enclaves and on separate machines. Enclaves hide the keys even from the machine they run on, and they need the most extra work. For handing out tokens it is almost 2.5 times that of containers. Separate machines add network delay and need more hosts.
