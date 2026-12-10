/** Brand + navigation config. Rename the platform here. */
export const siteConfig = {
  name: "Undercurrent",
  tagline: "Where emerging artists rise.",
  mainNav: [
    { href: "/", label: "Home" },
    { href: "/emerging", label: "Emerging" },
    { href: "/major", label: "Major Artists" },
    { href: "/collaborations", label: "Collabs" },
    { href: "/community", label: "Talk the Drop" },
    { href: "/premium", label: "Plans" },
  ],
  /** Shown before anyone enters a Talk the Drop room (and pinned inside it). */
  roomNotice: {
    title: "Heads up — industry ears in the room",
    body: "Label executives and tastemakers could be present. Please be mindful of what you share and how you treat others.",
  },
};
