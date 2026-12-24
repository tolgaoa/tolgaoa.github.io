---
paper: xrf
description: "XRF checks who the third-party apps in an Open RAN network are, gives them only the rights they need and lets them find each other. IEEE INFOCOM 2023."
in: "IEEE INFOCOM 2023 - IEEE Conference on Computer Communications"
related: [xrf-journal, futureg, 5g-stream]
abstract: >-
  The ongoing transformation of mobile networks from proprietary physical network boxes to virtualized functions
  and deployment models has led to more scalable and flexible network architectures capable of adapting to
  specific use cases. As an enabler of this movement, the OpenRAN initiative promotes standardization allowing
  for a vendor-neutral radio access network with open APIs. Moreover, the O-RAN Alliance has begun specification
  efforts conforming to OpenRAN’s definitions. This includes the near-real-time RAN Intelligent Controller (RIC)
  overseeing a group of extensible applications (xApps). The use of these potentially untrusted third-party
  applications introduces a new attack surface to the mobile network plane with fundamental security and system
  design requirements that are yet to be addressed. To secure the 5G O-RAN xApp model, we introduce the xApp
  Repository Function (XRF) framework, which implements scalable authentication, authorization, and discovery
  for xApps. We first present the framework’s system design and implementation details, followed by operational
  benchmarks in a production-grade containerized environment. The evaluation results, centered on active
  processing and operation times, show that our proposed framework can scale efficiently in a multi-threaded
  Kubernetes microservice environment and support a large number of clients with minimal overhead.
---
Open RAN lets an operator add apps from other companies to the radio part of a mobile network. These apps can read and change how the network works, so each of them should get only the rights it needs.

XRF, the xApp Repository Function, takes care of that. It checks who an app is, gives it a token that says what it may do and lets the apps discover each other. We built it and tested it on Kubernetes, where it serves a large number of apps with little extra work.

The code is [on GitHub](https://github.com/tolgaoa/xrfoauth). There is also a [longer version](/publications/xrf-journal/) about protecting XRF itself.
