import {
    AIMessage,
    BaseMessage,
    HumanMessage,
    SystemMessage,
} from "@langchain/core/messages";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import {
    Annotation,
    Command,
    END,
    MemorySaver,
    messagesStateReducer,
    START,
    StateGraph,
} from "@langchain/langgraph";
import "dotenv/config";
import { REQUIREMENT_GATHERING_PROMPT } from "../prompts/requirement-gathering";
import { userFeedbackTool } from "../tools/userFeedbackTool";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { last } from "../arrays";
import { GraphState } from "../models/graphState";
import readline from "readline/promises";
import { IterableReadableStream } from "@langchain/core/utils/stream";

const AgentState = Annotation.Root({
    messages: Annotation<BaseMessage[]>({
        default: () => [],
        reducer: messagesStateReducer,
    }),
});

const gatherRequirement =
    (model: any) => async (state: typeof AgentState.State) => {
        const response: AIMessage = await model.invoke(state.messages);
        const toolCall = last(response.tool_calls || []);
        const nextNode = toolCall ? "tools" : END;

        return new Command({
            goto: nextNode,
            update: { messages: [response] },
        });
    };

const createGraph = () => {
    const memory = new MemorySaver();
    const tools = new ToolNode([userFeedbackTool]);

    const model = new ChatGoogleGenerativeAI({
        model: "gemini-2.5-flash",
    }).bindTools([userFeedbackTool]);

    const stateGraph = new StateGraph(AgentState)
        .addNode("gatherRequirement", gatherRequirement(model), {
            ends: [END, "tools"],
        })
        .addNode("tools", tools)
        .addEdge(START, "gatherRequirement")
        .addEdge("tools", "gatherRequirement")
        .compile({ checkpointer: memory });

    return stateGraph;
};

const main = async () => {
    const config = { configurable: { thread_id: Date.now().toString() } };
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
    });

    const stateGraph = createGraph();

    let stream: IterableReadableStream<any> = await stateGraph.stream({
        messages: [
            new SystemMessage(REQUIREMENT_GATHERING_PROMPT),
            new HumanMessage("Write a fibonacci sequence generator."),
        ],
    }, config);

    while (true) {
        for await (const chunk of stream) {}
        const graphState = new GraphState(await stateGraph.getState(config));
        // console.log(JSON.stringify(graphState, null, 2));
        if (!graphState.isInterrupted()) break;
        const userResponse = await rl.question(
            graphState.getInterruption()?.value.question + "\n",
        );
        stream = await stateGraph.stream(
            new Command({
                resume: { userResponse },
            }),
            config,
        );
    }
    await rl.close();
    const state = await stateGraph.getState(config);
    console.log("Final Messages:", state);
};

main();
