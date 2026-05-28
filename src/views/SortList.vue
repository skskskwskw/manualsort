<script setup lang="ts">
import router from '@/router';
import { onMounted, onUnmounted, ref, watch, type Ref } from 'vue';

type SortItem = {
    id: string,
    data: [],
    type: 'number',
    length: number
}

const sortItems: Ref<SortItem[]> = ref([])
async function loadItems(range?: { from: number, to: number }) {
    //this is using the default values. implement what it will do if there were more than 40 requests
    if (range && Object.values(range).some(n => !Number.isFinite(n) || n < 0)) {
        throw new Error("all values must be integers positive")
    }
    const result = (range)
        ? await fetch(`http://127.0.0.1:3000/sort?from=${range.from}&to=${range.to}`).then(res => res.json()) as SortItem[]
        : await fetch(`http://127.0.0.1:3000/sort`).then(res => res.json()) as SortItem[]
    console.log(result)
    sortItems.value = result
}

let interval: number
onMounted(() => {
    const query = router.currentRoute.value.query as {from?: string, to?: string}
    
    const parsedQuery = (Object.keys(query).length) ? {
        from: parseInt(query.from!),
        to: parseInt(query.to!)
    } : undefined

    loadItems(parsedQuery);
    interval = setInterval(loadItems, 3000)
})
onUnmounted(() => clearInterval(interval))
</script>

<template>
    <div v-if="sortItems.length === 0">There are no sort requests currently</div>
    <template v-else>
        <div id="sort-list">
            <button id="sort-random" @click="$router.push('/sort/random')">sort a random request</button>
            <template v-for="sort in sortItems" >
                <RouterLink class="sort-item" :to="`/sort/${sort.id}`">
                    <p>length: {{ sort.length }}</p>
                    <!-- <p class="data-preview">{{  }}</p> -->
                    <div class="values">
                        <span v-for="value in sort.data">{{ value }}</span>
                    </div>
                </RouterLink>
            </template>
        </div>
    </template>
</template>
<style>
@import url('https://fonts.googleapis.com/css2?family=Rubik:ital,wght@0,300..900;1,300..900&display=swap');
</style>
<style scoped>
#sort-random {
    padding: 10px;
    border-radius: 5px;
    align-self: flex-end;
    background-color: #fff;
    width: 200px;
    margin: 10px 0;
}
#sort-list {
    display: flex;
    flex-direction: column;
    margin: 5px;
}

.sort-item {
    border-radius: 5px;
    background-color: crimson;
    align-items: center;
    display: grid;
    grid-template-columns: 1fr 1fr;
    text-decoration: none;
    color: #fff;
    justify-content: center;
    gap: 10px;
    padding: 10px;

    p {
        width: 80%;
        margin: 0;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
}
.values {
    justify-self: end;
    width: fit-content;
    border-radius: 5px;
    overflow: hidden;
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    justify-items: center;
    justify-content: center;
    span {
        height: 30px;
        display: flex;
        align-items: center;
        justify-content: center;
        min-width: 30px;
        width: 100%;
        text-align: center;
        vertical-align: middle;
        background-color: #0000002d;
    }
    span:nth-child(even) {
        background-color: #00000059;
    }
}
</style>