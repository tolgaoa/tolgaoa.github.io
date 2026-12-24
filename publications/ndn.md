---
paper: ndn
description: "What a mobile network could look like if every piece of data had its own name and signature. On Named Data Networking, in IEEE Computer, 2025."
in: "Computer"
related: [futureg, 6g-survey, 5g-stream]
---
Most networks secure the connection between two machines. When one of them moves, the connection has to move too. Named Data Networking secures the data instead. Every piece of data has a name and is signed by the one who made it, so it can come from any server or cache and can still be checked.

The article, written with Angelos Stavrou and Lixia Zhang, describes a mobile network on this basis. Copies that are already nearby can be used again, and the network needs fewer control messages. We built a version of the idea into OpenAirInterface, an open-source mobile core, and ran it in the cloud.
