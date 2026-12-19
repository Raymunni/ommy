/* Phone demos opened by "Take a look inside". One entry per product; screens are swiped in order. */
window.OMMY_DEMOS = {
  jib: {
    name: "Jib", kind: "Home jobs planner", icon: "img/icon-jib.webp", c: "#73aaff", bg: "#020d1c",
    cta: ["Get Jib", "https://jibapp.com.au"],
    bare: true, w: 640, h: 1297,
    screens: [
      { src: "img/demo-jib-1.webp", cap: "Snap a photo, AI plans the whole job." },
      { src: "img/demo-jib-2.webp", cap: "See it finished, with AI." },
      { src: "img/demo-jib-3.webp", cap: "Plan. Every step, in the right order." },
      { src: "img/demo-jib-4.webp", cap: "Check. DIY safe, or a job for a tradie." },
      { src: "img/demo-jib-5.webp", cap: "Shop. Know the cost. One trip." },
      { src: "img/demo-jib-6.webp", cap: "Every job in one list, by room, with priorities and due dates." },
      { src: "img/demo-jib-7.webp", cap: "Your home's progress, in one gallery." },
    ],
  },
  daytile: {
    name: "Daytile", kind: "Travel planner", icon: "img/icon-daytile.webp", c: "#ffc85c", bg: "#131a30",
    cta: ["Get Daytile", "https://daytile.xyz"],
    screens: [
      { src: "img/demo-daytile-1.webp", cap: "Plans you can see. Every plan is a photo, in its place on the day." },
      { src: "img/demo-daytile-7.webp", cap: "Auto plan fills your open days with AI. Nothing you planned moves." },
      { src: "img/demo-daytile-2.webp", cap: "Your whole trip laid out like a week." },
      { src: "img/demo-daytile-3.webp", cap: "Find things to do, and save the ones you like." },
      { src: "img/demo-daytile-4.webp", cap: "Drag what you saved onto your days." },
      { src: "img/demo-daytile-5.webp", cap: "Ask Tilly, the AI planner, for ideas or changes." },
      { src: "img/demo-daytile-6.webp", cap: "Month, week and day views of the whole trip." },
    ],
    /* the same trip on a computer, where the week view has room to breathe */
    wide: {
      w: 1600, h: 1000,
      screens: [
        { src: "img/demo-daytile-w-ai-1.webp", cap: "Start with a place. Tilly, the AI planner, offers to plan the route." },
        { src: "img/demo-daytile-w-ai-2.webp", cap: "Tilly plans the route: which places, how many nights, and a map of the way." },
        { src: "img/demo-daytile-w-ai-3.webp", cap: "Auto plan fills your open days, one question at a time." },
        { src: "img/demo-daytile-w-week.webp", cap: "Your whole trip laid out like a week, every plan a photo." },
        { src: "img/demo-daytile-w-find.webp", cap: "Things to do, picked for who is travelling." },
        { src: "img/demo-daytile-w-month.webp", cap: "The whole trip at a glance, across every stop." },
      ],
    },
  },
  proof: {
    name: "Proof Universe", kind: "CBT journal", icon: "img/icon-proof.webp", c: "#b79cff", bg: "#0b0f19",
    cta: ["Get Proof Universe", "https://play.google.com/store/apps/details?id=com.proof.proof"],
    screens: [
      { src: "img/demo-proof-3.webp", cap: "A truth sits at the centre as a star. The moments that prove it orbit as planets." },
      { src: "img/demo-proof-1.webp", cap: "Start with the things that are true about you." },
      { src: "img/demo-proof-4.webp", cap: "My Universe: every truth you hold, in one sky." },
      { src: "img/demo-proof-5.webp", cap: "Give each piece of evidence its own world." },
      { src: "img/demo-proof-2.webp", cap: "Design the star for each truth." },
      { src: "img/demo-proof-6.webp", cap: "Built on positive data logging, a CBT technique. A wellbeing tool, not therapy." },
    ],
  },
  sinbin: {
    name: "Sin Bin", kind: "NRL trivia", icon: "img/icon-sinbin.webp", c: "#6dbb6a", bg: "#12251a",
    cta: ["Play in your browser", "https://sinbin.lol"],
    screens: [
      { src: "img/demo-sinbin-1.webp", cap: "Host a game for the room, or play solo." },
      { src: "img/demo-sinbin-2.webp", cap: "Today's Scoreline, the daily game." },
      { src: "img/demo-sinbin-3.webp", cap: "Pick your questions and how many, then kick off." },
      { src: "img/demo-sinbin-4.webp", cap: "Scoreline: name the grand final from the score." },
      { src: "img/demo-sinbin-5.webp", cap: "Right answer, with a fact to go with it." },
    ],
  },
  sy: {
    name: "Second Yellow", kind: "Soccer trivia", icon: "img/icon-secondyellow.webp", c: "#ffd220", bg: "#0f1838",
    cta: ["Play in your browser", "https://secondyellow.lol"],
    screens: [
      { src: "img/demo-secondyellow-1.webp", cap: "Host a game for the room, or play solo." },
      { src: "img/demo-secondyellow-2.webp", cap: "Today's Final Whistle, the daily game." },
      { src: "img/demo-secondyellow-3.webp", cap: "Choose free questions or a pack, and a style of round." },
      { src: "img/demo-secondyellow-4.webp", cap: "A classic question, four answers and one is right." },
      { src: "img/demo-secondyellow-5.webp", cap: "Goal! The right answer and the story behind it." },
    ],
  },
  speccy: {
    name: "Speccy", kind: "AFL trivia", icon: "img/icon-speccy.webp", c: "#ff6b52", bg: "#3a1217",
    cta: ["Play in your browser", "https://speccy.lol"],
    screens: [
      { src: "img/demo-speccy-1.webp", cap: "Host a game for the room, or play solo." },
      { src: "img/demo-speccy-2.webp", cap: "Today's Final Siren, the daily game." },
      { src: "img/demo-speccy-3.webp", cap: "Free questions or a pack, then ball up." },
      { src: "img/demo-speccy-4.webp", cap: "Order Up: tap famous moments in the order they happened." },
      { src: "img/demo-speccy-5.webp", cap: "All four in order, with the year of each." },
    ],
  },
  hag: {
    name: "Have a Go", kind: "Aussie sports trivia", icon: "img/icon-haveago.webp", c: "#ffa24d", bg: "#0b2b34",
    cta: ["Play in your browser", "https://haveago.lol"],
    screens: [
      { src: "img/demo-haveago-1.webp", cap: "Host a game for the room, or play solo." },
      { src: "img/demo-haveago-2.webp", cap: "Today's Photo Finish, the daily game." },
      { src: "img/demo-haveago-3.webp", cap: "Pick a sport pack or the free questions to start." },
      { src: "img/demo-haveago-4.webp", cap: "A classic question about an Aussie sports ad." },
      { src: "img/demo-haveago-5.webp", cap: "Howzat! The answer, with a fact about it." },
    ],
  },
};
