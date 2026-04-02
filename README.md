# Intern Baseball Cards

Static public roster for GitHub Pages.

## What This Version Publishes

- Public intern photo
- Name
- School
- Degree
- Graduation date
- Previous internships
- Interviewers
- Program or source
- Print-ready baseball card sheets

## Data Source

The site reads from [data/interns.json](./data/interns.json).

Each published record should look like this:

```json
{
  "id": "sample-melanie-harvey",
  "name": "Melanie Harvey",
  "school": "Hard Knocks",
  "degree": "Wannabe Canadian",
  "graduationDate": "2026-04",
  "previousInternships": ["What's an internship?"],
  "interviewers": ["Nobody"],
  "source": "Walked in off the street",
  "photoUrl": "./data/photos/placeholder.svg"
}
```

## Photos

- Put published photos in [data/photos](./data/photos)
- Reference each photo with `photoUrl` in `data/interns.json`
- Only public photos and public basic data should go in this repo

## Run

Open [index.html](./index.html) in a browser, or host the folder as a static site.

## GitHub Pages

This version is designed for static hosting:

1. Commit `index.html`, `styles.css`, `public-app.js`, `data/interns.json`, and the `data/photos` files.
2. Enable GitHub Pages for the repo.
3. Update `data/interns.json` and `data/photos` whenever the public roster changes.

## Important

- This version does not store private documents.
- This version does not support runtime uploads.
- To update the live site, edit `data/interns.json`, add or replace photos in `data/photos`, and republish the repo.
