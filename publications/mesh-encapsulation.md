---
paper: mesh-encapsulation
description: "What a service mesh costs the core of a 5G network: 5G-NECTAR wraps its traffic in proxies and traces the calls on AWS. IEEE NFV-SDN 2024."
in: "IEEE Conference on Network Function Virtualization and Software Defined Networks (NFV-SDN)"
related: [5g-stream, 5g-map, first-look]
---
In a service mesh, a proxy next to each service wraps every message that leaves and unwraps every message that arrives. This makes a system easier to secure and to observe, but it also takes time.

We built 5G-NECTAR to find out how much. It puts the services of a 5G core into a mesh of our own and follows the calls between them with OpenTelemetry and Jaeger, step by step. We ran it on AWS with several versions of HTTP.
