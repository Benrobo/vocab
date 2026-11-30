import { createCn } from "cn/config";

export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [{ text: ["large-title", "word"] }],
      shadow: [
        {
          shadow: [
            "card",
            "glass",
            "knob",
            "press",
            "raised",
            "selected",
            "sheet",
            "thumb",
            "toast",
          ],
        },
      ],
      rounded: [{ rounded: ["sheet"] }],
    },
  },
});
