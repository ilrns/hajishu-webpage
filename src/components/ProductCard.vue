<script setup lang="ts">
import { computed } from 'vue'
import type { ProductSummary } from '@/types'
import { navigate } from '@/utils/platform'
import AppImage from './AppImage.vue'

const props = withDefaults(defineProps<{ product: ProductSummary; compact?: boolean }>(), {
  compact: false
})

const platformText = computed(() => {
  const map: Record<string, string> = { pc: '端游', mobile: '手游', both: '双端' }
  return props.product.platform ? map[props.product.platform] : ''
})

function openDetail(): void {
  navigate(`/pages/product/detail?id=${props.product.id}`)
}
</script>

<template>
  <view class="product-card" hover-class="is-pressed" :hover-stay-time="80" @tap="openDetail">
    <view class="product-card__cover">
      <AppImage :src="product.cover.src" :label="product.cover.label" :ratio="66" :radius="0" fit="aspectFit" />
      <view class="product-card__corner">
        <text v-if="platformText" class="product-card__badge product-card__badge--platform">
          {{ platformText }}
        </text>
        <text v-if="product.serviceType" class="product-card__badge">{{ product.serviceType }}</text>
      </view>
      <text v-if="product.originalPrice" class="product-card__off">限时</text>
    </view>

    <view class="product-card__body">
      <text class="product-card__title">{{ product.title }}</text>
      <text v-if="!compact" class="product-card__desc">{{ product.desc || product.subtitle }}</text>
      <view class="product-card__foot">
        <view class="product-card__price-row">
          <text class="price product-card__amount">{{ product.price.amount }}</text>
          <text v-if="product.priceFrom" class="product-card__from">起</text>
          <text class="price-unit">/{{ product.price.unit }}</text>
        </view>
        <text v-if="product.guaranteeAmount" class="product-card__guarantee">
          保底{{ product.guaranteeAmount }}
        </text>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.product-card {
  position: relative;
  overflow: hidden;
  border-radius: 20px;
  background: var(--glass-surface);
  border: 1px solid var(--glass-border);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 6px 18px rgba(23, 43, 77, 0.1);
  backdrop-filter: blur(var(--glass-blur)) saturate(180%);
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(180%);
  box-sizing: border-box;
  cursor: pointer;
  transition: transform 0.28s var(--ease-out), box-shadow 0.28s var(--ease-out),
    border-color 0.28s var(--ease-out);
}

.product-card.is-pressed {
  transform: scale(0.975);
}

@media (hover: hover) and (min-width: 900px) {
  .product-card:hover {
    transform: translate3d(0, -6px, 0);
    border-color: rgba(10, 108, 255, 0.35);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 1), 0 20px 44px rgba(10, 108, 255, 0.16);
  }

  .product-card:hover .product-card__title {
    color: #0a5fd0;
  }

  .product-card :deep(.app-image__img),
  .product-card :deep(.app-image__ph) {
    transition: transform 0.5s var(--ease-out);
  }

  .product-card:hover :deep(.app-image__img),
  .product-card:hover :deep(.app-image__ph) {
    transform: scale(1.05);
  }
}

.product-card__cover {
  position: relative;
}

.product-card__corner {
  position: absolute;
  top: 8px;
  left: 8px;
  display: flex;
  gap: 4px;
}

.product-card__badge {
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 10px;
  line-height: 16px;
  color: #0a5fd0;
  background: rgba(255, 255, 255, 0.86);
  box-shadow: 0 2px 8px rgba(23, 43, 77, 0.1);
}

.product-card__badge--platform {
  color: #fff;
  background: linear-gradient(120deg, #0a6cff, #5a5bff);
}

.product-card__off {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 10px;
  line-height: 16px;
  color: #fff;
  background: linear-gradient(120deg, #e8008f, #e8008f);
}

.product-card__body {
  padding: 10px 12px 12px;
}

.product-card__title {
  display: block;
  font-size: 15px;
  font-weight: 800;
  color: #16202e;
  line-height: 1.35;
  transition: color 0.24s var(--ease-out);
}

.product-card__desc {
  display: -webkit-box;
  margin-top: 5px;
  min-height: 34px;
  overflow: hidden;
  font-size: 12px;
  line-height: 17px;
  color: #5d6878;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.product-card__foot {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-top: 8px;
  gap: 6px;
}

.product-card__price-row {
  display: flex;
  align-items: baseline;
  min-width: 0;
}

.product-card__amount {
  font-size: 20px;
  line-height: 1;
  color: #16202e;
}

.product-card__from {
  margin-left: 1px;
  font-size: 11px;
  color: #5d6878;
}

.product-card__guarantee {
  flex-shrink: 0;
  max-width: 52%;
  padding: 2px 7px;
  border-radius: 8px;
  font-size: 11px;
  color: #b45309;
  background: rgba(194, 118, 10, 0.14);
  @include ellipsis(1);
}

@media screen and (max-width: 420px) {
  .product-card__body {
    padding: 9px 10px 11px;
  }

  .product-card__amount {
    font-size: 17px;
  }

  .product-card__unit {
    font-size: 10px;
  }

  .product-card__guarantee {
    max-width: 48%;
    padding: 2px 5px;
    font-size: 10px;
  }
}

@media screen and (prefers-reduced-motion: reduce) {
  .product-card {
    transition: none;
  }
}

@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .product-card {
    background: #f4f7fc;
  }
}
</style>
