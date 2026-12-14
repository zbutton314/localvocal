# Local Vocal (In Progress)
A directory of vocal ensembles in the Kansas City metro area.

## Details

### Tech Stack
- **Development**: [Cursor](https://cursor.com)
- **Source Control**: [GitHub](https://github.com/zb-umkc/localvocal)
- **Hosting/Infrastructure**: [Railway](https://railway.com/project/d7ce2176-af91-4520-b1e4-bd574faa507e)
- **Security/Traffic**: [Cloudflare](https://dash.cloudflare.com/64379c23d3ce526365d8a9b6b2b56ac9/localvocalkc.org)
- **Domain Registry**: [Namecheap](https://ap.www.namecheap.com/domains/list/)

### Access
- [Local Vocal](https://localvocalkc.org/)
- Log in via Cloudflare

## How It Fits Together

One Node process serves both the API and the website. There is no database: the directory data lives in two JSON files.

```
Browser
  -> Cloudflare (DNS from a Namecheap domain, plus an Access login wall)
    -> Railway (runs the app)
      -> Express server (server/)
           /api/*      reads and writes data/*.json
           all else    serves the React app (client/)

Contact form:  browser -> EmailJS -> email   (does not touch our server)
Coffee widget: browser -> Buy Me a Coffee
```

| Folder / file | What's in it |
| --- | --- |
| `client/src/pages/` | One file per page; routes are listed in `client/src/App.tsx` |
| `client/src/components/` | Header, footer, and `ui/` (shadcn components) |
| `client/public/` | Images |
| `server/routes.ts` | API endpoints, including admin login |
| `server/json-storage.ts` | Reads and writes the JSON files |
| `shared/schema.ts` | Shape of an organization and an ensemble (written with Drizzle, but no database is connected) |
| `data/` | `organizations.json` and `ensembles.json` |

Built with React, TypeScript, Tailwind, and Vite on the front end, and Express on the back end.

## Live Site Status (checked December 2026)

- https://localvocalkc.org is up, but **not public**: every page and API call redirects to a Cloudflare Access login. Who can log in is managed in Cloudflare (Zero Trust > Access).
- **Admin login does not persist on the live site:** refreshing `/admin` logs you out. The server does not set Express's `trust proxy`, so no session cookie is sent from behind a proxy.
- **The "Submit Your Group" form does not send anything.** It shows a success message and discards the input.
- There is no Railway volume, so the live site serves the data files that are in git.
- Still to confirm in the Railway dashboard: which branch deploys, and whether a push deploys automatically.

## Workflow

### First-time setup

Needs Node 20.11 or newer.

```bash
npm install
```

Create a `.env` file in the project root (it is gitignored):

```
ADMIN_PASSWORD=...
SESSION_SECRET=...
PORT=3000
NODE_ENV=development
VITE_EMAILJS_SERVICE_ID=...
VITE_EMAILJS_TEMPLATE_ID=...
VITE_EMAILJS_PUBLIC_KEY=...
VITE_TO_EMAIL=...
```

`ADMIN_PASSWORD` and `SESSION_SECRET` are required. See `EMAILJS_SETUP.md` for the EmailJS values. Railway needs the same variables set in its dashboard.

### Make, view, and test changes

```bash
npm run dev      # http://localhost:3000, admin at /admin
```

- Changes under `client/` show up in the browser immediately.
- Changes under `server/` or to `.env` need a restart (Ctrl+C, then `npm run dev`).

Before pushing:

```bash
npm run check    # type check
npm run build    # confirms the production build works; output goes to dist/
```

There are no automated tests, so click through the pages you changed.

### Publish

```bash
git add <files>
git commit -m "Describe the change"
git push origin main
```

Then check the deploy in Railway and look at the live site.

### Editing directory data

Run the site locally, edit at http://localhost:3000/admin, then commit and push `data/`.

Do not edit data through the live admin page: without a volume, those changes are lost at the next deploy.

## Credits
* **Vision**: Kellyn Button
* **Design/Execution**: Zach Button
* **Development**: Cursor AI (various models)

## Home Page
<img width="1683" height="903" alt="image" src="https://github.com/user-attachments/assets/f253965b-9e39-4f1e-a006-f857d4d5bfb4" />

## About Page
<img width="1682" height="907" alt="image" src="https://github.com/user-attachments/assets/8c80cc46-5da2-4f21-a9a4-12a9497e2aeb" />

## Directory
Our database currently includes 47 unique choral organizations and their 95 ensembles. The directory page is a filterable display, enabling users to quickly find the most relevant groups.
<img width="1683" height="907" alt="image" src="https://github.com/user-attachments/assets/c320428c-491f-442c-b6dd-e5f002821868" />

## Organization Pages
Each organization has a feature page with detailed information, including ensembles, directors, and contact information.
<img width="1684" height="907" alt="image" src="https://github.com/user-attachments/assets/fafbc5c7-b085-489d-9679-6a6cdd0c3217" />

## Group Submissions
A simple form allows users to add/suggest new organizations and ensembles for the directory.
<img width="439" height="619" alt="image" src="https://github.com/user-attachments/assets/a8104c62-390c-4c6b-8702-b0245fd21b22" />

## Admin Panel
The built-in admin forms allow the site administrator to edit and add new ensembles quickly, via a web-based UI.

<img width="299" height="709" alt="image" src="https://github.com/user-attachments/assets/9588f20d-3a6b-4424-a5db-cb80ec1718ce" />
<img width="666" height="804" alt="image" src="https://github.com/user-attachments/assets/26501106-9b92-40d9-afd9-abe7c64cc4f1" />
