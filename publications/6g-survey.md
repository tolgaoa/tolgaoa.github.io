---
paper: 6g-survey
description: "How mobile networks can run in the cloud: architecture, orchestration, isolation, cost, security and open problems on the way to 6G. Survey, IEEE COMST 2026."
in: "IEEE Communications Surveys & Tutorials"
related: [5g-map, futureg, slice-cost]
abstract: >-
  The next generation of cellular networks is designed to provide ubiquitous connectivity to a wide range of
  devices. As Telecommunication Service Providers (TSPs) increasingly collaborate with public cloud providers to
  deploy 5G and beyond networks, a fundamental shift is underway, from hardware-bound Physical Network Functions
  (PNFs) to cloud-native, containerized deployments managed through platforms like Kubernetes. While this
  transition promises greater scalability, flexibility, and cost efficiency, it also introduces a complex set of
  technical and operational challenges that must be thoroughly understood before large-scale cellular
  deployments can take place in cloud environments. In this survey, we present a structured taxonomy that
  categorizes the design space of cloud-based cellular deployments across four dimensions: deployment
  architecture, resource management and orchestration, multi-tenancy and isolation, and economic and ownership
  models. Using this taxonomy as a foundation, we critically analyze six key investigation areas, security and
  privacy, scalability and elasticity, performance and latency, cost optimization, resilience and fault
  management, and compliance and sovereignty, examining each through a cloud-native lens. To benchmark the state
  of industry adoption, we examine the deployment strategies of leading Infrastructure-as-a-Service (IaaS)
  providers, namely Amazon Web Services (AWS), Microsoft Azure, and Google Cloud Platform (GCP). Finally, we
  identify emerging trends such as AI-driven orchestration, quantum-safe protocols for virtualized network
  functions, and serverless networking for 6G, while articulating the open challenges that remain in realizing
  robust, scalable cloud-based cellular networks.
---
Telecom operators are moving their networks from special hardware to software in containers, and more and more of it runs in public clouds. This survey collects what is known about that step and what is still open before a large network can run that way.

It sorts the design choices into four groups: where the parts of a network run, how they are managed, how several networks share the same machines and who owns and pays for what. With these groups it goes through security, scaling, performance, cost, failures and the rules about where data may be kept. It also looks at how AWS, Microsoft Azure and Google Cloud are used for mobile networks today. The article draws on 403 sources.
