<script lang="ts" setup>
import { ref, useTemplateRef } from 'vue';
import type { Ref } from 'vue';
import type { SwapEvent } from '@/types/events';
const props = defineProps<{
    value: number,
    index: number,
    pos: number,
    sortData: readonly { value: number, index: number }[]
}>()
const emit = defineEmits<{
    (e: 'swap', value: SwapEvent): void,
    (e: 'dragstart'): void,
    (e: 'dragend'): void,
}>()
const sizes = {
    largest: Math.max(...props.sortData.map(val => val.value)),
    smallest: Math.min(...props.sortData.map(val => val.value)),
    minHeight: 20,
    maxHeight: 200,
    getHeight: function (x: number) {
        if (this.largest - this.smallest === 0) return this.minHeight
        const m = (this.maxHeight - this.minHeight) / (this.largest - this.smallest)
        const b = this.maxHeight - (m * this.largest)
        return m * x + b
    }
}

const drag = defineModel<boolean>()
const isLocalDrag = ref(false)
const element = useTemplateRef("sort-item")
const clickPos = { x: 0, y: 0, offset: 0, reset: function () { this.x = this.y = this.offset = 0 } };
const ghost = {
    element: null as HTMLElement | null,
    create: function () {
        this.element = element.value!.cloneNode(true) as HTMLElement
        const rect = element.value!.getBoundingClientRect()
        this.element.style.top = rect.top + 'px'
        this.element.style.width = rect.width + 'px'
        this.element.classList.add('ghost')
        document.body.appendChild(this.element)
    },
    remove: function () {
        this.element?.remove()
        this.element = null
    },
    moveX: function (x: number) {
        this.element!.style.left = x + 'px'
    }
}

const pointerdown = (e: HTMLElementEventMap['pointerdown']) => {
    clickPos.offset = getPosX() - e.clientX
    clickPos.x = e.clientX
    clickPos.y = e.clientY

    ghost.create()
    ghost.moveX(e.clientX + clickPos.offset)

    isLocalDrag.value = true
    drag.value = true
    window.addEventListener('pointerup', pointerup)
    window.addEventListener('pointermove', pointermove)
    element.value?.classList.add('active-drag')
}
const pointerup = (e: HTMLElementEventMap['pointerup']) => {
    ghost.remove()
    isLocalDrag.value = false
    drag.value = false
    posX.value = 0
    clickPos.reset();
    lastIndex = null
    window.removeEventListener('pointerup', pointerup)
    window.removeEventListener('pointermove', pointermove)
    element.value?.classList.remove('active-drag')
}



let lastIndex: number | null = null;
// setInterval(()=>console.log(drag.value), 200)
const pointermove = (e: HTMLElementEventMap['pointermove']) => {
    // return
    if (!drag.value) return
    const rect = element.value!.getBoundingClientRect()
    const elements = document.elementsFromPoint(e.clientX, rect.top + rect.height - 1)
        .filter(elm => elm.classList.contains('sort-element') && !elm.classList.contains('active-drag'))
    const replace = elements[0] as HTMLElement
    posX.value = e.clientX - getPosX() + clickPos.offset
    ghost.moveX(e.clientX + clickPos.offset)
    if (!replace) return
    const targetRect = replace.getBoundingClientRect()
    const targetPos = Number(replace.getAttribute('data-pos'))
    const margin = ((Math.abs(e.clientX - (replace.offsetLeft + replace.offsetWidth / 2)) / replace.offsetWidth) * 2)

    // const margin = Math.min(rect.left + rect.width, targetRect.left + targetRect.width) - Math.max(rect.left, targetRect.left)
    // const threshold = (t: number) => t * rect.width // t: 0.2 means "must be at least 20% in"
    const threshold = 0.7
    // console.table({ mouse: e.clientX, left: replace.offsetLeft, width: replace.offsetWidth, margin, lastIndex, targetPos, drag: drag.value })
    if (margin < threshold && lastIndex !== targetPos) {
        emit('swap', { from: props.pos, to: targetPos })
        lastIndex = targetPos
    }

}

const posX: Ref<number> = ref(0);
const getPosX = () => element.value!.offsetLeft

</script>

<template>
    <div ref="sort-item" :class="['sort-element']" :style="{ transition: isLocalDrag ? 'none' : undefined }"
        :data-index="props.index" :data-pos="props.pos" @pointerdown="pointerdown">
        <div class="bar"></div>
        <div class="label">{{ value }} </div>
    </div>
</template>


<style scoped>
.sort-element {
    touch-action: none;
    user-select: none;
    height: 200px;
    width: 90px;
    cursor: pointer;
    transform: translate(v-bind("posX + 'px'"));
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: end;
    align-items: center;
    transform: all ease 300ms;
}

.bar {
    border-radius: 7px;
    height: v-bind("sizes.getHeight(value) + 'px'");
    width: 100%;
    background-color: #830909be;
    transition: background-color 50ms linear;
}

.sort-element.active-drag {
    visibility: hidden;
    transform: none;
}

.ghost {
    position: fixed;
    z-index: 999;
    pointer-events: none;
}

.ghost .bar {


    animation: ghost-transition ease 100ms forwards;

}

@keyframes ghost-transition {
    0% {
        background-color: #830909be;
    }
    100% {
        background-color: rgba(0, 184, 184, 0.712);

    }
}
</style>

<style>
#sort-area:not(:has(.active-drag)) .sort-element .bar:hover {
    background-color: rgba(212, 25, 0, 0.808);
}
</style>