<script lang="ts" setup>

import SortArea from '@/components/SortArea.vue';
import type { Ref } from 'vue';
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
const route = useRoute()
const randomData: Ref<{
    data: number[],
    id: string    
}> = ref({data: [], id: ""});
onMounted(async () => {
    // randomData.value.data = Array.from({length: 6}).map((_, i) => Math.round(Math.random()*200))
    const id = route.params.id
    console.log(route.params.id);
    
    // const sortResponse = await fetch("http://127.0.0.1:3000/sort-random").then(res => res.json()).then(r => rawres = r).catch(e => {
    
    const response = await fetch(`http://127.0.0.1:3000/sort/${id}`)
    if (!response.ok) {
        console.error(response.status)
        return
    } 
    const responseData = await (async () => {
        let data
        try {
            data = await response.json()
        } catch (error) {
            console.log("invalid json");
            data = null;
        }
        return data;
    })()
    randomData.value.data = responseData.data ?? []
    randomData.value.id = id as string
    
    console.log(randomData.value);
    
})
</script>

<template>
<h2>sorting</h2>

    <SortArea :data="randomData.data" :id="randomData.id"></SortArea>

</template>