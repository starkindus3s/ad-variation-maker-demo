// The sample brief and brand. All of it is made up. The page starts from this, then saves your changes in the browser.
const SAMPLE = {
  shop: "Saucerside Coffee",
  background: "#F4B63F", ink: "#2B1524",
  logo: typeof SAMPLE_LOGO === "string" ? SAMPLE_LOGO : "",   // from sample-logo.js
  photo: "", rights: false,
  facts: "Any coffee is $3 from 2 to 5 p.m., so 3 p.m. is included.\nOrder ahead by phone: ready in 5 minutes.\nTwo coffees and a slice of cake: $9.",
  avoid: "cheap, discount, energy boost",
  ends: "",
  approver: "", proof: "",
  ads: [
    { headline: "Meet your 3 p.m. coffee.",        detail: "Any coffee is $3, 2 to 5 p.m.", button: "See the menu", picture: "clock",   use: "drawing", read: [] },
    { headline: "Skip the line. Order ahead.",     detail: "Ready in 5 minutes.",           button: "Order now",    picture: "queue",   use: "drawing", read: [] },
    { headline: "Bring a friend. Share the cake.", detail: "Two coffees and a slice, $9.",  button: "See the menu", picture: "friends", use: "drawing", read: [] },
  ],
  approvals: [],
};
