<script setup>
import { useTemplateRef } from 'vue';

let timeout 
async function copyToClipboard(text) {
    console.log("copying", text);
    try {
        await navigator.clipboard.writeText(text)
        button.value.classList.add("success")
        clearTimeout(timeout)
        timeout = setTimeout(()=>button.value.classList.remove("success"), 2000)
    } catch (error) {
        button.value.classList.add("failure")
        clearTimeout(timeout)
        timeout = setTimeout(()=>button.value.classList.remove("failure"), 2000)
    }
}
const button = useTemplateRef("copy")
const code = useTemplateRef("code")
</script>

<template>
    <div class="code-container">
        <code class="code" ref="code">
            <slot></slot>
        </code>
        <button ref="copy" class="copy" @click="copyToClipboard(code.textContent)"></button>
    </div>
</template>

<style scoped>
.code-container {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 10px;
    align-items: center;
    background-color: #3d3d3d;
    width: fit-content;
    padding: 7px;
    border-radius: 4px;
}
.code {
    color: #fff;
}
.copy {
    height: 25px;
    width: 25px;
    border: none;
    border-radius: 5px;
    background-color: #d8d8d8;
    background-image: url(@/img/copy.svg);
    background-size: 80%;
    background-position: center;
    background-repeat: no-repeat;
    cursor: pointer;
    &:hover {
        filter: brightness(0.9);
    }
}
.copy.success {
    background-image: url(@/img/check.svg);
}
.copy.failure {
    background-image: url(@/img/close.svg);
}
</style>