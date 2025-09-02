import {
    BaseMessage,
    HumanMessage,
    SystemMessage,
} from "@langchain/core/messages";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { REQUIREMENT_GATHERING_PROMPT } from "../prompts/requirement-gathering";

import { BaseChatModel } from "@langchain/core/language_models/chat_models";
import {
    Annotation,
    Command,
    END,
    MemorySaver,
    messagesStateReducer,
    START,
    StateGraph
} from "@langchain/langgraph";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import "dotenv/config";
import { GraphState } from "../models/graphState";
import { userFeedbackTool } from "../tools/userFeedbackTool";

const RequirementAgentState = Annotation.Root({
    messages: Annotation<BaseMessage[]>({
        default: () => [],
        reducer: messagesStateReducer,
    }),
});

const gatherRequirementNode =
    (model: BaseChatModel) =>
    async (state: typeof RequirementAgentState.State) => {
        const response = await model.invoke(state.messages);
        if (!response.tool_calls) {
            return new Command({
                goto: END,
                update: { messages: [response] },
            });
        }
        return new Command({
            goto: "tools",
            update: { messages: [response] },
        });
    };

const main = async () => {
    const model = new ChatGoogleGenerativeAI({
        model: "gemini-2.5-flash",
    }).bindTools([userFeedbackTool]);

    const toolsNode = new ToolNode([userFeedbackTool]);
    const checkpointer = new MemorySaver();

    const graph = new StateGraph(RequirementAgentState)
        .addNode("tools", toolsNode)
        .addNode("gatherRequirements", gatherRequirementNode(model as any), {
            ends: [END, "tools"],
        })
        .addEdge(START, "gatherRequirements")
        .addEdge("tools", "gatherRequirements")
        .compile({ checkpointer });

    const config = { configurable: { thread_id: Date.now() } };

    const stream = await graph.stream({
        messages: [
            new SystemMessage(REQUIREMENT_GATHERING_PROMPT),
            new HumanMessage("Create a todo application"),
        ],
    }, config);

    for await (const event of stream) {
    }

    const state = new GraphState(await graph.getState(config));
    console.log(state.getInterruption());
};

main();
