import { ALTERNATE_SCREEN, CLEAR, OUT } from "./variables";

declare const process: any

export type Stdin = {
    on: (s: string, cb: (key: any) => void) => void,
    resume: () => void,
    pause: () => void,
    setRawMode: (b: boolean) => void,
    setEncoding: (s: string) => void
}

const STDIN_KEYS = ['on', 'resume', 'pause', 'setRawMode', 'setEncoding'] as const;

export type Stdout = {
    write: (s: string) => void
}

const STDOUT_KEYS = ['write'];

function check<R>(label: 'stdin' | 'stdout', obj: unknown, KEYS: readonly string[]) {
    if (!obj) throw new Error(`no ${label}`)
    if (typeof obj != 'object') throw new Error(`${label} is not an object`)

    const temp = obj as Record<string, unknown>
    KEYS.forEach(key => {
        if (typeof temp[key] !== 'function') throw new Error(`on ${key} key in ${label}`);
    })

    return temp as R
}
const stdin = check<Stdin>('stdin', process.stdin, STDIN_KEYS)
const stdout = check<Stdout>('stdout', process.stdout, STDOUT_KEYS)

export const terminal = { in: stdin, out: stdout, exit: process.exit }
export function start() {
    terminal.in.setRawMode(true);
    // process.stdin.resume();
    terminal.in.setEncoding("utf8");
    terminal.out.write(ALTERNATE_SCREEN); // alternate screen
}
export function stop() {
    terminal.out.write(OUT);
    // process.stdin.setRawMode(false);
    // process.stdin.pause();
    terminal.exit(0);
}
export function clear() {
    terminal.out.write(CLEAR); // clear + home
}
export function getArgs(): string[] {
    return process.argv.slice(2)
}