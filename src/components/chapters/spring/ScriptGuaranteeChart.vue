<script setup>
/**
 * 证物 3-5 · 剧本保底金额：2026年8月版。
 *
 * 表格式价位阶梯：评级 → 金额条 → 保底金额。
 * S+ / S 仍保留保底，A+ / A 已取消保底；文案逐字内置，无 props。
 */

const rows = [
  { grade: 'S+级', amount: '10000元', fill: 100, tone: 'top' },
  { grade: 'S级', amount: '5000元', fill: 50, tone: 'mid' },
  { grade: 'A+级', amount: '取消保底', fill: 0, tone: 'none' },
  { grade: 'A级', amount: '取消保底', fill: 0, tone: 'none' },
]
</script>

<template>
  <figure class="guarantee">
    <table class="guarantee__table" aria-label="剧本保底金额：2026年8月版">
      <thead>
        <tr>
          <th scope="col" class="guarantee__head-grade">剧本评级</th>
          <th scope="col" colspan="2" class="guarantee__head-amount">
            2026年8月版保底金额
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(row, index) in rows"
          :key="row.grade"
          class="guarantee__row"
          :class="`is-${row.tone}`"
          :style="{ '--row-index': index }"
        >
          <th scope="row" class="guarantee__grade-cell">
            <span class="guarantee__grade">{{ row.grade }}</span>
          </th>
          <td class="guarantee__bar-cell">
            <span class="guarantee__track" aria-hidden="true">
              <span
                v-if="row.fill > 0"
                class="guarantee__fill"
                :style="{ width: `${row.fill}%` }"
              ></span>
            </span>
          </td>
          <td class="guarantee__amount-cell">
            <span class="guarantee__amount">{{ row.amount }}</span>
          </td>
        </tr>
      </tbody>
    </table>
  </figure>
</template>

<style scoped>
.guarantee {
  position: relative;
  margin: 0;
  padding: clamp(0.55rem, 1.6vw, 0.9rem);
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: linear-gradient(
    180deg,
    var(--paper),
    color-mix(in srgb, var(--paper-2) 74%, var(--paper))
  );
  box-shadow: var(--shadow-1);
  overflow: hidden;
}

.guarantee::before {
  content: "";
  position: absolute;
  inset: 0 0 auto;
  height: 0.42rem;
  background: repeating-linear-gradient(
    90deg,
    color-mix(in srgb, var(--gold) 46%, transparent) 0 1px,
    transparent 1px 1.4rem
  );
  opacity: 0.6;
  pointer-events: none;
}

.guarantee__table {
  width: 100%;
  border-collapse: collapse;
  table-layout: auto;
}

/* ============================================================
   表头
   ============================================================ */

.guarantee__table thead th {
  padding: clamp(0.65rem, 1.6vw, 0.95rem) clamp(0.45rem, 1.4vw, 0.8rem)
    clamp(0.5rem, 1.2vw, 0.7rem);
  border-bottom: 1px solid color-mix(in srgb, var(--line-strong) 88%, transparent);
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 500;
  letter-spacing: 0.1em;
  line-height: 1.6;
  text-align: left;
  white-space: nowrap;
}

.guarantee__head-grade {
  width: 5.6rem;
}

.guarantee__head-amount {
  text-align: right;
}

/* ============================================================
   行
   ============================================================ */

.guarantee__row th,
.guarantee__row td {
  padding: clamp(0.7rem, 1.7vw, 1.02rem) clamp(0.45rem, 1.4vw, 0.8rem);
  border-bottom: 1px solid color-mix(in srgb, var(--line) 58%, transparent);
  vertical-align: middle;
}

.guarantee__row:last-child th,
.guarantee__row:last-child td {
  border-bottom: 0;
}

.guarantee__grade-cell {
  width: 5.6rem;
  text-align: left;
  white-space: nowrap;
}

.guarantee__grade {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 3.6rem;
  padding: 0.22rem 0.56rem;
  border: 1px solid color-mix(in srgb, var(--gold) 34%, var(--line));
  border-radius: var(--radius-xs);
  background: color-mix(in srgb, var(--gold) 8%, transparent);
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  font-weight: 700;
  letter-spacing: 0.04em;
  line-height: 1.5;
}

.guarantee__row.is-mid .guarantee__grade {
  border-color: color-mix(in srgb, var(--gold) 24%, var(--line));
  background: color-mix(in srgb, var(--gold) 5%, transparent);
  color: var(--ink-dim);
}

.guarantee__row.is-none .guarantee__grade {
  border-color: color-mix(in srgb, var(--line) 74%, transparent);
  background: transparent;
  color: var(--ink-faint);
}

/* ============================================================
   价位阶梯
   ============================================================ */

.guarantee__bar-cell {
  width: 100%;
}

.guarantee__track {
  position: relative;
  display: block;
  width: 100%;
  height: clamp(0.5rem, 1.1vw, 0.64rem);
  border-radius: var(--radius-pill);
  background: color-mix(in srgb, var(--line) 46%, transparent);
  overflow: hidden;
}

.guarantee__fill {
  position: absolute;
  inset: 0 auto 0 0;
  border-radius: var(--radius-pill);
  background: linear-gradient(
    90deg,
    color-mix(in srgb, var(--gold) 62%, var(--accent)),
    color-mix(in srgb, var(--gold) 96%, var(--ink))
  );
  box-shadow: 0 0 12px -2px color-mix(in srgb, var(--gold) 48%, transparent);
  transform: scaleX(0);
  transform-origin: left center;
  animation: guarantee-fill-in 760ms var(--ease-out) both;
  animation-delay: calc(var(--row-index) * 110ms + 160ms);
}

.guarantee__row.is-mid .guarantee__fill {
  background: linear-gradient(
    90deg,
    color-mix(in srgb, var(--gold) 34%, var(--line)),
    color-mix(in srgb, var(--gold) 66%, var(--line))
  );
  box-shadow: none;
}

/* 取消保底的评级只保留虚线空槽，不再填色。 */
.guarantee__row.is-none .guarantee__track {
  border: 1px dashed color-mix(in srgb, var(--line-strong) 70%, transparent);
  background: repeating-linear-gradient(
    -45deg,
    color-mix(in srgb, var(--line) 32%, transparent) 0 1px,
    transparent 1px 7px
  );
}

.guarantee__amount-cell {
  width: 1%;
  padding-left: clamp(0.7rem, 2vw, 1.1rem);
  text-align: right;
  white-space: nowrap;
}

.guarantee__amount {
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: clamp(0.95rem, 0.85rem + 0.4vw, 1.15rem);
  font-variant-numeric: tabular-nums;
  font-weight: 700;
  letter-spacing: 0.01em;
  line-height: 1.5;
}

.guarantee__row.is-top .guarantee__amount {
  color: color-mix(in srgb, var(--gold) 88%, var(--ink));
}

.guarantee__row.is-mid .guarantee__amount {
  color: color-mix(in srgb, var(--gold) 62%, var(--ink));
}

.guarantee__row.is-none .guarantee__amount {
  color: var(--ink-faint);
  font-weight: 500;
  letter-spacing: 0.04em;
}

@keyframes guarantee-fill-in {
  from {
    transform: scaleX(0);
  }

  to {
    transform: scaleX(1);
  }
}

@media (max-width: 640px) {
  .guarantee__head-grade,
  .guarantee__grade-cell {
    width: 4.4rem;
  }

  .guarantee__grade {
    min-width: 3.1rem;
    padding: 0.18rem 0.4rem;
    font-size: 0.72rem;
  }

  .guarantee__amount {
    font-size: 0.9rem;
  }

  .guarantee__amount-cell {
    padding-left: 0.55rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .guarantee__fill {
    animation: none;
    transform: scaleX(1);
  }
}

html[data-motion="reduced"] .guarantee__fill,
html[data-motion="static"] .guarantee__fill {
  animation: none;
  transform: scaleX(1);
}
</style>
