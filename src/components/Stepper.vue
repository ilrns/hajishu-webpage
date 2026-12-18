<script setup lang="ts">
/** 数量步进器 */
const props = withDefaults(
  defineProps<{
    modelValue: number
    min?: number
    max?: number
    step?: number
    disabled?: boolean
  }>(),
  { min: 1, max: 99, step: 1, disabled: false }
)

const emit = defineEmits<{ (e: 'update:modelValue', value: number): void }>()

function change(delta: number): void {
  if (props.disabled) return
  const next = Math.min(props.max, Math.max(props.min, props.modelValue + delta * props.step))
  if (next !== props.modelValue) emit('update:modelValue', next)
}
</script>

<template>
  <view class="stepper" :class="{ 'is-disabled': disabled }">
    <view class="stepper__btn" :class="{ 'is-disabled': modelValue <= min }" @tap="change(-1)">−</view>
    <text class="stepper__value">{{ modelValue }}</text>
    <view class="stepper__btn" :class="{ 'is-disabled': modelValue >= max }" @tap="change(1)">+</view>
  </view>
</template>

<style lang="scss" scoped>
.stepper {
  display: inline-flex;
  align-items: center;
  height: 32px;
  border-radius: 999px;
  border: 1px solid rgba(18, 40, 75, 0.1);
  background: rgba(10, 108, 255, 0.08);
  overflow: hidden;
}

.stepper__btn {
  width: 34px;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: var(--pri);
}

.stepper__btn.is-disabled {
  color: var(--ink-3);
  opacity: 0.5;
}

.stepper__value {
  min-width: 34px;
  text-align: center;
  font-size: 13px;
  color: var(--ink);
}

.stepper.is-disabled {
  opacity: 0.5;
}
</style>
