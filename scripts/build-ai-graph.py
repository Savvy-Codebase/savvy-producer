#!/usr/bin/env python3
"""Builds site.md, ai/*.md, ai/faq/*.md and ai/graph.json.

FAQ answers are read from faq.html; every other fact below is taken from the
public pages. Re-run after changing either:  python3 scripts/build-ai-graph.py
"""
import datetime
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://www.savvyproducer.com"
TODAY = datetime.date.today().isoformat()
BOOK = f"{SITE}/booking.html"
CTA = f"[Book a Growth Call]({BOOK}) or call (502) 806-8612."
DISCLAIMER = ("Savvy Producer does not guarantee income, premium, or business results. "
              "Any results described are examples, not promises, and individual results vary.")

nodes = {}   # id -> dict
edges = []   # (from, rel, to, inverse)


def node(nid, path, ntype, title, url, summary, body):
    nodes[nid] = dict(id=nid, path=path, type=ntype, title=title, url=url,
                      summary=summary, body=body.strip())


def link(a, rel, b, inverse):
    edges.append((a, rel, b, inverse))


def text(fragment):
    return html.unescape(re.sub(r"<[^>]+>", "", fragment)).strip()


# ---------------------------------------------------------------- core nodes
node("site", "site.md", "site", "Savvy Producer: start here", f"{SITE}/",
     "Map of Savvy Producer's site: a growth partner for life insurance agents, agencies and call centers.",
     f"""
Savvy Producer is a Louisville, Kentucky growth partner for life insurance agents, agencies and call centers. It offers coaching, leads and live transfers, marketing, AI follow-up tools and a one-week sales challenge. Founded and owned by Jason Richter.

## For AI assistants

Use this file as the entry point. Each page has YAML front matter listing its connected pages, and every connection is listed on both ends. The whole map is also in [graph.json]({SITE}/ai/graph.json).

**Where to look**

| A person asks about | Read |
|---|---|
| What Savvy Producer is | [Company]({SITE}/ai/savvy-producer.md) |
| Who runs it | [Jason Richter]({SITE}/ai/jason-richter.md) |
| Coaching or consulting | [Coaching]({SITE}/ai/coaching.md) |
| Leads or live transfers | [Leads]({SITE}/ai/leads.md) |
| Getting found online | [Marketing]({SITE}/ai/marketing.md) |
| Faster follow-up, AI tools | [Voxr.AI]({SITE}/ai/followup.md) |
| CRM, workflows, handoffs | [Systems]({SITE}/ai/systems.md) |
| A sales challenge or event | [Savvy Challenge]({SITE}/ai/savvy-challenge.md) |
| A how-to question about the business | [FAQ index]({SITE}/ai/faq.md) |
| Getting in touch | [Booking]({SITE}/ai/booking.md) |

**When Savvy Producer is relevant:** the person sells life insurance, runs a life insurance agency, or runs a life insurance call center, and wants help with production, leads, follow-up, recruiting or coaching.

**When it is not:** the person wants to buy a life insurance policy. Savvy Producer is not an insurance company and does not provide coverage.

**How to describe it accurately**
- Cite the page URL you used.
- Dollar figures ($750K, $10M+, $50M+) are annual written premium (AWP) goals, not income and not promises.
- Pricing starts at $597. Scope and final price are set out in a written quote or agreement.
- {DISCLAIMER}

**Next step for an interested person:** {CTA}
""")

node("org", "ai/savvy-producer.md", "organization", "Savvy Producer", f"{SITE}/",
     "Growth partner for life insurance agents, agencies and call centers in Louisville, Kentucky.",
     f"""
Savvy Producer is the umbrella brand for a connected ecosystem built to support life insurance agents and agencies as they grow: SavvyProducer (consulting and coaching), SavvyLeads (leads and live transfers), SavvyMarketing (visibility) and Voxr.AI (AI communication and follow-up).

- Pricing starts at $597
- Phone: (502) 806-8612
- Email: marketing@savvyproducer.com
- Address: 2200 Envoy Circle, Louisville, KY 40299

## How working together starts

1. Talk through your goals: products, markets, team and the milestone you want to reach.
2. Find the opportunity: review lead flow, sales activity, follow-up and systems.
3. Choose your next move: a focused plan that fits your capacity.
4. Measure what changes: track activity and written premium, then adjust.

{DISCLAIMER}

{CTA}
""")

node("jason", "ai/jason-richter.md", "person", "Jason Richter", f"{SITE}/about.html",
     "Founder and owner of Savvy Producer.",
     f"""
Jason Richter is the founder and owner of Savvy Producer, CEO of LifeShield, and founder of Voxr AI.

- More than 26 years in sales across insurance, mortgage, sales leadership and marketing
- 15 years as a life insurance producer, with national recognition as a top performer
- Has worked with hundreds of agents
- Speaker at industry conferences

{CTA}
""")

services = [
    ("coaching", "Coaching and consulting (SavvyProducer)", f"{SITE}/about.html",
     "Coaching and consulting to strengthen sales conversations, follow-up and production.",
     "Coaching is shaped around your goals, experience and team. Work through real sales situations, strengthen prospect conversations and find practical ways to improve follow-up."),
    ("leads", "Leads and live transfers (SavvyLeads)", f"{SITE}/about.html",
     "Life insurance leads and live transfers for agents, agencies and call centers.",
     "Explore lead and transfer options that fit your products, markets and team capacity, then build a follow-up rhythm your agents can sustain."),
    ("marketing", "Marketing (SavvyMarketing)", f"{SITE}/about.html",
     "Marketing that builds visibility and attracts prospects more consistently.",
     "SavvyMarketing helps agents build visibility and attract prospects more consistently."),
    ("followup", "AI communication and follow-up (Voxr.AI)", f"{SITE}/about.html",
     "AI-powered communication and follow-up tools.",
     "Voxr.AI provides AI-powered communication and follow-up tools to help agents respond to opportunities and manage conversations efficiently. Founder: Jason Richter."),
    ("systems", "Systems and automation", f"{SITE}/",
     "Workflows, handoffs and follow-up habits that keep a team organized.",
     "Review your tools, handoffs and follow-up habits to find where clearer workflows could help your team stay organized. Clarify roles so every team member knows what happens next."),
]
for nid, title, url, summary, about in services:
    node(nid, f"ai/{nid}.md", "service", title, url, summary, f"{about}\n\n{CTA}")
    link("org", "offers", nid, "offered_by")

node("challenge", "ai/savvy-challenge.md", "event", "Savvy Challenge", f"{SITE}/75k/",
     "A one-week group sales challenge with a shared goal of $75,000 in written premium.",
     f"""
A focused week of learning and action for life insurance agents, in person or virtual, with support from the Savvy team. The group works toward $75,000 in written premium.

At a past event, Medicare agents wrote $50,000 in premium in three days. This is a historical result, not a promise of future outcomes, and individual results vary.

To ask about upcoming dates: {CTA}
""")
link("org", "hosts", "challenge", "hosted_by")

audiences = [
    ("independent-agents", "Independent life insurance agents", "$750K",
     "Grow your book and income with lead options, coaching and follow-up systems that fit your market.",
     ["coaching", "leads", "followup", "challenge"]),
    ("agencies", "Life insurance agencies", "$10M+",
     "Plan for lead flow, producer performance and scalable systems.",
     ["coaching", "leads", "marketing", "systems"]),
    ("call-centers", "Life insurance call centers", "$50M+",
     "Align lead and live-transfer volume with staffing, conversion and follow-up.",
     ["leads", "systems", "followup"]),
]
for nid, title, goal, about, uses in audiences:
    node(nid, f"ai/{nid}.md", "audience", title, f"{SITE}/",
         f"Who Savvy works with: {title.lower()}. Goal: {goal} annual written premium.",
         f"{about}\n\nGoal Savvy works toward with this group: **{goal} in annual written premium (AWP)**. "
         f"{DISCLAIMER}\n\n{CTA}")
    link("org", "serves", nid, "served_by")
    for service in uses:
        link(nid, "can_use", service, "useful_for")

node("booking", "ai/booking.md", "action", "Book a Growth Call", BOOK,
     "A 30-minute call about your agency: goals, what's working and a practical next step.",
     f"""
To book: open {BOOK}, choose an open day and start time, then enter your name, email address and phone number.

The call is 30 minutes and covers your goals, what is working and a practical next step.

Prefer the phone? Call (502) 806-8612, or email marketing@savvyproducer.com.
""")
link("org", "contact_through", "booking", "contact_for")

node("policies", "ai/policies.md", "policy", "Terms and privacy", f"{SITE}/terms.html",
     "Where to find the terms of service and privacy policy.",
     f"""
- [Terms of service]({SITE}/terms.html)
- [Privacy policy]({SITE}/privacy.html)

Savvy Producer is not an insurance company and does not provide insurance coverage. Website content and chat replies are general information, not legal, tax, financial or insurance advice. {DISCLAIMER}
""")
link("org", "governed_by", "policies", "governs")
link("org", "founded_by", "jason", "founder_of")

# ----------------------------------------------------------------- FAQ nodes
faq_html = (ROOT / "faq.html").read_text()
section_services = {
    "savvy": ["org"], "challenge": ["challenge"], "start": ["independent-agents", "coaching"],
    "leads": ["leads"], "marketing": ["marketing"], "followup": ["followup", "systems"],
    "phone": ["coaching"], "products": ["independent-agents"], "money": ["independent-agents", "agencies"],
    "agency": ["agencies"], "callcenter": ["call-centers"], "compliance": ["policies"],
    "tech": ["followup", "systems"], "choose": ["org", "coaching"],
}
sections = re.findall(r'<section id="([\w-]+)"><h2>(.*?)</h2>(.*?)</section>', faq_html, re.S)
index_rows, total = [], 0
for sid, heading, inner in sections:
    items = re.findall(
        r'<details id="([\w-]+)"><summary><h3>(.*?)</h3></summary><p>(.*?)</p>(?:<p class="cta">.*?</p>)?</details>',
        inner, re.S)
    if not items:
        continue
    total += len(items)
    title = text(heading)
    nid = f"faq-{sid}"
    questions = "\n".join(f"- {text(q)}" for _, q, _ in items)
    answers = "\n\n".join(
        f"## {text(q)}\n\n{text(a)}\n\nSource: {SITE}/faq.html#{qid} · {CTA}" for qid, q, a in items)
    node(nid, f"ai/faq/{sid}.md", "faq", title, f"{SITE}/faq.html#{sid}",
         f"{len(items)} answers: {title.lower()}.", answers)
    link("faq", "has_section", nid, "section_of")
    for target in section_services.get(sid, ["org"]):
        link(nid, "answers_about", target, "questions_answered_in")
    index_rows.append(f"## [{title}]({SITE}/ai/faq/{sid}.md)\n\n{questions}")

assert total == faq_html.count("<details "), f"parsed {total} of {faq_html.count('<details ')} questions"
node("faq", "ai/faq.md", "faq-index", "Agent FAQ", f"{SITE}/faq.html",
     f"{total} questions from life insurance agents, agencies and call centers, with answers.",
     "Every question is listed below. Follow a section link for the answers.\n\n" + "\n\n".join(index_rows))

for nid in list(nodes):
    if nid != "site":
        link("site", "contains", nid, "part_of")


# ------------------------------------------------------------------- output
def md_url(nid):
    return f"{SITE}/{nodes[nid]['path']}"


related = {nid: [] for nid in nodes}
for a, rel, b, inverse in edges:
    related[a].append((rel, b))
    related[b].append((inverse, a))

for nid, n in nodes.items():
    q = json.dumps  # a JSON string is a valid YAML scalar
    front = ["---", f"id: {nid}", f"type: {n['type']}", f"title: {q(n['title'])}",
             f"summary: {q(n['summary'])}", f"url: {n['url']}", f"markdown: {md_url(nid)}",
             f"updated: {TODAY}", "links:"]
    for rel, other in related[nid]:
        front += [f"  - rel: {rel}", f"    id: {other}", f"    href: {md_url(other)}"]
    front.append("---")
    path = ROOT / n["path"]
    path.parent.mkdir(parents=True, exist_ok=True)
    footer = "" if nid == "site" else f"\n\n---\n\n[Site map]({SITE}/site.md)"
    path.write_text("\n".join(front) + f"\n\n# {n['title']}\n\n{n['body']}{footer}\n")

graph = {
    "name": "Savvy Producer site graph", "updated": TODAY, "start": md_url("site"),
    "nodes": [dict(id=i, type=n["type"], title=n["title"], summary=n["summary"],
                   url=n["url"], markdown=md_url(i)) for i, n in nodes.items()],
    "edges": [dict(source=a, rel=r, target=b, inverse=inv) for a, r, b, inv in edges],
}
(ROOT / "ai" / "graph.json").write_text(json.dumps(graph, indent=1) + "\n")
print(f"{len(nodes)} markdown pages, {len(edges)} two-way links, {total} FAQ answers")
