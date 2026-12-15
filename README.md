# Dar Smile Dental Clinic

Unhurried dentistry for smiles worth keeping.

**Live demo:** [English](https://naderdweik.github.io/dar-smile/) · [العربية](https://naderdweik.github.io/dar-smile/ar/)

> **Concept project.** Dar Smile Dental Clinic is a fictional business, not a real client. This site was designed and built as a portfolio piece by Nibnee.

![Dar Smile Dental Clinic, English version](screenshots/en.webp)

<details>
<summary>Arabic version</summary>

![Dar Smile Dental Clinic, Arabic version](screenshots/ar.webp)

</details>

## The brief (fictional)

A boutique clinic in Abdoun was losing new patients to phone tag: appointments could only be made by calling during working hours, and prices stayed a mystery until patients were in the chair.

## The solution

A calm, bilingual site with clear "from" prices and a five-step booking flow that shows each dentist's real availability, so a patient can book at midnight in under a minute.

## Features

- Five-step online booking with live availability
- Treatment menu with durations and starting prices
- Category filters for check-ups, cosmetic, orthodontics and kids
- Dentist profiles with languages and clinic days
- Every "Book" button preselects the treatment or dentist
- Fully bilingual, with mirrored right-to-left Arabic
- Confirmation codes and a downloadable calendar invite
- My appointments: reschedule or cancel up to 24 hours before
- Cost estimator with insurance cover and visit count

## Pages

Home · Treatments · Doctors · Book a visit · My appointments · Costs

## Built with

- [Astro](https://astro.build) and TypeScript
- [GSAP](https://gsap.com) for animation
- English (`/`) and right-to-left Arabic (`/ar`)

## Run it locally

Needs Node 22.12 or newer.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static build in dist/
```

## Code layout

- `src/site/`: the website itself: page sections, content in both languages, and artwork
- `src/layouts/Shell.astro`: HTML shell, photo credits and language switch
- `src/pages/`: the English and Arabic routes

Photos are from [Unsplash](https://unsplash.com), loaded from its CDN, with photographers credited in the site footer.
