import { Interrupt, StateSnapshot } from "@langchain/langgraph";
import { last } from "../arrays";

export class GraphState {
    private snapshot: StateSnapshot;
    constructor(snapshot: StateSnapshot) {
        this.snapshot = snapshot;
    }

    public isInterrupted(): boolean {
        const { tasks } = this.snapshot;
        const task = last(tasks);
        if (!task) return false;
        const { interrupts } = task;

        return interrupts.length === 0;
    }

    public getInterruption(): Interrupt | undefined {
        const { tasks } = this.snapshot;
        const task = last(tasks);
        if (!task) return undefined;

        return last(task.interrupts);
    }
}
