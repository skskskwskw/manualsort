"use strict";

/*TODO: very important todo yes indeed 
you must implement i mmean you MUST IMPLEMENT THE OTHER TYPES OF SORTING STUFF YOU KNOW LIKE EVERYTHING IS NUMBER
DEFAULT WHICH MAKES SOME SENSE BUT THAT'S NOT THE POIINT OF THE PROJECT SO YOU GOTTA ADD AT LEAST VALIDATION OF THE
TYPE AND IMPLEMENT NUMBER AND EVERYTHING ELSE IS UNKNOWN BUT NOT EVEYRHTING BE NUMBER BECAUSE THAT IS NOT
WHAT I WAS THINGKING WHEN MAKING THIS THING*/

import express, {
    Router,
    Request,
    Response,
    NextFunction,
} from "express";
import type { RedisClientType } from "redis";
import { createClient } from "redis";
// import { SortObject, SortNumber, SortAny, SortAlphabetical } from "./schema.js";
import { SortNumber } from "./zodschema.js";
import * as z from "zod";
import mongoose from "mongoose";
import type {RedisStructures, RedisStructuresParsed, SortRequest, CustomRedisClient} from "./types.d.ts"

export const api = Router();
const redisClient = createClient() as CustomRedisClient;
const sub = redisClient.duplicate();
await redisClient.connect();
await sub.connect();
const EXPIRATION_TIME = 10000;
api.use(express.json());

// const requests = new Map();
await redisClient.configSet("notify-keyspace-events", "Ex");
await sub.pSubscribe("__keyevent@0__:expired", async (key) => {
    console.log("expiring:", key);
    await redisClient.zRem("sorts", key);
});
async function validateSort(
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction,
) {
    const id = req.params.id;
    const sortRequest = await redisClient.hGetAll(`sort:${id}`);
    if (!Object.keys(sortRequest).length) {
        return res.status(404).send("sort not found");
    }
    next();
}

api.post("/sort", async (req, res) => {
    const type = req.body?.type;
    if (!type) {
        return res.status(400).send("missing type");
    }
    const data = req.body?.data;
    if (!data) {
        return res.status(400).send("missing data");
    }
    const createdSort = SortNumber.safeParse({ data });
    console.log(data);
    if (!createdSort.success) {
        console.log("zod error:", createdSort.error);

        return res.status(400).send(createdSort.error);
    }
    // const persistent = req.body?.persistent ?? false;
    switch (type) {
        case "number":
            const { type, data, requestDate, id } = createdSort.data;
            await redisClient.hSet(`sort:${id}`, {
                id,
                type,
                data: JSON.stringify(data),
                requestDate,
                ready: 0,
            });
            await redisClient.zAdd("sorts", {
                score: requestDate,
                value: `sort:${id}`,
            });
            break;
        default:
            return res.status(400).send("invalid type");
    }
    await redisClient.pExpire(`sort:${createdSort.data.id}`, EXPIRATION_TIME);
    const id = createdSort.data.id;
    // const entry = {};
    // entry.promise = new Promise((_resolve, rej) => {
    //     entry.resolve = _resolve;
    // });
    // requests.set(id, entry);
    // const awresult = await requests.get(id).promise;
    return res.status(200).json({
        id,
    });
});
api.get("/get/:id", async (req, res) => {
    const expireResult = await redisClient.pExpire(
        `sort:${req.params.id}`,
        EXPIRATION_TIME,
    );
    if (!expireResult) {
        return res.status(404).send("the request does not exist");
    }
    const ready = parseInt(
        await redisClient.hGet(`sort:${req.params.id}`, "ready"),
    );
    const data = await redisClient.hGet(`sort:${req.params.id}`, "data");
    return res.status(200).json({
        ready,
        data: ready ? JSON.parse(data) : null,
    });
});
api.use("/sort/:id", validateSort);
api.post(
    "/sort/:id/resolve",
    async (
        req: Request<{ id: string }, {}, { data?: Array<unknown> }>,
        res,
    ) => {
        const sortRequest = await redisClient.hGetAll(`sort:${req.params.id}`);
        // z.array(z.number(),"all values must be a number").length(sortRequest.data.length)
        let errors400 = [];
        if (!req.body.data) {
            errors400.push("missing data");
        }
        if (!req.body.data?.every((n) => Number.isFinite(n))) {
            errors400.push("all values must be a number");
        }
        if (req.body.data?.length !== JSON.parse(sortRequest.data).length) {
            errors400.push(
                `length mismatch: length of sent array: ${req.body.data?.length}. length of target array: ${JSON.parse(sortRequest.data).length}`,
            );
        }
        if (errors400.length) {
            return res.status(400).json(errors400);
        }
        await redisClient.hSet(`sort:${req.params.id}`, {
            data: JSON.stringify(req.body.data),
            ready: 1,
        });
        res.status(200).send("resolved successfully");
    },
);
