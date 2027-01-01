/* ─────────────────────────────────────────────────────────────
   MY OFFICE
   Everything a visitor reads or sees comes from this one file.
   Pictures go into  public/pictures/  and are named here.
   All people, companies and numbers below are SAMPLES. Replace them.
   A field you do not need can be deleted. Never leave sample data in.
   ───────────────────────────────────────────────────────────── */
export default {
  demo: true, // set to false when all sample data is gone

  /* ── You ─────────────────────────────────────────────────── */
  name: "Alex Sample", // big neon sign, best under 18 letters
  title: "Product Designer & Developer", // small neon sign, best under 34 letters
  city: "Sample City",
  about: [
    "Hi! I design and build small digital products, from the first sketch to the live site.",
    "This is sample text. Two short paragraphs about you are perfect here: what you do now, and what you enjoy most.",
  ],
  photo: "me.webp", // portrait, stands taller than wide
  logo: "logo.webp", // square. Becomes the big round rug. Delete it and your initials are used

  /* the little person who walks around: you */
  avatar: {
    skin: "#e0a47a",
    hair: "#2b1d17",
    hairStyle: "short", // "short", "long" or "bun"
    cap: true, // false = no cap
    capColor: "#2f6fb0",
    glasses: true,
    top: "#2f6fb0", // hoodie
    trousers: "#2c2f3a",
    shoes: "#f4efe6",
  },

  accent: "#c93f24", // colour of the buttons. White text must be readable on it
  neon: "#ffb870", // colour of the neon signs

  /* delete the ones you do not have */
  links: {
    email: "hello@example.com",
    /* Calendly, Cal.com or Google Calendar: the calendar opens inside the office.
       Any other booking link opens in a new tab.
       "" = the office shows "Coming soon".  false = no booking at all */
    booking: "",
    resume: "https://example.com/resume.pdf",
    website: "",
    github: "https://github.com/",
    linkedin: "https://www.linkedin.com/",
    instagram: "",
    youtube: "",
    x: "",
    behance: "",
    dribbble: "",
  },

  /* ── The computer: your projects (1 to 6 on the screen) ──── */
  projects: [
    {
      name: "PlantPal",
      kind: "Mobile app",
      year: "2026",
      role: "Design and code",
      short: "A sample app that reminds you to water your plants.",
      about: "Sample project. Explain in two sentences what problem it solves and who uses it.",
      points: ["Reminders based on the season", "Photo diary for every plant", "Works without internet"],
      tools: ["React Native", "Firebase", "Figma"],
      pictures: ["plantpal-1.webp", "plantpal-2.webp"], // screenshots, wide ones look best
      link: "https://example.com/plantpal",
      story: "", // link to a case study
    },
    {
      name: "Budget Buddy",
      kind: "Web app",
      year: "2025",
      role: "Solo project",
      short: "A sample dashboard that shows where your money goes.",
      about: "Sample project. Say what you built yourself and what you learned.",
      points: ["Import from a bank file", "Monthly goals", "Clear charts"],
      tools: ["TypeScript", "Next.js", "Postgres"],
      pictures: ["budget-1.webp", "budget-2.webp"],
      link: "https://example.com/budget",
      story: "",
    },
    {
      name: "Trip Board",
      kind: "Website",
      year: "2025",
      role: "Team of three",
      short: "A sample planner for trips with friends.",
      about: "Sample project. Tell what your part in the team was.",
      points: ["Shared day plan", "Votes for places", "One map for everybody"],
      tools: ["Vue", "Node.js", "Mapbox"],
      pictures: ["trip-1.webp", "trip-2.webp"],
      link: "https://example.com/trip",
      story: "",
    },
  ],

  /* ── The trophy shelf (up to 7) ──────────────────────────────
     Order = place on the shelf:
     1 star trophy, 2 framed certificate, 3 big cup, 4 silver medal,
     5 bronze medal, 6 glass crystal, 7 books with a graduation cap */
  awards: [
    { plate: ["HACKATHON", "1st place"], title: "Sample Hackathon winner", when: "2026", text: "Sample award. What did you win, against how many teams, and with what idea?", picture: "photo-2.webp" },
    { plate: ["CERTIFICATE", "UX design"], title: "Sample UX certificate", when: "2025", text: "Sample certificate. Who gave it and what did you learn?", picture: "" },
    { plate: ["TEAM CUP", "Champions"], title: "Sample team championship", when: "2025", text: "Sample award. Sports and clubs count too.", picture: "photo-4.webp" },
    { plate: ["TABLE TENNIS", "2nd place"], title: "Sample city tournament", when: "2024", text: "Sample medal. The table behind you is open, by the way.", picture: "", game: true },
    { plate: ["10K RUN", "Finisher"], title: "Sample city run", when: "2024", text: "Sample medal.", picture: "" },
    { plate: ["500 USERS", "PlantPal"], title: "500 sample users", when: "2026", text: "Sample number. A milestone you are proud of fits here.", picture: "" },
    { plate: ["DEGREE", "Computer science"], title: "Sample degree", when: "2025", text: "Sample school. Your degree or course goes here.", picture: "" },
  ],

  /* ── The photo wall (up to 7) ─────────────────────────────── */
  photos: [
    { picture: "photo-1.webp", text: "Sample photo: speaking at a meetup" },
    { picture: "photo-2.webp", text: "Sample photo: the hackathon trophy" },
    { picture: "photo-3.webp", text: "Sample photo: explaining a new idea" },
    { picture: "photo-4.webp", text: "Sample photo: the cup with the captain" },
    { picture: "photo-5.webp", text: "Sample photo: a short talk" },
    { picture: "photo-6.webp", text: "Sample photo: the whole team" },
    { picture: "photo-7.webp", text: "Sample photo: a sunny day off" },
  ],

  /* ── The career wall (up to 5, newest first) ───────────────── */
  work: [
    { logo: "logo-studio.webp", role: "Founder", place: "Sample Studio", when: "2025 - Now", points: ["Runs a small sample studio.", "Designs and builds websites for local shops."], link: "https://example.com" },
    { logo: "logo-labs.webp", role: "Product Designer", place: "Example Labs", when: "2024 - 2025", points: ["Designed the sample booking flow.", "Tested it with real users every month."], link: "https://example.com" },
    { logo: "logo-cafe.webp", role: "Web Developer", place: "Placeholder Coffee", when: "2023 - 2024", points: ["Built the sample online shop.", "Cut the loading time in half."], link: "" },
    { logo: "logo-club.webp", role: "Volunteer Teacher", place: "Demo Code Club", when: "2022 - 2023", points: ["Taught children their first code.", "Wrote simple lessons."], link: "" },
    { logo: "logo-uni.webp", role: "Student", place: "Sample University", when: "2021 - 2025", points: ["Computer science with a focus on design."], link: "" },
  ],

  /* ── The chalkboard (up to 4) ──────────────────────────────── */
  skills: [
    { title: "Product design", text: "From a rough idea to screens people understand.", tools: "Figma · User tests" },
    { title: "Web apps", text: "Fast, clear and easy to look after.", tools: "TypeScript · React · Node" },
    { title: "Mobile apps", text: "One app for iPhone and Android.", tools: "React Native · Expo" },
    { title: "Automation", text: "Boring work that does itself.", tools: "Python · APIs" },
  ],

  /* ── The bookshelf: résumé, a paper, a blog, a course ──────── */
  shelf: {
    title: "Résumé and reading",
    text: "Sample text. Link your résumé, a blog, a paper or a talk here.",
    picture: "",
    buttons: [["Read my résumé", "https://example.com/resume.pdf"]],
  },

  /* ── The payphone ──────────────────────────────────────────── */
  contact: {
    sign: "Call me.", // two short words
    small: "Book a free 30-minute call",
    title: "Let's talk",
    text: "Sample text. Say when you are free and how fast you answer.",
  },

  /* ── Floor 2: clients, or teachers, team mates and friends ─── */
  floor2: {
    open: true, // false = the lift stays closed
    neon: "CLIENT FLOOR",
    small: "PEOPLE I HAVE WORKED WITH",
    sign: "Floor 2 · Meetings",
    group: "clients", // the word used in the menu

    /* up to 2. Each one sits in a corner with two people and a big screen */
    clients: [
      {
        name: "Sample Bakery",
        kind: "Bakery with an online shop",
        logo: "client-bakery.webp",
        color: "#2f6fb0", // clothes of the two people
        link: "https://example.com",
        hello: "Hi! We are the Sample Bakery. Ask us what Alex did for us.",
        /* questions a visitor can ask. show: what appears on the big screen
           { steps: ["..."] }  { checklist: ["..."] }  { numbers: [["40%", "more orders"]] }
           { picture: "file.webp" }  { video: "file.mp4" }  nothing = the logo */
        questions: [
          { ask: "What did Alex build?", answer: "Our online shop. People order in the evening and pick it up warm in the morning.", show: { title: "From order to oven", steps: ["Order", "Pay", "Bake list", "Pack", "Pick up"] } },
          { ask: "Did it help?", answer: "Yes! These are sample numbers, of course. Yours go here.", show: { title: "After three months", numbers: [["40%", "more orders"], ["2 h", "saved every day"], ["4.9", "stars from guests"]] } },
        ],
        /* a real quote from this person. Delete it if you do not have one */
        testimonial: { text: "This is a sample testimonial. Alex listened first and then built exactly what we needed.", name: "Sam Example", role: "Owner, Sample Bakery" },
      },
      {
        name: "Demo Gym",
        kind: "Gym with an app",
        logo: "client-gym.webp",
        color: "#c0532b",
        link: "https://example.com",
        hello: "Welcome! We are from Demo Gym. Our app was made by Alex.",
        questions: [
          { ask: "Show me the app", answer: "Here is a short sample film of it. Your own video goes here.", show: { video: "sample-film.mp4" } },
          { ask: "How was it tested?", answer: "Step by step, with our members. Every problem went on one list.", show: { title: "Test day", checklist: ["Sign up", "Book a class", "Cancel a class", "Pay", "Reminders", "Large text"] } },
        ],
        testimonial: { text: "Another sample testimonial. Always on time, always clear. Our members love the app.", name: "Kim Placeholder", role: "Manager, Demo Gym" },
      },
    ],

    /* three big frames on the wall. Use a picture, a video or a quote */
    posters: [
      { title: "PlantPal launch", picture: "poster-1.webp", text: "Sample poster for the launch of PlantPal.", link: "https://example.com/plantpal" },
      { title: "A kind word", quote: "Sample quote: calm, quick and very good with details.", name: "Robin Test", role: "Team lead, Example Labs" },
      { title: "Trip Board", picture: "poster-3.webp", text: "Sample poster for Trip Board.", link: "https://example.com/trip" },
    ],

    /* the empty chair: what can people hire you for? */
    seat: {
      sign: "This seat is yours.",
      text: "Tell me what you want built.",
      title: "This seat is yours",
      long: "The bakery got a shop. The gym got an app. What do you need?",
      points: ["A website or an online shop", "An app, from idea to launch", "A fresh design for something old"],
    },
  },

  robot: "Bit", // the name of the little robot that shows you around
  credit: true, // a small "Office by Garvish Dua" line. Thank you for keeping it
};
