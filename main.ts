import { cli } from "./src/cli";
import readline from "readline/promises";

const main = async () => {
    const io = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
    });

    await cli({
        in: async (message: string) => io.question(message),
        out: (message: string) => io.write(`${message}\n`),
    });

    await io.close();
};

main();
