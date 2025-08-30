import yargs from "yargs";
import { hideBin } from "yargs/helpers";
import { cli } from "./src/cli";

const main = () => {
    const args = yargs(hideBin(process.argv)).parse() as any;
    delete args["$0"];
    args["userMessage"] = args["_"];
    delete args["_"];

    cli(args);
};

main();
