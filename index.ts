// console.log({
//     isTTY: process.stdout.isTTY,
//     columns: process.stdout.columns,
//     rows: process.stdout.rows,
//     stdinTTY: process.stdin.isTTY,
//     platform: process.platform,
// });

import { clear, getArgs, start, stop, terminal } from "./terminal";
import { EFFECTS, KEYS } from "./variables";
import { speedTest } from './modules/speed_test';

start()

type MenuItem = {
    heading: string,
} & ({
    options: Record<string, MenuItem>,
} | { util: (render: (s: string) => void) => Promise<any> })

// TODO: implement going back logic with multiple screens
const MENU: MenuItem = {
    heading: 'Chose a util',
    options: {
        'speedTest': { heading: 'speed test', util: speedTest },
        'second': {
            heading: 'second',
            options: {
                'nothing': {
                    heading: 'nothing here :)', async util(render) {
                        render("really nothing")
                    },
                }, 'etwas': {
                    heading: 'etwas',
                    options: {}
                }
            }
        }
    }
}
let index = 0;
const path: string[] = [];
function menu() {
    //@ts-ignore
    const node = path.reduce((p, c) => p.options[c], MENU) as MenuItem;
    if (!('options' in node)) throw new Error("options should be there");
    let akk = ''
    const options = node.options
    const optionsKeys = Object.keys(options)
    for (let i = 0; i < optionsKeys.length; i++) {
        if (i == index) akk += EFFECTS.green;
        akk += options[optionsKeys[i]].heading + '  ';
        if (i == index) akk += EFFECTS.reset
    }
    return akk

}
terminal.in.on("data", async (key) => {
    switch (key) {
        case KEYS.up:
            console.log("↑ Up");
            break;
        case KEYS.down:
            console.log("↓ Down");
            break;
        case KEYS.right:
            index++;
            render(menu())
            break;
        case KEYS.left:
            index--;
            render(menu())
            break;
        case '\r':
            //@ts-ignore
            const node = path.reduce((p, c) => p.options[c], MENU) as MenuItem;
            if (!('options' in node)) throw new Error("options should be there");
            path.push(Object.entries(node.options)[index][0])
            index = 0;
            //@ts-ignore
            const newNode = path.reduce((p, c) => p.options[c], MENU) as MenuItem;
            if ('options' in newNode) {
                render(menu())
            } else {
                await newNode.util(render);
                path.pop()
            }
            break
        case "q":
            stop()
            break;
    }
});

function render(str: string) {
    clear()

    console.log(str)
    console.log("q. Quit");
}
function main() {
    const args = getArgs();
    if (args[0] == 'speed') {
        speedTest(render);
        return
    }
    render(menu())
}
main()