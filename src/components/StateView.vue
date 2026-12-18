<script setup lang="ts">
/**
 * 统一状态视图：loading / error / empty
 */
withDefaults(
  defineProps<{
    loading?: boolean
    error?: string
    empty?: boolean
    loadingText?: string
    emptyText?: string
    emptyDesc?: string
    errorText?: string
    compact?: boolean
  }>(),
  {
    loading: false,
    error: '',
    empty: false,
    loadingText: '加载中',
    emptyText: '暂无数据',
    emptyDesc: '',
    errorText: '重新加载',
    compact: false
  }
)

const emit = defineEmits<{ (e: 'retry'): void }>()
</script>

<template>
  <view v-if="loading" class="state-view" :class="{ 'is-compact': compact }">
    <view class="state-view__spinner" />
    <text class="state-view__text">{{ loadingText }}</text>
  </view>

  <view v-else-if="error" class="state-view" :class="{ 'is-compact': compact }">
    <view class="state-view__icon state-view__icon--error">!</view>
    <text class="state-view__text">{{ error }}</text>
    <view class="state-view__btn" @tap="emit('retry')">{{ errorText }}</view>
  </view>

  <view v-else-if="empty" class="state-view" :class="{ 'is-compact': compact }">
    <view class="state-view__icon">∅</view>
    <text class="state-view__text">{{ emptyText }}</text>
    <text v-if="emptyDesc" class="state-view__desc">{{ emptyDesc }}</text>
    <slot name="empty-action" />
  </view>
</template>

<style lang="scss" scoped>
.state-view {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 56px 16px;
}

.state-view.is-compact {
  padding: 26px 16px;
}

.state-view__spinner {
  width: 26px;
  height: 26px;
  margin-bottom: 12px;
  border-radius: 50%;
  border: 2px solid rgba(10, 108, 255, 0.2);
  border-top-color: #12b0d4;
  animation: state-spin 0.9s linear infinite;
}

@keyframes state-spin {
  to {
    transform: rotate(360deg);
  }
}

.state-view__icon {
  width: 42px;
  height: 42px;
  margin-bottom: 12px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  color: var(--ink-2);
  border: 1px solid rgba(18, 40, 75, 0.1);
  background: rgba(10, 108, 255, 0.08);
  animation: pop-in 0.4s var(--spring) both;
}

.state-view__icon--error {
  color: #c0173c;
  border-color: rgba(225, 29, 72, 0.4);
  background: rgba(225, 29, 72, 0.1);
}

.state-view__text {
  font-size: 13px;
  color: var(--ink-2);
  text-align: center;
}

.state-view__desc {
  margin-top: 4px;
  font-size: 11px;
  color: var(--ink-3);
  text-align: center;
}

.state-view__btn {
  margin-top: 14px;
  padding: 8px 18px;
  border-radius: 999px;
  font-size: 12px;
  color: #1f4e85;
  border: 1px solid rgba(10, 108, 255, 0.46);
  background: rgba(10, 108, 255, 0.12);
  transition: transform 0.2s var(--ease-out), background 0.22s var(--ease-out);
}

.state-view__btn:active {
  transform: scale(0.96);
}

@media screen and (prefers-reduced-motion: reduce) {
  .state-view__icon {
    animation: none;
  }

  .state-view__btn {
    transition: none;
  }
}
</style>
