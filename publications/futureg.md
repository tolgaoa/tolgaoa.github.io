---
paper: futureg
description: "A trust framework for mobile networks in which names follow the structure of the operator and each level signs for the one below. FutureG workshop, NDSS 2025."
in: "Workshop on Security and Privacy of Next-Generation Networks (FutureG), co-located with NDSS"
related: [ndn, xrf-journal, 6g-survey]
---
A mobile network has many services, often from different vendors, and each of them has to know whom it can trust. This paper proposes to build that trust from names, with the tools of [Named Data Networking](/publications/ndn/).

The names follow the structure of the network. The operator is at the top, its domains and slices come next and the services are at the bottom. Each level signs for the one below it, and a trust schema says who may sign what. A service checks a message by following the signatures up to the operator. If nobody vouches for the sender, the message is refused.
