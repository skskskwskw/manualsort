import Home from "@/views/Home.vue";
import NotFound from "@/views/NotFound.vue";
import Sort from "@/views/Sort.vue";
import SortList from "@/views/SortList.vue";
import Api from "@/views/Api.vue";

import { createRouter, createWebHistory } from "vue-router";
import type { RouteRecordRaw } from "vue-router";
const routes: RouteRecordRaw[] = [
    { name: "home", path: "/", component: Home },
    { name: "sort-item", path: "/sort/:id", component: Sort,
      beforeEnter: async (e) => {
        const result = await fetch(`http://127.0.0.1:3000/sort/${e.params.id}`)
        if (result.status === 404) return {name: 'not-found'}
      }
     },
    { name: "sort-list", path: "/sort", component: SortList },
    { path: "/api", component: Api },
    {name: 'not-found', path:"/not-found", component: NotFound},
    { path:"/:path(.*)*", component: NotFound}
];

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: routes,
});

export default router;
