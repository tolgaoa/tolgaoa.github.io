---
paper: 5g-map
description: "Where should the services of a cloud-based 5G core run? Measurements on AWS in eight regions and 18 edge zones. Best Community Paper, ACM MobiCom 2025."
in: "Proceedings of the 31st Annual International Conference on Mobile Computing and Networking (ACM MobiCom)"
related: [first-look, 5g-stream, slice-cost]
---
The core of a 5G network is cloud software today, a set of small services that call each other whenever a phone connects. In a public cloud some of them can run in small edge zones close to the users and the others in large regions further away. Every call between the two takes time.

5G-MAP is a platform to measure how much. We deployed a 5G core on AWS, in eight regions and 18 edge zones across seven countries, and shuffled its services between the two. What counts is how often a chain of calls has to go back and forth between the sites. Placements with fewer trips shortened the chain by 20 to 200&nbsp;ms, depending on the location.

The code is [on GitHub](https://github.com/tolgaoa/5gmap). The paper received the Best Community Paper award at MobiCom 2025.
