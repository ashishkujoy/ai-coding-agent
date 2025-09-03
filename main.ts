import {
    Annotation,
    END,
    MemorySaver,
    START,
    StateGraph,
} from "@langchain/langgraph";

const NestedState = Annotation.Root({
    nestedState1: Annotation<string>(),
    nestedState2: Annotation<string>(),
});

const TopLevelState = Annotation.Root({
    state1: Annotation<string>(),
    state2: Annotation<string>(),
    nested: Annotation<typeof NestedState.State>(),
});

const updateState1 = (state: typeof TopLevelState.State) => {
    return { state1: "Updated State 1" };
};

const updateState2 = (state: typeof TopLevelState.State) => {
    return { state2: "Updated State 2" };
};

const updateNestedState1 = (state: typeof TopLevelState.State) => {
    return {
        nested: {
            ...state.nested,
            nestedState1: "Updated Nested State 1" + Date.now().toString(),
        },
    };
};

const updateNestedState2 = (state: typeof TopLevelState.State) => {
    return {
        nested: {
            ...state.nested,
            nestedState2: "Updated Nested State 2" + Date.now().toString(),
        },
    };
};

const createChildGraph = () => {
    const graph = new StateGraph(TopLevelState)
        .addNode("updateState1", updateNestedState1)
        .addNode("updateState2", updateNestedState2)
        .addEdge(START, "updateState1")
        .addEdge("updateState1", "updateState2")
        .addEdge("updateState2", END)
        .compile();

    return graph;
};

const main = async () => {
    const checkpointer = new MemorySaver();
    const graph = new StateGraph(TopLevelState)
        .addNode("updateState1", updateState1)
        .addNode("updateState2", updateState2)
        // .addNode("updateNestedState", updateNestedState)
        .addNode("updateNestedState", createChildGraph())
        .addEdge("updateState1", "updateNestedState")
        .addEdge("updateNestedState", "updateState2")
        .addEdge(START, "updateState1")
        .addEdge("updateNestedState", END)
        .compile({ checkpointer });

    const config = {
        configurable: {
            thread_id: Date.now().toString(),
        },
    };

    const response = await graph.invoke({
        state1: "Initial State 1",
        state2: "Initial State 2",
        nested: {
            nestedState1: "Initial Nested State 1",
            nestedState2: "Initial Nested State 2",
        },
    }, config);

    console.log("Final State:", response);
};

main();
