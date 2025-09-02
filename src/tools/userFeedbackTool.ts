import { tool } from "@langchain/core/tools";
import { interrupt } from "@langchain/langgraph";
import { z } from "zod";

export const userFeedbackTool = tool(
    async (input: { question: string }) => {
        const response = await interrupt({ question: input.question });
        return response;
    },
    {
        name: "userFeedback",
        description: "Get feedback from the user",
        schema: z.object({ question: z.string() }),
    },
);
