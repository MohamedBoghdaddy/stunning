# TECH.md — MCP 2026-07-28 and What It Could Mean for Stunning

## What is it?

The Model Context Protocol (MCP) is an open protocol for connecting AI applications to external tools, data sources, and workflows through a standardized interface.

For this task, the interesting development is not MCP's original launch in 2024, but the **MCP 2026-07-28 specification**, released on July 28, 2026. The new revision is a substantial protocol update aimed at making MCP more practical for production-scale and web-native agent systems.

The 2026-07-28 revision moves MCP further toward infrastructure that can sit behind real products rather than only local developer tools. Official MCP material describes the revision as moving toward a more stateless, cacheable, routable, and globally scalable model. The release also develops areas such as authorization, richer UI through MCP Apps, long-running work through Tasks, elicitation/approval-oriented flows, and a clearer process for protocol evolution.

At a high level, MCP provides a contract between an AI application and capabilities it may use. Instead of every AI product inventing a completely different adapter for every tool, an MCP-compatible system can discover and call capabilities exposed by MCP servers.

## How could Stunning use it?

Stunning publicly positions itself around building full-stack apps and business systems, then connecting tools and running them from one place. Its public product navigation includes Builder, Agent, Cowork, Integrations, and Marketplace, while its pricing page advertises AI agents with a large connector ecosystem.

That makes MCP strategically relevant in several places.

### 1. A standardized integration layer

Stunning could use MCP as one boundary for supported third-party tools. Rather than coupling every agent workflow directly to a provider-specific internal interface, selected integrations could be exposed through an MCP-compatible contract.

This would not eliminate provider-specific work. OAuth, secrets, quotas, retries, provider schemas, billing, and error handling would still exist. But MCP could standardize how the AI/agent layer discovers and invokes those capabilities.

### 2. An ecosystem-friendly integration marketplace

A Marketplace becomes more interesting if some integrations can follow an interoperable contract. Stunning could support first-party connectors while also allowing partners to expose carefully reviewed MCP servers or MCP-compatible capabilities.

The benefit is not "infinite integrations for free." The benefit is reducing the amount of bespoke agent-side glue required for each new capability.

### 3. Builder-generated applications with explicit tool capabilities

If a user asks Stunning to build an application that uses Stripe, Gmail, Slack, Shopify, or Sheets, the generated application could have an explicit capability manifest. The builder could map user intent to approved tools and generate the surrounding UI and backend while keeping the actual tool boundary constrained.

This is closely related to the candidate task: selected integrations should not only exist visually; they should alter the context given to the model. MCP is a possible production evolution of that idea because capabilities become structured and discoverable rather than only prompt text.

### 4. Cowork / Agent actions with permissions

Agentic products need more than tool calling. They need a clear answer to: "What is this agent allowed to do?"

MCP's authorization direction and approval/elicitation patterns could help Stunning design a more consistent permission layer around agent actions. For example, read-only actions could happen automatically while destructive or high-impact actions require explicit confirmation.

The product still needs its own policy layer. Protocol support should not be confused with authorization policy.

### 5. Long-running tasks

Some generated workflows take longer than one HTTP request: importing a large catalog, analyzing a repository, generating a multi-page application, or coordinating several integrations.

The Tasks-related direction in the latest MCP ecosystem is interesting because it aligns with agents that start work, expose state, and complete later rather than pretending every action is instantaneous.

## Limitations

### MCP does not remove integration complexity

A standardized protocol does not solve OAuth onboarding, expired tokens, provider rate limits, webhooks, pagination, data normalization, idempotency, billing, observability, or customer support.

Those remain production engineering responsibilities.

### Security remains a product problem

Connecting an AI model to real tools expands the blast radius of model mistakes, prompt injection, compromised tools, or incorrectly scoped permissions.

Stunning would still need:
- least-privilege credentials
- explicit tool scopes
- user/workspace isolation
- approval for sensitive actions
- audit logs
- secure secret storage
- request validation
- protection against malicious tool output

### Tool quality is heterogeneous

An open ecosystem means servers and connectors can vary widely in reliability and schema quality. Stunning would likely need certification, health checks, version compatibility, timeouts, quotas, and fallback behavior rather than assuming every MCP server is production-ready.

### Protocol adoption creates compatibility work

A fast-evolving standard can introduce version negotiation and migration costs. The 2026 specification includes clearer evolution/deprecation mechanisms, but Stunning would still need compatibility testing across SDKs and servers.

### MCP should not replace every internal API

Internal service-to-service communication may already be better served by REST, RPC, events, queues, or existing typed contracts. MCP is most compelling at the **AI-to-capability boundary**, not as a mandatory universal replacement for all backend interfaces.

## Would I use it today?

**Yes, selectively.**

For Stunning, I would consider MCP 2026-07-28 for a new integration/agent capability boundary or for a controlled marketplace pilot. The strategic fit is strong because Stunning already publicly emphasizes integrations, agents, Cowork, and building business systems from one place.

I would not start by migrating every connector or internal service. I would choose a narrow set of representative integrations—perhaps one communication tool, one commerce/payment tool, and one data/productivity tool—and measure:

- implementation effort
- latency
- tool-call reliability
- auth complexity
- permission UX
- observability quality
- version compatibility
- model/tool error recovery

If the pilot reduced duplicated integration code without weakening reliability or security, I would expand it.

The important engineering decision is to treat MCP as an interoperability layer, not as the product architecture itself. Stunning's differentiation would still come from how well it turns a user's intent into a functioning application: choosing the right capabilities, generating a good experience, handling credentials safely, recovering from failures, and making agent actions understandable and controllable.

## Sources

- Model Context Protocol, Specification 2026-07-28: https://modelcontextprotocol.io/specification/2026-07-28
- Model Context Protocol, 2026-07-28 release post: https://blog.modelcontextprotocol.io/posts/2026-07-28/
- Model Context Protocol, 2026-07-28 changelog: https://modelcontextprotocol.io/specification/2026-07-28/changelog
- Model Context Protocol, 2026 roadmap: https://blog.modelcontextprotocol.io/posts/2026-mcp-roadmap/
- Anthropic, introduction to MCP: https://www.anthropic.com/news/model-context-protocol
- Stunning: https://stunning.so/
- Stunning pricing/product positioning: https://stunning.so/pricing

Accessed: 2026-08-18
