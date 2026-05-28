<script lang="ts" setup>
import { computed, onMounted, provide, ref, toRef, unref, watch } from 'vue';
import SortElement from './SortElement.vue';
import type { Ref } from 'vue';
import type { SwapEvent } from '@/types/events';
import router from '@/router';
const props = defineProps<{
    data: number[],
    id: string
}>();

// const sortData = toRef(props.data)
// const sortData = ref(props.data);

// function moveX(x) {

// }
const sortData: Ref<{ value: number, index: number }[]> = ref(
    props.data.map((v, i) =>
        Object.freeze(({ value: v as number, index: i as number }))
    )
)
watch(() => props.data, () => sortData.value = props.data.map((v, i) =>
    Object.freeze(({ value: v as number, index: i as number }))
))

function swap(e: SwapEvent) {
    console.log(`swapping ${e.from} and ${e.to}`);
    if (sortData.value[e.from] === undefined || sortData.value[e.to] === undefined) { throw new Error(`invalid indexes: ${e}`) }
    const dir = Math.sign(e.from - e.to)
    for (let i = e.from; i !== e.to; i -= dir) {
        if (i > props.data.length*2) {
            console.error("I FUCKING IMPLODED");
            break
        }
        [sortData.value[i-dir], sortData.value[i]] =
            [sortData.value[i]!, sortData.value[i-dir]!]
    }
}
const drag = ref(false)
const sorted = ref(false)
watch(() => drag, () => console.log(drag.value))

async function submit() {
    const response = await fetch(`http://127.0.0.1:3000/api/sort/${props.id}/resolve`, {
        body: JSON.stringify({
            data: sortData.value.map(v => v.value),
            type: 'number'
        }),
        method: "POST",
        headers: {
            "Content-Type": 'application/json'
        }
    })
    const text = await response.text()
    console.log(text);
    console.log(await router.replace("/sort"))
}

</script>

<template>
    <TransitionGroup name="sort-elements" tag="div" id="sort-area">
        <SortElement v-for="(val, i) in sortData" :pos="i" :class="['sort-element']" :index="val.index"
            :value="val.value" @swap="swap" :sort-data="sortData" v-model="drag" :key="val.index">
        </SortElement>
    </TransitionGroup>
    <button @click="submit">submit</button>
</template>

<style scoped>
#sort-area {
    display: flex;
    align-items: end;
    gap: 1vw;
}


.sort-elements-move,
.list-enter-active,
.list-leave-active 
{
    transition: all 300ms ease;
}
</style>