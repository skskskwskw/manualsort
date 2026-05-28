import mongoose from "mongoose"

const T = mongoose.Schema.Types;

const sortObjectSchema = new mongoose.Schema({

    date: T.Date,
    data: []
}, {
    discriminatorKey: "type"
})
export const SortObject = mongoose.models.SortObject || mongoose.model("SortObject", sortObjectSchema, "sortobjects")
sortObjectSchema.virtual('length').get(function() {
    return this.data.length
})
sortObjectSchema.set('toJSON', {virtuals: true})
sortObjectSchema.set('toObject', { virtuals: true })
export const SortNumber = SortObject.discriminator("number", new mongoose.Schema({
    data: [Number]
}))

export const SortAny = SortObject.discriminator("any", new mongoose.Schema({
    data: [{}]
}))

export const SortAlphabetical = SortObject.discriminator("alphabetical", new mongoose.Schema({
    data: {
        type: [String],
        maxlength: 600
    }
}))