<script setup lang="ts">
import { navigate } from '@/utils/platform'

/** 分区标题：标题 / 描述 / 更多入口 */
withDefaults(
  defineProps<{
    title: string
    desc?: string
    moreText?: string
    morePath?: string
  }>(),
  { desc: '', moreText: '', morePath: '' }
)

const emit = defineEmits<{ (e: 'more'): void }>()

function handleMore(path: string): void {
  if (path) {
    navigate(path)
    return
  }
  emit('more')
}
</script>

<template>
  <view class="section-head">
    <view class="section-head__main">
      <text class="section-head__title">{{ title }}</text>
      <text v-if="desc" class="section-head__desc">{{ desc }}</text>
    </view>
    <text v-if="moreText" class="section-head__more" @tap="handleMore(morePath)">
      {{ moreText }} ›
    </text>
  </view>
</template>

<style lang="scss" scoped>
.section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin: 26px 0 14px;
}

.section-head__main {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.section-head__title {
  position: relative;
  padding-left: 12px;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 0.03em;
  color: var(--ink);
}

.section-head__title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  width: 3px;
  height: 15px;
  margin-top: -7px;
  border-radius: 2px;
  background: linear-gradient(180deg, #12b0d4, #0a6cff 55%, #e8008f);
  box-shadow: 0 0 12px rgba(0, 150, 180, 0.45);
  animation: bar-grow 0.45s var(--ease-out) both;
}

@keyframes bar-grow {
  from {
    opacity: 0;
    transform: scaleY(0);
  }
  to {
    opacity: 1;
    transform: scaleY(1);
  }
}

.section-head__desc {
  margin-top: 5px;
  padding-left: 12px;
  font-size: 11px;
  color: var(--ink-3);
}

.section-head__more {
  flex-shrink: 0;
  font-size: 12px;
  color: var(--pri);
  transition: transform 0.22s var(--ease-out), opacity 0.22s var(--ease-out);
}

@media (hover: hover) and (min-width: 900px) {
  .section-head__more {
    cursor: pointer;
  }

  .section-head__more:hover {
    transform: translate3d(2px, 0, 0);
    opacity: 0.82;
  }
}

@media screen and (prefers-reduced-motion: reduce) {
  .section-head__title::before {
    animation: none;
  }

  .section-head__more {
    transition: none;
  }
}
</style>
