import { tool } from "@langchain/core/tools";
import { interrupt } from "@langchain/langgraph";
import { z } from "zod";

export const userFeedbackTool = tool(
    async (input: { question: string }) => {
        const { userResponse } = await interrupt({ question: input.question });
        return userResponse;
    },
    {
        name: "takeUserInput",
        description:
            "Get input from the user. Use this tool to ask for clarification or additional information.",
        schema: z.object({ question: z.string() }),
    },
);
