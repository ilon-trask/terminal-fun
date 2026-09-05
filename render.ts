import { clear } from "./terminal";

export function render(str: string) {
  clear();

  console.log(str);
  console.log("q. Quit");
}
