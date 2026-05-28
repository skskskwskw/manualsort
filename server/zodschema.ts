import * as z from "zod";

// const sortObjectSchema = new mongoose.Schema({

//     date: T.Date,
//     data: []
// }, {
//     discriminatorKey: "type"
// })
const errorTooLong = "the max amount of elements exceeds 200."
const errorTooShort = "sorting less than two elements is pointless"
const sortObjectSchema = z.object({
    id: z.uuid().default(()=>crypto.randomUUID()),
    requestDate: z.number().default(Date.now),
    data: z.array(z.any()).max(200, errorTooLong).min(2, errorTooShort),
    type: z.enum(["number", "any", "alphabetical"]),
});
export const SortNumber = sortObjectSchema.extend({
    data: z.array(z.number(), "all values must be numbers").max(200, errorTooLong).min(2, errorTooShort),
    type: z.literal("number").default("number"),
});
// export const SortNumber = SortObject.discriminator("number", new mongoose.Schema({
//     data: [Number]
// }))
