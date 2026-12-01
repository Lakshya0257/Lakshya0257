<h1 align="center">Hey, I'm Lakshya 👋</h1>

<p align="center">
  <a href="https://github.com/Lakshya0257">
    <img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=600&size=22&duration=3200&pause=900&color=3DDC97&center=true&vCenter=true&width=640&lines=I+build+AI+agents+that+ship+to+production.;Context+engineering+%C2%B7+tool+design+%C2%B7+guardrails.;Building+InGrow%3A+the+GTM+layer+for+AI+agents." alt="I build AI agents that ship to production" />
  </a>
</p>

<p align="center">
  <a href="https://tryingrow.com"><img src="https://img.shields.io/badge/Building-InGrow-0b0c0d?style=flat-square&labelColor=3DDC97" alt="Building InGrow" /></a>
  <a href="https://www.linkedin.com/in/lakshya-bhati"><img src="https://img.shields.io/badge/LinkedIn-lakshya--bhati-0A66C2?style=flat-square&logo=linkedin&logoColor=white" alt="LinkedIn" /></a>
  <img src="https://img.shields.io/badge/Based_in-Jodhpur%2C_India-555?style=flat-square" alt="Based in Jodhpur, India" />
</p>

---

### What I'm doing

I'm a full-stack engineer who spends most days making AI agents reliable: what goes into their context, which tools they get and when, and what stops them from doing the wrong thing.

Right now I'm building **[InGrow](https://tryingrow.com)**, the GTM layer for AI agents. One API and MCP server gives Claude Code, Cursor or any agent live company and people data, account scoring, and outreach from your own LinkedIn and email.

When something I build there is useful on its own, I pull it out and open-source it.

### Open source

| Project | What it does |
| --- | --- |
| 🛡️ **[agent-sql-guard](https://github.com/Lakshya0257/agent-sql-guard)** | Give an agent SQL access to Postgres without leaking other users' data. Row-level security does the filtering, not the prompt. |
| 🧰 **[Tool-Retriever](https://github.com/Lakshya0257/Tool-Retriever)** | Send your agent only the tools it needs for the current step. Keyword, semantic and hybrid retrieval for any agent loop or MCP server. |
| 🔬 **[claude-code-breakdown](https://github.com/Lakshya0257/claude-code-breakdown)** | How Claude Code works inside: the context engine, parallel agents and hooks, written up for power users. |
| 📄 **[RAGAgent-DocumentAI](https://github.com/Lakshya0257/RAGAgent-DocumentAI)** | Upload, parse, index and query documents with RAG agents. Microservices on Docker and Kubernetes, Elasticsearch, Redis and S3. |
| 🎨 **[Color-clustering](https://github.com/Lakshya0257/Color-clustering)** | Groups colors the way people see them, using Delta E 2000 and hierarchical merging in LAB and HSL. |
| 🚑 **[LastMinute](https://github.com/Lakshya0257/LastMinute)** | Emergency ambulance booking that routes a patient to the nearest equipped hospital, connecting patient, driver, EMT and hospital. |

### Things I've learnt building agents

- **Context is a budget.** Old tool results become one-line notes, documents get edited with diffs instead of rewrites, and memory is an index the agent opens on demand.
- **Tools are loaded, not listed.** An agent with 200 tools picks worse than one that sees the five that matter right now.
- **Guardrails belong below the model.** If a rule matters, enforce it in the database, the API or the permission layer, and let the prompt explain it.

### Stack

<p>
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Redis-DC382D?style=flat-square&logo=redis&logoColor=white" alt="Redis" />
  <img src="https://img.shields.io/badge/AWS-232F3E?style=flat-square&logo=amazonwebservices&logoColor=white" alt="AWS" />
  <img src="https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker" />
  <img src="https://img.shields.io/badge/Rust-000000?style=flat-square&logo=rust&logoColor=white" alt="Rust" />
  <img src="https://img.shields.io/badge/Flutter-02569B?style=flat-square&logo=flutter&logoColor=white" alt="Flutter" />
  <img src="https://img.shields.io/badge/MCP-111111?style=flat-square&logo=anthropic&logoColor=white" alt="MCP" />
  <img src="https://img.shields.io/badge/Vercel_AI_SDK-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel AI SDK" />
</p>

### Say hi

Building agents, or stuck making one behave? I'm happy to talk shop. Find me on [LinkedIn](https://www.linkedin.com/in/lakshya-bhati) or open an issue on any repo above.
