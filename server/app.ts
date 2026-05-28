//@ts-nocheck
import express from "express";
import mongoose from "mongoose";
// import { SortNumber } from "./schema.js";
import cors from "cors";
// import { SortObject, SortNumber, SortAny, SortAlphabetical } from "./schema"
import { api } from "./api.js";
import { createClient } from "redis";
import { log } from "console";
const app = express();
const redisClient = createClient();
await redisClient.connect();
// mongoose.connect("mongodb://127.0.0.1:27017/manualsort");
// app.use(
//     cors({
//         origin: "http://localhost:5173",
//     }),
// );
app.use(cors());
// app.use((req,res,next) => {
// console.log(req.host)
//     next()
// })
app.use("/api", api);
app.get("/sort", async (req, res) => {
    const { from = 0, to = 40 } = req.query;
    log(from,to)
    if (Number.isNaN(from) || Number.isNaN(to)) {
        return res
            .status(400)
            .send(
                `${Number.isNaN(from) ? "from must be a number " : ""}${Number.isNaN(to) ? "to must be a number" : ""}`,
            );
    }

    const keys = await redisClient.zRange("sorts", from, to);
    const pipeline = redisClient.multi();
    console.log(keys);
    for (const key of keys) {
        pipeline.hGetAll(key);
    }
    const results = (await pipeline.exec()).map((entry) => {
        const data = JSON.parse(entry.data);
        return { ...entry, data, length: data.length };
    });
    // .map(async (key) => {
    //     const prefix = "sort:";
    //     if (key.startsWith(prefix)) {
    //         const sort = await redisClient.hGetAll(key)
    //         return { id: key.slice(prefix.length), length: sort.data.length, data: sort.data };
    //     }
    // }));
    console.log(results);
    return res.json(
        // await SortNumber.find()
        //     .select("data type")
        //     .skip(from)
        //     .limit(to - from),
        results,
    );
});

app.get("/sort/random", async (req, res) => {
    const randomResult = await redisClient.hGetAll(
        await redisClient.zRandMember("sorts"),
    );
    const data = JSON.parse(randomResult.data)
    return res.json({...randomResult, data, length: data.length});
});
app.get("/sort/:id", async (req, res) => {
    if (!(await redisClient.exists(`sort:${req.params.id}`)))
        return res.status(404).send("sort not found");
    const result = await redisClient.hGetAll(`sort:${req.params.id}`);
    console.log(result);
    result.data = JSON.parse(result.data);
    res.json(result);
});

app.listen(3000, console.log("listeting to port 3000"));
// fetch("http://127.0.0.1:3000/api/sort", {method: "POST", body: JSON.stringify({type: "number", data:[1,23,4,1,23,4,1]}), headers: {"Content-Type": "application/json"}})
