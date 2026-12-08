import { Node, mergeAttributes, CommandProps } from "@tiptap/react";

export type CalloutTone = "lime" | "slate" | "amber";

/**
 * Custom Tiptap block node representing Onnesha editorial callout cards
 * (preserves existing lime/slate callout divs when editing articles inline).
 */
export const CalloutBox = Node.create({
  name: "calloutBox",
  group: "block",
  content: "block+",
  defining: true,

  addAttributes() {
    return {
      tone: {
        default: "lime" as CalloutTone,
        parseHTML: (element: HTMLElement) => {
          const explicit = element.getAttribute("data-callout-tone");
          if (explicit === "slate" || explicit === "amber" || explicit === "lime") {
            return explicit;
          }
          const cls = element.getAttribute("class") || "";
          if (cls.includes("bg-slate-900")) return "slate";
          if (cls.includes("bg-amber-")) return "amber";
          return "lime";
        },
        renderHTML: (attributes: Record<string, unknown>) => ({
          "data-callout-tone": attributes.tone,
        }),
      },
    };
  },

  parseHTML() {
    return [
      { tag: 'div[data-callout="true"]' },
      {
        tag: "div",
        getAttrs: (element: string | HTMLElement) => {
          if (typeof element === "string") return false;
          const cls = element.getAttribute("class") || "";
          const isLimeCallout = cls.includes("bg-lime-50") && cls.includes("border-l-4");
          const isSlateCapsule = cls.includes("bg-slate-900") && cls.includes("rounded-2xl");
          const isChecklistBox = cls.includes("rounded-2xl") && cls.includes("border-slate-200") && cls.includes("p-6");
          return isLimeCallout || isSlateCapsule || isChecklistBox ? {} : false;
        },
      },
    ];
  },

  renderHTML({ HTMLAttributes }: { HTMLAttributes: Record<string, unknown> }) {
    const tone = (HTMLAttributes["data-callout-tone"] as CalloutTone) || "lime";
    const classMap: Record<CalloutTone, string> = {
      lime: "my-6 p-5 sm:p-6 rounded-2xl bg-lime-50 border-l-4 border-lime-500 shadow-sm text-slate-800 text-base sm:text-lg font-medium leading-relaxed",
      slate: "my-6 p-5 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200 text-slate-800 shadow-sm leading-relaxed",
      amber: "my-6 p-5 sm:p-6 rounded-2xl bg-amber-50 border-l-4 border-amber-400 shadow-sm text-slate-800 text-base leading-relaxed",
    };

    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-callout": "true",
        class: classMap[tone] || classMap.lime,
      }),
      0,
    ];
  },

  addCommands() {
    return {
      setCalloutBox:
        (tone: CalloutTone = "lime") =>
        ({ commands }: CommandProps) => {
          return commands.wrapIn(this.name, { tone });
        },
      toggleCalloutBox:
        (tone: CalloutTone = "lime") =>
        ({ commands }: CommandProps) => {
          return commands.toggleWrap(this.name, { tone });
        },
    } as Record<string, unknown>;
  },
});
