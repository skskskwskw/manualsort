import type { RedisClientType } from "redis";

export type RedisStructures = {
    "sort:": {
        id: string;
        data: string;
        requestDate: string;
        type: "number";
        ready: "0" | "1";
    };
};

export type SortRequest = {
    id: string,
    data: number[],
    requestDate: number,
    type: "number",
    ready: 0 | 1
}

export type RedisStructuresParsed = {
    "sort:": SortRequest
}
export type InferStructure<T extends string> = T extends `${infer Prefix}:${string}`
    ? `${Prefix}:` extends keyof RedisStructures
        ? RedisStructures[`${Prefix}:`]
        : unknown
    : unknown;

export type CustomRedisClient = Omit<RedisClientType, "hGetAll" | "hGet"> & {
    hGetAll<T extends string>(key: T): Promise<InferStructure<T>>;
    hGet<T extends string, K extends keyof InferStructure<T>>(
        key: T,
        field: K,
    ): Promise<InferStructure<T>[K]>;
};
