import { Marked } from "marked";

const escape = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

/**
 * Agents quote what they read, some of it written by strangers, so its HTML
 * is shown as text, links only go to web pages, and images (which load as
 * soon as they're shown) become their address.
 */
const marked = new Marked({
  renderer: {
    html: ({ text }) => escape(text),
    image: ({ href, text }) => escape(`${text} (${href})`),
    link({ href, tokens }) {
      const label = this.parser.parseInline(tokens);
      return /^https?:\/\//i.test(href)
        ? `<a href="${escape(href)}" target="_blank" rel="noopener noreferrer">${label}</a>`
        : label;
    },
  },
});

/** What an agent says, as HTML that's safe to show. */
export const renderAgentMarkdown = (text: string): string => marked.parse(text, { async: false });
