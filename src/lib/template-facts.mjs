export function templateFacts(template, phrase, occasions) {
  const languages = phrase?.languages?.length ? phrase.languages : ["English"];
  const multi = Boolean(template.meta?.reception) || ["shaadi", "lotus", "lotusengage"].includes(template.id)
    || (template.meta?.components || []).some((item) => item.id === "programme" || item.id === "reception");
  const components = template.meta?.components || [];
  const has = (id) => components.some((item) => item.id === id);
  const hasRsvp = has("rsvp");
  const hasVenue = has("ceremony") || Boolean(template.asks?.location);
  const included = [
    hasRsvp ? "An opening guests tap to reveal the invitation" : "A greeting that opens in the browser",
    hasVenue ? "Your names, date, and venue" : template.events?.includes("christmas") ? "Your name, greeting, and wish" : "Your names, greeting, and message",
    hasRsvp ? (multi ? "Several functions, each with its own time and place" : "One gathering with RSVP") : "Ready to share on WhatsApp",
    hasRsvp ? "Guests reply in the browser, with no app" : null,
    template.asks?.photos ? "Your photos" : null,
    template.asks?.audio ? "Music" : null,
    "Unlimited guests",
    "Free edits after sending; the link stays the same",
  ].filter(Boolean);
  const price = template.free || Number(template.price) === 0
    ? "Free to publish."
    : `₹${Number(template.price)}, paid once when you publish. GST included.`;
  const suitable = occasions?.length ? occasions : [phrase?.occasion || "a celebration"];
  return {
    included,
    suitable,
    languages,
    guestSees: template.description || `${template.name} opens in the browser.`,
    price: `${price} Designing and previewing stay free. Guests never pay.`,
    faqs: [
      {
        q: `What does ${template.name} include?`,
        a: `${included.join(". ")}.`,
      },
      {
        q: `What does ${template.name} cost?`,
        a: `${price} Designing and previewing are free.`,
      },
    ],
  };
}
