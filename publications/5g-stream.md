---
paper: 5g-stream
description: "5G-STREAM is a service mesh that gives services their routes, backups and access tokens before they need them. Tested on AWS. IEEE/IFIP DSN 2025."
in: "55th Annual IEEE/IFIP International Conference on Dependable Systems and Networks (DSN)"
related: [mesh-encapsulation, 5g-map, xrf]
---
When a service in a distributed system wants to call another one, it first asks a central registry where to find it and then asks again for an access token. If the services are spread over several data centers, these trips add up.

5G-STREAM is a service mesh that takes care of this ahead of time. It knows which services call each other and in which order, so it sends routes, backups and tokens to the proxies next to them before they are needed. That saves up to two trips to the registry per transaction, and long chains of calls gain the most. When a service fails, the others already know the backup.

We built a prototype for a 5G core. On AWS the mesh adds about 0.1&nbsp;USD per hour for a service that handles 50,000 requests a minute.
