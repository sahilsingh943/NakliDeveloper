# Nakli Developer

A streaming site for engineering videos. It arranges YouTube videos by tech job, plays them on the site, and puts a notepad next to the player.

## What it does

- **Browse by job.** 71 hand-picked videos for ten tech jobs, from forward deployed engineer to Salesforce developer.
- **Watch here.** Videos play in YouTube's own player, so views and ads still go to the people who made them.
- **Take notes.** Each note is tied to a moment in the video. Click its time to jump there.
- **Notes from any AI.** Copy the prompt, ask ChatGPT, Claude, Gemini or another AI, and paste the answer. Lines with timestamps become notes.
- **Pick up where you stopped.** My List, Continue watching and notes work without an account. With one, they follow you to any device.
- **Your own teachers.** Log in with Google to see new tech videos from the YouTube channels you follow, and the tech videos you liked.
- **Dark and light mode**, on desktop and phone.

## Built with

Next.js 16, React 19, TypeScript, plain CSS and Supabase (accounts and database).

## Run it on your computer

You need Node.js 24.

```bash
npm install
npm run dev -- -p 3001
```

Open <http://localhost:3001>. Everything except accounts works without any setup.

## Turn on accounts

1. Create a project on [Supabase](https://supabase.com).
2. Create a file named `.env.local` in this folder. Both values are public and are in your project's API settings. Never put the secret key here.

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```

3. Create the table and the login settings:

   ```bash
   npx supabase login
   npx supabase link --project-ref YOUR-PROJECT
   npx supabase db push --remote
   npx supabase config push
   ```

4. Restart `npm run dev -- -p 3001`.

Supabase's built-in email only reaches members of your own Supabase team. Connect an SMTP service before other people sign up with email.

## Turn on Google login

1. In [Google Cloud](https://console.cloud.google.com), create a project and enable **YouTube Data API v3**.
2. In Google Auth Platform, add these scopes: `openid`, `userinfo.email`, `userinfo.profile`, `youtube.readonly`.
3. Add yourself under **Test users**. Until Google verifies the app, only test users can log in.
4. Create a **Web application** client:
   - JavaScript origin: `http://localhost:3001`
   - Redirect URI: `https://YOUR-PROJECT.supabase.co/auth/v1/callback`
5. In Supabase, open Authentication, then Providers, then Google. Paste the client ID and client secret there. They do not belong in this code.

YouTube does not share watch history with other apps, so the site uses the channels you follow and the videos you liked.

## Your data

- My List, notes and progress are stored in one table, `saved`. Row level security lets each person reach only their own rows.
- What comes from YouTube stays in the browser and is removed on log out.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev -- -p 3001` | Starts the site for development |
| `npm test` | Runs the tests |
| `npm run build` | Builds the site for production |
| `npm start` | Serves the built site |

## Where things are

| Folder | What is in it |
| --- | --- |
| `app/page.tsx` | Landing page |
| `app/browse` | Browse, My List and the job pages |
| `app/watch` | Player and notes |
| `app/(account)` | Log in, sign up and password reset |
| `app/lib` | Video catalog, saving, accounts and YouTube |
| `app/ui` | Shared parts such as the nav bar and video rows |
| `supabase` | Database table and login settings |
| `archive/dark-hall` | An earlier landing page, no longer used |

To add a video, edit `picks` in `app/lib/catalog.ts`.

The videos belong to their creators. This project is not connected to YouTube or Google.
