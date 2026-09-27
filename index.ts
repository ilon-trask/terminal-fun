#!/usr/bin/env bun
import { getArgs, start, stop, terminal } from "./terminal";
import { EFFECTS, KEYS } from "./variables";
import { speedTest } from "./modules/speed-test";
import { ytDownloader } from "./modules/yt-downloader";
import { render } from "./render";

type MenuItem = {
  heading: string;
} & (
    | {
      options: Record<string, MenuItem>;
    }
    | { util: () => Promise<any> }
  );

// TODO: implement going back logic with multiple screens
const MENU: MenuItem = {
  heading: "Chose a util",
  options: {
    speedTest: { heading: "speed test", util: speedTest },
    ytDownloader: { heading: "YT Downloader", util: ytDownloader },
    second: {
      heading: "second",
      options: {
        nothing: {
          heading: "nothing here :)",
          async util() {
            render("really nothing");
          },
        },
        etwas: {
          heading: "etwas",
          options: {},
        },
      },
    },
  },
};

let index = 0;
const path: string[] = [];

function menu() {
  //@ts-ignore
  const node = path.reduce((p, c) => p.options[c], MENU) as MenuItem;
  if (!("options" in node)) throw new Error("options should be there");
  let akk = "";
  const options = node.options;
  const optionsKeys = Object.keys(options);
  for (let i = 0; i < optionsKeys.length; i++) {
    if (i == index) akk += EFFECTS.green;
    akk += options[optionsKeys[i]].heading + "  ";
    if (i == index) akk += EFFECTS.reset;
  }
  return akk;
}

const menuKeysHandler = async (key: string) => {
  switch (key) {
    case KEYS.up:
    case "k":
      console.log("↑ Up");
      break;
    case KEYS.down:
    case "j":
      console.log("↓ Down");
      break;
    case KEYS.right:
    case "l":
      index++;
      render(menu());
      break;
    case KEYS.left:
    case "h":
      index--;
      render(menu());
      break;
    case "\r":
      //@ts-ignore
      const node = path.reduce((p, c) => p.options[c], MENU) as MenuItem;
      if (!("options" in node)) throw new Error("options should be there");
      path.push(Object.entries(node.options)[index][0]);
      index = 0;
      //@ts-ignore
      const newNode = path.reduce((p, c) => p.options[c], MENU) as MenuItem;
      if ("options" in newNode) {
        render(menu());
      } else {
        terminal.in.off("data", menuKeysHandler);
        await newNode.util();
        terminal.in.on("data", menuKeysHandler);
        path.pop();
      }
      break;
  }
};

function main() {
  start();
  const args = getArgs();

  switch (args[0]) {
    case "speed":
      speedTest();
      break;
    case "yt":
    case "yt-downloader":
      ytDownloader();
      break;
  }

  render(menu());
}

terminal.in.on("data", (key) => {
  if (key.toString() === "\x03") {
    stop();
  }
  if (key == "q") stop();
});

terminal.in.on("data", menuKeysHandler);

main();
