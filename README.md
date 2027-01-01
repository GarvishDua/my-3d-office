# Your own 3D office, as a portfolio

![A 3D office with a desk, trophies and photos](docs/preview.jpg)

**Copy the block below, paste it into your AI, answer its questions. That is all.**

Use the copy button in the corner of the block. It works best with an AI that can work on your computer (Claude Code, Codex, Cursor, Antigravity and so on). A normal chat like ChatGPT, Claude or Gemini works too, you will only click a little more yourself.

~~~~text
Build my personal 3D office portfolio from this template and put it online:
https://github.com/GarvishDua/my-3d-office

It is a website: a 3D office people can walk around in. My projects are on the
computer, my wins on the trophy shelf, my photos on the wall, my jobs on the
career wall, and my clients sit on the second floor and talk about our work.
Right now it is filled with a made-up person called Alex Sample. Replace all of
it with me.


=== ABOUT ME (I fill in what I have. Anything empty: ask me) ===

Name:
What I do, in a few words:
City:
A little about me:
Projects (name, what it does, tools, link):
Wins (awards, certificates, medals, milestones):
Jobs, studies, volunteering (role, place, years):
Skills:
Clients (name, what I did for them, result):
Testimonials (exact words, name, role):
Links (e-mail, résumé, GitHub, LinkedIn, Instagram):
Booking link (Calendly, Cal.com or Google Calendar. Empty = "Coming soon"):
How my character should look (skin, hair, glasses, cap, clothes):
My favourite colour:
Folder with my photos, screenshots and logos:


=== YOUR JOB ===

You are my builder. I may not be technical, so use simple words, do every step
you can do yourself, and never ask me to edit code.

1. LOOK FIRST
   Can you run commands and edit files?
   - Yes: copy the template into a new folder and read my-office.js. If you are
     already inside this project, use it. You need Node.js 20.19 or newer. If
     it is missing, help me install it.
   - No: use "ONLY A CHAT" at the end.

2. ASK ME
   Read what I wrote above, and my résumé or website if I gave you one. Then ask
   only for what is missing, at most 5 short questions at a time. I can say
   "skip" to anything. Good questions: What are you most proud of? Who did you
   help, and what changed for them? Which pictures do you have?

   Always ask about booking: "Do you have a link where people can book a call
   with you, from Calendly, Cal.com or Google Calendar?"
   - Yes: put it into links.booking. It must open the calendar of one meeting,
     like https://calendly.com/my-name/30min
   - No, but I want one: guide me one step at a time. Make a free Calendly or
     Cal.com account, connect my calendar, set the hours I am free, make one
     30-minute meeting, copy its link and give it to you
   - Not now: leave links.booking empty. The office then shows "Coming soon".
     I can add the link any time later
   - I never want booking: set links.booking to false

3. ONLY THE TRUTH
   Never invent projects, clients, numbers, awards, quotes or links. A
   testimonial is only used with the exact words and the name I gave you. Ask me
   if the client agreed to be shown. You may make my own sentences shorter and
   clearer. If I have nothing for a place, delete it. Never publish phone
   numbers, home addresses, passwords or keys.

4. FILL IN my-office.js
   This one file holds everything. Keep its structure, the comments explain
   every field. Change nothing in src/. What goes where:
   - projects: 1 to 6, best one first. short = one sentence, up to 80 letters.
     pictures = wide screenshots
   - awards: up to 7. Their order picks the object: star trophy, framed
     certificate, cup, silver medal, bronze medal, crystal, books with a
     graduation cap. plate = two very short lines, up to 16 and 24 letters.
     Use game: true on one of them if table tennis fits me
   - photos: up to 7. 3 frames are wide and 4 are tall, the office sorts them
   - work: up to 5, newest first, 2 short points each
   - skills: up to 4
   - shelf: my résumé, a blog, a talk or a paper
   - contact: words for the payphone
   - floor2.clients: up to 2. Each gets 1 to 5 questions a visitor can ask, a
     short answer, and something for the big screen: steps, checklist, numbers,
     picture or video. A testimonial shows up by itself as an extra question
   - floor2.posters: up to 3. A picture, a video or a quote. More testimonials
     fit here
   - floor2.seat: what people can hire me for
   - avatar, accent, neon: my look and my colours
   No clients? Use the floor for team mates, teachers or people I helped, and
   change its neon, small, sign and group words. Nothing at all?
   Set floor2.open to false.
   Name: up to 18 letters look best. Title: up to 34.
   At the end set demo to false.

5. PICTURES
   Put them into public/pictures/ with simple names like my-app-1.jpg. Use JPG,
   PNG, WEBP, SVG or MP4. Turn HEIC photos into JPG. Big photos are made smaller
   by themselves. If a picture is missing, leave the field empty: the office
   draws something nice there. Then delete the sample pictures.

6. TEST
   Run: npm install, npm run check, npm run build, npm run preview
   Fix everything the check marks with ✗ and shorten what it calls long. Open the
   preview and, if you can, look at it yourself: the name on the wall, the
   computer, the trophies, the photos, the second floor, and once in phone size.
   Press "Book a call" at the payphone and at the empty chair: my calendar must
   open, or "Coming soon" if I gave no link.
   Then give me the preview link and ask what I want to change.

7. PUT IT ONLINE, only after I say yes
   Tell me that everybody on the internet will be able to see it. Use what I
   already have:
   - Vercel: log in with "npx vercel login", then "npx vercel --prod"
   - GitHub Pages: make a new repository in my account and push the project to
     its main branch. I open Settings > Pages and choose Source: GitHub Actions.
     Then run the workflow "Put my office online" in the Actions tab
   Logging in is my part, never ask me for a password or a key. Open the live
   link, check that it works, and give it to me with one short text I can post.


=== ONLY A CHAT (you can not run commands) ===

Do steps 2 and 3 with me. If you can not open the link, ask me to paste
my-office.js from the repository. Then give me the complete finished my-office.js
in one block, with nothing left out, and these steps, one at a time:
   a. Make a free account on github.com and open the template link
   b. Green button "Use this template", then "Create a new repository". Public,
      and give it a name
   c. Open my-office.js, click the pencil, replace everything with your block,
      then "Commit changes"
   d. Open public/pictures, "Add file", "Upload files", and drop my pictures in.
      Tell me the exact file name for each one
   e. Settings > Pages > Source: GitHub Actions
   f. Actions > Put my office online > Run workflow. After about 2 minutes the
      link is shown there
If the run turns red, ask me to paste the red text and fix it.

Start now with step 1.
~~~~

## Want to change it by hand?

Everything is in [my-office.js](my-office.js), pictures are in `public/pictures/`.

```
npm install
npm run dev
```

`npm run check` tells you about missing pictures and texts that are too long. Add `?plain` to the address to see the simple page for people who prefer to read.

## Booking a call

The payphone and the empty chair on the second floor both have a "Book a call" button. **You do not need a database, a server or any keys.** Your booking site saves the meetings and sends the emails.

| `links.booking` in my-office.js | What visitors see |
|---|---|
| `""` (the default) | A calendar that says "Coming soon", and your email button |
| A Calendly, Cal.com or Google Calendar link | Your real calendar, inside the office |
| Any other booking link | A button that opens your calendar in a new tab |
| `false` | No booking, only your email button |

To switch it on, paste your link, for example `booking: "https://calendly.com/my-name/30min"`, and publish again. For Google Calendar use the long link that starts with `https://calendar.google.com/`.

## Good to know

- Free to use and change, also for paid work ([MIT](LICENSE)).
- 3D models and materials: [Poly Haven](https://polyhaven.com) (CC0). Font: [Kanit](https://fonts.google.com/specimen/Kanit) (OFL). Built with [three.js](https://threejs.org).
- Alex Sample, the companies, numbers and quotes in the demo are made up.
- Made by [Garvish Dua](https://garvishduaportfolio.vercel.app/?utm_source=3d-office-template). Built one? Tag me, I want to walk through it.
