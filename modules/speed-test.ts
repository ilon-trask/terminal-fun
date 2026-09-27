import { render } from "../render";

const URL = "https://google.com";

async function testUploadSpeed() {
  const size = 10 * 1024 * 1024; // 10 MB
  const data = new Uint8Array(size);

  const start = performance.now();

  await fetch(URL, {
    method: "POST",
    body: data,
  });

  const end = performance.now();

  const seconds = (end - start) / 1000;
  const mbps = (size * 8) / seconds / 1_000_000;

  return mbps;
}

const AMOUNT_OF_REQUESTS = 5;

export async function speedTest() {
  let akk = 0;
  for (let i = 0; i < AMOUNT_OF_REQUESTS; i++) {
    try {
      const speed = await testUploadSpeed();
      render(`loading:
[${Array.from({ length: i }, (v, k) => k)
          .map(() => "#")
          .join("")}${Array.from({ length: AMOUNT_OF_REQUESTS - i }, (v, k) => k)
            .map(() => "*")
            .join("")}]
            `);
      akk += speed;
    } catch (e) {
      console.log(e);
      i--;
    }
  }
  render(`upload speed: ${(akk / AMOUNT_OF_REQUESTS).toFixed(2)} Mbps`);
  return "ok";
}
