<script setup>
/**
 * 证物 3-6：真人短剧行业价格前后对比。
 *
 * 自包含：无 props，文案与数值只在本组件内维护。每一行按自身前后价做
 * 归一化，只比较“同一岗位的以前 / 现在”，不跨行比较绝对价格。
 */

const rows = [
  {
    role: '执行导演/制片助理',
    reason: '真人项目停滞，无活可接',
    before: '1600元/天',
    after: '0元/天',
    afterWidth: '0%',
  },
  {
    role: '服化助理',
    reason: '剧组变少，供大于求',
    before: '300元/天',
    after: '200元/天',
    afterWidth: '66.7%',
  },
  {
    role: '短剧剧本收购',
    reason: '停止收真人剧本，转收AI剧本',
    before: '3万元起/部',
    after: '1万元起/部',
    afterWidth: '33.3%',
  },
  {
    role: '国语配音',
    reason: '成本一降再降，客户认为AI可一键生成',
    before: '145元/小时',
    after: '45元/小时',
    afterWidth: '31%',
  },
  {
    role: '群演',
    reason: '预算压缩，消费降级',
    before: '150元/天',
    after: '80元/天',
    afterWidth: '53.3%',
  },
]
</script>

<template>
  <figure class="job-price" aria-labelledby="job-price-title">
    <header class="job-price__head">
      <h4 id="job-price-title" class="job-price__title">真人短剧行业价格前后对比</h4>
    </header>

    <ol class="price-list">
      <li v-for="row in rows" :key="row.role" class="price-row">
        <div class="price-row__head">
          <span class="price-row__role">{{ row.role }}</span>
          <span class="price-row__reason">{{ row.reason }}</span>
        </div>

        <div class="compare">
          <div class="compare__col compare__col--before">
            <p class="compare__meta">
              <span class="compare__era">以前</span>
              <b class="compare__amount">{{ row.before }}</b>
            </p>
            <span class="compare__track" aria-hidden="true">
              <span class="compare__fill compare__fill--before"></span>
            </span>
          </div>

          <span class="compare__arrow" aria-hidden="true">→</span>

          <div class="compare__col compare__col--after">
            <p class="compare__meta">
              <span class="compare__era">现在</span>
              <b class="compare__amount">{{ row.after }}</b>
            </p>
            <span class="compare__track" aria-hidden="true">
              <span
                class="compare__fill compare__fill--after"
                :class="{ 'is-zero': row.afterWidth === '0%' }"
                :style="{ width: row.afterWidth }"
              ></span>
            </span>
          </div>
        </div>
      </li>
    </ol>

    <figcaption class="job-price__source">数据来源：娱乐资本论 整理</figcaption>
  </figure>
</template>

<style scoped>
.job-price {
  position: relative;
  isolation: isolate;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  margin: 0;
  padding: clamp(1.15rem, 2.8vw, 2rem) clamp(1rem, 2.8vw, 2.1rem)
    clamp(1rem, 2.4vw, 1.5rem);
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--line) 88%, transparent);
  border-radius: var(--radius-card);
  background:
    repeating-linear-gradient(
      0deg,
      transparent 0 2.25rem,
      color-mix(in srgb, var(--line) 15%, transparent) 2.25rem
        calc(2.25rem + 1px)
    ),
    radial-gradient(
      ellipse 68% 90% at 100% 0%,
      color-mix(in srgb, var(--gold) 9%, transparent),
      transparent 70%
    ),
    linear-gradient(
      165deg,
      color-mix(in srgb, var(--paper) 96%, var(--paper-2)),
      color-mix(in srgb, var(--paper-2) 76%, var(--paper))
    );
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--ink) 5%, transparent),
    var(--shadow-1);
  color: var(--ink);
}

.job-price::before {
  content: "";
  position: absolute;
  inset: 0 0 auto;
  height: 2px;
  background: linear-gradient(
    90deg,
    transparent,
    color-mix(in srgb, var(--gold) 72%, transparent) 18%,
    color-mix(in srgb, var(--alert) 52%, transparent) 82%,
    transparent
  );
  opacity: 0.75;
  pointer-events: none;
}

.job-price::after {
  content: "";
  position: absolute;
  top: 0.72rem;
  right: 0.72rem;
  width: 0.45rem;
  height: 0.45rem;
  border-top: 1px solid color-mix(in srgb, var(--gold) 58%, transparent);
  border-right: 1px solid color-mix(in srgb, var(--gold) 58%, transparent);
  pointer-events: none;
}

.job-price__head {
  position: relative;
  display: flex;
  min-width: 0;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.65rem 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid color-mix(in srgb, var(--line) 68%, transparent);
}

.job-price__title {
  position: relative;
  max-width: 100%;
  margin: 0;
  padding-left: 0.8rem;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.04rem, 0.98rem + 0.4vw, 1.32rem);
  font-weight: 600;
  letter-spacing: 0.01em;
  line-height: 1.55;
  overflow-wrap: anywhere;
  text-wrap: pretty;
}

.job-price__title::before {
  content: "";
  position: absolute;
  top: 0.32em;
  bottom: 0.32em;
  left: 0;
  width: 3px;
  border-radius: 1px;
  background: linear-gradient(
    180deg,
    var(--gold),
    color-mix(in srgb, var(--gold) 34%, transparent)
  );
}

.price-list {
  min-width: 0;
  margin: 0;
  padding: 0;
  list-style: none;
}

.price-row {
  min-width: 0;
  padding: clamp(0.8rem, 2vw, 1rem) 0 clamp(0.85rem, 2vw, 1.05rem);
  border-bottom: 1px dashed color-mix(in srgb, var(--line) 62%, transparent);
}

.price-row:last-child {
  border-bottom: 0;
  padding-bottom: 0.2rem;
}

.price-row__head {
  display: flex;
  min-width: 0;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.15rem 0.7rem;
  margin-bottom: 0.5rem;
}

.price-row__role {
  min-width: 0;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(0.9rem, 0.86rem + 0.18vw, 1rem);
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.price-row__role::after {
  content: "·";
  margin-left: 0.45rem;
  color: color-mix(in srgb, var(--gold) 62%, transparent);
}

.price-row__reason {
  flex: 1 1 14rem;
  min-width: 0;
  color: var(--ink-dim);
  font-family: var(--font-sans);
  font-size: clamp(0.72rem, 0.69rem + 0.12vw, 0.8rem);
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.compare {
  display: grid;
  min-width: 0;
  grid-template-columns: minmax(0, 1fr) 1.15rem minmax(0, 1fr);
  align-items: end;
  gap: clamp(0.35rem, 1.1vw, 0.7rem);
}

.compare__col {
  min-width: 0;
}

.compare__meta {
  display: flex;
  min-width: 0;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.18rem 0.4rem;
  margin: 0 0 0.3rem;
}

.compare__era {
  flex: 0 0 auto;
  padding: 0.02rem 0.28rem;
  border: 1px solid color-mix(in srgb, var(--line) 78%, transparent);
  border-radius: 3px;
  color: var(--ink-faint);
  font-family: var(--font-mono);
  font-size: clamp(0.56rem, 0.53rem + 0.1vw, 0.64rem);
  letter-spacing: 0.08em;
  line-height: 1.6;
  white-space: nowrap;
}

.compare__col--after .compare__era {
  border-color: color-mix(in srgb, var(--alert) 30%, var(--line));
  color: var(--alert-text);
}

.compare__amount {
  min-width: 0;
  color: color-mix(in srgb, var(--gold) 76%, var(--ink));
  font-family: var(--font-mono);
  font-size: clamp(0.78rem, 0.71rem + 0.32vw, 0.98rem);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.compare__col--after .compare__amount {
  color: var(--alert-text);
}

.compare__track {
  position: relative;
  display: block;
  width: 100%;
  height: 0.5rem;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--ink) 10%, var(--line));
  border-radius: 3px;
  background:
    repeating-linear-gradient(
      90deg,
      transparent 0 calc(12.5% - 1px),
      color-mix(in srgb, var(--ink) 7%, transparent) calc(12.5% - 1px) 12.5%
    ),
    color-mix(in srgb, var(--ink) 5%, transparent);
}

.compare__fill {
  display: block;
  height: 100%;
  border-radius: 1px;
}

.compare__fill--before {
  width: 100%;
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--gold) 78%, var(--ink)),
      var(--gold)
    );
  box-shadow: 0 0 10px -4px color-mix(in srgb, var(--gold) 55%, transparent);
}

.compare__fill--after {
  min-width: 2px;
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--alert) 74%, var(--ink)),
      var(--alert)
    );
  box-shadow: 0 0 10px -4px color-mix(in srgb, var(--alert) 48%, transparent);
}

.compare__fill--after.is-zero {
  width: 2px !important;
  background: var(--alert);
}

.compare__arrow {
  align-self: end;
  padding-bottom: 0.12rem;
  color: var(--alert-text);
  font-family: var(--font-mono);
  font-size: clamp(0.8rem, 0.73rem + 0.22vw, 1rem);
  line-height: 1;
  text-align: center;
}

.job-price__source {
  margin-top: 0.85rem;
  padding-top: 0.7rem;
  border-top: 1px solid color-mix(in srgb, var(--line) 54%, transparent);
  color: var(--ink-faint);
  font-family: var(--font-mono);
  font-size: clamp(0.62rem, 0.6rem + 0.08vw, 0.68rem);
  letter-spacing: 0.02em;
  line-height: 1.65;
  overflow-wrap: anywhere;
}

@media (max-width: 640px) {
  .job-price {
    padding: 1.05rem 0.9rem 0.95rem;
    border-radius: var(--radius-md);
  }

  .job-price::after {
    top: 0.55rem;
    right: 0.55rem;
  }

  .job-price__head {
    padding-bottom: 0.6rem;
  }

  .job-price__title {
    padding-left: 0.65rem;
    font-size: 0.98rem;
    line-height: 1.5;
  }

  .price-row {
    padding: 0.72rem 0 0.8rem;
  }

  .price-row__head {
    gap: 0.1rem 0.45rem;
    margin-bottom: 0.42rem;
  }

  .price-row__role {
    font-size: 0.88rem;
  }

  .price-row__role::after {
    margin-left: 0.28rem;
  }

  .price-row__reason {
    flex-basis: 100%;
    font-size: 0.72rem;
    line-height: 1.55;
  }

  .compare {
    grid-template-columns: minmax(0, 1fr) 0.9rem minmax(0, 1fr);
    gap: 0.3rem;
  }

  .compare__meta {
    gap: 0.12rem 0.28rem;
    margin-bottom: 0.26rem;
  }

  .compare__era {
    padding-inline: 0.2rem;
    font-size: 0.55rem;
  }

  .compare__amount {
    font-size: 0.78rem;
  }

  .compare__track {
    height: 0.45rem;
  }

  .compare__arrow {
    padding-bottom: 0.06rem;
    font-size: 0.78rem;
  }

  .job-price__source {
    margin-top: 0.7rem;
    padding-top: 0.6rem;
    font-size: 0.62rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .job-price *,
  .job-price *::before,
  .job-price *::after {
    transition: none !important;
    animation: none !important;
  }
}
</style>
