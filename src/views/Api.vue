<script setup>
import CodeElement from '@/components/CodeElement.vue';

</script>

<template>
    <h1>API</h1>
    <p>Install command</p>
    <CodeElement>npm i @skskskwskw/humansort</CodeElement>
    <p>To use it, you simply import the humanSort function and pass an array of numbers to it.</p>
    <h3>Example:</h3>
    <CodeElement>
        import { humanSort } from "@skskskwskw/humansort"; <br><br>

        const unsorted = [1,5,3,6,8,2,5,4,2]; <br>
        console.log("sending", unsorted); <br>
        const sorted = await humanSort(unsorted).catch((e) => console.log(e)); <br>
        console.log("got this back", sorted);

    </CodeElement>
</template>
