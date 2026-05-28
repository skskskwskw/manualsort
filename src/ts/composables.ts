import { onMounted, onUnmounted, ref, type Ref } from "vue";

export function useEventListener<K extends keyof HTMLElementEventMap>(
    target: EventTarget,
    event: K,
    callback: (event: HTMLElementEventMap[K]) => void,
): void {
    onMounted(() => target.addEventListener(event, callback as EventListener));
    onUnmounted(() =>
        target.removeEventListener(event, callback as EventListener),
    );
}

export function useMouseState(): Ref<boolean> {
    const mouseState: Ref<boolean> = ref(false);
    const mousedown = () => (mouseState.value = true);
    const mouseup = () => (mouseState.value = false);
    useEventListener(window, "mousedown", mousedown)
    useEventListener(window, "mouseup", mouseup)
    return mouseState;
}

export function useMouse() {
    const x = ref(0);
    const y = ref(0);
    useEventListener(window, "mousemove", (e) => {
        ((x.value = e.clientX), (y.value = e.clientY));
    });
    return { x, y };
}
