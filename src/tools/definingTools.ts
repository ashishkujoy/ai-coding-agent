import { tool } from '@langchain/core/tools';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { z } from 'zod';
import 'dotenv/config';

const multiply = tool(
    ({ a, b }: { a: number; b: number }): number => {
        /**
         * Multiply two numbers.
         */
        return a * b;
    },
    {
        name: 'multiply',
        description: 'Multiply two numbers',
        schema: z.object({
            a: z.number(),
            b: z.number(),
        }),
    }
);

const randomIntToolSchema = z.object({
    min: z.number(),
    max: z.number(),
    size: z.number(),
});

const generateRandomInts = tool(
    ({ min, max, size }: z.infer<typeof randomIntToolSchema>) => {
        const numbers: number[] = [];
        for (let i = 0; i < size; i++) {
            numbers.push(Math.floor(Math.random() * (max - min + 1)) + min);
        }
        return [
            `Successfully generated numbers between ${min} and ${max}:`,
            numbers
        ];
    },
    {
        name: 'generateRandomInts',
        description: 'Generate a list of random integers between min and max',
        schema: randomIntToolSchema,
        responseFormat: 'content_and_artifact'
    }
)

const main = async () => {
    const model = new ChatGoogleGenerativeAI({
        model: "gemini-2.5-flash"
    });
    const modelWithTools = model.bindTools([multiply, generateRandomInts]);

    const response = await modelWithTools.invoke('Generate 5 random numbers between 1 and 100');
    console.log(await generateRandomInts.invoke(response.tool_calls![0]))
    // console.log(JSON.stringify(response.tool_calls, null, 2));

    // const product = await multiply.invoke({ a: 2, b: 3 });
    // console.log(`The product is: ${product}`);

    // const randomNumbers = await generateRandomInts.invoke({
    //     name: "generate_random_ints",
    //     args: { min: 0, max: 9, size: 10 },
    //     id: "123",
    //     type: "tool_call",
    // });
    // const randomNumbers = await generateRandomInts.invoke({ min: 0, max: 9, size: 10 });
    // console.log(`Generated random numbers: ${randomNumbers}`);
};

main();