// const unsorted = [2,1,3]
// [2, 8, 15, 288, 7, 67, 54, 45, 28, 16, 9, 269];
import { humanSort } from "./humanSort.ts";

const unsortedRandomArray = () =>
    Array.from({ length: Math.round(Math.random()*40)+3 }).map((_) => Math.round(Math.random() * 999));
const unsorted = unsortedRandomArray();
console.log("sending", unsorted);

const sorted = await humanSort(unsorted).catch((e) => console.log(e));
console.log("got this back", sorted);

// const interval = setInterval(async () => {
//     const unsorted = unsortedRandomArray()
//     console.log("sending", unsorted);
//     const sorted = await humanSort(unsorted).catch((e) => console.log(e));
//     console.log("got this back", sorted);
// }, 2000);
