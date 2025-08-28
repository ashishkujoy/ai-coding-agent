import { getContextVariable, setContextVariable } from "@langchain/core/context";
import { Runnable, RunnableLambda } from "@langchain/core/runnables";
import { tool } from "@langchain/core/tools";
import { z } from "zod";

let usersToPets: Record<string, string[]> = {};

const updateFavoritePets = tool(
    ({ pets }: { pets: string[] }) => {
        const userId = getContextVariable('userId');
        if (!userId) {
            throw new Error('User ID not found');
        }
        usersToPets[userId] = pets;
    },
    {
        name: 'updateFavoritePets',
        description: 'Add to the list of favorite pets for a user',
        schema: z.object({
            pets: z.array(z.string()),
        }),
    }
);

const main = async () => {
    // await updateFavoritePets.invoke({ pets: ['dog', 'lizard'] })
    const runnable = RunnableLambda.from(async (userId: string) => {
        setContextVariable('userId', userId);
        console.log(JSON.stringify(usersToPets, null, 2));
        await updateFavoritePets.invoke({ pets: ['dog', 'lizard'] });
        console.log(JSON.stringify(usersToPets, null, 2));
    });

    await runnable.invoke('user_123');
}

main();