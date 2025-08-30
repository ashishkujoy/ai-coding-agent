const getUserInput = (io: IO) => {
    return io.in("> ");
};

type IO = {
    in: (message: string) => Promise<string>;
    out: (message: string) => void;
};

export const cli = async (io: IO) => {
    let shouldContinue = true;
    while (shouldContinue) {
        const userInput = await getUserInput(io);
        if (userInput.trim().toLowerCase() === "exit") {
            shouldContinue = false;
            continue;
        }
        io.out(`You entered: ${userInput}`);
    }
};
