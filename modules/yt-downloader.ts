import { render } from "../render";
import { execute, readLine } from "../terminal";

const YT_REGEX =
  /^(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)[A-Za-z0-9_-]{11}(?:[?&][^\s]*)?$/;

export async function ytDownloader() {
  render("Paste here the url: ");
  let url = "";
  let test = false;
  do {
    url = (await readLine()).trim();
    test = YT_REGEX.test(url);
    if (test) break;
    console.error("invalid URL: ", JSON.stringify(url));
  } while (!test);
  console.log("downloading: ");
  //TODO: Must hidrate text form user when execute
  render(await downloader(url));
}

export const downloader = (url: string) => {
  return execute(`yt-dlp -P "/Users/myha/Downloads" ${url}`);
};
