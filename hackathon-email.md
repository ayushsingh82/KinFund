# Hackathon confirmation email

From Lotus Lu (Nervos community), 15 Dec 2026, 9:32 AM. Subject: registration confirmed for "Show Me the Use Case: Fiber Network Product Hackathon".

## Key points
- The announcement thread has the mission briefing, resources, judging criteria, example demos and important dates.
- Join the **Build on CKB** Telegram channel for daily updates, questions and issue reports.
- Submissions go on the CKBoost campaign page. **Quest 3 (Project submission) is now live.**
- **Submission deadline: Friday 18 December, 23:59 UTC.**
- Unedited AI content in quest submissions is easy to spot and will not score highly.
- For high scores, think hard about: the problem, the size of the target market, exactly who the end user is and how to onboard them, and how the product earns revenue and stays sustainable.
- MDI Ventures' CEO said investors prefer teams with complementary skills over single-founder projects. Bring in contacts with other skills; they do not need to be developers.
- **Fiber LSP** is available in the latest Fiber deployment. There is **no shared public LSP service** for this hackathon. Run the Fiber service your project needs locally, or on a public server. Details are in the announcement thread.

## Using AI: do's and don'ts
AI can help you build faster, but you are responsible for the code you submit. A small, working project you understand beats a large codebase you cannot explain.

### Do
- **Understand every change you accept.** Review AI-generated code. Be able to explain how it works, why it is needed and what can go wrong.
- **Keep the scope focused.** One clear problem. Build the core flow first.
- **Keep the code simple.** Clear names, small modules. Remove unused code, dependencies and abstractions.
- **Aim for a simple, elegant UI.** Clear layout, consistent styling, an easy-to-find core flow.
- **Make the demo runnable locally.** Verify the whole flow from setup to result. Say clearly what is mocked, incomplete or depends on an external service.
- **Write a useful README.** What it does, how it uses Fiber, requirements, exact steps to run the demo, configuration examples, known limitations. Write it yourself where possible; use AI only to edit.
- **Test what matters.** The main flow and important failure cases. Run the README commands from a fresh checkout before submitting.

### Don't
- Submit content or code you have not checked and cannot explain.
- Turn every AI suggestion into a feature. Extra screens, options and frameworks distract.
- Assume generated code is correct. Verify APIs, dependencies, error handling and security-sensitive behaviour.
- Stop at a successful build or a screenshot. Show it works end to end.
- Submit an unreviewed AI-written README: no long intros, repeated claims, nonexistent features or untested setup steps.

## Registration week in review
1. **Building a Successful Blockchain Startup**, Markus Liman Rahardja (CEO, BRI Venture)
   - Start with a real problem that is painful, frequent or costly. Talk to potential customers.
   - Make the value proposition clear, focused on user benefits.
   - Product-market fit: users come back without relying on rewards.
   - Consider market size, user experience, security, regulation, tokenomics and funding.
   - Build, measure, learn.
2. **Introduction to CKB development**, Retric (DevRel, CKB)
   - CKB design: Cell model, CKB-VM, Proof-of-Work.
   - Paid-reading app example of user-owned access rights.
   - Workflow: write scripts, test transactions, debug, deploy locally.
   - CCC, the JavaScript/TypeScript SDK, for wallets and transactions.
   - Next steps: Spore, RGB++, Fiber. English and Vietnamese subtitles.
3. **Introduction to Fiber Network and Hosted LSP**, JJy (CKB Dev)
   - Fiber is an off-chain payment layer on CKB for fast, low-cost payments, including micropayments.
   - Payment channels, and multihop routing between people with no direct channel.
   - Payments depend on available liquidity along the route.
   - Hosted LSP model for mobile wallets (connectivity, background limits). Keys and control of funds stay with users.
4. **What Makes a Startup Investable?**, Alvin Evander (MDI Ventures)
   - How investors judge early-stage startups: team, market, solution, revenue model, traction, defensibility.
   - Founder-market fit, complementary skills, execution, commitment.
   - Business model basics: recurring revenue, margins, customer acquisition cost.
   - Market size, timing, competition, retention and traction signals.
   - Funding stages, investor types, preparing for investor meetings, red flags.

## Support
- Technical and admin questions: the Build on CKB Telegram group (NCC and DevRel answer there).
- Private questions: reply to the organiser's email. Tell them about any team member missing from the mailing list.
- Team members are global; expect 1 to 2 days for an answer.

## What this means for our project
- Our README must be accurate and tested from a fresh checkout. The root README setup steps were not yet tested that way; `DEPLOY.md` has never been tried on a server.
- We must say clearly what is mocked: demo exchange rates, our own TUSD token standing in for RUSD, the demo pay route, no cash-out.
- A single founder is a weak point for investors: look for teammates (see `pending.md`).
- No shared LSP: our own nodes run locally or on a server we host.
