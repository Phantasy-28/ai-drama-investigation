<script setup>
/**
 * 证物 3-9：正在改变的职业门槛。
 *
 * 自包含：无 props。两条技能频次以 300 为满格，198 / 300 = 66%；
 * 条长只作近似示意，注文已明确非互斥统计。
 */

const skills = [
  {
    id: 'ai-tools',
    label: '熟练使用1—2种AI工具',
    value: '300余次',
    width: '100%',
  },
  {
    id: 'prompting',
    label: '大模型调度与提示词编写',
    value: '198次',
    width: '66%',
  },
]

const roles = ['编剧', '制片', '美术', '运营']
</script>

<template>
  <figure class="hiring-skills" aria-labelledby="hiring-skills-title">
    <header class="hiring-skills__head">
      <h4 id="hiring-skills-title" class="hiring-skills__title">
        正在改变的职业门槛
      </h4>
      <p class="hiring-skills__intro">
        2026年第一季度，DataEye研究院分析了1000余条短剧、漫剧相关招聘信息。
      </p>
    </header>

    <section class="skills-panel" aria-labelledby="hiring-skills-subtitle">
      <h5 id="hiring-skills-subtitle" class="skills-panel__title">
        招聘信息中的技能要求
      </h5>

      <div class="skill-list">
        <div
          v-for="skill in skills"
          :key="skill.id"
          class="skill"
          :class="`skill--${skill.id}`"
        >
          <div class="skill__meta">
            <span class="skill__label">{{ skill.label }}</span>
            <b class="skill__value">{{ skill.value }}</b>
          </div>
          <div class="skill__track" aria-hidden="true">
            <span class="skill__fill" :style="{ width: skill.width }">
              <i class="skill__end"></i>
            </span>
          </div>
        </div>
      </div>

      <p class="skills-panel__note">
        技能要求出现频次，非互斥统计，条形长度为近似示意。
      </p>
    </section>

    <ul class="role-tags" aria-label="相关岗位">
      <li v-for="role in roles" :key="role" class="role-tag">{{ role }}</li>
    </ul>

    <p class="hiring-skills__conclusion">
      AI技能要求已延伸至多个原有岗位，创作者面临新的职业适应压力。
    </p>

    <figcaption class="hiring-skills__source">
      来源：DataEye研究院2026年第一季度招聘调查。
    </figcaption>
  </figure>
</template>

<style scoped>
.hiring-skills {
  position: relative;
  isolation: isolate;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  margin: 0;
  padding: clamp(1.2rem, 3vw, 2.15rem) clamp(1rem, 3vw, 2.2rem)
    clamp(1.05rem, 2.4vw, 1.55rem);
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--line) 88%, transparent);
  border-radius: var(--radius-card);
  background:
    radial-gradient(
      ellipse 78% 92% at 4% 0%,
      color-mix(in srgb, var(--gold) 8%, transparent),
      transparent 66%
    ),
    repeating-linear-gradient(
      0deg,
      transparent 0 2.2rem,
      color-mix(in srgb, var(--line) 12%, transparent) 2.2rem
        calc(2.2rem + 1px)
    ),
    linear-gradient(
      170deg,
      color-mix(in srgb, var(--paper) 96%, var(--paper-2)),
      color-mix(in srgb, var(--paper-2) 74%, var(--paper))
    );
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--ink) 5%, transparent),
    var(--shadow-1);
  color: var(--ink);
}

.hiring-skills::before {
  content: "";
  position: absolute;
  top: clamp(1rem, 2.8vw, 1.9rem);
  bottom: clamp(1rem, 2.4vw, 1.4rem);
  left: 0;
  width: 3px;
  background: linear-gradient(
    180deg,
    var(--alert) 0 30%,
    color-mix(in srgb, var(--gold) 74%, transparent) 58% 100%
  );
  opacity: 0.84;
  pointer-events: none;
}

.hiring-skills::after {
  content: "";
  position: absolute;
  top: 0.7rem;
  right: 0.7rem;
  width: 1.05rem;
  height: 1.05rem;
  border-top: 1px solid color-mix(in srgb, var(--gold) 44%, transparent);
  border-right: 1px solid color-mix(in srgb, var(--gold) 44%, transparent);
  pointer-events: none;
}

.hiring-skills__head {
  min-width: 0;
  padding-bottom: clamp(0.85rem, 2vw, 1.1rem);
  border-bottom: 1px solid color-mix(in srgb, var(--line) 68%, transparent);
}

.hiring-skills__title {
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

.hiring-skills__title::before {
  content: "";
  position: absolute;
  top: 0.32em;
  bottom: 0.32em;
  left: 0;
  width: 3px;
  border-radius: 1px;
  background: linear-gradient(
    180deg,
    var(--alert),
    color-mix(in srgb, var(--alert) 34%, transparent)
  );
}

.hiring-skills__intro {
  max-width: 48rem;
  margin: clamp(0.65rem, 1.8vw, 0.9rem) 0 0;
  color: var(--ink-dim);
  font-family: var(--font-serif);
  font-size: clamp(0.84rem, 0.8rem + 0.15vw, 0.94rem);
  line-height: 1.85;
  overflow-wrap: anywhere;
  text-wrap: pretty;
}

.skills-panel {
  position: relative;
  min-width: 0;
  margin-top: clamp(1rem, 2.5vw, 1.45rem);
  padding: clamp(0.9rem, 2.4vw, 1.35rem) clamp(0.8rem, 2.4vw, 1.4rem)
    clamp(0.85rem, 2.2vw, 1.15rem);
  border: 1px dashed color-mix(in srgb, var(--line) 86%, transparent);
  border-radius: var(--radius-sm);
  background:
    repeating-linear-gradient(
      135deg,
      transparent 0 13px,
      color-mix(in srgb, var(--line) 7%, transparent) 13px 14px
    ),
    color-mix(in srgb, var(--paper-2) 34%, transparent);
}

.skills-panel::before {
  content: "";
  position: absolute;
  top: -1px;
  left: clamp(0.8rem, 2.4vw, 1.4rem);
  width: clamp(2.6rem, 8vw, 4.6rem);
  height: 2px;
  background: var(--gold);
  opacity: 0.7;
}

.skills-panel__title {
  margin: 0 0 clamp(0.8rem, 2vw, 1.05rem);
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(0.88rem, 0.83rem + 0.2vw, 1rem);
  font-weight: 600;
  letter-spacing: 0.03em;
  line-height: 1.55;
  overflow-wrap: anywhere;
}

.skill-list {
  display: grid;
  min-width: 0;
  gap: clamp(0.8rem, 2vw, 1.05rem);
}

.skill {
  min-width: 0;
}

.skill__meta {
  display: flex;
  min-width: 0;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.2rem 0.8rem;
  margin-bottom: 0.38rem;
}

.skill__label {
  min-width: 0;
  flex: 1 1 15rem;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(0.82rem, 0.78rem + 0.16vw, 0.94rem);
  font-weight: 500;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.skill__value {
  flex: 0 0 auto;
  margin-left: auto;
  color: color-mix(in srgb, var(--gold) 76%, var(--ink));
  font-family: var(--font-mono);
  font-size: clamp(0.82rem, 0.77rem + 0.22vw, 0.98rem);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.01em;
  line-height: 1.5;
  white-space: nowrap;
}

.skill--prompting .skill__value {
  color: var(--alert-text);
}

.skill__track {
  position: relative;
  width: 100%;
  height: clamp(0.75rem, 1.8vw, 0.95rem);
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--ink) 9%, var(--line));
  border-radius: 3px;
  background:
    repeating-linear-gradient(
      90deg,
      transparent 0 calc(10% - 1px),
      color-mix(in srgb, var(--line) 28%, transparent) calc(10% - 1px) 10%
    ),
    color-mix(in srgb, var(--ink) 5%, transparent);
}

.skill__fill {
  position: absolute;
  inset: 0 auto 0 0;
  display: block;
  min-width: 2px;
  border-radius: 1px;
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--gold) 82%, var(--ink)),
      color-mix(in srgb, var(--gold) 68%, var(--alert))
    );
  box-shadow:
    0 0 16px -6px color-mix(in srgb, var(--gold) 54%, transparent),
    inset 0 1px 0 color-mix(in srgb, var(--ink) 16%, transparent);
}

.skill--prompting .skill__fill {
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--alert) 72%, var(--gold)),
      var(--alert)
    );
  box-shadow:
    0 0 16px -7px color-mix(in srgb, var(--alert) 48%, transparent),
    inset 0 1px 0 color-mix(in srgb, var(--ink) 12%, transparent);
}

.skill__end {
  position: absolute;
  inset: 0 1px 0 auto;
  width: 2px;
  background: color-mix(in srgb, var(--paper) 58%, transparent);
  opacity: 0.76;
}

.skills-panel__note {
  margin: clamp(0.75rem, 2vw, 0.95rem) 0 0;
  padding-top: 0.55rem;
  border-top: 1px solid color-mix(in srgb, var(--line) 45%, transparent);
  color: var(--ink-faint);
  font-family: var(--font-sans);
  font-size: clamp(0.64rem, 0.61rem + 0.1vw, 0.71rem);
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.role-tags {
  display: flex;
  min-width: 0;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin: clamp(0.95rem, 2.4vw, 1.25rem) 0 0;
  padding: 0;
  list-style: none;
}

.role-tag {
  position: relative;
  padding: 0.28rem 0.62rem 0.28rem 1.15rem;
  border: 1px solid color-mix(in srgb, var(--alert) 34%, var(--line));
  border-radius: 2px;
  background: color-mix(in srgb, var(--alert) 5%, transparent);
  color: var(--alert-text);
  font-family: var(--font-serif);
  font-size: clamp(0.72rem, 0.69rem + 0.1vw, 0.78rem);
  font-weight: 600;
  letter-spacing: 0.14em;
  line-height: 1.55;
  white-space: nowrap;
}

.role-tag::before {
  content: "";
  position: absolute;
  top: 50%;
  left: 0.55rem;
  width: 0.28rem;
  height: 0.28rem;
  background: color-mix(in srgb, var(--alert) 76%, var(--gold));
  transform: translateY(-50%) rotate(45deg);
}

.role-tag:nth-child(even) {
  transform: rotate(-0.6deg);
}

.role-tag:nth-child(odd) {
  transform: rotate(0.4deg);
}

.hiring-skills__conclusion {
  margin: clamp(1rem, 2.6vw, 1.4rem) 0 0;
  padding: 0.15rem 0 0.15rem 0.85rem;
  border-left: 2px solid color-mix(in srgb, var(--gold) 76%, var(--alert));
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(0.9rem, 0.85rem + 0.22vw, 1.02rem);
  font-weight: 500;
  line-height: 1.85;
  overflow-wrap: anywhere;
  text-wrap: pretty;
}

.hiring-skills__source {
  margin-top: clamp(0.9rem, 2.2vw, 1.2rem);
  padding-top: 0.65rem;
  border-top: 1px solid color-mix(in srgb, var(--line) 54%, transparent);
  color: var(--ink-faint);
  font-family: var(--font-mono);
  font-size: clamp(0.62rem, 0.6rem + 0.08vw, 0.68rem);
  letter-spacing: 0.01em;
  line-height: 1.65;
  overflow-wrap: anywhere;
}

@media (max-width: 640px) {
  .hiring-skills {
    padding: 1.05rem 0.9rem 0.95rem;
    border-radius: var(--radius-md);
  }

  .hiring-skills::before {
    top: 0.85rem;
    bottom: 0.85rem;
    width: 2px;
  }

  .hiring-skills::after {
    top: 0.55rem;
    right: 0.55rem;
    width: 0.7rem;
    height: 0.7rem;
  }

  .hiring-skills__head {
    padding-bottom: 0.7rem;
  }

  .hiring-skills__title {
    padding-left: 0.65rem;
    font-size: 0.98rem;
    line-height: 1.5;
  }

  .hiring-skills__intro {
    margin-top: 0.55rem;
    font-size: 0.8rem;
    line-height: 1.75;
  }

  .skills-panel {
    margin-top: 0.85rem;
    padding: 0.8rem 0.7rem 0.75rem;
    border-radius: var(--radius-xs);
  }

  .skills-panel::before {
    left: 0.7rem;
    width: 2.4rem;
  }

  .skills-panel__title {
    margin-bottom: 0.7rem;
    font-size: 0.88rem;
  }

  .skill-list {
    gap: 0.75rem;
  }

  .skill__meta {
    gap: 0.1rem 0.5rem;
    margin-bottom: 0.3rem;
  }

  .skill__label {
    flex: 1 1 10rem;
    font-size: 0.8rem;
    line-height: 1.55;
  }

  .skill__value {
    margin-left: auto;
    font-size: 0.82rem;
  }

  .skill__track {
    height: 0.72rem;
  }

  .skills-panel__note {
    margin-top: 0.65rem;
    padding-top: 0.5rem;
    font-size: 0.64rem;
    line-height: 1.65;
  }

  .role-tags {
    gap: 0.38rem;
    margin-top: 0.85rem;
  }

  .role-tag {
    padding: 0.24rem 0.5rem 0.24rem 1rem;
    font-size: 0.72rem;
    letter-spacing: 0.1em;
  }

  .role-tag::before {
    left: 0.48rem;
    width: 0.24rem;
    height: 0.24rem;
  }

  .hiring-skills__conclusion {
    margin-top: 0.9rem;
    padding-left: 0.7rem;
    font-size: 0.88rem;
    line-height: 1.8;
  }

  .hiring-skills__source {
    margin-top: 0.8rem;
    padding-top: 0.55rem;
    font-size: 0.62rem;
    line-height: 1.6;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hiring-skills *,
  .hiring-skills *::before,
  .hiring-skills *::after {
    transition: none !important;
    animation: none !important;
  }
}
</style>
