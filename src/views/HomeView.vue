<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import AppImage from '@/components/AppImage.vue'
import SectionHead from '@/components/SectionHead.vue'
import StateView from '@/components/StateView.vue'
import NavIcon from '@/components/NavIcon.vue'
import ProductCard from '@/components/ProductCard.vue'
import RevealBlock from '@/components/RevealBlock.vue'
import type { ActivitySummary, PlayerSummary, ProductSummary } from '@/types'
import { useSiteStore } from '@/stores/site'
import { activityService } from '@/services/activityService'
import { productService } from '@/services/productService'
import { playerService } from '@/services/playerService'
import { getErrorMessage } from '@/services/http'
import { activityStatusText, formatAmount, playerStatusText } from '@/utils/format'
import { navigate } from '@/utils/platform'

const siteStore = useSiteStore()

/** 首页内容独立加载，不区分游戏，也不复用列表页筛选状态 */
const feedProducts = ref<ProductSummary[]>([])
const feedPlayers = ref<PlayerSummary[]>([])
const feedActivities = ref<ActivitySummary[]>([])
const feedLoading = ref(false)
/** 是否已完成过一次加载，避免加载前闪现空态 */
const feedLoaded = ref(false)
const feedError = ref('')
/** 进行中的加载任务，并发触发时直接复用，避免重复请求 */
let feedTask: Promise<void> | null = null

/** 多条公告轮播 */
const announcements = computed(() => siteStore.announcements)
const noticeIndex = ref(0)
let noticeTimer: ReturnType<typeof setInterval> | null = null
const NOTICE_INTERVAL = 3600

function stopNoticeTimer(): void {
  if (noticeTimer) {
    clearInterval(noticeTimer)
    noticeTimer = null
  }
}

/** 有 2 条以上公告时自动轮播 */
function startNoticeTimer(): void {
  stopNoticeTimer()
  if (announcements.value.length < 2) {
    noticeIndex.value = 0
    return
  }
  noticeIndex.value = noticeIndex.value % announcements.value.length
  noticeTimer = setInterval(() => {
    noticeIndex.value = (noticeIndex.value + 1) % announcements.value.length
  }, NOTICE_INTERVAL)
}
const vip = computed(() => siteStore.vip)
/** 主视觉轮播：由 site.json 的 hero.slides 控制 */
const heroSlides = computed(() => siteStore.heroSlides)
const heroAutoplay = computed(() => siteStore.heroAutoplay)
const heroInterval = computed(() => siteStore.heroInterval)
/** 主视觉当前页：驱动自定义指示点 */
const heroIndex = ref(0)

function onHeroChange(event: { detail: { current: number } }): void {
  heroIndex.value = event.detail.current
}

/** 主视觉背景图加载完成状态：加载后淡入 */
const heroBgReady = ref<Record<string, boolean>>({})
const todayPicks = computed(() => feedProducts.value.slice(0, 4))
const hotProducts = computed(() => feedProducts.value.slice(0, 6))
const players = computed(() => feedPlayers.value.slice(0, 8))
const feedEmpty = computed(
  () => feedLoaded.value && !feedLoading.value && !feedError.value && !feedProducts.value.length
)
const activities = computed(() => feedActivities.value.slice(0, 2))
const rights = computed(() => siteStore.rights.slice(0, 4))
/** 权益图标：按标题关键字匹配，未命中时用盾牌兜底 */
function rightIcon(title: string): string {
  if (title.includes('保障')) return 'shield'
  if (title.includes('手打') || title.includes('承诺')) return 'hand'
  if (title.includes('退款') || title.includes('结算')) return 'refund'
  if (title.includes('隐私') || title.includes('安全')) return 'lock'
  return 'shield'
}
/** 首页模块显示与顺序：由 site.json 的 homeSections 控制 */
const homeSections = computed(() => siteStore.homeSections)

/** 加载首页推荐内容（全站聚合，不按游戏区分） */
function loadFeeds(): Promise<void> {
  // 已有任务在跑则复用，避免 onShow / onMounted 同时触发时丢弃请求
  if (feedTask) return feedTask
  feedLoading.value = true
  feedError.value = ''
  feedTask = (async () => {
    try {
      await siteStore.ensureLoaded()
      const [productRes, playerRes, activityRes] = await Promise.all([
        productService.getProducts({
          keyword: '',
          categoryId: '',
          tags: [],
          sortBy: 'sales',
          page: 1,
          pageSize: 12
        }),
        playerService.getPlayers({ page: 1, pageSize: 8 }),
        activityService.getActivities({ status: 'all', page: 1, pageSize: 2 })
      ])
      feedProducts.value = productRes.list
      feedPlayers.value = playerRes.list
      feedActivities.value = activityRes.list
    } catch (err) {
      feedError.value = getErrorMessage(err, '内容加载失败')
    } finally {
      feedLoading.value = false
      feedLoaded.value = true
      feedTask = null
    }
  })()
  return feedTask
}

/** tab 被激活时调用（多页模式下由宿主 onShow 触发，单页壳下由切换触发） */
async function onActivate(): Promise<void> {
  await siteStore.ensureLoaded()
  siteStore.loadRights()
  startNoticeTimer()
  if (!feedLoaded.value || feedError.value) {
    loadFeeds()
  }
}

/** 兜底：onShow 早于组件挂载时 ref 为空，宿主不会触发 onActivate */
onMounted(() => {
  onActivate()
  startNoticeTimer()
})

onUnmounted(() => {
  stopNoticeTimer()
})

defineExpose({ onActivate })

function goActivity(id: string): void {
  navigate(`/pages/activity/detail?id=${id}`)
}
</script>

<template>
  <view class="tab-view">
    <view class="container page-main">
      <!-- 模块顺序与显隐由 src/mock/data/site.json 的 homeSections 控制 -->
      <template v-for="section in homeSections" :key="section">
        <view v-if="section === 'notice' && announcements.length" class="notice">
          <text class="notice__dot" />
          <view class="notice__viewport">
            <view class="notice__track" :style="{ transform: `translate3d(0, -${noticeIndex * 18}px, 0)` }">
              <text v-for="item in announcements" :key="item.id" class="notice__text">{{ item.text }}</text>
            </view>
          </view>
          <text v-if="announcements.length > 1" class="notice__count">
            {{ noticeIndex + 1 }}/{{ announcements.length }}
          </text>
        </view>

        <!-- 主视觉：多条轮播，内容由 site.json 的 hero.slides 控制 -->
        <view v-if="section === 'hero' && heroSlides.length" class="hero-wrap">
          <swiper
            class="hero-swiper"
            :autoplay="heroAutoplay && heroSlides.length > 1"
            :interval="heroInterval"
            :duration="420"
            :circular="heroSlides.length > 1"
            :indicator-dots="false"
            @change="onHeroChange"
          >
            <swiper-item v-for="slide in heroSlides" :key="slide.id">
              <view class="hero" :class="{ 'hero--image': !!slide.image?.src }">
                <image
                  v-if="slide.image?.src"
                  class="hero__bg"
                  :class="{ 'is-ready': heroBgReady[slide.id] }"
                  :src="slide.image.src"
                  mode="aspectFill"
                  :alt="slide.image.alt || slide.title"
                  @load="heroBgReady[slide.id] = true"
                />
                <view class="hero__glow" />
                <!-- 可爱装饰：波点底纹 + 漂浮小星星 -->
                <view class="hero__deco" />
                <view class="hero__spark hero__spark--a" />
                <view class="hero__spark hero__spark--b" />
                <view class="hero__spark hero__spark--c" />
                <view class="hero__top">
                  <view class="hero__text">
                    <view v-if="slide.tags?.length" class="hero__tags">
                      <text
                        v-for="(tag, index) in slide.tags"
                        :key="tag"
                        class="hero__tag"
                        :class="{ 'hero__tag--pink': index % 2 === 1 }"
                      >
                        {{ tag }}
                      </text>
                    </view>
                    <text class="hero__title">{{ slide.title }}</text>
                    <text v-if="slide.desc" class="hero__desc">{{ slide.desc }}</text>
                  </view>
                  <view class="hero__avatar">
                    <AppImage
                      :src="slide.avatar?.src || siteStore.siteInfo?.logo.image?.src || ''"
                      :label="slide.avatar?.label || siteStore.siteInfo?.logo.text || '哈吉鼠'"
                      :ratio="100"
                      :radius="999"
                    />
                  </view>
                </view>

                <view v-if="slide.actions?.length" class="hero__actions">
                  <view
                    v-for="action in slide.actions"
                    :key="action.text"
                    class="hero__btn"
                    :class="{ 'hero__btn--primary': action.type === 'primary' }"
                    hover-class="press"
                    :hover-stay-time="80"
                    @tap="navigate(action.path)"
                  >
                    {{ action.text }}
                  </view>
                </view>

                <view v-if="slide.status" class="hero__status">
                  <text class="hero__status-dot" />
                  <text>{{ slide.status }}</text>
                </view>
              </view>
            </swiper-item>
          </swiper>

          <!-- 自定义指示：小老鼠来回跑，当前页变品牌蓝 -->
          <view v-if="heroSlides.length > 1" class="hero-dots">
            <view
              v-for="(slide, index) in heroSlides"
              :key="slide.id"
              class="hero-dot"
              :class="{ 'is-on': index === heroIndex }"
            >
              <NavIcon
                class="hero-dot__mouse"
                name="mouse"
                :size="13"
                :style="{ animationDelay: `${index * 0.22}s` }"
              />
            </view>
          </view>
        </view>

        <!-- 今日推荐 -->
        <RevealBlock v-if="section === 'today'">
          <SectionHead title="今日推荐" desc="精选趣味单，完成才结单" more-text="全部服务" more-path="/pages/product/list" />
          <StateView
            :loading="feedLoading"
            :error="feedError"
            :empty="feedEmpty"
            empty-text="暂无在售服务"
            compact
            @retry="loadFeeds()"
          />
          <scroll-view v-if="todayPicks.length" class="hscroll" scroll-x :show-scrollbar="false">
            <view class="hscroll__inner">
              <view v-for="item in todayPicks" :key="item.id" class="hscroll__item">
                <ProductCard :product="item" compact />
              </view>
            </view>
          </scroll-view>
        </RevealBlock>

        <!-- 预存福利 -->
        <RevealBlock v-if="section === 'vip' && vip">
          <view class="vip" hover-class="press" :hover-stay-time="80" @tap="navigate('/pages/rights/rights')">
            <view class="vip__head">
              <view>
                <view class="vip__title-row">
                  <text class="vip__label">预存福利</text>
                  <text class="vip__name">{{ vip.title }}</text>
                </view>
                <text class="vip__desc">{{ vip.desc }}</text>
              </view>
              <text class="vip__more">查看 ›</text>
            </view>
            <scroll-view class="vip__scroll" scroll-x :show-scrollbar="false">
              <view class="vip__inner">
                <view v-for="tier in vip.tiers" :key="tier.level" class="vip__tier">
                  <text class="vip__level">{{ tier.level }}</text>
                  <text class="vip__amount">{{ tier.bonus }}</text>
                  <text class="vip__cond">预存 {{ tier.amount }}R</text>
                </view>
              </view>
            </scroll-view>
          </view>
        </RevealBlock>

        <!-- 热门推荐 -->
        <RevealBlock v-if="section === 'hot'">
          <SectionHead title="热门推荐" desc="按端别与玩法挑选" more-text="更多" more-path="/pages/product/list" />
          <view v-if="hotProducts.length" class="grid grid-2">
            <view v-for="item in hotProducts" :key="item.id" class="grid__item">
              <ProductCard :product="item" />
            </view>
          </view>
        </RevealBlock>

        <!-- 板板权益 -->
        <RevealBlock v-if="section === 'rights' && rights.length">
          <SectionHead title="板板权益" desc="下单前先看规则，放心点单" more-text="完整条款" more-path="/pages/rights/rights" />
          <view class="rights">
            <view
              v-for="item in rights"
              :key="item.id"
              class="rights__row"
              hover-class="press"
              :hover-stay-time="80"
              @tap="navigate('/pages/rights/rights')"
            >
              <view class="rights__icon">
                <NavIcon :name="rightIcon(item.title)" :size="15" />
              </view>
              <view class="rights__body">
                <text class="rights__title">{{ item.title }}</text>
                <text class="rights__desc">{{ item.desc }}</text>
              </view>
              <NavIcon class="rights__arrow" name="chevron-right" :size="14" />
            </view>
          </view>
        </RevealBlock>

        <!-- 最新活动 -->
        <RevealBlock v-if="section === 'activities' && activities.length">
          <SectionHead title="最新活动" desc="返现 / 积分 / 夜间档" more-text="活动" more-path="/pages/activity/list" />
          <view class="acts">
            <view
              v-for="item in activities"
              :key="item.id"
              class="act"
              hover-class="press"
              :hover-stay-time="80"
              @tap="goActivity(item.id)"
            >
              <view class="act__cover">
                <AppImage :src="item.cover.src" :label="item.cover.label" :ratio="100" :radius="14" fit="aspectFit" />
              </view>
              <view class="act__body">
                <text class="act__title">{{ item.title }}</text>
                <text class="act__desc">{{ item.subtitle }}</text>
                <view class="act__meta">
                  <text class="act__status" :class="`is-${item.status}`">{{ activityStatusText(item.status) }}</text>
                  <text class="act__date">{{ item.endAt.slice(0, 10) }} 截止</text>
                </view>
              </view>
            </view>
          </view>
        </RevealBlock>

        <!-- 陪玩团 -->
        <RevealBlock v-if="section === 'players' && players.length">
          <SectionHead title="陪玩团" desc="在线状态实时更新" more-text="全部陪玩" more-path="/pages/player/list" />
          <scroll-view class="team" scroll-x :show-scrollbar="false">
            <view class="team__inner">
              <view
                v-for="item in players"
                :key="item.id"
                class="team__item"
                hover-class="press"
                :hover-stay-time="80"
                @tap="navigate(`/pages/player/detail?id=${item.id}`)"
              >
                <view class="team__avatar">
                  <AppImage :src="item.avatar.src" :label="item.avatar.label" :ratio="100" :radius="999" />
                  <text class="team__dot" :class="`is-${item.status}`" />
                </view>
                <text class="team__name">{{ item.name }}</text>
                <text class="team__rank">{{ item.typeName }}</text>
                <text class="team__price">¥{{ formatAmount(item.price.amount) }}/{{ item.price.unit }}</text>
                <text class="team__status" :class="`is-${item.status}`">{{ playerStatusText(item.status) }}</text>
              </view>
            </view>
          </scroll-view>
        </RevealBlock>

        <!-- 底部说明 -->
        <view v-if="section === 'foot'" class="home-foot">
          <text>哈吉鼠代肝 · 三角洲行动专服</text>
          <text class="home-foot__sub">页面为展示示例，价格与档期以客服确认为准</text>
        </view>
      </template>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.notice {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 14px;
  margin-bottom: 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.95);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 4px 12px rgba(23, 43, 77, 0.05);
  backdrop-filter: blur(var(--glass-blur)) saturate(180%);
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(180%);
  box-sizing: border-box;
}

.notice__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #12b981;
  flex-shrink: 0;
  animation: pulse-dot 2.4s ease-in-out infinite;
}

/* 多条公告：纵向轮播，单条高度与 .notice__text 行高保持一致 */
.notice__viewport {
  flex: 1;
  min-width: 0;
  height: 18px;
  overflow: hidden;
}

.notice__track {
  display: flex;
  flex-direction: column;
  transition: transform 0.42s var(--ease-out);
  will-change: transform;
}

.notice__text {
  height: 18px;
  line-height: 18px;
  font-size: 11px;
  color: #4f5b6b;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.notice__count {
  flex-shrink: 0;
  font-size: 10px;
  color: var(--ink-3);
  letter-spacing: 0.02em;
}

/* 主视觉：swiper 需要固定高度，卡片内容改为纵向弹性布局 */
.hero-swiper {
  width: 100%;
  height: 244px;
  border-radius: 26px;
  overflow: hidden;
}

/* 轮播容器：作为自定义指示点的定位基准 */
.hero-wrap {
  position: relative;
}

.hero-dots {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 9px;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  pointer-events: none;
}

.hero-dot {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 17px;
  height: 16px;
}

/* 每只小老鼠原地来回跑，延迟由模板错开 */
.hero-dot__mouse {
  color: rgba(23, 43, 77, 0.3);
  animation: mouse-run 1.7s ease-in-out infinite;
  transition: color 0.28s var(--ease-out), transform 0.28s var(--ease-out);
}

.hero-dot.is-on .hero-dot__mouse {
  color: #0a6cff;
  transform: scale(1.16);
}

@keyframes mouse-run {
  0%,
  100% {
    translate: -1.5px 0;
    rotate: -4deg;
  }
  50% {
    translate: 2px -1px;
    rotate: 5deg;
  }
}

.hero {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  box-sizing: border-box;
  overflow: hidden;
  padding: 18px 16px 30px;
  border-radius: 26px;
  background-image: radial-gradient(88% 72% at 8% -12%, rgba(112, 168, 255, 0.55) 0%, rgba(112, 168, 255, 0) 62%),
    radial-gradient(78% 70% at 102% 6%, rgba(255, 132, 196, 0.42) 0%, rgba(255, 132, 196, 0) 64%),
    linear-gradient(158deg, rgba(255, 255, 255, 0.84) 0%, rgba(255, 255, 255, 0.56) 100%);
  background-color: rgba(255, 255, 255, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.95);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 1), 0 18px 44px rgba(23, 43, 77, 0.14);
  backdrop-filter: blur(var(--glass-blur)) saturate(180%);
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(180%);
}

/* 配置了背景图时，图片铺底 + 浅色蒙层保证文字可读 */
.hero__bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  transition: opacity 0.45s var(--ease-out);
  animation: hero-zoom 16s ease-in-out infinite alternate;
}

.hero__bg.is-ready {
  opacity: 1;
}

@keyframes hero-zoom {
  from {
    transform: scale(1);
  }
  to {
    transform: scale(1.07);
  }
}

.hero--image::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 0;
  background: linear-gradient(158deg, rgba(255, 255, 255, 0.92) 0%, rgba(255, 255, 255, 0.7) 100%);
}

.hero--image .hero__glow {
  display: none;
}

.hero__glow {
  position: absolute;
  top: -60px;
  right: -40px;
  width: 190px;
  height: 190px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0));
}

/* 可爱装饰：缓慢漂移的彩色波点 */
.hero__deco {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 0;
  pointer-events: none;
  opacity: 0.7;
  background-image: radial-gradient(rgba(10, 108, 255, 0.16) 1.4px, transparent 1.5px),
    radial-gradient(rgba(232, 0, 143, 0.14) 1.2px, transparent 1.3px);
  background-size: 44px 44px, 30px 30px;
  background-position: 0 0, 14px 18px;
  animation: deco-drift 22s linear infinite;
}

.hero--image .hero__deco {
  display: none;
}

@keyframes deco-drift {
  from {
    background-position: 0 0, 14px 18px;
  }
  to {
    background-position: 44px 44px, 44px 48px;
  }
}

/* 漂浮小星星 */
.hero__spark {
  position: absolute;
  z-index: 0;
  width: 11px;
  height: 11px;
  background: linear-gradient(135deg, #ffd166, #ffb0c8);
  clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);
  animation: spark-float 3.6s ease-in-out infinite;
}

.hero__spark--a {
  top: 15%;
  left: 47%;
}

.hero__spark--b {
  top: 58%;
  right: 9%;
  width: 8px;
  height: 8px;
  animation-delay: 0.9s;
}

.hero__spark--c {
  top: 4%;
  left: 62%;
  width: 7px;
  height: 7px;
  animation-delay: 1.7s;
}

@keyframes spark-float {
  0%,
  100% {
    transform: translate3d(0, 0, 0) rotate(0deg) scale(1);
    opacity: 0.5;
  }
  50% {
    transform: translate3d(0, -9px, 0) rotate(12deg) scale(1.15);
    opacity: 1;
  }
}

.hero__top {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.hero__text {
  flex: 1;
  min-width: 0;
}

.hero__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 8px;
}

.hero__tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 600;
  color: #0a5fd0;
  background: linear-gradient(120deg, rgba(255, 255, 255, 0.95), rgba(226, 240, 255, 0.9));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 1), 0 2px 6px rgba(23, 43, 77, 0.07);
}

/* 标签前的小圆点，糖果感 */
.hero__tag::before {
  content: '';
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.7;
}

.hero__tag--pink {
  color: #d81b7c;
  background: linear-gradient(120deg, rgba(255, 255, 255, 0.95), rgba(255, 232, 244, 0.92));
}

.hero__title {
  display: block;
  font-size: 24px;
  font-weight: 900;
  letter-spacing: 0.01em;
  line-height: 1.28;
  color: #16202e;
}

.hero__desc {
  display: block;
  margin-top: 6px;
  font-size: 11.5px;
  line-height: 1.6;
  color: #4f5b6b;
}

.hero__avatar {
  width: 76px;
  height: 76px;
  flex-shrink: 0;
  border-radius: 50%;
  overflow: hidden;
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.9), 0 0 0 8px rgba(255, 255, 255, 0.3),
    0 10px 24px rgba(23, 43, 77, 0.16);
  animation: float-soft 4.2s ease-in-out infinite;
}

.hero__actions {
  position: relative;
  z-index: 1;
  display: flex;
  gap: 10px;
  margin-top: auto;
  padding-top: 14px;
}

.hero__btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  padding: 0 22px;
  border-radius: 999px;
  font-size: 13px;
  color: #0a5fd0;
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.95);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 4px 12px rgba(23, 43, 77, 0.06);
}

.hero__btn--primary {
  position: relative;
  overflow: hidden;
  color: #fff;
  font-weight: 700;
  border-color: transparent;
  background: linear-gradient(120deg, #0a6cff, #5a5bff 60%, #e8008f);
  box-shadow: 0 8px 20px rgba(10, 108, 255, 0.42);
}

/* 主按钮上的周期性光泽 */
.hero__btn--primary::after {
  content: '';
  position: absolute;
  top: -60%;
  left: -50%;
  width: 38%;
  height: 220%;
  background: linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.5), rgba(255, 255, 255, 0));
  transform: rotate(18deg);
  animation: btn-shine 4.4s ease-in-out infinite;
}

@keyframes btn-shine {
  0%,
  68% {
    left: -50%;
  }
  100% {
    left: 130%;
  }
}

.hero__status {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
  font-size: 10px;
  color: #5d6878;
}

.hero__status-dot {
  width: 5px;
  height: 5px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #12b981;
  animation: pulse-dot 2.4s ease-in-out infinite;
}

@media screen and (min-width: 900px) {
  .hero-swiper {
    height: 252px;
  }

  .hero {
    padding: 20px 20px 32px;
  }

  .hero__title {
    font-size: 26px;
  }
}

/* 横向卡片 */
.hscroll {
  width: 100%;
  white-space: nowrap;
}

.hscroll__inner {
  display: inline-flex;
  gap: 10px;
  padding: 2px 4px 18px;
}

.hscroll__item {
  width: 176px;
  flex-shrink: 0;
}

/* 预存福利 */
.vip {
  margin-top: 18px;
  padding: 14px;
  border-radius: 22px;
  background: var(--glass-surface);
  border: 1px solid var(--glass-border);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 10px 26px rgba(23, 43, 77, 0.1);
  backdrop-filter: blur(var(--glass-blur)) saturate(180%);
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(180%);
}

.vip__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.vip__title-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.vip__label {
  padding: 2px 8px;
  border-radius: 8px;
  font-size: 10px;
  color: #c2006b;
  background: rgba(214, 0, 110, 0.12);
}

.vip__name {
  font-size: 15px;
  font-weight: 800;
  color: #16202e;
}

.vip__desc {
  display: block;
  margin-top: 4px;
  font-size: 11px;
  color: #7c8796;
}

.vip__more {
  font-size: 11px;
  color: #0a6cff;
}

.vip__scroll {
  width: 100%;
  margin-top: 10px;
  white-space: nowrap;
}

.vip__inner {
  display: inline-flex;
  gap: 8px;
  padding-bottom: 2px;
}

.vip__tier {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 78px;
  padding: 8px 10px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(255, 255, 255, 0.95);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95);
}

.vip__level {
  font-size: 9px;
  color: #7c8796;
  letter-spacing: 0.06em;
}

.vip__amount {
  margin-top: 2px;
  font-size: 13px;
  font-weight: 800;
  color: #c2006b;
}

.vip__cond {
  font-size: 9px;
  color: #7c8796;
}

/* 权益 */
.rights {
  padding: 4px 14px;
  border-radius: 20px;
  background: var(--glass-surface);
  border: 1px solid var(--glass-border);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 8px 22px rgba(23, 43, 77, 0.09);
}

.rights__row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 0;
  border-bottom: 1px solid rgba(18, 40, 75, 0.08);
}

.rights__row:last-child {
  border-bottom: none;
}

.rights__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 9px;
  color: #0a5fd0;
  background: rgba(10, 108, 255, 0.12);
  flex-shrink: 0;
}

.rights__body {
  flex: 1;
  min-width: 0;
}

.rights__title {
  display: block;
  font-size: 13px;
  font-weight: 700;
  color: #16202e;
}

.rights__desc {
  display: block;
  font-size: 10.5px;
  color: #7c8796;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.rights__arrow {
  display: flex;
  align-items: center;
  color: #8b95a4;
}

/* 活动 */
.acts {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.act {
  display: flex;
  gap: 12px;
  padding: 10px;
  border-radius: 18px;
  background: var(--glass-surface);
  border: 1px solid var(--glass-border);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 6px 18px rgba(23, 43, 77, 0.09);
}

.act__cover {
  width: 78px;
  flex-shrink: 0;
  border-radius: 14px;
  overflow: hidden;
}

.act__body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.act__title {
  font-size: 14px;
  font-weight: 800;
  color: #16202e;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.act__desc {
  margin-top: 3px;
  font-size: 10.5px;
  color: #7c8796;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.act__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 6px;
}

.act__status {
  padding: 1px 7px;
  border-radius: 6px;
  font-size: 9px;
  color: #0a5fd0;
  background: rgba(10, 108, 255, 0.12);
}

.act__status.is-upcoming {
  color: #c2006b;
  background: rgba(214, 0, 110, 0.12);
}

.act__status.is-ended {
  color: #7c8796;
  background: rgba(255, 255, 255, 0.55);
}

.act__date {
  font-size: 9.5px;
  color: #7c8796;
}

/* 陪玩团 */
.team {
  width: 100%;
  white-space: nowrap;
}

.team__inner {
  display: inline-flex;
  gap: 12px;
  padding: 2px 4px 16px;
}

.team__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 82px;
  padding: 10px 6px;
  border-radius: 18px;
  background: var(--glass-surface);
  border: 1px solid var(--glass-border);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 4px 12px rgba(23, 43, 77, 0.07);
}

.team__avatar {
  position: relative;
  width: 46px;
  height: 46px;
  border-radius: 50%;
}

/* 状态圆点不能被头像的圆形裁切，否则只剩半个绿点 */
.team__dot {
  position: absolute;
  right: -1px;
  bottom: -1px;
  width: 9px;
  height: 9px;
  box-sizing: content-box;
  border-radius: 50%;
  border: 2px solid #fff;
  background: #9aa4b2;
}

.team__dot.is-online {
  background: #12b981;
}

.team__dot.is-busy {
  background: #c2760a;
}

.team__dot.is-offline {
  background: #9aa4b2;
}

.team__name {
  margin-top: 6px;
  font-size: 12px;
  font-weight: 700;
  color: #16202e;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
}

.team__rank {
  font-size: 9px;
  color: #7c8796;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
}

.team__price {
  margin-top: 3px;
  font-size: 11px;
  font-weight: 700;
  color: #c2006b;
  white-space: nowrap;
}

.team__status {
  font-size: 9px;
  color: #7c8796;
}

.team__status.is-online {
  color: #0a7d52;
}

.team__status.is-busy {
  color: #8a5a00;
}

.team__status.is-offline {
  color: #8a94a6;
}

.home-foot {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  margin-top: 26px;
  font-size: 10px;
  color: #7c8796;
}

.home-foot__sub {
  font-size: 9px;
  color: #98a1ae;
}

/* 微交互：状态呼吸 + PC 悬停反馈 */
.team__dot.is-online {
  animation: pulse-dot 2.4s ease-in-out infinite;
}

.vip,
.act,
.team__item,
.vip__tier {
  transition: transform 0.24s var(--ease-out), box-shadow 0.24s var(--ease-out),
    border-color 0.24s var(--ease-out);
}

.rights__arrow {
  transition: transform 0.22s var(--ease-out);
}

.act :deep(.app-image__img),
.act :deep(.app-image__ph),
.team__item :deep(.app-image__img),
.team__item :deep(.app-image__ph) {
  transition: transform 0.45s var(--ease-out);
}

@media (hover: hover) and (min-width: 900px) {
  .vip:hover,
  .act:hover,
  .team__item:hover {
    transform: translate3d(0, -3px, 0);
    border-color: rgba(10, 108, 255, 0.32);
    box-shadow: 0 16px 36px rgba(10, 108, 255, 0.12);
  }

  .vip__tier:hover {
    transform: translate3d(0, -3px, 0);
  }

  .act:hover :deep(.app-image__img),
  .act:hover :deep(.app-image__ph),
  .team__item:hover :deep(.app-image__img),
  .team__item:hover :deep(.app-image__ph) {
    transform: scale(1.06);
  }

  .rights__row:hover .rights__arrow {
    transform: translate3d(3px, 0, 0);
  }
}

@media screen and (prefers-reduced-motion: reduce) {
  .notice__dot,
  .hero__bg,
  .hero__avatar,
  .hero__status-dot,
  .hero__deco,
  .hero__spark,
  .hero__btn--primary::after,
  .hero-dot__mouse,
  .team__dot.is-online {
    animation: none;
  }
}

@media screen and (max-width: 360px) {
  .hero__avatar {
    width: 56px;
    height: 56px;
  }

  .hero__title {
    font-size: 21px;
  }
}

@media screen and (min-width: 900px) {
  .hero {
    padding: 26px 26px 20px;
  }

  .hero__title {
    font-size: 32px;
  }

  .hero__avatar {
    width: 96px;
    height: 96px;
  }
}
</style>
