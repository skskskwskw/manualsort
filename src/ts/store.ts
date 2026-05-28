import { computed, reactive, ref } from "vue";
import { useMouseState } from "./composables";

const _mouseState = ref(false)
addEventListener("mousedown", () => _mouseState.value = true)
addEventListener("mouseup", () => _mouseState.value= false)

export const store = reactive({
    mouseState: computed(() => _mouseState)
})
