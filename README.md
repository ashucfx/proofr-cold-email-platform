# Foundry 🌱

### Find teams you care about. Start a real conversation.

I built Foundry around a simple idea: a good first note is easier to write when you understand why a company might fit you. It helps an early-career builder explore a small set of Indian startups, see what each team is working on, and make a personal first-note draft they can edit themselves.

This is an assessment prototype, so the list is intentionally small. It has eight companies, a profile, explainable matches, saved teams, and drafts that stay in your browser. Nothing gets sent from Foundry.

## ✨ Take a look around

- Add the kind of role, skills, and problems you want to work on.
- Search and filter a curated list across AI, health, climate, fintech, future of work, and consumer tech.
- Open a team to see the public sources behind the company and founder details.
- Save teams, then draft and edit a first note in your own voice.
- Copy a draft when it feels right. The email field starts blank until you find and verify a contact yourself.

The match score is a small, visible heuristic. It is there to help you decide where to look first, not to predict who will hire you.

## 🧰 Built with

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2020-F7DF1E?style=flat-square&logo=javascript&logoColor=222)
![Python](https://img.shields.io/badge/Local_server-Python-3776AB?style=flat-square&logo=python&logoColor=white)
![GitHub Pages](https://img.shields.io/badge/Deploy-GitHub_Pages-222?style=flat-square&logo=githubpages&logoColor=white)

| Part | Choice | Why it fits this version |
|---|---|---|
| Page structure | HTML5 | Lightweight, accessible building blocks |
| Layout and visual system | CSS3 | Responsive design without a UI dependency |
| Product behaviour | JavaScript ES2020 | Search, matching, profile, and drafts run in the browser |
| Local persistence | `localStorage` | Saves your work on this device; no profile upload |
| Hosting | GitHub Pages or another static host | No server needed for this prototype |

There is no build step, package install, API key, or model call. `index.html` is the app shell, `styles.css` has the visual system, `data.js` holds the source-linked sample companies, and `app.js` handles the interactions.

## 🏃 Run it locally

From this folder, start Python's small static server:

```powershell
python -m http.server 4173
```

Then open [http://localhost:4173](http://localhost:4173). Your profile, saved companies, and drafts stay in this browser's local storage. Clear the browser data to remove them.

## 🧭 How the pieces fit

```mermaid
flowchart LR
    A[Your profile] --> B[Curated company list]
    B --> C[Explainable match]
    C --> D[Company details and sources]
    D --> E[Editable first note]
    E --> F[Copy or save on this device]
    F -. you verify and send yourself .-> G[Conversation]
```

## 📬 A note about contacts

I did not guess or add founder email addresses to the app. The separate research sample in [`docs/founder-contact-sample.csv`](docs/founder-contact-sample.csv) points to an address published in a public government directory. It is labelled **not deliverability-verified**—a listing is useful evidence, but it does not prove that an inbox still works or that the person welcomes outreach.

## 📄 Assessment notes

The full product rationale, sourcing approach, matching logic, contact-finding method, costs, and next steps are in [`docs/assessment.md`](docs/assessment.md). The sources are collected in [`docs/sources.md`](docs/sources.md). I also put the assessment in a [separate Google Doc](https://docs.google.com/document/d/1oC9eo7ufCTXNA1-Z4BJMVFJxLW6S3ZrtoNYTTFAwlJ0/edit), set to “Anyone with the link — Viewer,” as the brief requests.

## 🔒 What I kept out

- No automated email sending, tracking, or follow-up sequence.
- No scraping of social profiles or harvesting from GitHub.
- No real contact lookup inside the app.
- No profile data sent to a server.

The next meaningful step is to grow the startup list carefully: add a source and a last-checked date to every claim, then make freshness part of the match. From there, a contact provider and email integration should only come with clear evidence, suppression handling, and a person approving each message.

---

Made as a focused prototype for the Proofr internship assessment. I hope the reasoning is as easy to follow as the product.
