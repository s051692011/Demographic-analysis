<script setup>
// View 5：Comic Strip —— 4 格，固定由左到右、由上到下讀（嚴格線性）。
// 第 2、3 格用同一張圖，只換突顯的縣市；第 4 格改看比例。
import data from "./population.json";
import "./population.css";
import ComicBarPanel from "./ComicBarPanel.vue";
import { PANELS } from "./constants";

</script>

<template>
  <div class="pop-view pop-comic">
    <div class="pop-comic-grid">
      <ComicBarPanel v-for="(p, i) in PANELS" :key="i" :panel="p" :index="i" :data="data" />
    </div>
  </div>
</template>
