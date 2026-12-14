# Ahle Hadees public website

This is the public site for Jamiat Ahle Hadees Hyderabad and Secunderabad. Projects, progress updates, and photos come from the Prayer Track public API.

Open `/admin/login` directly to reach the [Prayer Track admin panel](https://app.ahlehadeeshyd.com/admin). Sign in with the Google account that has Prayer Track admin access, choose a masjid, and open **Projects**. The local preview links to the live Prayer Track app.

## Run locally in PowerShell

From the `ahlehadeeshyd-website` folder, install the locked dependencies on a fresh checkout, then start Vite:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open `http://127.0.0.1:5174`. Vite forwards project and photo reads to `https://api.ahlehadeeshyd.com`.

To test the production build locally:

```powershell
npm.cmd run build
npm.cmd run preview
```

Open `http://127.0.0.1:4173`. Preview includes the same read-only proxy. Check the landing page, Gallery, About App, Fatawa, Projects, and an individual project's updates and photos.
