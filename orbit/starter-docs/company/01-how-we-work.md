# How we work

How we run projects at EVRD Lab. If we start doing something differently, we update this page.

## The team

| Person | Orbit role | Responsible for |
|---|---|---|
| [Name] | Owner (super admin) | Orbit settings, backups, user access, invoices |
| [Name] | Member (developer) | Development, code review, client support |

Both of us build, review and talk to clients. The roles only decide who manages Orbit itself.

## The one rule

**If it's not in Orbit, it doesn't exist.** A client request on the phone, an idea in the shower, a bug you noticed: put it in Orbit as soon as you can.

## Where things live

| What | Where |
|---|---|
| Tasks, projects, ideas | Orbit → Projects |
| Notes, decisions, how-tos | Orbit → Docs |
| Talking about work | Orbit → Chat |
| Code | GitHub (linked to Orbit) |
| Passwords and API keys | [Bitwarden / 1Password]. Never in Orbit, chat or Git |
| Hours worked | [Toggl / none] |
| Invoices | [Invoicing tool] |

## Projects

| Project | What goes in it |
|---|---|
| 💡 Ideas | Every new idea, before we decide to do it |
| 🏢 Internal | Our own website, marketing, admin, learning |
| 🔧 Maintenance | Small requests from clients whose site is already live |
| 🌐 Client – [Name] | One project for each client website |

## Phases of a client project

Every client project has one parent task per phase. The tasks for each phase are listed in **New project checklist**.

1. **Offer & contract**: meeting, offer, contract, deposit
2. **Client materials**: logo, texts, photos, access to domain and hosting
3. **Design**: wireframes, design, client approval
4. **Development**: building the site
5. **Testing**: mobile, speed, forms, SEO, security
6. **Launch**: going live (see **Launch checklist**)
7. **Handover**: training, handover doc, final invoice, payment
8. **Maintenance** (optional): moves to the 🔧 Maintenance project

**We don't start a phase until the one before it is done.** In particular:
- No design before the deposit is paid.
- No development before the client approves the design in writing, logged in the Decisions log.
- No launch before the Launch checklist is complete.

## Task statuses

```
Todo → In progress → Waiting on client → Review → Done
```

- **Waiting on client**: we can't continue until the client sends or approves something. Write in a comment what we're waiting for and when we asked.
- **Review**: the other person checks it before it's done (code review, or a second pair of eyes on the design).

## Labels

`frontend` · `backend` · `bug` · `client-request` · `blocked` · `quick-win`

Keep the list short. Only add a label if we'll actually filter by it.

## Ideas

1. Anyone adds an idea to **💡 Ideas** at any time. One line is enough.
2. Statuses: `New idea → Discussing → Approved → Rejected`
3. On Monday we go through the new ones.
4. An approved idea becomes a task in the right project. A rejected one gets a one-line reason, so we don't discuss it again in six months.

## Cycles

We work in **two-week cycles**.
- **Start of cycle:** pick the tasks we'll finish in these two weeks. Be realistic.
- **End of cycle:** unfinished tasks move to the next cycle. If a task moves twice, talk about why.

## How a piece of work moves

```
Idea or client request
  → task in the right project (label + cycle + who does it)
  → branch named after the task
  → pull request on GitHub, linked to the task
  → the other person reviews it
  → merge → the task closes automatically
```

## Weekly routine

**Every day:** work from **My tasks**. Update the status when you start and finish something.

**Monday, 15 minutes together:**
1. **Overdue**: what's late, and why?
2. **Waiting on client**: who do we need to chase today?
3. **💡 Ideas**: approve or reject the new ones.
4. **This week**: who does what.

**End of each month (30 minutes):**
- Unpaid invoices?
- Maintenance clients: updates and backups done?
- Anything in this page we should change?

## Talking to clients

- Agree important things by email or in writing, never only by phone.
- After every client call, write short notes in the client's **Meeting notes** page.
- Every decision ("client chose design B", "contact form removed from scope") goes in the client's **Decisions log** with the date.
- Requests outside the agreed scope become a new task with the label `client-request`, and we tell the client whether it costs extra **before** we do it.

## Chat

- `#general`: everyday talk.
- One channel per active client project.
- If a decision is made in chat, copy it into the Decisions log. Chat scrolls away; docs don't.
